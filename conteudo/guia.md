# Guia do laboratório condicional

## Introdução

Este laboratório reúne a apostila, os dados e as evidências dos notebooks. Comece pela leitura, explore uma execução e compare épocas antes de interpretar uma geração.

## Redes neurais

Uma rede transforma números por meio de camadas cujos parâmetros são aprendidos. Durante o treinamento, o erro orienta ajustes desses parâmetros. Na geração, os parâmetros ficam fixos.

## GANs

O gerador cria imagens a partir de ruído. O discriminador aprende a distinguir exemplos reais de gerados. As duas redes são atualizadas alternadamente. A perda é um sinal de treinamento, não uma porcentagem de acerto.

## cGANs

A classe é uma entrada adicional nas duas redes. O gerador recebe ruído e classe; o discriminador recebe imagem e classe. A condição orienta o aprendizado, mas não garante que uma rede pouco treinada represente corretamente a categoria.

[Ver arquitetura do gerador](/?page=arquitetura)

## Fashion-MNIST

As imagens têm 28 × 28 pixels em tons de cinza e dez categorias. O conjunto oficial de treino tem 60.000 imagens. Nos notebooks, 50.000 são usadas para treinar e 10.000 ficam reservadas para validação. O teste oficial tem outras 10.000 imagens.

[Explorar o dataset](/?page=dataset)

## Implementação

O notebook 01 prepara os dados. O notebook 02 define a cGAN, treina e salva os checkpoints, painéis e perdas. O notebook 03 compara a evolução e gera por classe. A plataforma apenas lê esses arquivos e executa inferência; não inicia treinamento.

[Consultar uma execução](/?page=treinamento)

## Resultados

Compare momentos da mesma execução, mantendo categoria e ruído fixos. Diferencie o teste curto com 200 imagens do treinamento completo. Imagens borradas, repetição ou confusão de categorias são observações importantes, não resultados que devem ser omitidos.

[Observar a evolução](/?page=evolucao)

## Conclusões

Registre observações sustentadas pelos painéis. Mais épocas não garantem melhor qualidade e perdas oscilantes não comprovam falha por si só. Antes de concluir, confira origem das imagens, configurações e limitações.

[Abrir a apostila completa](../docs/apostila_educativa.tex)
