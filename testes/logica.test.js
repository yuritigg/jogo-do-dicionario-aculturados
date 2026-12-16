const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../js/logica.js");

const rnd = () => L.aleatorio(42);

test("normaliza a definição: maiúsculas, sem pontuação no fim, espaços", () => {
  assert.equal(L.normalizarDefinicao("  vasilha   de barro. "), "VASILHA DE BARRO");
  assert.equal(L.normalizarDefinicao("Fantasma, assombração!!!"), "FANTASMA, ASSOMBRAÇÃO");
  assert.equal(L.normalizarDefinicao("ação..."), "AÇÃO");
  assert.equal(L.normalizarDefinicao("tijucco errado mesmo"), "TIJUCCO ERRADO MESMO");
});

test("chave de comparação ignora maiúsculas, acentos e pontuação", () => {
  assert.equal(L.chaveDefinicao("Pão de açúcar."), L.chaveDefinicao("pao de acucar"));
  assert.notEqual(L.chaveDefinicao("pão de milho"), L.chaveDefinicao("pão de açúcar"));
});

test("valida definição: mínimo 3 letras, máximo 120 caracteres", () => {
  assert.ok(L.validarDefinicao("ab"));
  assert.equal(L.validarDefinicao("abc"), null);
  assert.equal(L.validarDefinicao("a".repeat(120)), null);
  assert.ok(L.validarDefinicao("a".repeat(121)));
});

test("código da sala: 4 letras sem I, L e O", () => {
  const r = rnd();
  for (let i = 0; i < 200; i++) {
    const c = L.gerarCodigo(r);
    assert.ok(L.codigoValido(c), c);
    assert.ok(!/[ILO]/.test(c));
  }
  assert.equal(L.limparCodigo(" kb-zt9x "), "KBZT");
  assert.equal(L.codigoValido("KBZI"), false);
});

test("entrada na sala: nome e avatar únicos, até 10 jogadores", () => {
  const js = [
    { id: "a", nome: "Ana", avatar: 1 },
    { id: "b", nome: "Bruno", avatar: 2 },
  ];
  assert.equal(L.validarEntrada("Carla", 3, js), null);
  assert.equal(L.validarEntrada("ANA", 3, js), "ESSE NOME JÁ ESTÁ NA SALA");
  assert.equal(L.validarEntrada("Âna", 3, js), "ESSE NOME JÁ ESTÁ NA SALA");
  assert.equal(L.validarEntrada("Carla", 2, js), "ESSE AVATAR ACABOU DE SER ESCOLHIDO");
  assert.equal(L.validarEntrada("   ", 3, js), "DIGITE SEU NOME");
  assert.equal(L.validarEntrada("Carla", 0, js), "ESCOLHA UM AVATAR");
  assert.equal(L.validarEntrada("Ana", 1, js, "a"), null, "o próprio jogador pode reentrar");
  const cheia = Array.from({ length: 10 }, (_, i) => ({ id: "j" + i, nome: "J" + i, avatar: i + 1 }));
  assert.equal(L.validarEntrada("Novo", 12, cheia), "SALA CHEIA");
  assert.equal(L.normalizarNome("Maria Eduarda da Silva"), "Maria Eduard");
});

test("sorteio de palavra prefere as que não saíram e recomeça quando acabam", () => {
  const banco = [{ id: "1" }, { id: "2" }, { id: "3" }];
  const r = rnd();
  for (let i = 0; i < 30; i++) assert.equal(L.sortearPalavra(banco, ["1", "2"], r).id, "3");
  assert.ok(L.sortearPalavra(banco, ["1", "2", "3"], r));
  assert.equal(L.sortearPalavra([], [], r), null);
});

test("cédula: uma opção por jogador + a verdadeira, embaralhadas e rotuladas", () => {
  const defs = { a: "coisa de ana.", b: "coisa de bruno", c: "coisa de carla" };
  const c = L.montarCedula(defs, "Vasilha de bico comprido.", ["a", "b", "c"], rnd());
  assert.equal(c.opcoes.length, 4);
  assert.deepEqual(c.opcoes.map((o) => o.id), ["A", "B", "C", "D"]);
  assert.ok(c.opcoes.every((o) => o.texto === o.texto.toUpperCase() && !o.texto.endsWith(".")));
  const v = c.opcoes.find((o) => o.id === c.verdadeiraId);
  assert.equal(v.texto, "VASILHA DE BICO COMPRIDO");
  assert.equal(Object.keys(c.autoria).length, 3);
  assert.deepEqual(Object.values(c.autoria).flat().sort(), ["a", "b", "c"]);
  assert.ok(!("autores" in c.opcoes[0]), "a cédula pública não diz quem escreveu");
});

