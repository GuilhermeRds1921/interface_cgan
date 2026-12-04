# Mini Laboratório de GANs Condicionais (Fashion-MNIST)

## Visão Geral

Este projeto não deve ser tratado apenas como uma interface para geração de imagens por uma GAN.

O objetivo é construir uma plataforma educacional e analítica para estudo de Redes Gerativas Adversariais Condicionais (Conditional GANs), integrando:

- Documentação técnica em LaTeX e Markdown.
- Exploração do dataset Fashion-MNIST.
- Visualização da arquitetura da cGAN.
- Acompanhamento do treinamento.
- Visualização da evolução temporal do aprendizado.
- Geração interativa de imagens condicionadas por classe.
- Análise dos resultados obtidos.

A plataforma deve funcionar como um pequeno laboratório virtual de aprendizado sobre GANs.

---

# Objetivos

A interface deve permitir que o usuário:

1. Leia a apostila dentro da própria plataforma.
2. Navegue pelos conceitos teóricos.
3. Entenda o funcionamento da arquitetura da cGAN.
4. Explore o dataset Fashion-MNIST.
5. Visualize métricas de treinamento.
6. Compare a evolução do aprendizado ao longo das épocas.
7. Gere exemplos condicionados por classe.
8. Explique visualmente o processo de geração adversarial.

---

# Filosofia do Projeto

A plataforma NÃO é um produto de geração de imagens.

Ela é uma ferramenta de:

- ensino;
- demonstração;
- análise;
- documentação.

A prioridade é a clareza visual e acadêmica.

A interface deve parecer uma mistura de:

- ReadTheDocs
- TensorBoard
- Jupyter Notebook
- Dashboard de Machine Learning

---

# Estrutura Esperada

## Sidebar principal

A aplicação deve possuir uma sidebar fixa para navegação.

Estrutura sugerida:

```text
📖 Apostila

    Introdução
    Redes Neurais
    GANs
    cGANs
    Fashion-MNIST
    Implementação
    Resultados
    Conclusões

🧠 Exploração

    Dataset
    Arquitetura
    Treinamento
    Evolução
    Métricas

🎨 Geração

    Gerador Condicional
    Comparação de Classes

📊 Resultados

    Painel Final
    Checkpoints
    Galeria
```

---

# Módulo 1 - Leitor da Apostila

## Objetivo

Permitir leitura dos arquivos da documentação dentro da plataforma.

## Arquivos suportados

```text
.tex
.md
```

## Requisitos

A interface deve:

- Ler arquivos Markdown.
- Ler arquivos LaTeX.
- Converter para HTML navegável.
- Gerar índice automaticamente.
- Criar navegação por títulos.

Exemplo:

```text
Introdução
 ├─ Motivação
 ├─ Objetivos
 └─ Estrutura
```

Os títulos da apostila devem gerar automaticamente a navegação lateral.

---

## Funcionalidades importantes

### Busca

Campo de pesquisa:

```text
Pesquisar na documentação...
```

Buscar em todos os arquivos:

```text
.tex
.md
```

---

### Navegação por âncora

Ao clicar em um tópico:

```text
GANs
```

a visualização deve ir para a respectiva seção.

---

### Links internos

A documentação poderá referenciar páginas do sistema.

Exemplo:

```text
Ver arquitetura do gerador
```

Ao clicar:

```text
Página Arquitetura
```

---

# Módulo 2 - Dataset Explorer

## Objetivo

Explicar os dados antes do treinamento.

---

## Estatísticas

Exibir:

```text
Fashion-MNIST

Classes: 10

Imagens de treino

Imagens de teste

Tamanho da imagem
```

---

## Classes

Mostrar as categorias.

Exemplo:

```text
T-shirt
Trouser
Pullover
Dress
Coat
Sandal
Shirt
Sneaker
Bag
Ankle Boot
```

---

## Galeria

Selecionar uma classe.

Exibir exemplos reais do dataset.

---

# Módulo 3 - Arquitetura da cGAN

## Objetivo

Explicar visualmente o modelo.

---

## Gerador

Fluxo:

```text
Ruído (z)
      +
Classe
      ↓
Gerador
      ↓
Imagem
```

---

## Discriminador

Fluxo:

```text
Imagem
     +
Classe
     ↓
Discriminador
     ↓
Real ou Falsa
```

