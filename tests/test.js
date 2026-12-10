"use strict";
/*
 * Testes do Controle de Renda da Luduranoficiall.
 * A lógica testada é a lógica real do index.html, extraída entre os
 * marcadores LOGICA PURA INICIO e LOGICA PURA FIM. Não existe cópia
 * paralela das funções neste arquivo.
 * Uso: node tests/test.js
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const raiz = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(raiz, "index.html"), "utf8");
const inicio = html.indexOf("/* LOGICA PURA INICIO */");
const fim = html.indexOf("/* LOGICA PURA FIM */");
if (inicio < 0 || fim <= inicio) {
  console.error("FALHOU: marcadores da lógica pura não encontrados no index.html");
  process.exit(1);
}
const codigo = html.slice(inicio, fim);
const logica = new Function(
  codigo +
  "\nreturn { FONTES, dataValida, formatarData, sanitizarLancamento, sanitizarLista, " +
  "sanitizarMeta, soma, filtrarRendas, percentualMeta, porFonte, resumoRenda, " +
  "evolucao12Meses, ordenarRendas, escaparCSV, gerarCSV };"
)();

let total = 0;
let falhas = 0;
function teste(nome, fn) {
  total += 1;
  try {
    fn();
    console.log("OK " + total + ": " + nome);
  } catch (e) {
    falhas += 1;
    console.error("FALHOU " + total + ": " + nome);
    console.error("  " + e.message);
  }
}

function renda(id, descricao, fonte, valor, data, status, recorrente) {
  return logica.sanitizarLancamento({
    id: id, descricao: descricao, fonte: fonte, valor: valor,
    data: data, status: status, recorrente: recorrente === true
  });
}

const hoje = "2026-12-10";
const lista = [
  renda("a", "Salário de dezembro", "Salário", 4000, "2026-12-05", "recebido", true),
  renda("b", "Projeto de site", "Freelance e projetos", 1500.50, "2026-12-08", "recebido", false),
  renda("c", "Cliente que paga dia 20", "Serviços prestados", 900, "2026-12-20", "previsto", false),
  renda("d", "Salário de novembro", "Salário", 4000, "2026-11-05", "recebido", true),
  renda("e", "Venda de janeiro", "Vendas", 600, "2026-01-15", "recebido", false),
  renda("f", "Renda do ano passado", "Vendas", 9999, "2025-12-15", "recebido", false),
  renda("g", "Previsto antigo", "Outros", 300, "2026-11-20", "previsto", false)
];

teste("validação aceita lançamento correto e arredonda centavos", function () {
  const c = renda("x", "  Consultoria  ", "Serviços prestados", 123.456, "2026-12-01", "recebido", true);
  assert.strictEqual(c.descricao, "Consultoria");
  assert.strictEqual(c.valor, 123.46);
  assert.strictEqual(c.recorrente, true);
});

teste("sanitização rejeita fonte inventada, valor zero, status errado e descrição vazia", function () {
  assert.strictEqual(renda("1", "Teste", "Fonte inventada", 10, "2026-12-01", "recebido"), null);
  assert.strictEqual(renda("2", "Teste", "Vendas", 0, "2026-12-01", "recebido"), null);
  assert.strictEqual(renda("3", "Teste", "Vendas", -5, "2026-12-01", "recebido"), null);
  assert.strictEqual(renda("4", "Teste", "Vendas", 10, "2026-12-01", "pago"), null);
  assert.strictEqual(renda("5", "   ", "Vendas", 10, "2026-12-01", "recebido"), null);
  assert.strictEqual(logica.sanitizarLancamento(null), null);
  assert.strictEqual(logica.sanitizarLancamento("texto"), null);
});

teste("sanitização da lista remove corrompidos e ids repetidos", function () {
  const limpa = logica.sanitizarLista([
    lista[0], lista[0], null, 42,
    { id: "ruim", descricao: "Sem valor", fonte: "Vendas", valor: "abc", data: "2026-12-01", status: "recebido" },
    lista[1]
  ]);
  assert.strictEqual(limpa.length, 2);
  assert.deepStrictEqual(logica.sanitizarLista("não é lista"), []);
});