test("a posição da verdadeira varia entre sorteios", () => {
  const defs = { a: "um", b: "dois", c: "três" };
  const pos = new Set();
  const r = rnd();
  for (let i = 0; i < 40; i++) pos.add(L.montarCedula(defs, "verdade", ["a", "b", "c"], r).verdadeiraId);
  assert.ok(pos.size >= 3);
});

test("definições iguais aparecem uma vez só e pertencem a todos os autores", () => {
  const defs = { a: "Lontra de duas cabeças", b: "lontra de DUAS cabecas.", c: "outra coisa" };
  const c = L.montarCedula(defs, "verdade", ["a", "b", "c"], rnd());
  assert.equal(c.opcoes.length, 3);
  const dupla = Object.entries(c.autoria).find(([, au]) => au.length === 2);
  assert.deepEqual(dupla[1], ["a", "b"]);
});

test("definição igual à verdadeira conta como a verdadeira", () => {
  const defs = { a: "o ato de ver algo", b: "outra", c: "mais outra" };
  const c = L.montarCedula(defs, "O ato de ver algo.", ["a", "b", "c"], rnd());
  assert.equal(c.opcoes.length, 3);
  assert.deepEqual(c.iguaisVerdadeira, ["a"]);
  assert.equal(L.votoValido(c, "a", c.verdadeiraId), false);
  assert.equal(L.votoValido(c, "b", c.verdadeiraId), true);
});

test("jogador sem definição não gera opção", () => {
  const c = L.montarCedula({ a: "uma", b: null, c: "" }, "verdade", ["a", "b", "c"], rnd());
  assert.equal(c.opcoes.length, 2);
});

test("opção própria é encontrada pelo texto, para bloquear o voto", () => {
  const c = L.montarCedula({ a: "coisa de ana", b: "coisa de bruno" }, "verdade", ["a", "b"], rnd());
  const propria = L.opcaoPropria(c.opcoes, "Coisa de Ana.");
  assert.deepEqual(c.autoria[propria], ["a"]);
  assert.equal(L.opcaoPropria(c.opcoes, null), null);
  assert.equal(L.votoValido(c, "a", propria), false);
  assert.equal(L.votoValido(c, "b", propria), true);
  assert.equal(L.votoValido(c, "b", "Z"), false);
});

function cedulaFixa() {
  // A: Bruno, B: verdadeira, C: Ana, D: Carla (o exemplo do manual)
  return {
    opcoes: [{ id: "A", texto: "X" }, { id: "B", texto: "Y" }, { id: "C", texto: "Z" }, { id: "D", texto: "W" }],
    autoria: { A: ["b"], C: ["a"], D: ["c"] },
    verdadeiraId: "B",
    iguaisVerdadeira: [],
  };
}

test("pontos do exemplo do manual: Ana 1, Bruno 3, Carla 0", () => {
  const defs = { a: "x", b: "y", c: "z" };
  const r = L.calcularRodada(cedulaFixa(), { a: "A", b: "B", c: "C" }, ["a", "b", "c"], defs);
  assert.equal(r.a.pontos, 1);
  assert.equal(r.b.pontos, 3);
  assert.equal(r.c.pontos, 0);
  assert.equal(r.b.acertou, true);
  assert.equal(r.b.enganou, 1);
  assert.deepEqual(r.a.enganadosPor, ["c"]);
});

test("máximo da rodada: votar na verdadeira e receber todos os votos", () => {
  const c = cedulaFixa();
  const r = L.calcularRodada(c, { a: "A", b: "B", c: "A" }, ["a", "b", "c"], { a: 1, b: 1, c: 1 });
  assert.equal(r.b.pontos, 4);
});

test("ninguém acerta: só contam os votos recebidos", () => {
  const r = L.calcularRodada(cedulaFixa(), { a: "A", b: "C", c: "A" }, ["a", "b", "c"], { a: 1, b: 1, c: 1 });
  assert.equal(r.a.pontos, 1);
  assert.equal(r.b.pontos, 2);
  assert.equal(r.c.pontos, 0);
  assert.ok(!r.a.acertou && !r.b.acertou && !r.c.acertou);
});

test("voto na própria definição não vale; quem não votou fica marcado", () => {
  const r = L.calcularRodada(cedulaFixa(), { a: "C", c: "B" }, ["a", "b", "c"], { a: 1, b: 1, c: 1 });
  assert.equal(r.a.pontos, 0);
  assert.equal(r.b.semVoto, true);
  assert.equal(r.c.pontos, 2);
});

test("definição repetida dá ponto a todos os autores", () => {
  const c = { opcoes: [{ id: "A" }, { id: "B" }, { id: "C" }], autoria: { A: ["a", "b"], C: ["c"] }, verdadeiraId: "B", iguaisVerdadeira: [] };
  const r = L.calcularRodada(c, { a: "C", b: "C", c: "A" }, ["a", "b", "c"], { a: 1, b: 1, c: 1 });
  assert.equal(r.a.pontos, 1);
  assert.equal(r.b.pontos, 1);
  assert.equal(r.c.pontos, 2);
});

