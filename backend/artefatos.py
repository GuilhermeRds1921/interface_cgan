"""Adapta os nomes propostos em lab.md e os arquivos reais dos notebooks."""
from pathlib import Path
from datetime import datetime
import csv
from io import StringIO
import json
import math
import re

PADRAO_MODELO = re.compile(r'gerador_(?:epoca_)?(\d+)\.pt$')
PADRAO_PAINEL = re.compile(r'(?:painel_)?epoca_(\d+)\.png$')


def arquivos_por_epoca(pasta, padrao):
    return {int(m[1]): p for p in sorted(pasta.glob('*')) if (m := padrao.fullmatch(p.name))}


def pasta_execucao(raiz, categoria, nome):
    if not re.fullmatch(r'[\w-]+', nome):
        raise ValueError('Nome de execução inválido.')
    base = (Path(raiz) / categoria / 'cgan').resolve()
    pasta = (base / nome).resolve()
    if pasta.parent != base:
        raise ValueError('Caminho de execução inválido.')
    return pasta


def numero(valor):
    if valor is None or valor == '':
        return None
    valor = float(valor)
    return valor if math.isfinite(valor) else None


def ler_execucao(raiz, nome):
    pasta = pasta_execucao(raiz, 'artefatos', nome)
    modelos = pasta_execucao(raiz, 'checkpoints', nome)
    if not pasta.exists() and not modelos.exists():
        raise FileNotFoundError('Execução não encontrada.')
    config, avisos, origem_config = {}, [], None
    for arquivo in ('configuracao.json', 'config.json'):
        caminho = pasta / arquivo
        if caminho.exists():
            try:
                config = json.loads(caminho.read_text())
                if not isinstance(config, dict):
                    raise ValueError('esperado objeto JSON')
                origem_config = arquivo
            except (ValueError, OSError) as erro:
                avisos.append(f'Configuração indisponível: {erro}')
                config = {}
            break
    historico = {}
    for arquivo in ('historico.csv', 'losses.csv', 'duracao.csv'):
        caminho = pasta / arquivo
        if not caminho.exists():
            continue
        try:
            for row in csv.DictReader(StringIO(caminho.read_text(encoding='utf-8'))):
                epoca = int(row.get('epoca', row.get('epoch', -1)))
                if epoca < 0:
                    raise ValueError('época inválida')
                item = historico.setdefault(epoca, {'epoca': epoca})
                for destino, aliases in {'perda_g': ('perda_g', 'loss_g', 'generator_loss'),
                                         'perda_d': ('perda_d', 'loss_d', 'discriminator_loss'),
                                         'segundos': ('segundos', 'duration', 'seconds', 'duracao')}.items():
                    for coluna in aliases:
                        if coluna in row:
                            item[destino] = numero(row[coluna])
                            break
        except (OSError, ValueError, TypeError) as erro:
            avisos.append(f'{arquivo}: {erro}')
    checkpoints = arquivos_por_epoca(modelos, PADRAO_MODELO)
    paineis = arquivos_por_epoca(pasta, PADRAO_PAINEL)
    if not config:
        avisos.append('Configuração não encontrada; os parâmetros não serão presumidos.')
    if not historico:
        avisos.append('Histórico de treinamento não encontrado.')
    return dict(nome=nome, config=config, origem_config=origem_config,
                historico=[historico[k] for k in sorted(historico)],
                checkpoints=[dict(epoca=e, arquivo=p.name, bytes=p.stat().st_size,
                                  modificado=datetime.fromtimestamp(p.stat().st_mtime).astimezone().isoformat()) for e,p in checkpoints.items()],
                paineis=[dict(epoca=e, arquivo=p.name, url=f'/api/runs/{nome}/panels/{e}') for e,p in paineis.items()],
                epocas=sorted(set(historico) | set(checkpoints) | set(paineis)), avisos=avisos)


def listar(raiz):
    nomes = set()
    for tipo in ('artefatos', 'checkpoints'):
        pasta = Path(raiz) / tipo / 'cgan'
        if pasta.exists():
            nomes.update(p.name for p in pasta.iterdir() if p.is_dir() and re.fullmatch(r'[\w-]+',p.name))
    resultado = []
    for nome in sorted(nomes):
        try:
            resultado.append(ler_execucao(raiz,nome))
        except (ValueError, OSError):
            continue
    return resultado
