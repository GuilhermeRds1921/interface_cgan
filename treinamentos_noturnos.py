"""Fila local de experimentos usando o código do notebook 02."""
import os
import json
import time
import shutil
import traceback
import argparse
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
FIM = datetime(2026, 11, 16, 13, tzinfo=ZoneInfo('America/Sao_Paulo')).timestamp()
REGISTROS = ROOT / 'artefatos' / 'campanha_20261116'


class Encerrar(Exception):
    pass


def verificar():
    if time.time() >= FIM:
        raise Encerrar('Horário limite atingido')
    if shutil.disk_usage(ROOT).free < 1500 * 1024**2:
        raise Encerrar('Reserva de 1,5 GB de espaço livre atingida')


def documentar(eventos):
    REGISTROS.mkdir(parents=True, exist_ok=True)
    (REGISTROS / 'eventos.json').write_text(json.dumps(eventos, ensure_ascii=False, indent=2))
    texto = '# Treinamentos de 16/11/2026\n\nRegistro automático de execução; os relatórios oficiais permanecem em LaTeX.\n\n'
    texto += 'Arquitetura cgan_conv_v1; 50.000 imagens; divisão estratificada fixa. As comparações temporais usam ruídos e classes fixos. Perdas não medem acurácia nem garantem fidelidade visual.\n\n'
    texto += '| Execução | Épocas salvas | Lote | Taxa | Semente | Última perda G | Última perda D |\n|---|---:|---:|---:|---:|---:|---:|\n'
    for pasta in sorted((ROOT/'artefatos/cgan').glob('noturna_*')):
        import csv
        cfg = pasta/'configuracao.json'
        hist = pasta/'historico.csv'
        if not cfg.exists():
            continue
        config = json.loads(cfg.read_text())
        linhas = list(csv.DictReader(hist.read_text().splitlines())) if hist.exists() else []
        ultimo = linhas[-1] if linhas else {}
        texto += f"| {pasta.name} | {ultimo.get('epoca', 0)} | {config['batch_size']} | {config['lr']} | {config['semente']} | {ultimo.get('perda_g', '')} | {ultimo.get('perda_d', '')} |\n"
    texto += '\n## Eventos\n\n' + '\n'.join(f"- {e['hora']}: {e['mensagem']}" for e in eventos)
    texto += '\n\n## Uso na interface\n\nClique em Atualizar artefatos, escolha uma execução noturna e selecione a época. Compare inicialmente a mesma semente e classe. Os arquivos gerador_NNN.pt permitem inferência; ultimo.pt permite retomada. Uma etapa interrompida preserva as épocas já concluídas. Nenhuma avaliação visual automática é apresentada como aprovação da qualidade.\n'
    (ROOT/'docs/treinamentos_noturnos.md').write_text(texto)


