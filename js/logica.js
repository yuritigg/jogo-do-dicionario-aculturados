/* Regras do jogo, sem nada de interface.
   Funciona no navegador (window.Logica) e no Node (module.exports), para os testes. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.Logica = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const LIMITES = {
    minJogadores: 3,
    maxJogadores: 10,
    minDefinicao: 3,
    maxDefinicao: 120,
    maxNome: 12,
    rodadas: [5, 15, 30],
    rodadasPadrao: 15,
    avatares: 12,
    donoAusenteMs: 30000,
    salaExpiraMs: 24 * 60 * 60 * 1000,
  };

  /* Letras do código da sala, sem as que se confundem (I, L, O). */
  const LETRAS_CODIGO = "ABCDEFGHJKMNPQRSTUVWXYZ";

  /* ---------- Sorteio ---------- */

  function aleatorio(seed) {
    let a = seed >>> 0 || 1;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function embaralhar(lista, rnd = Math.random) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function gerarCodigo(rnd = Math.random) {
    let c = "";
    for (let i = 0; i < 4; i++) c += LETRAS_CODIGO[Math.floor(rnd() * LETRAS_CODIGO.length)];
    return c;
  }

  function codigoValido(c) {
    return typeof c === "string" && c.length === 4 && [...c].every((l) => LETRAS_CODIGO.includes(l));
  }

  /* Limpa o que o jogador digitou no campo do código. */
  function limparCodigo(c) {
    return String(c || "")
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 4);
  }

  /* Prefere palavras que ainda não saíram; se todas já saíram, recomeça. */
  function sortearPalavra(banco, usadas = [], rnd = Math.random) {
    if (!banco.length) return null;
    const ja = new Set(usadas);
    let opcoes = banco.filter((p) => !ja.has(p.id));
    if (!opcoes.length) opcoes = banco;
    return opcoes[Math.floor(rnd() * opcoes.length)];
  }

  /* ---------- Textos ---------- */

  function semAcento(t) {
    return String(t).normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function espacos(t) {
    return String(t == null ? "" : t).replace(/\s+/g, " ").trim();
  }

  /* Como a definição aparece na cédula: maiúsculas, sem pontuação no fim, espaços normalizados. */
  function normalizarDefinicao(t) {
    return espacos(t)
      .replace(/[\s.!?;:,…\-–—]+$/u, "")
      .trim()
      .toLocaleUpperCase("pt-BR");
  }

  /* Chave para saber se duas definições são "exatamente iguais" (sem diferenciar maiúsculas, acentos e pontuação). */
  function chaveDefinicao(t) {
    return semAcento(normalizarDefinicao(t))
      .replace(/[^A-Z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function validarDefinicao(t) {
    const n = normalizarDefinicao(t);
    if (n.length < LIMITES.minDefinicao) return "ESCREVA PELO MENOS " + LIMITES.minDefinicao + " LETRAS";
    if (espacos(t).length > LIMITES.maxDefinicao) return "MÁXIMO DE " + LIMITES.maxDefinicao + " CARACTERES";
    return null;
  }

  function normalizarNome(n) {
    return espacos(n).slice(0, LIMITES.maxNome);
  }

  function chaveNome(n) {
    return semAcento(normalizarNome(n)).toUpperCase();
  }

  /* jogadores: lista de { id, nome, avatar }. ignorarId: o próprio jogador, ao reconectar. */
  function validarEntrada(nome, avatar, jogadores, ignorarId) {
    const n = normalizarNome(nome);
    if (!n) return "DIGITE SEU NOME";
    const outros = jogadores.filter((j) => j.id !== ignorarId);
    if (outros.some((j) => chaveNome(j.nome) === chaveNome(n))) return "ESSE NOME JÁ ESTÁ NA SALA";
    if (!(Number.isInteger(avatar) && avatar >= 1 && avatar <= LIMITES.avatares)) return "ESCOLHA UM AVATAR";
    if (outros.some((j) => j.avatar === avatar)) return "ESSE AVATAR ACABOU DE SER ESCOLHIDO";
    if (outros.length >= LIMITES.maxJogadores) return "SALA CHEIA";
    return null;
  }

  /* ---------- Cédula ---------- */

  const ROTULOS = "ABCDEFGHIJKLMNOP";

  /* definicoes: { idJogador: texto }. verdadeira: texto da definição verdadeira.
     ordem: ids dos jogadores na ordem de entrada (só para o resultado ser estável).
     Devolve:
       opcoes: [{ id: "A", texto }] já embaralhadas, sem dizer de quem é cada uma;
       autoria: { "B": [ids] } só das opções escritas por jogadores;
       verdadeiraId: "C";
       iguaisVerdadeira: [ids] de quem escreveu exatamente a verdadeira. */
  function montarCedula(definicoes, verdadeira, ordem, rnd = Math.random) {
    const grupos = new Map(); // chave -> { texto, autores }
    const chaveVerdadeira = chaveDefinicao(verdadeira);
    const iguaisVerdadeira = [];
    const ids = (ordem || Object.keys(definicoes)).filter((id) => definicoes[id] != null);
    for (const id of ids) {
      const texto = normalizarDefinicao(definicoes[id]);
      if (!texto) continue;
      const chave = chaveDefinicao(texto);
      if (chave === chaveVerdadeira) {
        iguaisVerdadeira.push(id);
        continue;
      }
      if (!grupos.has(chave)) grupos.set(chave, { texto, autores: [] });
      grupos.get(chave).autores.push(id);
    }
    const itens = [...grupos.values()].map((g) => ({ texto: g.texto, autores: g.autores, verdadeira: false }));
    itens.push({ texto: normalizarDefinicao(verdadeira), autores: [], verdadeira: true });
    const misturados = embaralhar(itens, rnd);
    const opcoes = [];
    const autoria = {};
    let verdadeiraId = null;
    misturados.forEach((item, i) => {
      const id = ROTULOS[i];
      opcoes.push({ id, texto: item.texto });
      if (item.verdadeira) verdadeiraId = id;
      else autoria[id] = item.autores;
    });
    return { opcoes, autoria, verdadeiraId, iguaisVerdadeira };
  }

  /* Opção da cédula escrita por este jogador (para bloquear o voto nela), comparando o texto. */
  function opcaoPropria(opcoes, minhaDefinicao) {
    if (minhaDefinicao == null || minhaDefinicao === "") return null;
    const k = chaveDefinicao(minhaDefinicao);
    const o = opcoes.find((x) => chaveDefinicao(x.texto) === k);
    return o ? o.id : null;
  }

  /* ---------- Fases ---------- */

  /* Quem ainda falta agir na fase: participantes que não agiram e não foram pulados. */
  function faltam(participantes, feitos, pulados) {
    const f = feitos || {};
    const p = pulados || {};
    return participantes.filter((id) => f[id] == null && !p[id]);
  }

  /* ---------- Pontos ---------- */

  const PONTOS = { acertar: 2, enganar: 1 };

  /* cedula: resultado de montarCedula. votos: { idJogador: idOpcao }. participantes: ids.
     definicoes: { id: texto } (só para saber quem ficou de fora). */
  function calcularRodada(cedula, votos, participantes, definicoes) {
    const r = {};
    for (const id of participantes) {
      r[id] = { pontos: 0, acertou: false, enganou: 0, votouEm: null, enganadosPor: [], semDefinicao: false, semVoto: false };
      if (!definicoes || definicoes[id] == null || definicoes[id] === "") r[id].semDefinicao = true;
    }
    const autoresDe = (op) => cedula.autoria[op] || [];
    for (const votante of participantes) {
      const op = votos ? votos[votante] : null;
      if (op == null) {
        r[votante].semVoto = true;
        continue;
      }
      r[votante].votouEm = op;
      if (op === cedula.verdadeiraId) {
        if (cedula.iguaisVerdadeira.includes(votante)) continue; // não pode votar na própria
        r[votante].acertou = true;
        r[votante].pontos += PONTOS.acertar;
      } else {
        const autores = autoresDe(op);
        if (autores.includes(votante)) continue; // voto na própria não vale
        for (const a of autores) {
          if (!r[a]) continue;
          r[a].enganou += 1;
          r[a].pontos += PONTOS.enganar;
          r[a].enganadosPor.push(votante);
        }
      }
    }
    return r;
  }

  /* Voto válido? (existe a opção e não é do próprio jogador.) */
  function votoValido(cedula, idJogador, idOpcao) {
    if (!cedula.opcoes.some((o) => o.id === idOpcao)) return false;
    if (idOpcao === cedula.verdadeiraId) return !cedula.iguaisVerdadeira.includes(idJogador);
    return !(cedula.autoria[idOpcao] || []).includes(idJogador);
  }

  function placarVazio(ids) {
    const p = {};
    ids.forEach((id) => (p[id] = { pontos: 0, acertos: 0, enganos: 0 }));
    return p;
  }

  function somarPlacar(placar, resultado) {
    const novo = {};
    for (const id of Object.keys(placar)) novo[id] = { ...placar[id] };
    for (const [id, r] of Object.entries(resultado)) {
      if (!novo[id]) novo[id] = { pontos: 0, acertos: 0, enganos: 0 };
      novo[id].pontos += r.pontos;
      if (r.acertou) novo[id].acertos += 1;
      novo[id].enganos += r.enganou;
    }
    return novo;
  }

  /* Ordena pelo placar. Desempate: mais acertos, depois mais enganos. Empate total divide a posição.
     jogadores: [{ id, nome, avatar, ordem }]. Devolve [{ ...jogador, pontos, acertos, enganos, posicao }]. */
  function classificar(jogadores, placar) {
    const dados = (j) => placar[j.id] || { pontos: 0, acertos: 0, enganos: 0 };
    const lista = jogadores
      .map((j) => ({ ...j, ...dados(j) }))
      .sort(
        (a, b) =>
          b.pontos - a.pontos ||
          b.acertos - a.acertos ||
          b.enganos - a.enganos ||
          (a.ordem || 0) - (b.ordem || 0)
      );
    lista.forEach((j, i) => {
      const ant = lista[i - 1];
      j.posicao = ant && ant.pontos === j.pontos && ant.acertos === j.acertos && ant.enganos === j.enganos ? ant.posicao : i + 1;
    });
    return lista;
  }

  function vencedores(classificacao) {
    return classificacao.filter((j) => j.posicao === 1);
  }

  /* Curiosidades do resultado final. Empate no destaque: fica com quem tem mais pontos. */
  function destaques(classificacao) {
    const melhor = (campo) => {
      let m = null;
      for (const j of classificacao) if (j[campo] > 0 && (!m || j[campo] > m[campo])) m = j;
      return m;
    };
    return { mentiroso: melhor("enganos"), detetive: melhor("acertos") };
  }

  /* ---------- Dono da sala ---------- */

  /* Quem deve ser o dono agora.
     jogadores: [{ id, ordem }]; presenca: { id: { online, vistoEm } }.
     Regras: o dono principal sempre recupera o papel quando está online.
     O dono atual continua enquanto estiver online ou ausente há menos de 30 s.
     Senão, passa para o primeiro jogador online pela ordem de entrada. */
  function donoDevido(jogadores, presenca, donoAtual, donoPrincipal, agora) {
    const p = presenca || {};
    const existe = (id) => jogadores.some((j) => j.id === id);
    const online = (id) => !!(p[id] && p[id].online);
    if (existe(donoPrincipal) && online(donoPrincipal)) return donoPrincipal;
    if (existe(donoAtual)) {
      if (online(donoAtual)) return donoAtual;
      const visto = (p[donoAtual] && p[donoAtual].vistoEm) || 0;
      if (agora - visto < LIMITES.donoAusenteMs) return donoAtual;
    }
    const fila = jogadores.slice().sort((a, b) => a.ordem - b.ordem);
    const on = fila.find((j) => online(j.id));
    if (on) return on.id;
    return existe(donoAtual) ? donoAtual : fila.length ? fila[0].id : null;
  }

  /* ---------- Tela ---------- */

  /* Tamanho da letra da cédula conforme o número de opções: 22 px com 4 ou menos, 15 px com 11 ou mais. */
  function tamanhoCedula(n) {
    if (n <= 4) return 22;
    if (n >= 11) return 15;
    return Math.round(22 - ((n - 4) * 7) / 7);
  }

  return {
    LIMITES,
    LETRAS_CODIGO,
    PONTOS,
    aleatorio,
    embaralhar,
    gerarCodigo,
    codigoValido,
    limparCodigo,
    sortearPalavra,
    semAcento,
    normalizarDefinicao,
    chaveDefinicao,
    validarDefinicao,
    normalizarNome,
    chaveNome,
    validarEntrada,
    montarCedula,
    opcaoPropria,
    faltam,
    calcularRodada,
    votoValido,
    placarVazio,
    somarPlacar,
    classificar,
    vencedores,
    destaques,
    donoDevido,
    tamanhoCedula,
  };
});