---

## Explicação do Condicionamento

Deve existir uma seção visual explicando:

- Embeddings;
- Vetor de ruído;
- Condição;
- Como a classe influencia a geração.

---

# Módulo 4 - Treinamento

## Objetivo

Acompanhar uma execução.

---

## Fonte dos dados

Ler:

```text
artefatos/cgan/<execucao>/
```

Arquivos disponíveis:

```text
config.json
losses.csv
duracao.csv
grafico.png
paineis.png
```

---

## Informações da execução

Mostrar:

```text
Nome

Quantidade de imagens

Epochs

Batch Size

Latent Dimension

Data da execução
```

---

## Checkpoints

Listar checkpoints encontrados:

```text
Epoch 1
Epoch 2
Epoch 3
...
```

---

# Módulo 5 - Evolução do Aprendizado

## Objetivo

Demonstrar visualmente o aprendizado da GAN.

Esta é uma das páginas mais importantes do projeto.

---

## Slider temporal

Exemplo:

```text
Epoch 1 ───────────── Epoch 15
```

Ao mover:

Atualizar automaticamente:

- imagens;
- perdas;
- estatísticas.

---

## Comparação temporal

Mostrar:

```text
Epoch 1

Epoch Intermediária

Epoch Final
```

Para a mesma classe.

---

## Comparação por classe

Selecionar:

```text
Classe
```

e mostrar a evolução da mesma categoria.

---

# Módulo 6 - Gerador Condicional

## Objetivo

Permitir geração interativa.

---

## Controles

Selecionar:

```text
Classe

Seed

Quantidade
```

---

## Geração

A geração deve utilizar:

```text
checkpoint escolhido
```

e não iniciar treinamento.

---

## Exibir

Mostrar:

```text
Classe escolhida

Seed utilizada

Checkpoint utilizado
```

para permitir reprodutibilidade.

---

# Módulo 7 - Métricas

## Objetivo

Visualização dos resultados do treinamento.

---

## Gráficos

Exibir:

### Loss do Gerador

### Loss do Discriminador

### Tempo por época

---

## Observação

Deve existir um aviso:

```text
As perdas em GANs não representam acurácia.
Oscilações são esperadas durante o treinamento.
```

---

# Módulo 8 - Painel Final

## Objetivo

Exibir os resultados finais da execução.

---

## Painel das classes

A aplicação deve exibir os painéis exportados.

Formato esperado:

```text
Linhas = Classes

Colunas = Ruídos Fixos
```

---

## Comparação final

Mostrar:

- início do treinamento;
- meio do treinamento;
- final do treinamento.

---

# Integração com os Notebooks

A interface NÃO deve treinar modelos.

Ela apenas consome artefatos gerados.

Fluxo esperado:

```text
Notebook
      ↓
Treinamento
      ↓
Artefatos
      ↓
Interface
```

---

# Artefatos Consumidos

Estrutura esperada:

```text
artefatos/
│
└── cgan/
    │
    └── nome_execucao/
        │
        ├── config.json
        ├── losses.csv
        ├── duracao.csv
        ├── grafico.png
        ├── painel_epoca_01.png
        ├── painel_epoca_05.png
        └── ...
```

---

# Checkpoints Consumidos

```text
checkpoints/
│
└── cgan/
    │
    └── nome_execucao/
        │
        ├── ultimo.pt
        ├── gerador_epoca_01.pt
        ├── gerador_epoca_02.pt
        └── ...
```

---

# Requisitos de UI/UX

## Tema

Preferencialmente:

- Dark Mode
- Estilo moderno
- Visual acadêmico

---

## Responsividade

Suporte para:

- Desktop
- Notebook
- Tablets

---

## Experiência

O foco principal deve ser:

- clareza;
- navegação;
- aprendizado.

Menos importante:

- animações excessivas;
- efeitos visuais complexos.

---

# Arquitetura Recomendada

Frontend:

```text
React
+
TypeScript
+
Tailwind
```

Backend:

```text
FastAPI
```

ou

```text
Flask
```

---

# Objetivo Final

Entregar uma plataforma capaz de ensinar, demonstrar e analisar o treinamento de uma Conditional GAN sobre o Fashion-MNIST, utilizando a própria documentação do projeto como parte da experiência de navegação e aprendizado.