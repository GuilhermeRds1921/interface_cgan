# Fluxogramas do laboratório condicional

Conferidos com notebooks, backend, interface e documentação em 17/11/2026. Os relatórios das primeiras sprints descrevem a GAN incondicional anterior; estes diagramas representam a implementação condicional atual.

## Arquivos para os slides

- `figuras/fluxograma_projeto.png`: visão geral, 3200 × 1800 pixels, proporção 16:9.
- `figuras/fluxograma_treinamento.png`: ciclo de treinamento, na mesma proporção.
- As versões `.svg` podem ser ampliadas sem perda de qualidade; as `.pdf` permitem impressão.
- Fonte editável: `../scripts/gerar_fluxogramas.py`. Execute com `python scripts/gerar_fluxogramas.py` no ambiente do laboratório.

## Visão geral editável

```mermaid
flowchart TD
    A["Fashion-MNIST: imagens 28 × 28 e 10 classes"] --> B["Notebook 01: preparação e normalização para −1 a 1"]
    B --> C["50.000 imagens de treino + rótulos"]
    B --> R["Reservados: 10.000 de validação e 10.000 de teste"]
    C --> D["Configurar execução: lote, taxa de aprendizado, semente e épocas"]
    D --> E["Notebook 02: treinar cGAN; G recebe ruído + classe; D recebe imagem + classe"]
    E --> F["Salvar por época: pesos, amostras fixas, painéis, perdas e duração"]
    F --> G["Notebook 03: comparar épocas e gerar por categoria"]
    F --> H["API Flask + PyTorch: ler registros e carregar gerador escolhido"]
    U["Usuário: execução, época, classe, semente e quantidade"] --> H
    H --> I["Interface React: evolução, métricas, comparação e geração PNG"]
    A --> J["Dataset Explorer: exemplos reais e contagem de classes"]
    J --> I
    F -->|Evidências para redação pelos autores| K["Apostila e relatórios em LaTeX"]
    K --> L["Leitor: HTML, índice, busca e acesso ao fonte"]
    M["Guias e registros Markdown"] --> L
    L --> I
```

## Ciclo de treinamento editável

```mermaid
flowchart TD
    A["Definir configuração e nome da execução"] --> B{"Retomar?"}
    B -->|Sim| C["Carregar ultimo.pt: G, D, otimizadores, época, histórico e estados aleatórios"]
    B -->|Não| D["Inicializar redes; fixar ruídos e classes; salvar painel da época 0"]
    C --> E{"Restam épocas?"}
    D --> E
    E -->|Sim| F["Obter lote de imagens reais x e classes y"]
    F --> G["Amostrar ruído z e gerar imagens G(z,y)"]
    G --> H["Atualizar D: distinguir pares reais e gerados, ambos com a classe"]
    H --> I["Congelar parâmetros de D; atualizar G pelo sinal de D; liberar D"]
    I --> J{"Restam lotes?"}
    J -->|Sim| F
    J -->|Não| K["Salvar estado completo, gerador por época, amostras, painel e histórico"]
    K --> E
    E -->|Não| L["Consultar resultados e utilizar modelos salvos"]
```

## Relação com o código

| Etapa | Código | Função |
|---|---|---|
| Dados | Notebook 01, `dados.py`, `preparacao_dados.py` | Divisão estratificada, normalização, rótulos e exemplos reais |
| Aprendizado | Notebook 02 | Treinamento alternado com Adam e BCEWithLogitsLoss |
| Experimentos | `treinamentos_noturnos.py` | Executa uma cópia do código do notebook com variações de lote, taxa e semente |
| Evolução | Notebook 03 | Compara início, momento intermediário e final; gera por categoria |
| Registros | `backend/artefatos.py` | Lê `artefatos/cgan/<execução>/` e `checkpoints/cgan/<execução>/` |
| Inferência | `backend/modelos.py`, `backend/servicos.py`, `backend/api.py` | Carrega pesos, recebe classe e semente e produz PNG |
| Interface | `frontend/src/main.tsx` | Dados, arquitetura, perdas, duração, evolução, checkpoints, geração e galeria |
| Material educativo | `backend/documentos.py`, `docs/`, `conteudo/` | Leitura de LaTeX/Markdown em HTML com índice e busca |

## Observações para a explicação

- A classe participa das duas redes. A semente determina o ruído, não a categoria.
- Validação e teste estão reservados. Não há cálculo de acurácia ou de qualidade visual nesses conjuntos no fluxo atual.
- A interface executa inferência e lê registros; o treinamento ocorre nos notebooks ou na fila automatizada.
- `ultimo.pt` permite retomar o treinamento. `gerador_NNN.pt` permite gerar imagens de uma época escolhida.
- A comparação temporal conserva classe e ruído. A interface usa amostras salvas ou reconstitui a sequência com semente fixa, quando necessário.
- A seleção `noturna_lote64`, época 100, foi visual para a apresentação; não é uma classificação automática pela menor perda.
- A apostila e os relatórios são redigidos pelos autores a partir das evidências. Os relatórios oficiais são `.tex`; Markdown também apoia a organização do desenvolvimento.

## Sugestão de fala

“Primeiro preparamos as imagens e os rótulos do Fashion-MNIST. Depois treinamos duas redes condicionadas pela categoria: o gerador cria imagens e o discriminador fornece o sinal para aprimorá-las. A cada época salvamos os modelos, as perdas e imagens com entradas fixas para acompanhar a evolução. Esses arquivos alimentam os notebooks de análise e a interface, onde escolhemos um modelo já treinado para gerar imagens e comparar resultados. As evidências também apoiam a apostila e os relatórios do projeto.”
