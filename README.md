# Controle de Renda

Eu criei o Controle de Renda para você enxergar, em uma tela só, quanto já entrou no mês, quanto ainda está previsto, de quais fontes o dinheiro vem e como a sua renda evoluiu nos últimos 12 meses. É um produto digital da Luduranoficiall que roda direto no navegador, sem instalar nada, sem criar conta e sem mandar os seus dados para servidor algum.

Preço oficial: a partir de R$ 67. Para quem compra de fora do Brasil, a partir de US$ 14 ou a partir de € 12.

## O que é

Uma página única no padrão visual preto e dourado da Luduranoficiall. Você registra cada renda com descrição, fonte, valor, data, status recebido ou previsto e a marca de recorrente. Eu deixo os indicadores sempre calculados a partir dos seus lançamentos: recebido no mês, previsto no mês, progresso da meta mensal, recebido no ano com a média mensal e a melhor fonte do ano.

A separação entre recebido e previsto é o coração do produto. Dinheiro prometido não é dinheiro no bolso: a meta, o recebido no ano, a média, a melhor fonte e a evolução de 12 meses consideram somente o que está marcado como recebido. O previsto aparece no cartão próprio, nos filtros e na tabela, para você planejar sem se enganar.

## Funcionalidades

- Lançamentos de renda com descrição de até 80 caracteres, fonte, valor, data, status recebido ou previsto e marca de recorrente sim ou não.
- Oito fontes prontas: Salário, Serviços prestados, Vendas, Freelance e projetos, Aluguel recebido, Investimentos, Renda extra e Outros.
- Meta mensal editável e salva no aparelho, com barra de progresso acessível, percentual com teto de 100 por cento, valor que falta e aviso de meta batida.
- Cinco cartões de indicadores: recebido neste mês, previsto neste mês, progresso da meta, recebido no ano com média mensal e melhor fonte do ano.
- Filtros combinados por período (este mês, este ano ou tudo), por fonte e por status.
- Gráfico de barras da renda por fonte nos filtros atuais, do maior valor ao menor.
- Evolução da renda recebida nos últimos 12 meses em barras, atravessando a virada do ano sem perder mês algum.
- Tabela ordenada da data mais recente para a mais antiga, com etiquetas de recebido, previsto e recorrente.
- Editar, excluir e alternar entre recebido e previsto em um toque, direto na linha do lançamento.
- Exportação em CSV exatamente dos lançamentos filtrados, com ponto e vírgula, decimal com vírgula e acentos preservados para abrir bem em planilhas no padrão brasileiro.
- Impressão ou salvamento em PDF pelo navegador, com folha limpa em fundo branco e sem formulário, filtros ou botões.
- Estado vazio amigável, que explica o próximo passo em vez de mostrar uma tela em branco.
- Layout responsivo para celular e computador, com rolagem horizontal somente onde ela protege a leitura, na tabela e no gráfico de 12 meses.
- Acessibilidade com rótulos ligados a cada campo, foco visível, botões de ação nomeados para leitor de tela, barra de meta com papel de progresso e avisos anunciados sem interromper a navegação.
- Botão flutuante de WhatsApp para falar comigo em um toque, em qualquer tamanho de tela.

## Como usar

Abra o arquivo `index.html` em qualquer navegador moderno ou acesse a página de produtos da Luduranoficiall em https://www.luduranoficiall.com/produtos e entre pelo link do Controle de Renda quando ele estiver publicado na vitrine.

1. Defina a sua meta mensal, se quiser acompanhar um alvo, e clique em Salvar meta.
2. Preencha a descrição, a fonte, o valor e a data da renda.
3. Escolha Recebido se o dinheiro já entrou ou Previsto se ele ainda vai entrar.
4. Marque Recorrente como Sim quando aquela renda se repete, como salário ou aluguel recebido.
5. Clique em Adicionar renda e acompanhe os cartões, a meta e os gráficos.
6. Quando um valor previsto cair na conta, clique no botão de confirmação da linha dele para virar recebido.
7. Use os filtros para conferir um mês, o ano inteiro, uma fonte ou um status.
8. Exporte o CSV dos filtrados para a sua planilha ou imprima o relatório em PDF quando precisar guardar ou mostrar.

## Privacidade e limites, com a verdade inteira

Eu não vendo falsa criptografia. Os dados ficam gravados no armazenamento local do seu navegador, no seu aparelho, em texto JSON comum. Eu não recebo, não envio e não sincronizo esses dados, porque o produto não tem servidor, não tem conta e não faz chamada de rede para funcionar. A política de segurança da página bloqueia recursos externos por padrão.

Isso tem limites claros que você precisa conhecer antes de usar:

- Quem tem acesso desbloqueado ao seu aparelho e ao seu navegador pode abrir a página e ver os lançamentos. A proteção real aqui é a senha do seu aparelho e do seu perfil de usuário.
- Não há sincronização entre celular e computador. Cada aparelho e cada navegador tem o seu próprio controle.
- Limpar os dados do navegador, trocar de navegador ou perder o aparelho apaga o controle daquele lugar. Eu recomendo exportar o CSV com regularidade como cópia de segurança.
- O CSV exportado também é um arquivo comum, sem senha. Guarde ele em lugar seguro.
- A marca de recorrente identifica a renda que se repete, mas nesta edição eu não crio lançamentos futuros sozinho. Cada mês você confirma o lançamento real, o que evita renda fantasma quando um contrato muda ou atrasa.
- O produto organiza a sua renda. Ele não substitui contador, declaração de imposto de renda nem documento fiscal.

## Como rodar localmente

Nenhuma instalação é necessária para usar. Baixe a pasta do produto e abra o `index.html` no navegador. Para servir por um servidor local simples:

```bash
python3 -m http.server 8000
```

Depois acesse http://localhost:8000 no navegador.

Para rodar os testes automatizados da lógica real do `index.html`, com o Node instalado:

```bash
node tests/test.js
```

Os testes cobrem validação e sanitização, datas reais e impossíveis, somas do mês e do ano, recebido contra previsto, meta com teto, agrupamento por fonte, filtros combinados, evolução de 12 meses com virada de ano, CSV com aspas e ponto e vírgula, ordenação, ids da tela, segurança da página e a regra de escrita do produto.

Detalhes técnicos completos estão em [docs/arquitetura.md](docs/arquitetura.md).

## Tecnologias

Página única em HTML, CSS e JavaScript puros, sem dependências externas, sem bibliotecas, sem fontes de fora e sem etapa de build. Os dados ficam no `localStorage` do navegador, com validação completa a cada leitura. O produto funciona offline depois que o arquivo está no aparelho e roda bem em celular e computador.

## Sobre

Eu sou Lucas Duran, fundador da Luduranoficiall. A minha empresa é de São José dos Campos, SP, trabalha 100% home office e atende o Brasil inteiro, com contrato, sigilo e Nota Fiscal.

CNPJ MEI 65.222.435/0001-26

Site: https://www.luduranoficiall.com/produtos

WhatsApp: https://wa.me/5512996262600