test("quem escreveu igual à verdadeira não ganha pelos votos nela", () => {
  const c = { opcoes: [{ id: "A" }, { id: "B" }, { id: "C" }], autoria: { A: ["b"], C: ["c"] }, verdadeiraId: "B", iguaisVerdadeira: ["a"] };
  const r = L.calcularRodada(c, { a: "A", b: "B", c: "B" }, ["a", "b", "c"], { a: 1, b: 1, c: 1 });
  assert.equal(r.a.pontos, 0);
  assert.equal(r.b.pontos, 3);
  assert.equal(r.c.pontos, 2);
});

test("jogador sem definição fica marcado e ainda pode pontuar votando", () => {
  const c = { opcoes: [{ id: "A" }, { id: "B" }, { id: "C" }], autoria: { A: ["a"], C: ["c"] }, verdadeiraId: "B", iguaisVerdadeira: [] };
  const r = L.calcularRodada(c, { a: "B", b: "B", c: "A" }, ["a", "b", "c"], { a: "x", c: "y" });
  assert.equal(r.b.semDefinicao, true);
  assert.equal(r.b.pontos, 2);
});

test("placar soma pontos, acertos e enganos", () => {
  let p = L.placarVazio(["a", "b"]);
  p = L.somarPlacar(p, { a: { pontos: 3, acertou: true, enganou: 1 }, b: { pontos: 1, acertou: false, enganou: 1 } });
  p = L.somarPlacar(p, { a: { pontos: 2, acertou: true, enganou: 0 }, b: { pontos: 0, acertou: false, enganou: 0 } });
  assert.deepEqual(p.a, { pontos: 5, acertos: 2, enganos: 1 });
  assert.deepEqual(p.b, { pontos: 1, acertos: 0, enganos: 1 });
});

test("classificação com desempate por acertos, depois enganos, depois vitória dividida", () => {
  const js = ["a", "b", "c", "d"].map((id, i) => ({ id, nome: id, ordem: i }));
  const placar = {
    a: { pontos: 10, acertos: 3, enganos: 4 },
    b: { pontos: 10, acertos: 4, enganos: 2 },
    c: { pontos: 8, acertos: 1, enganos: 6 },
    d: { pontos: 10, acertos: 4, enganos: 2 },
  };
  const cl = L.classificar(js, placar);
  assert.deepEqual(cl.map((j) => j.id), ["b", "d", "a", "c"]);
  assert.deepEqual(cl.map((j) => j.posicao), [1, 1, 3, 4]);
  assert.deepEqual(L.vencedores(cl).map((j) => j.id), ["b", "d"]);
  const d = L.destaques(cl);
  assert.equal(d.mentiroso.id, "c");
  assert.equal(d.detetive.id, "b");
});

test("destaques ficam vazios quando ninguém pontuou", () => {
  const cl = L.classificar([{ id: "a", ordem: 0 }], {});
  assert.deepEqual(L.destaques(cl), { mentiroso: null, detetive: null });
});

test("faltam: quem não agiu e não foi pulado", () => {
  assert.deepEqual(L.faltam(["a", "b", "c"], { a: "x" }, { c: true }), ["b"]);
  assert.deepEqual(L.faltam(["a"], null, null), ["a"]);
});

test("dono da sala: continua, espera 30 s, passa adiante e o principal recupera", () => {
  const js = [{ id: "a", ordem: 1 }, { id: "b", ordem: 2 }, { id: "c", ordem: 3 }];
  const on = (ids, visto = {}) => Object.fromEntries(js.map((j) => [j.id, { online: ids.includes(j.id), vistoEm: visto[j.id] || 0 }]));
  assert.equal(L.donoDevido(js, on(["a", "b", "c"]), "a", "a", 100000), "a");
  assert.equal(L.donoDevido(js, on(["b", "c"], { a: 90000 }), "a", "a", 100000), "a", "ausente há 10 s");
  assert.equal(L.donoDevido(js, on(["b", "c"], { a: 60000 }), "a", "a", 100000), "b", "ausente há 40 s");
  assert.equal(L.donoDevido(js, on(["c"], { a: 0, b: 0 }), "b", "a", 100000), "c");
  assert.equal(L.donoDevido(js, on(["a", "c"]), "c", "a", 100000), "a", "principal volta");
  assert.equal(L.donoDevido(js.slice(1), on(["b", "c"]), "a", "a", 100000), "b", "dono removido");
});

test("tamanho da letra da cédula se adapta ao número de opções", () => {
  assert.equal(L.tamanhoCedula(4), 22);
  assert.equal(L.tamanhoCedula(11), 15);
  const t = [4, 5, 6, 7, 8, 9, 10, 11].map(L.tamanhoCedula);
  for (let i = 1; i < t.length; i++) assert.ok(t[i] <= t[i - 1]);
});