teste("datas reais são aceitas e datas impossíveis são rejeitadas", function () {
  assert.strictEqual(logica.dataValida("2024-02-29"), true);
  assert.strictEqual(logica.dataValida("2026-02-29"), false);
  assert.strictEqual(logica.dataValida("2026-13-01"), false);
  assert.strictEqual(logica.dataValida("2026-04-31"), false);
  assert.strictEqual(logica.dataValida("10/12/2026"), false);
  assert.strictEqual(logica.formatarData("2026-12-10"), "10/12/2026");
  assert.strictEqual(logica.formatarData("2026-02-30"), "");
});

teste("somas do mês separam recebido de previsto", function () {
  const r = logica.resumoRenda(lista, hoje, 10000);
  assert.strictEqual(r.recebidoMes, 5500.50);
  assert.strictEqual(r.previstoMes, 900);
  assert.strictEqual(r.quantidadeRecebidosMes, 2);
  assert.strictEqual(r.quantidadePrevistosMes, 1);
});

teste("recebido no ano ignora previsto e ano anterior, com média mensal", function () {
  const r = logica.resumoRenda(lista, hoje, 0);
  assert.strictEqual(r.recebidoAno, 10100.50);
  assert.strictEqual(r.mediaMensal, 841.71);
});

teste("meta calcula percentual, falta e teto de 100 por cento", function () {
  assert.strictEqual(logica.percentualMeta(2500, 10000), 25);
  assert.strictEqual(logica.percentualMeta(15000, 10000), 100);
  assert.strictEqual(logica.percentualMeta(500, 0), 0);
  assert.strictEqual(logica.percentualMeta(-10, 10000), 0);
  const r = logica.resumoRenda(lista, hoje, 10000);
  assert.strictEqual(r.percentualMeta, 55);
  assert.strictEqual(r.faltaMeta, 4499.50);
  assert.strictEqual(logica.sanitizarMeta("abc"), 0);
  assert.strictEqual(logica.sanitizarMeta(-100), 0);
});

teste("melhor fonte do ano considera somente recebidos", function () {
  const r = logica.resumoRenda(lista, hoje, 0);
  assert.strictEqual(r.melhorFonte.fonte, "Salário");
  assert.strictEqual(r.melhorFonte.total, 8000);
  assert.strictEqual(logica.resumoRenda([], hoje, 0).melhorFonte, null);
});

teste("agrupamento por fonte soma e ordena do maior ao menor", function () {
  const fontes = logica.porFonte(lista.filter(function (c) { return c.data.slice(0, 4) === "2026"; }));
  assert.strictEqual(fontes[0].fonte, "Salário");
  assert.strictEqual(fontes[0].total, 8000);
  assert.strictEqual(fontes[1].fonte, "Freelance e projetos");
  assert.ok(fontes.every(function (f, i) { return i === 0 || fontes[i - 1].total >= f.total; }));
});

teste("filtros de período, fonte e status trabalham juntos", function () {
  assert.strictEqual(logica.filtrarRendas(lista, { periodo: "mes", fonte: "todas", status: "todos" }, hoje).length, 3);
  assert.strictEqual(logica.filtrarRendas(lista, { periodo: "ano", fonte: "todas", status: "todos" }, hoje).length, 6);
  assert.strictEqual(logica.filtrarRendas(lista, { periodo: "tudo", fonte: "todas", status: "todos" }, hoje).length, 7);
  const soSalario = logica.filtrarRendas(lista, { periodo: "ano", fonte: "Salário", status: "recebido" }, hoje);
  assert.strictEqual(soSalario.length, 2);
  assert.strictEqual(logica.soma(soSalario), 8000);
});

