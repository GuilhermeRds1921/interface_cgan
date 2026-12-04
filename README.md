# cGAN Lab — mini laboratório local

Laboratório independente, com os requisitos de [lab.md](lab.md). Dados, notebooks, documentação e pesos são lidos desta pasta; o repositório `gan-fashion-mnist` não precisa estar ao lado.
Frontend: React + TypeScript + Tailwind. Backend: Flask + PyTorch, com inferência em CPU.

## Instalar e executar

Na pasta `interface_cgan`, com Python 3.11+ e Node.js 20+:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Se o ambiente já existir, execute apenas a ativação. Depois:

```bash
python3 -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend run build
python -m backend.api
```

Abra **http://127.0.0.1:5001**. O Flask serve a interface compilada e a API no mesmo endereço. Ctrl+C encerra o servidor. Para mudar a porta: `CGAN_PORT=5002 python -m backend.api`.

Para desenvolver o frontend com atualização automática, mantenha o backend em outro terminal:

```bash
npm --prefix frontend run dev
```

Abra http://127.0.0.1:5173. O Vite encaminha `/api` ao backend na porta 5001.
Não use `npm` na raiz para iniciar esta interface: ela tem seu próprio `package.json`.

Também é possível iniciar com `python api.py`. Os caminhos do backend são relativos aos arquivos do projeto, não ao diretório do terminal. A pasta pode ser movida novamente; ambientes virtuais devem ser recriados se forem movidos.

## Notebooks e novos treinamentos

```bash
python -m pip install -r requirements-notebooks.txt
python -m jupyter lab notebooks
```

Execute os notebooks 01, 02 e 03 em ordem. O padrão `verificacao_cgan_local` usa 200 imagens e duas épocas para verificar funcionamento. Depois da primeira execução, escolha um nome novo ou configure a retomada antes de executar o notebook 02 novamente. Para treino completo, use `TESTE_RAPIDO=False`, escolha um novo nome e defina o número de épocas. No notebook 03, informe o mesmo nome. Veja o [guia dos notebooks](notebooks/README.md).

Os novos resultados são gravados em `artefatos/cgan/` e `checkpoints/cgan/` deste laboratório. Clique em **Atualizar artefatos** na interface para carregá-los. A geração usa classe, ruído e checkpoint; a comparação temporal mantém a classe e os ruídos fixos.

## Percurso de uso

1. **Apostila:** escolha um `.tex` ou `.md`. O índice lateral é gerado pelos títulos. A busca no topo pesquisa documentos; o guia inclui links para os módulos. O botão Fonte original permite consultar o arquivo integral.
2. **Dataset:** filtre a categoria e observe exemplos reais. A aplicação lê a base local e não faz download automático. Se ausente, execute `python3 preparacao_dados.py`.
3. **Arquitetura:** veja embeddings, concatenação, dimensões e papéis das duas redes.
4. **Treinamento / Métricas:** selecione a execução e confira configuração, perdas e duração. Não é presumida uma data de treinamento quando ela não foi registrada.
5. **Evolução:** selecione categoria e época no controle temporal. Imagens e estatísticas mudam juntas. O comparativo mostra início, meio e último registro da mesma execução.
6. **Gerador:** selecione checkpoint, classe, semente e quantidade. A geração usa o modelo salvo. O resultado mantém a identificação exata dos parâmetros e pode ser baixado como PNG.
7. **Comparação de classes:** usa os mesmos ruídos para as dez categorias, isolando a condição.
8. **Painel final / Galeria / Checkpoints:** consulte painéis exportados, arquivos e épocas disponíveis.

Use Atualizar artefatos após novas exportações dos notebooks. O carregamento dos modelos considera a modificação do arquivo para não reutilizar uma versão antiga do cache.

## Artefatos aceitos

As pastas são descobertas em `artefatos/cgan/<execucao>/` e `checkpoints/cgan/<execucao>/`. Uma pasta com registros, mas sem pesos, continua disponível para análise; a geração informa a falta do checkpoint.

| Informação | Formato dos notebooks | Nome alternativo de lab.md |
|---|---|---|
| Configuração | `configuracao.json` | `config.json` |
| Perdas e duração | `historico.csv` | `losses.csv` e `duracao.csv` |
| Painéis | `epoca_000.png` | `painel_epoca_01.png` |
| Gerador por época | `gerador_000.pt` | `gerador_epoca_01.pt` |
| Amostras fixas | `amostras_000.pt` | opcional |

O histórico aceita `epoca`/`epoch`, `perda_g`/`loss_g`/`generator_loss`, `perda_d`/`loss_d`/`discriminator_loss` e `segundos`/`duration`/`seconds`/`duracao`. Arquivos faltantes ou inválidos geram avisos; não são substituídos por resultados fictícios. Os gráficos são desenhados a partir do CSV, sem depender de `grafico.png` ou `perdas.png`.

