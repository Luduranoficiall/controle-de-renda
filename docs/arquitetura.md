# Controle de Renda: arquitetura, segurança e publicação

Documento técnico do produto digital Controle de Renda, da suíte de produtos digitais da Luduranoficiall. Eu escrevo este documento no padrão sênior da casa: decisão registrada com o motivo, limite declarado sem maquiagem e caminho de evolução compatível com o que já existe.

Preço público do produto: a partir de R$ 67. Valor sempre em "a partir de", nunca fechado, pela regra comercial da Luduranoficiall.

## 1. Visão geral e decisão de arquitetura

O Controle de Renda é uma aplicação de página única contida em um só arquivo, `index.html`, com HTML, CSS e JavaScript puros. Não há servidor, banco de dados externo, etapa de build, gerenciador de pacotes nem dependência de terceiros. O arquivo abre direto no navegador ou é servido por qualquer hospedagem estática.

Eu escolhi essa arquitetura por três motivos de produto:

1. **Entrega imediata.** O cliente compra, recebe o link ou o arquivo e usa na hora, no celular ou no computador, sem cadastro e sem instalação.
2. **Privacidade por construção.** Sem servidor e sem chamada de rede, eu não tenho como receber a renda de ninguém. A promessa de privacidade não depende da minha palavra, depende da ausência de caminho técnico para o dado sair.
3. **Custo de operação zero.** Hospedagem estática não gera conta de banco, de servidor nem de monitoramento para um produto de entrada da suíte.

O preço dessa decisão está na seção de limites. Eu prefiro limite declarado a recurso prometido pela metade.

## 2. Estrutura da pasta

```text
controle-de-renda/
  index.html            produto completo: marcação, estilo e lógica
  README.md             página do produto, uso, privacidade e limites
  docs/
    arquitetura.md      este documento
  tests/
    test.js             testes executáveis com Node, sem dependências
```

## 3. Estrutura do index.html

O arquivo se divide em cinco blocos, nesta ordem:

1. **Cabeçalho e metadados.** Codificação, janela de visualização, política de segurança de conteúdo, política de referência, título e descrição.
2. **Estilos.** Variáveis do padrão visual Luduranoficiall em preto e dourado, herdadas do Controle de Contas para a suíte falar uma língua visual só: cartões, painéis, formulário, filtros, barras por fonte, barra de meta, colunas dos 12 meses, tabela, regras de celular e regras de impressão.
3. **Marcação.** Faixa dourada, topo com a marca e a volta para a suíte, cinco cartões de indicadores, ações de CSV e PDF, área de avisos, painel da meta, formulário de renda, filtros, gráfico por fonte, evolução de 12 meses, tabela e rodapé.
4. **Script.** Primeiro a lógica pura entre marcadores, depois a camada de tela que lê o armazenamento, escuta eventos e renderiza.
5. **Botão flutuante de WhatsApp.** Estilo e link oficiais da casa, com mensagem pré-preenchida do produto e ícone em vetor embutido, sem imagem externa.

## 4. Lógica pura testável

Toda regra de negócio vive entre os marcadores `/* LOGICA PURA INICIO */` e `/* LOGICA PURA FIM */`. Esse trecho não conhece documento, janela nem armazenamento: recebe dados, devolve dados. É essa fronteira que permite ao `tests/test.js` ler o `index.html`, extrair o trecho real e testar exatamente o código que roda no navegador do cliente, sem cópia paralela que envelhece em silêncio.

Funções da lógica pura:

| Função | Responsabilidade |
|---|---|
| `dataValida` e `formatarData` | Aceitar somente datas reais no formato `AAAA-MM-DD`, incluindo ano bissexto, e exibir em `DD/MM/AAAA` |
| `sanitizarLancamento` e `sanitizarLista` | Validar e limpar um lançamento ou a lista inteira, descartando corrompidos e ids repetidos |
| `sanitizarMeta` | Aceitar meta positiva e finita, com teto de sanidade, e tratar o resto como sem meta |
| `soma` | Somar valores com arredondamento de centavos no resultado |
| `filtrarRendas` | Aplicar período, fonte e status sobre a data de referência recebida |
| `percentualMeta` | Percentual do recebido sobre a meta, preso entre 0 e 100 |
| `porFonte` | Agrupar totais por fonte, do maior ao menor, com desempate alfabético |
| `resumoRenda` | Indicadores do mês e do ano, média mensal, melhor fonte e estado da meta |
| `evolucao12Meses` | Janela móvel de 12 meses terminando no mês de referência, com recebido e previsto por mês |
| `ordenarRendas` | Cópia ordenada da data mais recente para a mais antiga, sem tocar na lista original |
| `escaparCSV` e `gerarCSV` | CSV brasileiro com escape correto de aspas, ponto e vírgula e quebra de linha |

