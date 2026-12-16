/* Casos especiais, cada um num navegador separado (modo local).
   Uso: node testes/e2e/casos.js [pasta-das-fotos] [nome-do-caso] */
const path = require("path");
const fs = require("fs");
const assert = require("assert/strict");
const A = require("./ajuda");

const PASTA = process.argv[2] || path.join(__dirname, "fotos");
const SO = process.argv[3];
fs.mkdirSync(PASTA, { recursive: true });

const v = (p) => p.evaluate(() => window.__jogo.E.v);
const foto = async (p, nome) => {
  await A.pausa(1500);
  await p.screenshot({ path: path.join(PASTA, nome + ".png"), fullPage: true });
};
const textoTela = (p) => p.evaluate(() => document.body.innerText);
async function esperarTexto(p, trecho, tempo = 15000) {
  const ini = Date.now();
  while (Date.now() - ini < tempo) {
    if ((await textoTela(p)).includes(trecho)) return;
    await A.pausa(150);
  }
  throw new Error(`${p.__nome}: não apareceu "${trecho}"`);
}
async function confirmarSobreposicao(p, texto) {
  await A.clicarTexto(p.locator ? p : p, texto);
}

/* Cria a sala com n jogadores e devolve as páginas. */
async function montar(contexto, nomes, rodadas = 5) {
  const pags = [];
  const dono = await A.novaPagina(contexto, nomes[0]);
  await dono.locator("[data-a=criar]").waitFor();
  const codigo = await A.criarSala(dono, nomes[0], 1);
  pags.push(dono);
  for (let i = 1; i < nomes.length; i++) {
    const p = await A.novaPagina(contexto, nomes[i], `local=1&sala=${codigo}`);
    await A.entrarSala(p, nomes[i], i + 1);
    pags.push(p);
  }
  await dono.locator(`[data-rodadas="${rodadas}"]`).click();
  return { codigo, pags };
}

async function rodadaNormal(pags, prefixo = "def") {
  for (const p of pags) await A.esperarFase(p, "escrita");
  for (let i = 0; i < pags.length; i++) await A.escrever(pags[i], `${prefixo} do jogador ${i} ${Math.random().toString(36).slice(2, 6)}`);
  for (const p of pags) await A.esperarFase(p, "votacao");
  for (const p of pags) await A.votar(p);
  await A.esperarFase(pags[0], "revelacao");
}

