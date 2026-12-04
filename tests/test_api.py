import json
import tempfile
from pathlib import Path
import unittest

from backend.api import create_app
from backend.artefatos import ler_execucao
from backend.documentos import renderizar
from backend.servicos import RAIZ


class ApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client=create_app().test_client()

    def test_documentacao_e_busca(self):
        for doc in ['docs/apostila_educativa.tex','docs/Sprint3.tex','notebooks/README.md']:
            r=self.client.get('/api/document',query_string={'id':doc})
            self.assertEqual(r.status_code,200,r.json)
            self.assertGreater(len(r.json['secoes']),3)
            self.assertIn('id="',r.json['html'])
        r=self.client.get('/api/search?q=gerador')
        self.assertEqual(r.status_code,200)
        self.assertTrue(r.json['results'])
        self.assertEqual(self.client.get('/api/document?id=../../etc/passwd').status_code,404)
        self.assertEqual(self.client.get('/api/doc-image?path=../README.md').status_code,400)

    def test_faltas_e_validacao(self):
        with tempfile.TemporaryDirectory() as raiz:
            c=create_app(raiz).test_client()
            self.assertEqual(c.get('/api/runs').json['runs'],[])
            self.assertEqual(c.get('/api/dataset').status_code,404)
        self.assertEqual(self.client.post('/api/generate',json={'run':'teste','epoch':0,'class':10,'seed':123}).status_code,400)

    def test_geracao_real_e_evolucao(self):
        runs=self.client.get('/api/runs').json['runs']
        run=next((r for r in runs if r['checkpoints']),None)
        if not run:self.skipTest('Sem checkpoints locais.')
        epoca=run['checkpoints'][-1]['epoca']
        payload={'run':run['nome'],'epoch':epoca,'class':9,'seed':42,'count':4}
        a=self.client.post('/api/generate',json=payload)
        b=self.client.post('/api/generate',json=payload)
        self.assertEqual(a.status_code,200,a.json)
        self.assertEqual(a.json['image'],b.json['image'])
        self.assertEqual(a.json['metadata']['epoca'],epoca)
        r=self.client.get('/api/evolution',query_string={'run':run['nome'],'epoch':epoca,'class':9})
        self.assertEqual(r.status_code,200,r.json)
        self.assertIn('fixas',r.json['origem'])

    def test_aliases_de_artefatos_e_dados_ausentes(self):
        with tempfile.TemporaryDirectory() as raiz:
            p=Path(raiz)/'artefatos/cgan/exemplo';p.mkdir(parents=True)
            (p/'config.json').write_text(json.dumps({'imagens_treino':50000}))
            (p/'losses.csv').write_text('epoch,loss_g,loss_d\n1,0.8,1.1\n')
            (p/'duracao.csv').write_text('epoch,duration\n1,15.2\n')
            info=ler_execucao(raiz,'exemplo')
            self.assertEqual(info['historico'][0],{'epoca':1,'perda_g':0.8,'perda_d':1.1,'segundos':15.2})
            self.assertEqual(info['checkpoints'],[])
            (p/'losses.csv').write_text('epoch,loss_g,loss_d\n1,inválido,1.1\n')
            self.assertTrue(ler_execucao(raiz,'exemplo')['avisos'])

    def test_html_limpo_e_ancoras_unicas(self):
        with tempfile.TemporaryDirectory() as raiz:
            p=Path(raiz)/'README.md';p.write_text('# Título\n\n## Mesmo\n\n## Mesmo\n\n<script>alert(1)</script>')
            doc=renderizar(p,raiz)
            self.assertEqual(len({s['id'] for s in doc['secoes']}),3)
            self.assertNotIn('<script>',doc['html'])

    def test_guia_e_figuras_locais(self):
        import html
        import re
        guia = self.client.get('/api/document?id=conteudo/guia.md')
        self.assertEqual(guia.status_code, 200)
        self.assertIn('doc=docs/apostila_educativa.tex', guia.json['html'])
        apostila = self.client.get('/api/document?id=docs/apostila_educativa.tex').json
        figuras = re.findall(r'<img src="([^"]+)"', apostila['html'])
        self.assertTrue(figuras)
        for src in figuras:
            resposta = self.client.get(html.unescape(src))
            self.assertEqual(resposta.status_code, 200, src)
            self.assertEqual(resposta.mimetype, 'image/png')
            resposta.close()


if __name__=='__main__':unittest.main()