teste("evolução traz 12 meses, atravessa a virada do ano e separa status", function () {
  const meses = logica.evolucao12Meses(lista, hoje);
  assert.strictEqual(meses.length, 12);
  assert.strictEqual(meses[0].chave, "2026-01");
  assert.strictEqual(meses[0].rotulo, "jan/26");
  assert.strictEqual(meses[0].recebido, 600);
  assert.strictEqual(meses[11].chave, "2026-12");
  assert.strictEqual(meses[11].recebido, 5500.50);
  assert.strictEqual(meses[11].previsto, 900);
  const janeiro = logica.evolucao12Meses(lista, "2026-01-15");
  assert.strictEqual(janeiro[0].chave, "2025-02");
  assert.strictEqual(janeiro[10].chave, "2025-12");
  assert.strictEqual(janeiro[10].recebido, 9999);
  assert.strictEqual(janeiro[11].chave, "2026-01");
});

teste("CSV escapa aspas, ponto e vírgula e quebra de linha", function () {
  assert.strictEqual(logica.escaparCSV('Cliente "vip"; etapa 1'), '"Cliente ""vip""; etapa 1"');
  assert.strictEqual(logica.escaparCSV("linha\nnova"), '"linha\nnova"');
  assert.strictEqual(logica.escaparCSV("simples"), "simples");
  assert.strictEqual(logica.escaparCSV("=2+2"), "'=2+2");
  const csv = logica.gerarCSV([
    renda("csv", 'Cliente "vip"; etapa 1', "Vendas", 1234.5, "2026-12-09", "previsto", true)
  ]);
  assert.ok(csv.startsWith("Data;Descrição;Fonte;Status;Recorrente;Valor\r\n"));
  assert.ok(csv.includes('09/12/2026;"Cliente ""vip""; etapa 1";Vendas;Previsto;Sim;1234,50'));
});

teste("ordenação coloca a data mais recente primeiro sem alterar a lista original", function () {
  const original = lista.slice();
  const ordenada = logica.ordenarRendas(lista);
  assert.strictEqual(ordenada[0].id, "c");
  assert.strictEqual(ordenada[ordenada.length - 1].id, "f");
  assert.deepStrictEqual(lista, original);
});

teste("fontes oficiais estão completas e na ordem do produto", function () {
  assert.deepStrictEqual(logica.FONTES, [
    "Salário", "Serviços prestados", "Vendas", "Freelance e projetos",
    "Aluguel recebido", "Investimentos", "Renda extra", "Outros"
  ]);
});

teste("todo id chamado no script existe na marcação", function () {
  const chamados = new Set();
  const re = /getElementById\("([^"]+)"\)/g;
  let m;
  while ((m = re.exec(html)) !== null) { chamados.add(m[1]); }
  assert.ok(chamados.size > 15, "poucos ids encontrados: " + chamados.size);
  chamados.forEach(function (id) {
    assert.ok(html.includes('id="' + id + '"'), "id ausente na marcação: " + id);
  });
  ["filtro-periodo", "filtro-fonte", "filtro-status"].forEach(function (id) {
    assert.ok(html.includes('id="' + id + '"'), "filtro ausente: " + id);
  });
});

teste("segurança e contato: CSP fechada, sem recurso externo e WhatsApp oficial", function () {
  assert.ok(html.includes("default-src 'none'"));
  assert.ok(!/<script[^>]+src=/i.test(html), "script externo encontrado");
  assert.ok(!/<link[^>]+href=/i.test(html), "folha externa encontrada");
  assert.ok(html.includes("https://wa.me/5512996262600"));
  assert.ok(html.includes("https://www.luduranoficiall.com/produtos"));
  assert.ok(html.includes("textContent"));
});

teste("nenhum travessão nos arquivos do produto", function () {
  const arquivos = [
    "index.html", "README.md",
    path.join("docs", "arquitetura.md"),
    path.join("tests", "test.js")
  ];
  arquivos.forEach(function (rel) {
    const conteudo = fs.readFileSync(path.join(raiz, rel), "utf8");
    assert.ok(!conteudo.includes("\u2014"), "travessão longo em " + rel);
    assert.ok(!conteudo.includes("\u2013"), "travessão médio em " + rel);
  });
});

teste("preço visível na demonstração, sempre a partir de", function () {
  assert.ok(html.includes('a partir de <strong>R$ 67</strong>'));
});

console.log("");
console.log(falhas === 0
  ? "Todos os " + total + " testes passaram."
  : falhas + " de " + total + " testes falharam.");
process.exit(falhas === 0 ? 0 : 1);