O checkpoint deve conter `arquitetura="cgan_conv_v1"`, `epoca`, `config` e `gerador`, como os notebooks exportam. Apenas renomear um modelo de outra arquitetura não o torna compatível. `ultimo.pt` é o estado de retomada dos notebooks; a interface utiliza os arquivos de gerador por época e não treina.

Se todos os momentos tiverem tensores `amostras_*`, a evolução usa as amostras fixas exportadas. Se algum estiver ausente, usa a semente 42 na reconstituição de **todos** os momentos, carregando seus respectivos geradores. A origem é indicada abaixo das imagens. Sem o checkpoint necessário, exibe um aviso. Assim, não mistura entradas aleatórias de dois procedimentos numa mesma comparação.

## Documentação e conversão

O leitor indexa README, lab.md, README dos notebooks, documentos em `docs/` e conteúdos educativos em `conteudo/`. Markdown é convertido em HTML, com índice e links. LaTeX é convertido em uma leitura HTML de seu conteúdo, com títulos, parágrafos, comandos de exemplo e figuras da macro usada na apostila. Isso **não é um compilador LaTeX**: diagramação de impressão, fórmulas complexas, tabelas e macros personalizadas podem diferir do PDF. O fonte original fica acessível. A conversão não executa comandos do documento.

## Organização

- `api.py`: atalho de inicialização.
- `backend/api.py`: endpoints e servidor local; também serve o frontend compilado.
- `backend/artefatos.py`: descoberta de execuções e adaptação de formatos.
- `backend/documentos.py`: leitura, busca, índice e conversão da documentação.
- `backend/modelos.py`: arquitetura compatível com os notebooks.
- `backend/servicos.py`: carregamento do gerador, inferência e exportação PNG.
- `dados.py` e `preparacao_dados.py`: download, divisão estratificada e conferência da base.
- `notebooks/`: código didático da GAN condicional, treinamento e evolução.
- `data/FashionMNIST/raw/`: arquivos locais da base, no formato esperado pelo Torchvision.
- `checkpoints/cgan/`: pesos por época, amostras fixas e estado para retomar o treino.
- `artefatos/`: históricos, configurações e imagens exportadas.
- `docs/`: apostila e relatórios oficiais em `.tex`; arquivos `.md` apoiam a organização.
- `frontend/src/`: páginas, controles, gráficos e tema responsivo.
- `conteudo/guia.md`: leitura introdutória com links para os módulos.
- `tests/` e `frontend/e2e/`: testes Python e de navegador.

## Verificações

```bash
python3 -m unittest discover -s tests -v
```

Para os testes de navegador, inicie o servidor com o frontend compilado. Em outro terminal:

```bash
cd frontend
npx playwright install chromium
npx playwright test
```

Opcionalmente, `CHROMIUM_PATH` aponta para um Chromium já instalado e `CGAN_TEST_URL` muda o endereço do servidor. Os testes de integração com geração precisam de checkpoints condicionais; a navegação completa também utiliza o dataset local. Os testes de artefatos ausentes usam diretórios temporários.

## Estado dos resultados

As execuções disponíveis no desenvolvimento são testes curtos com 200 imagens. A interface as identifica como **TESTE CURTO**. Não se afirma que essas imagens comprovam qualidade aprendida. A geração por categoria é funcional, mas sua fidelidade visual depende do treinamento. Não houve treinamento adicional nesta implementação. Os checkpoints e históricos `verificacao_cgan_continua` e `verificacao_cgan_notebook` foram copiados do projeto de origem. Os arquivos de dados foram organizados em `data/FashionMNIST/raw/`. Os notebooks receberam ajustes de caminho e de nome padrão de execução, mantendo a arquitetura e o procedimento de treinamento.

As figuras antigas em `artefatos/sprint2_*` e os relatórios `docs/Sprint*.tex` documentam as etapas anteriores, com uma GAN incondicional e a antiga interface Streamlit. São registros históricos; os comandos atuais estão neste README e na apostila. A interface atual utiliza exclusivamente pesos condicionais `cgan_conv_v1`.

Ao transferir esta pasta para outra máquina, leve também `data/`, `checkpoints/` e `artefatos/cgan/`: eles ficam fora do Git. Se não levar a base, `python preparacao_dados.py` a baixa novamente. Sem os checkpoints, será necessário transferi-los ou gerar uma nova execução pelo notebook 02. Instale novamente as dependências Python e execute `npm --prefix frontend ci` e `npm --prefix frontend run build`. Não copie `.venv` nem `node_modules` entre máquinas.

## Demonstração incluída no repositório público

O clone inclui a execução `noturna_lote64`, com histórico, painéis e amostras até a época 100, estado de retomada e geradores das épocas 0, 1, 2, 3, 50, 99 e 100. A interface pode gerar imagens imediatamente após a instalação e o build. Para explorar também os exemplos **reais** da base, execute `python preparacao_dados.py` uma vez. Os demais experimentos permanecem no acervo local.
