# Treinamentos de 16/11/2026

Registro automático de execução; os relatórios oficiais permanecem em LaTeX.

Arquitetura cgan_conv_v1; 50.000 imagens; divisão estratificada fixa. As comparações temporais usam ruídos e classes fixos. Perdas não medem acurácia nem garantem fidelidade visual.

| Execução | Épocas salvas | Lote | Taxa | Semente | Última perda G | Última perda D |
|---|---:|---:|---:|---:|---:|---:|
| noturna_base | 100 | 128 | 0.0002 | 42 | 1.0437774766921997 | 1.1775392951202392 |
| noturna_lote256 | 60 | 256 | 0.0002 | 42 | 0.8109859976196289 | 1.323442402420044 |
| noturna_lote64 | 100 | 64 | 0.0002 | 42 | 1.1971821982955932 | 1.1181249625396728 |
| noturna_lr0001 | 100 | 128 | 0.0001 | 42 | 0.8640405332565307 | 1.2688314752197265 |
| noturna_lr0004 | 95 | 128 | 0.0004 | 42 | 1.1548971267318726 | 1.1561647847366332 |
| noturna_semente123 | 60 | 128 | 0.0002 | 123 | 0.9325704721832275 | 1.239580376663208 |

## Eventos

- 2026-11-16T00:03:07.311839-03:00: Fila iniciada; treinamento existente do usuário preservado.
- 2026-11-16T00:03:10.571805-03:00: noturna_base: iniciar/retomar até 10 épocas; lote=128, lr=0.0002, semente=42.
- 2026-11-16T00:33:17.730978-03:00: noturna_base: etapa de 10 épocas concluída.
- 2026-11-16T00:33:17.970092-03:00: noturna_lote64: iniciar/retomar até 10 épocas; lote=64, lr=0.0002, semente=42.
- 2026-11-16T00:53:18.329108-03:00: noturna_lote64: etapa de 10 épocas concluída.
- 2026-11-16T00:53:18.471920-03:00: noturna_lr0001: iniciar/retomar até 10 épocas; lote=128, lr=0.0001, semente=42.
- 2026-11-16T01:13:53.506788-03:00: noturna_lr0001: etapa de 10 épocas concluída.
- 2026-11-16T01:13:53.650221-03:00: noturna_lr0004: iniciar/retomar até 10 épocas; lote=128, lr=0.0004, semente=42.
- 2026-11-16T01:34:24.148900-03:00: noturna_lr0004: etapa de 10 épocas concluída.
- 2026-11-16T01:34:24.292486-03:00: noturna_semente123: iniciar/retomar até 10 épocas; lote=128, lr=0.0002, semente=123.
- 2026-11-16T01:54:45.162860-03:00: noturna_semente123: etapa de 10 épocas concluída.
- 2026-11-16T01:54:45.306021-03:00: noturna_lote256: iniciar/retomar até 10 épocas; lote=256, lr=0.0002, semente=42.
- 2026-11-16T02:14:23.276856-03:00: noturna_lote256: etapa de 10 épocas concluída.
- 2026-11-16T02:14:23.427225-03:00: noturna_base: iniciar/retomar até 20 épocas; lote=128, lr=0.0002, semente=42.
- 2026-11-16T02:34:16.945289-03:00: noturna_base: etapa de 20 épocas concluída.
- 2026-11-16T02:34:17.074048-03:00: noturna_lote64: iniciar/retomar até 20 épocas; lote=64, lr=0.0002, semente=42.
- 2026-11-16T02:54:01.484903-03:00: noturna_lote64: etapa de 20 épocas concluída.
- 2026-11-16T02:54:01.614015-03:00: noturna_lr0001: iniciar/retomar até 20 épocas; lote=128, lr=0.0001, semente=42.
- 2026-11-16T03:13:45.708660-03:00: noturna_lr0001: etapa de 20 épocas concluída.
- 2026-11-16T03:13:45.845045-03:00: noturna_lr0004: iniciar/retomar até 20 épocas; lote=128, lr=0.0004, semente=42.
- 2026-11-16T03:33:37.057689-03:00: noturna_lr0004: etapa de 20 épocas concluída.
- 2026-11-16T03:33:37.190324-03:00: noturna_semente123: iniciar/retomar até 20 épocas; lote=128, lr=0.0002, semente=123.
- 2026-11-16T03:53:24.978514-03:00: noturna_semente123: etapa de 20 épocas concluída.
- 2026-11-16T03:53:25.109615-03:00: noturna_lote256: iniciar/retomar até 20 épocas; lote=256, lr=0.0002, semente=42.
- 2026-11-16T04:13:31.371646-03:00: noturna_lote256: etapa de 20 épocas concluída.
- 2026-11-16T04:13:31.499404-03:00: noturna_base: iniciar/retomar até 40 épocas; lote=128, lr=0.0002, semente=42.
- 2026-11-16T04:53:13.077969-03:00: noturna_base: etapa de 40 épocas concluída.
- 2026-11-16T04:53:13.205121-03:00: noturna_lote64: iniciar/retomar até 40 épocas; lote=64, lr=0.0002, semente=42.
- 2026-11-16T05:32:34.642783-03:00: noturna_lote64: etapa de 40 épocas concluída.
- 2026-11-16T05:32:34.771466-03:00: noturna_lr0001: iniciar/retomar até 40 épocas; lote=128, lr=0.0001, semente=42.
- 2026-11-16T06:12:32.359784-03:00: noturna_lr0001: etapa de 40 épocas concluída.
- 2026-11-16T06:12:32.489801-03:00: noturna_lr0004: iniciar/retomar até 40 épocas; lote=128, lr=0.0004, semente=42.
- 2026-11-16T06:52:17.501800-03:00: noturna_lr0004: etapa de 40 épocas concluída.
- 2026-11-16T06:52:17.632878-03:00: noturna_semente123: iniciar/retomar até 40 épocas; lote=128, lr=0.0002, semente=123.
- 2026-11-16T07:31:51.170463-03:00: noturna_semente123: etapa de 40 épocas concluída.
- 2026-11-16T07:31:51.298740-03:00: noturna_lote256: iniciar/retomar até 40 épocas; lote=256, lr=0.0002, semente=42.
- 2026-11-16T08:12:39.282509-03:00: noturna_lote256: etapa de 40 épocas concluída.
- 2026-11-16T08:12:39.412871-03:00: noturna_base: iniciar/retomar até 60 épocas; lote=128, lr=0.0002, semente=42.
- 2026-11-16T08:52:30.082387-03:00: noturna_base: etapa de 60 épocas concluída.
- 2026-11-16T08:52:30.212443-03:00: noturna_lote64: iniciar/retomar até 60 épocas; lote=64, lr=0.0002, semente=42.
- 2026-11-16T09:31:54.766165-03:00: noturna_lote64: etapa de 60 épocas concluída.
- 2026-11-16T09:31:54.896281-03:00: noturna_lr0001: iniciar/retomar até 60 épocas; lote=128, lr=0.0001, semente=42.
- 2026-11-16T10:12:17.228619-03:00: noturna_lr0001: etapa de 60 épocas concluída.
- 2026-11-16T10:12:17.366877-03:00: noturna_lr0004: iniciar/retomar até 60 épocas; lote=128, lr=0.0004, semente=42.
- 2026-11-16T10:52:43.239315-03:00: noturna_lr0004: etapa de 60 épocas concluída.
- 2026-11-16T10:52:43.637706-03:00: noturna_semente123: iniciar/retomar até 60 épocas; lote=128, lr=0.0002, semente=123.
- 2026-11-16T11:33:13.860306-03:00: noturna_semente123: etapa de 60 épocas concluída.
- 2026-11-16T11:33:13.989804-03:00: noturna_lote256: iniciar/retomar até 60 épocas; lote=256, lr=0.0002, semente=42.
- 2026-11-16T12:14:53.113092-03:00: noturna_lote256: etapa de 60 épocas concluída.
- 2026-11-16T12:14:53.311557-03:00: noturna_base: iniciar/retomar até 100 épocas; lote=128, lr=0.0002, semente=42.
- 2026-11-16T13:00:00.415749-03:00: Horário limite atingido; última época concluída preservada.
- 2026-11-16T13:00:00.418134-03:00: Fila encerrada. Resultados disponíveis na interface.
- 2026-11-16T18:32:54.808273-03:00: Retomada autorizada até 100 épocas; limite antigo de horário removido.
- 2026-11-16T18:32:56.333061-03:00: noturna_base: iniciar/retomar até 100 épocas; lote=128, lr=0.0002, semente=42.
- 2026-11-16T19:09:48.593242-03:00: noturna_base: etapa de 100 épocas concluída.
- 2026-11-16T19:09:48.741304-03:00: noturna_lote64: iniciar/retomar até 100 épocas; lote=64, lr=0.0002, semente=42.
- 2026-11-16T20:33:29.239463-03:00: noturna_lote64: etapa de 100 épocas concluída.
- 2026-11-16T20:33:29.469575-03:00: noturna_lr0001: iniciar/retomar até 100 épocas; lote=128, lr=0.0001, semente=42.
- 2026-11-17T19:39:39.105748-03:00: noturna_lr0001: etapa de 100 épocas concluída.
- 2026-11-17T19:39:39.286109-03:00: noturna_lr0004: iniciar/retomar até 100 épocas; lote=128, lr=0.0004, semente=42.

## Uso na interface

Clique em Atualizar artefatos, escolha uma execução noturna e selecione a época. Compare inicialmente a mesma semente e classe. Os arquivos gerador_NNN.pt permitem inferência; ultimo.pt permite retomada. Uma etapa interrompida preserva as épocas já concluídas. Nenhuma avaliação visual automática é apresentada como aprovação da qualidade.
