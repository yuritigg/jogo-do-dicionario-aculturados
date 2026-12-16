/* Joga uma partida completa de 5 rodadas com 3 jogadores (3 abas, modo local)
   e tira fotos de cada tela. Uso: node testes/e2e/partida.js [pasta-das-fotos] */
const path = require("path");
const fs = require("fs");
const A = require("./ajuda");

const PASTA = process.argv[2] || path.join(__dirname, "fotos");

(async () => {
  fs.mkdirSync(PASTA, { recursive: true });
  const { navegador, contexto, erros } = await A.abrirNavegador();
  const foto = async (p, nome) => {
    await A.pausa(1600);
    await p.screenshot({ path: path.join(PASTA, nome + ".png"), fullPage: true });
  };
  try {
    const ana = await A.novaPagina(contexto, "ana");
    await ana.evaluate(() => localStorage.clear());
    await ana.reload();
    await ana.locator("[data-a=criar]").waitFor();
    await foto(ana, "01-inicio");
    const codigo = await A.criarSala(ana, "Ana", 10);
    const bruno = await A.novaPagina(contexto, "bruno", `local=1&sala=${codigo}`);
    await A.pausa(800);
    await foto(bruno, "02-quem-e-voce");
    await A.entrarSala(bruno, "Bruno", 11);
    const carla = await A.novaPagina(contexto, "carla", `local=1&sala=${codigo}`);
    await A.entrarSala(carla, "Carla", 12);
    await ana.locator('[data-rodadas="5"]').click();
    await A.pausa(500);
    await foto(ana, "03-sala-de-espera-dono");
    await foto(bruno, "04-sala-de-espera-jogador");
    await ana.locator("[data-comecar]").click();

    const todos = [ana, bruno, carla];
    for (let r = 1; r <= 5; r++) {
      for (const p of todos) await A.esperarFase(p, "escrita");
      if (r === 1) await foto(ana, "05-escrita");
      await A.escrever(ana, `invencao da ana numero ${r}`);
      await A.escrever(bruno, `Mentira do Bruno ${r}.`);
      if (r === 1) await foto(carla, "06-escrita-painel");
      await A.escrever(carla, `coisa que a carla inventou na rodada ${r}`);
      for (const p of todos) await A.esperarFase(p, "votacao");
      if (r === 1) await foto(bruno, "07-votacao");
      for (const p of todos) await A.votar(p);
      await A.esperarFase(ana, "revelacao");
      for (let passo = 1; passo <= 4; passo++) {
        if (r === 1) await foto(bruno, `08-revelacao-passo-${passo}`);
        await ana.locator("#btn-avancar").click();
        await A.pausa(400);
      }
      for (const p of todos) await A.esperarFase(p, "placar");
      if (r === 1 || r === 3) await foto(carla, `09-placar-rodada-${r}`);
      await ana.locator("#btn-prox").click();
    }
    for (const p of todos) await A.esperarFase(p, "final");
    await A.pausa(2500);
    await foto(ana, "10-final-dono");
    await foto(carla, "11-final-jogador");
    const placar = await ana.evaluate(() => window.__jogo.E.v.estado.placar);
    console.log("Placar final:", JSON.stringify(placar));
  } catch (e) {
    console.error("FALHOU:", e.message);
    for (const p of contexto.pages()) await p.screenshot({ path: path.join(PASTA, `erro-${p.__nome}.png`), fullPage: true }).catch(() => {});
    process.exitCode = 1;
  } finally {
    if (erros.length) {
      console.log("Erros no console:\n" + erros.join("\n"));
      process.exitCode = 1;
    } else console.log("Sem erros no console.");
    await navegador.close();
  }
})();
