/* Funções comuns dos testes de navegador (Playwright). */
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:8765/";
const CELULAR = { viewport: { width: 390, height: 844 }, deviceScaleFactor: Number(process.env.ESCALA || 1), isMobile: true, hasTouch: true };

async function abrirNavegador(opcoes = {}) {
  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ ...CELULAR, ...opcoes });
  const erros = [];
  contexto.on("page", (p) => vigiar(p, erros));
  return { navegador, contexto, erros };
}

function vigiar(p, erros) {
  p.on("console", (m) => {
    if (m.type() === "error") erros.push(`[${p.__nome || "?"}] console: ${m.text()}`);
  });
  p.on("pageerror", (e) => erros.push(`[${p.__nome || "?"}] erro: ${e.message}`));
}

async function novaPagina(contexto, nome, query = "local=1") {
  const p = await contexto.newPage();
  p.__nome = nome;
  await p.goto(BASE + "?" + query);
  return p;
}

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

async function fase(p) {
  return p.evaluate(() => (window.__jogo.E.v ? window.__jogo.E.v.estado.fase : window.__jogo.E.tela));
}

async function esperarFase(p, alvo, tempo = 15000) {
  const ini = Date.now();
  while (Date.now() - ini < tempo) {
    const f = await fase(p);
    const ocupado = await p.evaluate(() => window.__jogo.E.ocupado);
    if (f === alvo && !ocupado) return;
    await pausa(100);
  }
  throw new Error(`${p.__nome}: esperava a fase ${alvo}, está em ${await fase(p)}`);
}

async function clicarTexto(p, texto, opts = {}) {
  const b = p.locator("button", { hasText: texto }).first();
  await b.waitFor({ state: "visible", timeout: opts.tempo || 10000 });
  await b.click({ timeout: opts.tempo || 10000 });
}

async function criarSala(p, nome, avatar) {
  await clicarTexto(p, "CRIAR SALA");
  await p.locator("#campo-nome").fill(nome);
  await p.locator(`[data-av="${avatar}"]`).click();
  await p.locator("[data-ok]").click();
  await esperarFase(p, "espera");
  return p.evaluate(() => window.__jogo.E.v.codigo);
}

async function entrarSala(p, nome, avatar) {
  await p.locator("#campo-nome").waitFor();
  await p.locator("#campo-nome").fill(nome);
  await p.locator(`[data-av="${avatar}"]`).click();
  await p.locator("[data-ok]").click();
  await esperarFase(p, "espera");
}

async function escrever(p, texto) {
  await p.locator("#campo-def").waitFor({ timeout: 10000 });
  await p.locator("#campo-def").fill(texto);
  await p.locator("#btn-def").click();
  await p.locator("#btn-def").click();
}

/* Vota na primeira opção que pode (ou na indicada). */
async function votar(p, letra) {
  await p.locator("#cedula [data-op]").first().waitFor({ timeout: 10000 });
  const alvo = letra ? p.locator(`#cedula [data-op="${letra}"]`) : p.locator("#cedula [data-op]:not([disabled])").first();
  await alvo.click();
  await p.locator("#btn-voto").click();
  await p.locator("#btn-voto").click();
}

module.exports = { BASE, abrirNavegador, novaPagina, pausa, fase, esperarFase, clicarTexto, criarSala, entrarSala, escrever, votar, vigiar };
