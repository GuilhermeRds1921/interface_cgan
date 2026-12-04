"""Servidor local: python3 -m backend.api (porta 5001)."""
from functools import lru_cache
from io import BytesIO
from pathlib import Path
import base64
import os
import pickle
import threading

from flask import Flask, jsonify, request, send_file, send_from_directory
from werkzeug.exceptions import HTTPException
import torch
from torchvision.datasets import FashionMNIST

from backend import artefatos, documentos
from backend.servicos import RAIZ, CLASSES, carregar_gerador, gerar, grade_png


def imagem_json(imagens, colunas=4):
    return 'data:image/png;base64,'+base64.b64encode(grade_png(imagens,colunas)).decode()


def create_app(raiz=RAIZ):
    app=Flask(__name__, static_folder=None)
    app.config['MAX_CONTENT_LENGTH']=16*1024
    raiz=Path(raiz)
    torch.set_num_threads(2)
    lock=threading.Lock()

    @lru_cache(maxsize=4)
    def modelo_cached(caminho, mtime):
        return carregar_gerador(caminho)

    @lru_cache(maxsize=1)
    def dataset():
        try:
            return FashionMNIST(str(raiz/'data'),train=True,download=False)
        except RuntimeError as erro:
            raise FileNotFoundError('Dataset local ausente. Execute preparacao_dados.py para baixar a base.') from erro

    def checkpoint(nome, epoca):
        pasta=artefatos.pasta_execucao(raiz,'checkpoints',nome)
        arquivos=artefatos.arquivos_por_epoca(pasta,artefatos.PADRAO_MODELO)
        if epoca not in arquivos:
            raise FileNotFoundError('Checkpoint não encontrado para esta época.')
        p=arquivos[epoca]
        modelo,meta=modelo_cached(str(p),p.stat().st_mtime_ns)
        if meta['epoca']!=epoca:
            raise ValueError('A época no checkpoint difere do nome do arquivo.')
        return modelo,meta,p.name

    def inteiro(valor,nome,minimo,maximo):
        try:
            if isinstance(valor,bool) or str(int(valor))!=str(valor):
                raise ValueError()
            n=int(valor)
            if not minimo<=n<=maximo: raise ValueError()
            return n
        except (ValueError,TypeError,OverflowError):
            raise ValueError(f'{nome}: informe um inteiro entre {minimo} e {maximo}.')

    @app.errorhandler(Exception)
    def erro(erro):
        if isinstance(erro,HTTPException):
            return jsonify(error=erro.description),erro.code
        if isinstance(erro,FileNotFoundError):
            return jsonify(error=str(erro)),404
        if isinstance(erro,(ValueError,KeyError,TypeError,pickle.UnpicklingError,EOFError)):
            return jsonify(error=str(erro) or 'Arquivo ou parâmetros inválidos.'),400
        app.logger.exception('Falha ao processar a solicitação')
        return jsonify(error='Não foi possível ler os artefatos. Confira o terminal do servidor.'),500

    @app.get('/api/health')
    def health(): return jsonify(status='ok')

    @app.get('/api/runs')
    def runs(): return jsonify(runs=artefatos.listar(raiz), classes=CLASSES)

    @app.get('/api/runs/<nome>')
    def run(nome): return jsonify(artefatos.ler_execucao(raiz,nome))

    @app.get('/api/runs/<nome>/panels/<int:epoca>')
    def panel(nome,epoca):
        pasta=artefatos.pasta_execucao(raiz,'artefatos',nome)
        p=artefatos.arquivos_por_epoca(pasta,artefatos.PADRAO_PAINEL).get(epoca)
        if p is None: raise FileNotFoundError('Painel não disponível.')
        return send_file(p,mimetype='image/png')

    @app.get('/api/dataset')
    def dados():
        classe=inteiro(request.args.get('classe',0),'Classe',0,9)
        base=dataset()
        indices=torch.where(base.targets==classe)[0][:16]
        imagens=base.data[indices].float().numpy()/255
        return jsonify(classe=classe,nome=CLASSES[classe],image=imagem_json(imagens),
                       treino_oficial=len(base),treino_local=50000,validacao=10000,teste_oficial=10000,
                       contagens=torch.bincount(base.targets).tolist(), origem='Conjunto oficial de treino local; primeiras 16 imagens da classe.')

    @app.post('/api/generate')
    def generate():
        body=request.get_json()
        if not isinstance(body,dict): raise ValueError('Informe um objeto JSON.')
        nome=body.get('run','')
        epoca=inteiro(body.get('epoch'),'Época',0,100000)
        classe=inteiro(body.get('class'),'Classe',0,9)
        seed=inteiro(body.get('seed'),'Semente',0,2**32-1)
        quantidade=inteiro(body.get('count',16),'Quantidade',1,64)
        comparar=body.get('compare',False)
        if not isinstance(comparar,bool): raise ValueError('compare deve ser booleano.')
        with lock:
            modelo,meta,arquivo=checkpoint(nome,epoca)
            if comparar:
                quantidade=min(quantidade,4)
                imagens=[dict(classe=i,nome=CLASSES[i],image=imagem_json(gerar(modelo,i,seed,quantidade),quantidade)) for i in range(10)]
                image=None
            else:
                imagens=[]
                image=imagem_json(gerar(modelo,classe,seed,quantidade))
        return jsonify(image=image,classes=imagens,run=nome,epoch=epoca,classe=classe,seed=seed,count=quantidade,
                       checkpoint=arquivo,metadata=meta)

    @app.get('/api/evolution')
    def evolution():
        nome=request.args.get('run','')
        epoca=inteiro(request.args.get('epoch'),'Época',0,100000)
        classe=inteiro(request.args.get('class',0),'Classe',0,9)
        info=artefatos.ler_execucao(raiz,nome)
        if epoca not in info['epocas']: raise FileNotFoundError('Época não disponível.')
        pasta=artefatos.pasta_execucao(raiz,'checkpoints',nome)
        amostras=pasta/f'amostras_{epoca:03d}.pt'
        # Não misturar ruídos exportados com ruídos reconstituídos na mesma comparação.
        amostras_completas = all((pasta/f'amostras_{e:03d}.pt').exists() for e in info['epocas'])
        if amostras_completas:
            imagens=torch.load(amostras,map_location='cpu',weights_only=True)
            if not isinstance(imagens,torch.Tensor) or tuple(imagens.shape)!=(30,1,28,28):
                raise ValueError('Formato das amostras incompatível com o painel dos notebooks.')
            if not torch.isfinite(imagens).all() or imagens.min()<0 or imagens.max()>1:
                raise ValueError('Valores inválidos nas amostras.')
            imagens=imagens[classe*3:classe*3+3,0].numpy()
            origem='Amostras fixas exportadas pelo notebook; mesma classe e ruídos entre épocas.'
        else:
            # Manter a mesma semente para todas as épocas dessa alternativa.
            with lock:
                modelo,_,_=checkpoint(nome,epoca)
                imagens=gerar(modelo,classe,42,3)
            origem='Reconstituição com checkpoint e semente 42; não é o painel exportado.'
        return jsonify(image=imagem_json(imagens,3),epoch=epoca,classe=classe,origem=origem,
                       metricas=next((h for h in info['historico'] if h['epoca']==epoca),None))

    @app.get('/api/docs')
    def docs():
        return jsonify(documents=[dict(id=id,nome=p.stem.replace('_',' '),formato=p.suffix[1:]) for id,p in documentos.catalogo(raiz).items()])

    @app.get('/api/document')
    def document():
        id=request.args.get('id','docs/apostila_educativa.tex')
        p=documentos.catalogo(raiz).get(id)
        if not p: raise FileNotFoundError('Documento não encontrado.')
        if request.args.get('download')=='1': return send_file(p,as_attachment=True)
        return jsonify(id=id,**documentos.renderizar(p,raiz))

    @app.get('/api/search')
    def search():
        return jsonify(results=documentos.pesquisar(raiz,request.args.get('q','')[:200]))

    @app.get('/api/doc-image')
    def doc_image():
        p=(raiz/request.args.get('path','')).resolve()
        if not p.is_relative_to((raiz/'artefatos').resolve()) or p.suffix.lower() not in ('.png','.jpg','.jpeg'):
            raise ValueError('Imagem não permitida.')
        if not p.is_file(): raise FileNotFoundError('Figura não disponível nesta cópia.')
        return send_file(p)

    @app.get('/')
    @app.get('/<path:caminho>')
    def frontend(caminho='index.html'):
        dist=RAIZ/'frontend/dist'
        if caminho.startswith('api/'): return jsonify(error='Endpoint não encontrado.'),404
        if not dist.exists():
            return 'Execute npm --prefix frontend run build na raiz do laboratório.',503
        return send_from_directory(dist,caminho if (dist/caminho).is_file() else 'index.html')
    return app


def main():
    create_app().run(host='127.0.0.1',port=int(os.environ.get('CGAN_PORT','5001')),debug=False)


if __name__=='__main__':
    main()
