# Organização do laboratório independente

Este registro apoia a continuidade do desenvolvimento entre chats. Os relatórios acadêmicos oficiais permanecem em `Sprint1.tex`, `Sprint2.tex` e `Sprint3.tex`.

## Estrutura e caminhos

O laboratório foi separado de `gan-fashion-mnist`. A API, os modelos condicionais e os serviços ficam em `backend/`; a interface React permanece em `frontend/`. O comando `python api.py` inicia o mesmo servidor que `python -m backend.api`.

O backend calcula a raiz a partir do próprio arquivo. Os três notebooks identificam a pasta que contém `backend/modelos.py` e `notebooks/`. Ambos utilizam os mesmos diretórios locais de dados, artefatos e checkpoints.

Foram transferidos os scripts de preparação, requisitos dos notebooks, especificação `lab.md`, artefatos e pesos condicionais. Os documentos e notebooks já copiados foram mantidos, com ajustes nos caminhos e nas orientações de uso. A apostila foi atualizada para descrever a interface condicional atual; os relatórios das sprints preservam o histórico anterior.

Os oito arquivos antes em `raw/` agora ficam em `data/FashionMNIST/raw/`. Os 18 arquivos de checkpoints condicionais e os 52 arquivos de artefatos foram conferidos por SHA-256 com a origem, assim como os oito arquivos de dados.

## Verificação realizada

- Build do frontend e conferência das dependências Python concluídos.
- 13 testes Python passaram: API, documentos, figuras, validação de entradas, inferência reproduzível e compatibilidade dos modelos com os notebooks.
- Quatro testes de navegador passaram: evolução, geração, comparação entre classes, leitura e busca, dataset, métricas, resultados, tablet e ausência de execuções.
- Os três notebooks foram executados em uma cópia temporária independente, com CPU e a configuração de teste de duas épocas e 200 imagens. A API reconheceu os resultados exportados, gerou imagens e consultou a evolução nas épocas 0, 1 e 2. Essa cópia temporária foi removida; os resultados transferidos não foram sobrescritos.

## Estado das evidências

As duas execuções transferidas, `verificacao_cgan_continua` e `verificacao_cgan_notebook`, contêm testes curtos até a época 3, com 200 imagens. Elas comprovam o funcionamento do fluxo, não qualidade visual de um treinamento completo. O nome padrão para uma nova execução dos notebooks é `verificacao_cgan_local`.

Os próximos treinamentos devem usar novos nomes ou a retomada explícita. Depois da exportação, o botão Atualizar artefatos disponibiliza os resultados no laboratório. Ao transferir o projeto, inclua dados, checkpoints e artefatos condicionais, que estão ignorados pelo Git.