A data de referência entra como parâmetro em vez de ser lida do relógio dentro da regra. Na tela eu passo o dia atual do aparelho; nos testes eu passo datas fixas, inclusive uma virada de ano. Regra que depende do relógio escondido é regra que quebra sozinha no dia primeiro de janeiro.

## 5. Modelo de dados

Cada renda é um objeto com os campos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | texto | Único, gerado por `crypto.randomUUID` quando o navegador oferece, com reserva por tempo e sorteio |
| `descricao` | texto | Obrigatória depois de aparar espaços, com teto de 80 caracteres |
| `fonte` | texto | Somente uma das oito fontes oficiais do produto |
| `valor` | número | Finito, maior que zero, arredondado para centavos |
| `data` | texto | `AAAA-MM-DD` de uma data que existe no calendário |
| `status` | texto | `recebido` ou `previsto`, sem terceiro estado escondido |
| `recorrente` | booleano | Verdadeiro somente quando gravado como verdadeiro booleano |

Fontes oficiais, na ordem da tela: Salário, Serviços prestados, Vendas, Freelance e projetos, Aluguel recebido, Investimentos, Renda extra e Outros.

Armazenamento local, em duas chaves versionadas:

| Chave | Conteúdo |
|---|---|
| `luduran_controle_renda_v1` | Lista de rendas em JSON |
| `luduran_controle_renda_meta_v1` | Meta mensal como texto numérico, ausente quando não há meta |

O sufixo de versão existe para uma migração futura ler a chave antiga, converter e gravar a nova, sem apagar o controle de quem já usa. A leitura tolera ausência, JSON quebrado, tipo errado e itens corrompidos, e devolve somente o que passa na sanitização completa. A gravação captura erro de quota ou de permissão e avisa na tela, em vez de fingir que salvou.

## 6. Regras de cálculo

- **Recebido e previsto nunca se misturam nos indicadores.** Meta, recebido no ano, média mensal, melhor fonte e evolução usam somente `recebido`. O previsto do mês tem cartão próprio e continua visível nos filtros, no gráfico por fonte dos filtros atuais e na tabela.
- **Mês e ano saem do prefixo da data.** Como a data validada é `AAAA-MM-DD`, os sete primeiros caracteres são o mês e os quatro primeiros são o ano. Não há conversão de fuso no caminho, então lançamento do dia primeiro não escorrega para o mês anterior.
- **Média mensal** é o recebido do ano dividido pelo número do mês atual. Em dezembro, divide por 12; em março, divide por 3. Eu não divido pelos meses que tiveram renda, porque mês sem renda também é informação.
- **Percentual da meta** tem teto de 100 para a barra e para o cartão não estourarem a leitura. O valor recebido e o valor da meta continuam escritos por extenso no painel, então quem passa da meta vê de quanto passou.
- **Evolução de 12 meses** trabalha com índice absoluto de mês, ano vezes 12 mais o mês, e volta 11 passos a partir do mês atual. A virada de ano sai da aritmética, sem tabela de exceções.
- **Centavos.** Valores são arredondados na entrada e as somas são arredondadas no resultado, o que segura o erro clássico de ponto flutuante nos totais exibidos. Para um controle pessoal de renda isso é suficiente; contabilidade formal com fechamento auditável é outro produto, e o README declara isso.

## 7. Fluxos da tela

Toda mudança de estado chama `renderizar()`, que recalcula a tela do zero a partir da lista em memória. Não existe estado visual guardado em pedaço de página para dessincronizar.

