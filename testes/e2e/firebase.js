/* Partida no modo online (Firebase), contra o emulador do Firebase, com cada jogador
   num "aparelho" separado (contexto de navegador próprio).
   Antes, rode:  firebase emulators:start --only database,auth --project demo-dicionario
   Uso: node testes/e2e/firebase.js [pasta-das-fotos] */
const path = require("path");
const fs = require("fs");
const assert = require("assert/strict");
const { chromium } = require("playwright");
const A = require("./ajuda");

const PASTA = process.argv[2] || path.join(__dirname, "fotos");
fs.mkdirSync(PASTA, { recursive: true });
const CELULAR = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };

(async () => {
  const navegador = await chromium.launch();
  const erros = [];
  const aparelho = async (nome, query = "emulador=1") => {
    const ctx = await navegador.newContext(CELULAR);
    const p = await ctx.newPage();
    p.__nome = nome;
    A.vigiar(p, erros);
    await p.goto(A.BASE + "?" + query);
    return p;
  };
  try {
    const ana = await aparelho("ana");
    await ana.locator("[data-a=criar]").waitFor({ timeout: 20000 });
    assert.equal(await ana.evaluate(() => window.__jogo.sala.tipo), "firebase");
    const codigo = await A.criarSala(ana, "Ana", 3);
    const bruno = await aparelho("bruno", `emulador=1&sala=${codigo}`);
    await A.entrarSala(bruno, "Bruno", 7);
    const carla = await aparelho("carla", `emulador=1&sala=${codigo}`);
    await A.entrarSala(carla, "Carla", 9);
    await ana.locator('[data-rodadas="5"]').click();
    await ana.locator("[data-comecar]").click();
    const todos = [ana, bruno, carla];

    for (let r = 1; r <= 2; r++) {
      for (const p of todos) await A.esperarFase(p, "escrita");
      await A.escrever(ana, `definicao da ana ${r}`);
      await A.escrever(bruno, `definicao do bruno ${r}`);
      // Bruno não consegue ler a definição da Ana (regras do banco)
      const lido = await bruno.evaluate(async (c) => {
        const F = window.FirebaseSDK;
        try {
          const s = await F.get(F.ref(F.getDatabase(), `salas/${c}/defs`));
          return "leu: " + JSON.stringify(s.val());
        } catch (e) {
          return "negado";
        }
      }, codigo);
      assert.equal(lido, "negado", "um jogador comum não pode ler as definições dos outros");
      // Carla recarrega a página no meio da rodada e volta sozinha
      if (r === 1) {
        await carla.reload();
        await A.esperarFase(carla, "escrita");
      }
      await A.escrever(carla, `definicao da carla ${r}`);
      for (const p of todos) await A.esperarFase(p, "votacao");
      if (r === 1) await carla.screenshot({ path: path.join(PASTA, "f01-votacao-firebase.png") });
      for (const p of todos) await A.votar(p);
      await A.esperarFase(ana, "revelacao");
      for (let passo = 1; passo <= 3; passo++) {
        await ana.locator("#btn-avancar").click();
        await A.pausa(500);
      }
      for (const p of todos) await A.esperarFase(p, "placar");
      if (r === 2) await bruno.screenshot({ path: path.join(PASTA, "f02-placar-firebase.png") });
      if (r === 1) await ana.locator("#btn-prox").click();
    }
    // Bruno tenta gravar o estado da partida (só o dono pode)
    const gravou = await bruno.evaluate(async (c) => {
      const F = window.FirebaseSDK;
      try {
        await F.set(F.ref(F.getDatabase(), `salas/${c}/estado/fase`), "final");
        return "gravou";
      } catch (e) {
        return "negado";
      }
    }, codigo);
    assert.equal(gravou, "negado", "só o dono grava o estado");
    await ana.locator("#botao-menu").click();
    await A.clicarTexto(ana, "ENCERRAR PARTIDA");
    await ana.locator(".sobreposicao button", { hasText: "ENCERRAR" }).last().click();
    for (const p of todos) await A.esperarFase(p, "final");
    console.log("OK    partida online (Firebase/emulador)");

    /* Dono cai: depois de 30 s o próximo vira dono (permissão via regras do banco). */
    await ana.locator("[data-denovo]").click();
    for (const p of todos) await A.esperarFase(p, "espera");
    await ana.context().close();
    const ini = Date.now();
    while (Date.now() - ini < 60000) {
      if (await bruno.evaluate(() => window.__jogo.E.v && window.__jogo.E.v.souDono)) break;
      await A.pausa(1000);
    }
    assert.equal(await bruno.evaluate(() => window.__jogo.E.v.souDono), true, "Bruno virou dono");
    await bruno.locator('[data-rodadas="15"]').click();
    await A.pausa(1500);
    assert.equal(await carla.evaluate(() => window.__jogo.E.v.info.rodadas), 15, "novo dono consegue mudar a sala");
    console.log(`OK    dono caiu e Bruno assumiu em ${((Date.now() - ini) / 1000).toFixed(0)} s`);
  } catch (e) {
    console.log("FALHA:", e.message);
    process.exitCode = 1;
  } finally {
    const relevantes = erros.filter((e) => !/permission_denied|PERMISSION_DENIED/.test(e));
    if (relevantes.length) {
      console.log("Erros no console:\n" + relevantes.join("\n"));
      process.exitCode = 1;
    } else console.log("Sem erros no console" + (erros.length ? ` (${erros.length} avisos de permissão esperados)` : "") + ".");
    await navegador.close();
  }
})();
