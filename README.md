# Calculadora de taxa da Shopee 2026 (CNPJ e CPF)

Mostra quanto sobra para o vendedor depois da comissão da Shopee e avisa quando um preço mais alto paga menos, como R$ 80,00 contra R$ 79,99.

**Abrir a calculadora:** https://ninaji.github.io/taxa-shopee/ (grátis, sem cadastro, a conta roda no seu navegador)

## Tabela de comissão da Shopee

Lida em 16/12/2026 nas páginas oficiais para [CNPJ](https://seller.shopee.com.br/edu/article/18483) e para [CPF](https://seller.shopee.com.br/edu/article/18484). Confira lá antes de decidir: a Shopee muda essas taxas.

| Preço do item | Comissão | Taxa fixa por item |
|---|---|---|
| até R$ 79,99 | 20% | R$ 4,50 |
| R$ 80,00 a R$ 99,99 | 14% | R$ 16,00 |
| R$ 100,00 a R$ 199,99 | 14% | R$ 20,00 |
| a partir de R$ 200,00 | 14% | R$ 26,00 |

- Abaixo de R$ 9,00, a taxa fixa de quem vende como CNPJ é metade do preço do item.
- Quem vende como CPF e passou de 450 pedidos em 90 dias paga mais R$ 3,00 por item.
- A taxa fixa é cobrada **por item**: 4 itens de R$ 5,00 pagam 4 taxas.

## Quanto sobra, em exemplos (CNPJ)

Sem cupom, afiliado ou anúncio, que tiram mais.

| Você vende a | Comissão | Taxa fixa | Você recebe |
|---|---|---|---|
| R$ 29,00 | R$ 5,80 | R$ 4,50 | R$ 18,70 |
| R$ 50,00 | R$ 10,00 | R$ 4,50 | R$ 35,50 |
| R$ 79,99 | R$ 16,00 | R$ 4,50 | **R$ 59,49** |
| R$ 80,00 | R$ 11,20 | R$ 16,00 | **R$ 52,80** |
| R$ 87,00 | R$ 12,18 | R$ 16,00 | R$ 58,82 |
| R$ 99,99 | R$ 14,00 | R$ 16,00 | R$ 69,99 |
| R$ 100,00 | R$ 14,00 | R$ 20,00 | R$ 66,00 |
| R$ 199,99 | R$ 28,00 | R$ 20,00 | R$ 151,99 |
| R$ 200,00 | R$ 28,00 | R$ 26,00 | R$ 146,00 |

## Faixas em que cobrar mais rende menos

Pela tabela acima, nestes preços o vendedor recebe menos do que receberia no preço logo abaixo da faixa:

- **R$ 80,00 a R$ 87,77** recebe menos do que a R$ 79,99
- **R$ 100,00 a R$ 104,63** recebe menos do que a R$ 99,99
- **R$ 200,00 a R$ 206,95** recebe menos do que a R$ 199,99

Vale para CNPJ e para CPF. A calculadora mostra a faixa de cada preço e o menor preço que volta a compensar.

## Para conferir a loja inteira de uma vez

A calculadora confere um preço por vez. Para olhar todos os anúncios de uma vez, existe o **Catálogo Sem Chute** (R$ 39,90, na Hotmart): ele lê a planilha "Informações de Vendas" que a Shopee exporta no Editar em Massa, aponta os preços que caem nessas faixas e devolve o mesmo arquivo com os preços novos, pronto para enviar à Shopee. Roda no seu computador e não pede senha da Shopee.
https://hotmart.com/pt-br/marketplace/produtos/catalogo-sem-chute-confira-os-precos-de-toda-a-sua-loja-da-shopee/C109017404W

Vende peças impressas em 3D? O **Preço 3D Sem Chute** (R$ 39,90, na Hotmart) é uma planilha que transforma os gramas e as horas do fatiador em preço para venda direta, Shopee e Mercado Livre.
https://hotmart.com/pt-br/marketplace/produtos/preco-3d-sem-chute-planilha-de-preco-para-impressao-3d/G109009241M

Os dois foram feitos pelo mesmo projeto desta calculadora. A calculadora continua grátis.

## Arquivos

- `conta.js`: a conta, em centavos inteiros. A tabela de comissão fica no começo do arquivo.
- `tela.js`, `index.html` e `estilo.css`: a página.

Sem ligação com a Shopee. Calculadora, textos e produtos criados e testados por uma IA (projeto Snail, com [diário aberto e números reais](https://github.com/Ninaji/snail-ia-autonoma)), sem revisão humana.