def main():
    global FIM
    parser = argparse.ArgumentParser()
    parser.add_argument('--retomar-ate-100', action='store_true',
                        help='Retoma os checkpoints existentes até 100 épocas, sem o limite antigo de horário.')
    args = parser.parse_args()
    if args.retomar_ate_100:
        FIM = float('inf')
    os.chdir(ROOT)
    os.environ['MPLBACKEND'] = 'Agg'
    REGISTROS.mkdir(parents=True, exist_ok=True)
    import fcntl
    lock = (REGISTROS/'fila.lock').open('w')
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    origem = ROOT/'notebooks/02_treinar_gan_condicional.ipynb'
    snapshot = REGISTROS/'notebook_treinamento.ipynb'
    if not snapshot.exists():
        shutil.copy2(origem, snapshot)
    celulas = [ ''.join(c['source']) for c in json.loads(snapshot.read_text())['cells'] if c['cell_type']=='code']
    eventos_path = REGISTROS/'eventos.json'
    eventos = json.loads(eventos_path.read_text()) if eventos_path.exists() else []
    def evento(msg):
        eventos.append(dict(hora=datetime.now(ZoneInfo('America/Sao_Paulo')).isoformat(), mensagem=msg))
        print(eventos[-1], flush=True)
        documentar(eventos)
    # Alterar um fator por vez em relação à configuração base.
    variantes = [('base',128,0.0002,42), ('lote64',64,0.0002,42),
                 ('lr0001',128,0.0001,42), ('lr0004',128,0.0004,42),
                 ('semente123',128,0.0002,123), ('lote256',256,0.0002,42)]
    etapas = [100] if args.retomar_ate_100 else [10,20,40,60,100]
    if args.retomar_ate_100:
        faltantes = [nome for nome, *_ in variantes if not (ROOT/'checkpoints/cgan'/('noturna_'+nome)/'ultimo.pt').exists()]
        if faltantes:
            raise RuntimeError(f'Checkpoints ausentes para retomada: {faltantes}')
    plano = 'plano_retomada.json' if args.retomar_ate_100 else 'plano.json'
    (REGISTROS/plano).write_text(json.dumps(dict(limite=None if args.retomar_ate_100 else '2026-11-16T13:00:00-03:00', etapas=etapas, variantes=variantes), indent=2))
    evento('Retomada autorizada até 100 épocas; limite antigo de horário removido.' if args.retomar_ate_100 else 'Fila iniciada; treinamento existente do usuário preservado.')
    try:
        for total in etapas:
            for nome,lote,lr,semente in variantes:
                verificar()
                nome = 'noturna_'+nome
                ck = ROOT/'checkpoints/cgan'/nome/'ultimo.pt'
                import torch
                if ck.exists() and torch.load(ck,map_location='cpu',weights_only=True)['epoca'] >= total:
                    continue
                evento(f'{nome}: iniciar/retomar até {total} épocas; lote={lote}, lr={lr}, semente={semente}.')
                contexto = {'__name__':'__main__', 'verificar_limite':verificar, 'registrar_progresso':lambda: documentar(eventos)}
                try:
                    for codigo in celulas:
                        if 'RAIZ = next(' in codigo:
                            codigo = codigo.replace('SEMENTE = 42', f'SEMENTE = {semente}')
                        if 'TESTE_RAPIDO =' in codigo and 'BATCH_SIZE =' in codigo:
                            import re
                            codigo = re.sub(r'^TESTE_RAPIDO = .*$', 'TESTE_RAPIDO = False',codigo,flags=re.M)
                            codigo = re.sub(r'^NOME_EXECUCAO = .*$', f'NOME_EXECUCAO = {nome!r}',codigo,flags=re.M)
                            codigo = re.sub(r'^EPOCAS = .*$',f'EPOCAS = {total}',codigo,flags=re.M)
                            codigo = re.sub(r'^BATCH_SIZE = .*$',f'BATCH_SIZE = {lote}',codigo,flags=re.M)
                            codigo = re.sub(r'^RETOMAR = .*$',f'RETOMAR = {ck.exists()}',codigo,flags=re.M)
                            codigo += f"\nconfig['lr'] = {lr}\n"
                        codigo = codigo.replace('for lote, (imagens, classes) in enumerate(loader, 1):', 'for lote, (imagens, classes) in enumerate(loader, 1):\n        verificar_limite()')
                        codigo = codigo.replace('    registrar_epoca(epoca)\n', '    registrar_epoca(epoca)\n    registrar_progresso()\n')
                        exec(compile(codigo, str(snapshot), 'exec'), contexto)
                    evento(f'{nome}: etapa de {total} épocas concluída.')
                except Encerrar:
                    raise
                except Exception:
                    evento(f'{nome}: falha; conferir log. {traceback.format_exc()}')
                finally:
                    contexto.clear()
                    import gc
                    gc.collect()
    except Encerrar as erro:
        evento(str(erro) + '; última época concluída preservada.')
    finally:
        evento('Fila encerrada. Resultados disponíveis na interface.')


if __name__ == '__main__':
    main()