const CASOS = {
  async reconexao(contexto) {
    const { codigo, pags } = await montar(contexto, ["Ana", "Bruno", "Carla"]);
    const [ana, bruno, carla] = pags;
    await ana.locator("[data-comecar]").click();
    for (const p of pags) await A.esperarFase(p, "escrita");
    // Bruno recarrega a página: volta sozinho para a escrita
    await bruno.reload();
    await A.esperarFase(bruno, "escrita");
    // Carla fecha a página: aparece CAIU e o dono pode seguir sem ela
    await carla.close();
    await esperarTexto(ana, "CAIU");
    await A.escrever(ana, "vasilha de ferro com alca");
    await A.escrever(bruno, "danca tipica do interior");
    await foto(ana, "c01-caiu-seguir-sem-ele");
    await ana.locator("[data-seguir]").click();
    await ana.locator(".sobreposicao button", { hasText: "SEGUIR SEM ELE" }).click();
    await A.esperarFase(ana, "votacao");
    // Carla volta por outro aparelho (nova aba): código + "sou dessa partida"
    const carla2 = await A.novaPagina(contexto, "carla2", `local=1&sala=${codigo}`);
    await esperarTexto(carla2, "A PARTIDA JÁ COMEÇOU");
    await foto(carla2, "c02-partida-ja-comecou");
    await A.clicarTexto(carla2, "SOU DESSA PARTIDA");
    await esperarTexto(carla2, "TOQUE NO SEU NOME");
    await foto(carla2, "c03-reconectar");
    await carla2.locator("[data-id]").first().click();
    await A.clicarTexto(carla2, "VOLTAR PARA A PARTIDA");
    await A.esperarFase(carla2, "votacao");
    const opcoes = (await v(carla2)).estado.cedula.length;
    assert.equal(opcoes, 3, "Carla ficou sem definição: 2 definições + a verdadeira");
    await esperarTexto(ana, "CARLA VOLTOU");
    for (const p of [ana, bruno, carla2]) await A.votar(p);
    await A.esperarFase(ana, "revelacao");
    for (let i = 0; i < 3; i++) {
      await ana.locator("#btn-avancar").click();
      await A.pausa(300);
    }
    await esperarTexto(carla2, "SEM DEFINIÇÃO");
    await foto(carla2, "c04-pontos-sem-definicao");
  },

  async donoCai(contexto) {
    const { codigo, pags } = await montar(contexto, ["Ana", "Bruno", "Carla"]);
    const [ana, bruno, carla] = pags;
    await ana.locator("[data-comecar]").click();
    await rodadaNormal(pags);
    await ana.close();
    // depois de 30 s, o dono passa para o próximo pela ordem de entrada
    await esperarTexto(bruno, "AGORA VOCÊ É O DONO DA SALA", 45000);
    await bruno.locator("#btn-avancar").waitFor({ timeout: 10000 });
    await foto(bruno, "c05-novo-dono");
    await bruno.locator("#btn-avancar").click();
    // Ana volta e recupera o papel de dono
    const ana2 = await A.novaPagina(contexto, "ana2", `local=1&sala=${codigo}`);
    await A.clicarTexto(ana2, "SOU DESSA PARTIDA");
    await ana2.locator("[data-id]").first().click();
    await A.clicarTexto(ana2, "VOLTAR PARA A PARTIDA");
    await A.esperarFase(ana2, "revelacao");
    await ana2.locator("#btn-avancar").waitFor({ timeout: 15000 });
    assert.equal((await v(carla)).souDono, false);
    assert.equal((await v(ana2)).souDono, true);
  },

  async removerEPoucos(contexto) {
    const { pags } = await montar(contexto, ["Ana", "Bruno", "Carla"]);
    const [ana, bruno, carla] = pags;
    await ana.locator("[data-comecar]").click();
    await A.esperarFase(ana, "escrita");
    await ana.locator("#botao-menu").click();
    await A.clicarTexto(ana, "REMOVER JOGADOR");
    await ana.locator(".lista-remover [data-id]").last().click();
    await A.clicarTexto(ana, "REMOVER");
    await esperarTexto(carla, "VOCÊ FOI REMOVIDO DA SALA");
    await foto(carla, "c06-removido");
    await A.esperarFase(ana, "final");
    await esperarTexto(bruno, "FICARAM MENOS DE 3 JOGADORES");
    await foto(bruno, "c07-final-poucos");
  },

  async encerrarEJogarDeNovo(contexto) {
    const { pags } = await montar(contexto, ["Ana", "Bruno", "Carla"], 15);
    const [ana] = pags;
    await ana.locator("[data-comecar]").click();
    await rodadaNormal(pags);
    for (let i = 0; i < 4; i++) {
      await ana.locator("#btn-avancar").click();
      await A.pausa(300);
    }
    await A.esperarFase(ana, "placar");
    await ana.locator("#botao-menu").click();
    await A.pausa(500);
    await foto(ana, "c08-menu-dono");
    await A.clicarTexto(ana, "ENCERRAR PARTIDA");
    await A.clicarTexto(ana, "ENCERRAR");
    for (const p of pags) await A.esperarFase(p, "final");
    await esperarTexto(pags[1], "PARTIDA ENCERRADA PELO DONO");
    await A.clicarTexto(ana, "JOGAR DE NOVO");
    for (const p of pags) await A.esperarFase(p, "espera");
    const e = (await v(ana)).estado;
    assert.equal(e.partida, 2);
    await ana.locator("[data-comecar]").click();
    for (const p of pags) await A.esperarFase(p, "escrita");
    const placar = (await v(ana)).estado.placar;
    assert.ok(Object.values(placar).every((x) => x.pontos === 0), "pontos zerados");
  },

  async entradaInvalida(contexto) {
    const { codigo, pags } = await montar(contexto, ["Ana", "Bruno"]);
    const [ana] = pags;
    assert.ok(await ana.locator("[data-comecar]").isDisabled(), "COMEÇAR bloqueado com 2");
    await esperarTexto(ana, "FALTA 1 JOGADOR");
    // código que não existe
    const x = await A.novaPagina(contexto, "x");
    await A.clicarTexto(x, "ENTRAR NUMA SALA");
    await x.locator("#campo-codigo").fill("ZZZZ");
    await A.clicarTexto(x, "CONTINUAR");
    await esperarTexto(x, "SALA NÃO ENCONTRADA");
    await foto(x, "c09-sala-nao-encontrada");
    // nome repetido
    await x.locator("#campo-codigo").fill(codigo);
    await A.clicarTexto(x, "CONTINUAR");
    await x.locator("#campo-nome").fill("ana");
    await x.locator('[data-av="5"]').click();
    await x.locator("[data-ok]").click();
    await esperarTexto(x, "ESSE NOME JÁ ESTÁ NA SALA");
    await foto(x, "c10-nome-repetido");
    assert.ok(await x.locator('[data-av="1"]').isDisabled(), "avatar da Ana bloqueado");
  },

  async dezJogadores(contexto) {
    const nomes = ["Ana", "Bruno", "Carla", "Davi", "Eva", "Fábio", "Gabi", "Hugo", "Iara", "Júlio"];
    const { codigo, pags } = await montar(contexto, nomes);
    const onze = await A.novaPagina(contexto, "onze", `local=1&sala=${codigo}`);
    await esperarTexto(onze, "SALA CHEIA");
    await foto(pags[0], "c11-sala-cheia-10");
    await pags[0].locator("[data-comecar]").click();
    for (const p of pags) await A.esperarFase(p, "escrita");
    const pal = await pags[0].evaluate(() => window.__jogo.E.v.palavra);
    // Ana escreve exatamente a verdadeira; Bruno e Carla escrevem a mesma coisa
    await A.escrever(pags[0], pal.definicao.toLowerCase() + ".");
    await A.escrever(pags[1], "Lontra de duas cabeças");
    await A.escrever(pags[2], "lontra de duas cabecas.");
    const longas = [
      "Ferramenta de ferro usada pelos antigos ferreiros para dar forma às ferraduras dos cavalos de carga do sertão",
      "pequeno pássaro azul",
      "dança",
      "Vasilha de barro com tampa onde se guardava a farinha de mandioca nas casas do interior nordestino antigamente",
      "nome dado ao primeiro dia de chuva depois de uma seca longa",
      "pessoa que fala demais",
      "doce de leite",
    ];
    for (let i = 3; i < 10; i++) await A.escrever(pags[i], longas[i - 3]);
    for (const p of pags) await A.esperarFase(p, "votacao");
    const ced = (await v(pags[3])).estado.cedula;
    assert.equal(ced.length, 9, "10 definições: Ana = verdadeira, Bruno = Carla, + verdadeira = 9 opções");
    await foto(pags[3], "c12-cedula-9-opcoes");
    await foto(pags[1], "c13-cedula-a-sua-repetida");
    const verdadeira = await pags[0].evaluate(() => {
      const v = window.__jogo.E.v;
      return v.estado.cedula.find((o) => window.__jogo.L.chaveDefinicao(o.texto) === window.__jogo.L.chaveDefinicao(v.palavra.definicao)).id;
    });
    assert.ok(await pags[0].locator(`#cedula [data-op="${verdadeira}"]`).isDisabled(), "Ana não vota na verdadeira, que é a dela");
    for (let i = 0; i < 10; i++) await A.votar(pags[i], i === 0 ? null : i < 5 ? verdadeira : null);
    await A.esperarFase(pags[0], "revelacao");
    for (let i = 0; i < 2; i++) {
      await pags[0].locator("#btn-avancar").click();
      await A.pausa(300);
    }
    await foto(pags[4], "c14-revelacao-verdadeira-10");
    await pags[0].locator("#btn-avancar").click();
    await A.pausa(400);
    await foto(pags[4], "c15-pontos-10");
    const r = (await v(pags[0])).estado.revelado.resultado;
    const ids = (await v(pags[0])).participantes;
    assert.equal(r[ids[0]].enganou, 0, "votos na verdadeira não dão ponto ao autor igual");
  },
};

(async () => {
  let falhas = 0;
  for (const [nome, fn] of Object.entries(CASOS)) {
    if (SO && SO !== nome) continue;
    const { navegador, contexto, erros } = await A.abrirNavegador();
    const ini = Date.now();
    try {
      await fn(contexto);
      if (erros.length) throw new Error("erros no console:\n" + erros.join("\n"));
      console.log(`OK    ${nome} (${((Date.now() - ini) / 1000).toFixed(1)} s)`);
    } catch (e) {
      falhas++;
      console.log(`FALHA ${nome}: ${e.message}`);
      for (const p of contexto.pages()) await p.screenshot({ path: path.join(PASTA, `erro-${nome}-${p.__nome}.png`), fullPage: true }).catch(() => {});
    } finally {
      await navegador.close();
    }
  }
  process.exitCode = falhas ? 1 : 0;
})();