1. **Adicionar.** O formulário monta o objeto, passa pela mesma sanitização da leitura e só grava se ela aprovar. Reprovado, o aviso explica o que conferir e nada entra na lista.
2. **Editar.** A linha carrega o lançamento no formulário, troca o título e o botão, e a gravação substitui pelo id, preservando a identidade do registro. Cancelar volta ao modo de nova renda sem tocar nos dados.
3. **Excluir.** Remove pelo id, sai do modo de edição se era aquele registro, grava e renderiza.
4. **Alternar recebido.** Um toque vira previsto em recebido e recebido em previsto, que é o gesto mais usado do produto quando o dinheiro cai.
5. **Meta.** Salvar valida e grava na chave própria; remover apaga a chave. A barra atualiza valor visual e valor acessível juntos.
6. **Filtros.** Período, fonte e status recalculam gráfico por fonte, resumo, tabela e o conjunto que o CSV exporta. Os cartões do topo e a evolução de 12 meses não dependem dos filtros, porque indicador que muda com filtro escondido vira armadilha de leitura.
7. **CSV.** Gera o arquivo dos filtrados no próprio navegador, com marca de ordem de bytes para a planilha ler os acentos, e baixa por endereço temporário de objeto, revogado em seguida. Filtro vazio não baixa arquivo vazio: avisa.
8. **Imprimir ou PDF.** A folha de impressão esconde formulário, filtros, ações e WhatsApp, e entrega cartões, meta, gráficos e tabela em fundo branco.

## 8. Segurança real, sem teatro

O que eu faço de verdade:

- **Política de segurança de conteúdo fechada.** `default-src 'none'`, com permissão somente para o estilo e o script embutidos do próprio arquivo e imagem em dado embutido. Sem script de fora, sem fonte de fora, sem quadro embutido, sem envio de formulário para lugar algum e sem base de endereços sequestrável.
- **Sem referência de origem.** `referrer` em `no-referrer`, para o clique de saída não carregar o endereço da página.
- **Texto do usuário nunca vira marcação.** Descrição, fonte e valores entram na tela por `createElement` e `textContent`. Uma descrição com marcações aparece como texto, não executa. Os únicos usos de limpeza de conteúdo são esvaziar recipientes antes de remontar.
- **Validação na leitura e na escrita.** O armazenamento local é tratado como entrada não confiável: item fora do modelo é descartado, fonte inventada não entra, data impossível não entra, id repetido não duplica lançamento.
- **Sem segredo no arquivo.** Não há chave, senha, token de acesso nem endereço privado no produto. O único contato é o WhatsApp público oficial.
- **CSV com escape correto.** Aspas dobradas e campo entre aspas quando há ponto e vírgula, aspas ou quebra de linha, para a descrição não quebrar as colunas da planilha. Campo que começa com sinal de fórmula recebe apóstrofo na frente, para a planilha ler texto e não executar conta escondida.

O que eu não afirmo, porque seria mentira:

- **Não há criptografia dos dados.** O `localStorage` guarda JSON comum. Criptografar com chave guardada no mesmo aparelho e no mesmo arquivo seria teatro: quem abre o navegador tem a chave junto. Criptografia honesta aqui exigiria senha do usuário, derivação de chave e o risco real de perder tudo ao esquecer a senha, que é uma decisão de outra edição, com aviso proporcional.
- **Não há proteção contra quem usa o aparelho desbloqueado.** A fronteira de segurança desta edição é o bloqueio do aparelho e do perfil do navegador.
- **Não há cópia de segurança automática.** O CSV manual é a cópia, e o README manda exportar com regularidade.

## 9. Acessibilidade e celular

- Cada campo tem rótulo ligado pelo `for`, e os botões de ação da tabela carregam nome completo com a descrição do lançamento para o leitor de tela.
- A barra da meta usa papel de progresso com mínimo, máximo e valor atual sincronizados a cada renderização.
- Avisos vivem em região educada de status, anunciados sem roubar o foco.
- Foco visível em campos, botões e links, com contorno dourado.
- No celular, os campos se reorganizam em pares, os filtros ocupam a largura, as ações do topo dividem a linha e o botão de WhatsApp vira círculo de ícone. Tabela e gráfico de 12 meses rolam na horizontal dentro do próprio painel, sem empurrar a página inteira.

## 10. Testes

Comando único, sem instalar pacote algum:

```bash
node tests/test.js
```

O arquivo de testes usa somente módulos do próprio Node. Ele extrai a lógica pura do `index.html` pelos marcadores e cobre:

