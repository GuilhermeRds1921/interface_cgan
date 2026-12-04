"""Leitura de execuções e inferência; não executa treinamento nem escreve checkpoints."""
from dataclasses import dataclass
from pathlib import Path
from io import BytesIO
import json
import re

import numpy as np
from PIL import Image
import torch

from backend.modelos import DIM_RUIDO, GeradorCondicional

RAIZ = Path(__file__).resolve().parents[1]
CLASSES = ('Camiseta/Top', 'Calça', 'Pulôver', 'Vestido', 'Casaco',
           'Sandália', 'Camisa', 'Tênis', 'Bolsa', 'Bota')


@dataclass(frozen=True)
class Execucao:
    nome: str
    diretorio: Path
    epocas: tuple[int, ...]

    def checkpoint(self, epoca):
        if epoca not in self.epocas:
            raise ValueError('Época não disponível nesta execução.')
        return self.diretorio / f'gerador_{epoca:03d}.pt'


def listar_execucoes(raiz=RAIZ):
    base = Path(raiz) / 'checkpoints' / 'cgan'
    resultado = []
    if not base.is_dir():
        return resultado
    for pasta in sorted(base.iterdir()):
        if not pasta.is_dir() or pasta.is_symlink():
            continue
        epocas = tuple(sorted(int(p.stem.split('_')[1]) for p in pasta.glob('gerador_*.pt')
                              if re.fullmatch(r'gerador_\d{3,}\.pt', p.name)))
        if epocas:
            resultado.append(Execucao(pasta.name, pasta, epocas))
    return resultado


def carregar_gerador(caminho):
    """Carrega apenas checkpoints do formato condicional conhecido, sempre em CPU."""
    try:
        estado = torch.load(caminho, map_location='cpu', weights_only=True)
        if not isinstance(estado, dict) or estado.get('arquitetura') != 'cgan_conv_v1':
            raise ValueError('Este arquivo não é um checkpoint cgan_conv_v1 dos notebooks.')
        config = estado['config']
        if config.get('arquitetura') != 'cgan_conv_v1' or not isinstance(estado['epoca'], int):
            raise ValueError('Metadados do checkpoint incompatíveis.')
        modelo = GeradorCondicional()
        modelo.load_state_dict(estado['gerador'], strict=True)
        modelo.eval()
        return modelo, dict(config, epoca=estado['epoca'])
    except (KeyError, RuntimeError, TypeError) as erro:
        raise ValueError('Checkpoint incompleto ou incompatível com a GAN condicional.') from erro


def gerar(modelo, classe, semente, quantidade=16):
    if not isinstance(classe, int) or not 0 <= classe < len(CLASSES):
        raise ValueError('Escolha uma categoria entre 0 e 9.')
    if not isinstance(semente, int) or not 0 <= semente <= 2**32-1:
        raise ValueError('Semente deve ser um inteiro entre 0 e 4294967295.')
    if not isinstance(quantidade, int) or not 1 <= quantidade <= 64:
        raise ValueError('Escolha entre 1 e 64 imagens.')
    rng = torch.Generator().manual_seed(semente)
    ruido = torch.randn(quantidade, DIM_RUIDO, 1, 1, generator=rng)
    rotulos = torch.full((quantidade,), classe, dtype=torch.long)
    with torch.inference_mode():
        imagens = ((modelo(ruido, rotulos) + 1) / 2).clamp(0, 1)
    if not torch.isfinite(imagens).all():
        raise ValueError('O modelo produziu valores inválidos.')
    return imagens[:, 0].numpy()


def grade_png(imagens, colunas=4, escala=6):
    imagens = np.asarray(imagens)
    if imagens.ndim != 3 or imagens.shape[1:] != (28, 28) or len(imagens) == 0:
        raise ValueError('Esperadas imagens de 28 × 28 pixels.')
    colunas = min(colunas, len(imagens))
    linhas = (len(imagens) + colunas - 1) // colunas
    grade = Image.new('L', (colunas * 30, linhas * 30), color=24)
    for i, imagem in enumerate(imagens):
        pequena = Image.fromarray((np.clip(imagem, 0, 1) * 255).round().astype('uint8'))
        grade.paste(pequena, ((i % colunas)*30+1, (i // colunas)*30+1))
    grade = grade.resize((grade.width*escala, grade.height*escala), Image.Resampling.NEAREST)
    saida = BytesIO()
    grade.save(saida, format='PNG')
    return saida.getvalue()