1. Validação de lançamento correto, com aparo de espaços e arredondamento de centavos.
2. Rejeição de fonte inventada, valor zero ou negativo, status errado, descrição vazia e tipos errados.
3. Limpeza de lista corrompida e de ids repetidos.
4. Datas reais, ano bissexto, datas impossíveis e formatação brasileira.
5. Somas do mês separando recebido de previsto.
6. Recebido no ano sem previsto e sem ano anterior, com média mensal.
7. Meta com percentual, valor que falta, teto de 100 e meta inválida.
8. Melhor fonte do ano somente com recebidos, e lista vazia sem fonte inventada.
9. Agrupamento por fonte ordenado do maior ao menor.
10. Filtros de período, fonte e status combinados.
11. Evolução de 12 meses no ano corrente e atravessando a virada do ano.
12. CSV escapando aspas, ponto e vírgula e quebra de linha, com decimal brasileiro.
13. Ordenação por data recente sem alterar a lista original.
14. Lista oficial de fontes completa e na ordem.
15. Todo id chamado pelo script presente na marcação.
16. Política de segurança fechada, ausência de recurso externo e contatos oficiais.
17. Regra de escrita da casa conferida nos quatro arquivos do produto.

Qualquer falha imprime o nome do teste e o motivo, e o processo sai com código diferente de zero, pronto para entrar em verificação automática quando o repositório existir.

Limite honesto da suíte: ela prova a lógica, a marcação referenciada e as regras de arquivo. Ela não substitui abrir a página em navegador real, celular e computador, antes de publicar, para conferir desenho, toque, impressão e download do CSV no aparelho.

## 11. Publicação estática na Vercel

Quando eu autorizar a publicação, o caminho é o mesmo dos outros produtos da suíte:

1. Criar o repositório do produto e subir esta pasta como ela está.
2. Importar o repositório na Vercel como projeto estático, sem comando de build, sem pasta de saída especial e sem variável de ambiente, porque não há segredo nem servidor.
3. Conferir o endereço publicado em celular e computador: lançar, editar, alternar recebido, filtrar, exportar CSV, imprimir e tocar no WhatsApp.
4. Só então ligar o produto na vitrine, pela regra da casa de alinhar tudo junto: página de produtos em português, inglês e espanhol com a moeda de cada língua, agente do site atualizado e Google Meu Negócio, sempre com preço em "a partir de" e contato em um toque.

Este documento não publica nada sozinho. Repositório, publicação e vitrine acontecem nas etapas próprias, com a minha aprovação.

## 12. Limites conhecidos

- Dados presos ao navegador de cada aparelho, sem sincronização e sem conta.
- Limpar os dados do navegador apaga o controle daquele lugar; o CSV é a cópia de segurança manual.
- Recorrente é marca de identificação, não lançamento automático. Eu prefiro o lançamento confirmado do mês real a uma renda fantasma criada por calendário.
- Sem importação de CSV nesta edição: o arquivo exportado serve para planilha e cópia, e a volta dele para dentro do produto fica para uma evolução com validação de arquivo à altura.
- Sem imposto, taxa ou desconto sobre a renda. O produto registra o valor que a pessoa lança; líquido ou bruto é decisão de quem lança, e a descrição guarda esse contexto.
- Sem múltiplas moedas na tela. Os valores são em reais; os preços do produto em dólar e euro vivem na vitrine de cada língua.

## 13. Evolução prevista

Pelo plano de produção da suíte, o Controle de Renda ganha a edição em Java puro na Onda 4, para clientes que precisam de programa instalado, arquivo próprio de dados e relatórios mais pesados. Eu desenhei o modelo desta edição web para essa travessia: campos simples, datas em texto de calendário, status fechado em dois valores e fontes em lista oficial viram registro, enumeração e validação em Java sem tradução criativa. A lógica pura entre marcadores é a especificação executável das regras que a edição Java precisa repetir, e os testes deste produto são a lista mínima que ela precisa passar antes de eu chamar as duas edições de equivalentes.

Antes disso, evoluções naturais da edição web, sempre uma por vez e com teste junto: importação do CSV exportado, lançamento recorrente assistido com confirmação do usuário e comparativo do mês atual com o mesmo mês do ano anterior.

## 14. Contato

Eu sou Lucas Duran, fundador da Luduranoficiall. A minha empresa é de São José dos Campos, SP, trabalha 100% home office e atende o Brasil inteiro.

CNPJ MEI 65.222.435/0001-26

Site: https://www.luduranoficiall.com/produtos

WhatsApp: https://wa.me/5512996262600
