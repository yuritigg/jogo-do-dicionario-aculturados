/* A sala online: quem está nela, em que fase a partida está e as ações de cada jogador.
   O celular do dono da sala é quem faz as contas (sorteia a palavra, monta a cédula,
   soma os pontos e avança as fases). Os outros só gravam o que o próprio jogador faz.

   Estrutura no banco (salas/CODIGO):
     info:      { criadaEm, atualizadaEm, dono, donoPrincipal, rodadas }
     jogadores: { id: { nome, avatar, ordem, uid } }
     presenca:  { id: { online, vistoEm } }
     estado:    fase da partida (ver abaixo), gravado só pelo dono
     defs/R/id, votos/R/id:    definição e voto de cada jogador na rodada R (só o dono lê todos)
     prontos/R/escrita|votacao/id: true    (todos leem: é o painel "PRONTO")
     privado/R: { autoria, verdadeiraId, iguaisVerdadeira }  (só o dono lê até a revelação)

   estado.fase: "espera" | "escrita" | "votacao" | "revelacao" | "placar" | "final" */
(function () {
  "use strict";

  const L = window.Logica;
  const LIM = L.LIMITES;
  const FASES_JOGO = ["escrita", "votacao", "revelacao", "placar"];

  function novoId() {
    return "j" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
  }

  function criarSala(T, banco) {
    const porId = new Map(banco.map((p) => [p.id, p]));
    const memoria = T.tipo === "local" ? sessionStorage : localStorage;
    const CHAVE_MEMORIA = "dp-sala-v1";

    const S = {
      uid: null,
      codigo: null,
      eu: null,
      conectado: true,
      info: null,
      jogadores: {},
      presenca: {},
      estado: null,
      prontos: {},
      minhaDef: null,
      meuVoto: null,
      defs: {},
      votos: {},
      privado: null,
      fuiVisto: false,
      salaVista: false,
    };
    const ouvintesApp = new Set();
    let parar = [];
    let pararRodada = [];
    let pararDono = [];
    let chaveRodada = null;
    let chaveDono = null;
    let relogio = null;
    let avaliando = false;
    let reavaliar = false;

    const base = () => "salas/" + S.codigo;
    const rk = (e = S.estado) => (e && e.rodada ? `${e.partida || 1}-${e.rodada}` : null);

    /* ---------- Memória do aparelho ---------- */

    function lembrar(saiu = false) {
      try {
        memoria.setItem(CHAVE_MEMORIA, JSON.stringify({ codigo: S.codigo, eu: S.eu, saiu }));
      } catch (e) { /* sem armazenamento */ }
    }
    function esquecer() {
      try {
        memoria.removeItem(CHAVE_MEMORIA);
      } catch (e) { /* sem armazenamento */ }
    }
    function lembrada() {
      try {
        return JSON.parse(memoria.getItem(CHAVE_MEMORIA));
      } catch (e) {
        return null;
      }
    }

    /* ---------- Visão para as telas ---------- */

    function listaJogadores() {
      return Object.entries(S.jogadores || {})
        .map(([id, j]) => ({ id, ...j, online: !!(S.presenca[id] && S.presenca[id].online) }))
        .sort((a, b) => a.ordem - b.ordem);
    }

    function visao() {
      const e = S.estado || { fase: "espera" };
      const jogadores = listaJogadores();
      const existe = new Set(jogadores.map((j) => j.id));
      const participantes = (e.participantes || []).filter((id) => existe.has(id));
      return {
        codigo: S.codigo,
        eu: S.eu,
        souDono: !!(S.info && S.info.dono === S.eu),
        info: S.info,
        jogadores,
        participantes,
        estado: e,
        prontos: S.prontos || {},
        minhaDef: S.minhaDef,
        meuVoto: S.meuVoto,
        conectado: S.conectado,
        palavra: e.palavraId ? porId.get(e.palavraId) || null : null,
        souParticipante: participantes.includes(S.eu),
      };
    }

    function notificar(tipo) {
      const v = visao();
      for (const cb of ouvintesApp) {
        try {
          cb(v, tipo);
        } catch (err) {
          console.error(err);
        }
      }
    }

    /* ---------- Ouvir o banco ---------- */

    function pararTudo() {
      [...parar, ...pararRodada, ...pararDono].forEach((f) => f());
      parar = [];
      pararRodada = [];
      pararDono = [];
      chaveRodada = null;
      chaveDono = null;
      clearInterval(relogio);
      relogio = null;
    }

    function ouvirRodada() {
      const k = rk();
      if (k === chaveRodada) return;
      pararRodada.forEach((f) => f());
      pararRodada = [];
      chaveRodada = k;
      S.prontos = {};
      S.minhaDef = null;
      S.meuVoto = null;
      if (!k) return;
      pararRodada.push(T.ouvir(`${base()}/prontos/${k}`, (v) => { S.prontos = v || {}; mudou(); }));
      pararRodada.push(T.ouvir(`${base()}/defs/${k}/${S.eu}`, (v) => { S.minhaDef = v; mudou(); }));
      pararRodada.push(T.ouvir(`${base()}/votos/${k}/${S.eu}`, (v) => { S.meuVoto = v; mudou(); }));
    }

    function ouvirComoDono() {
      const souDono = S.info && S.info.dono === S.eu;
      const k = souDono ? rk() : null;
      if (k === chaveDono) return;
      pararDono.forEach((f) => f());
      pararDono = [];
      chaveDono = k;
      S.defs = {};
      S.votos = {};
      S.privado = null;
      if (!k) return;
      pararDono.push(T.ouvir(`${base()}/defs/${k}`, (v) => { S.defs = v || {}; mudou(); }));
      pararDono.push(T.ouvir(`${base()}/votos/${k}`, (v) => { S.votos = v || {}; mudou(); }));
      pararDono.push(T.ouvir(`${base()}/privado/${k}`, (v) => { S.privado = v; mudou(); }));
    }

    function mudou(tipo) {
      if (!S.codigo) return;
      if (S.info) S.salaVista = true;
      else if (S.salaVista) return sairComAviso("A SALA FOI ENCERRADA");
      if (S.jogadores && S.jogadores[S.eu]) S.fuiVisto = true;
      else if (S.fuiVisto && S.info) return sairComAviso("VOCÊ FOI REMOVIDO DA SALA");
      ouvirRodada();
      ouvirComoDono();
      notificar(tipo);
      avaliar();
    }

    function sairComAviso(msg) {
      const tinha = S.codigo;
      pararTudo();
      T.cancelarDesconexao(`salas/${tinha}/presenca/${S.eu}`);
      esquecer();
      S.codigo = null;
      S.eu = null;
      for (const cb of ouvintesApp) cb(null, "saiu", msg);
    }

    function conectar(codigo, eu) {
      pararTudo();
      Object.assign(S, {
        codigo, eu, info: null, jogadores: {}, presenca: {}, estado: null, prontos: {},
        minhaDef: null, meuVoto: null, defs: {}, votos: {}, privado: null, fuiVisto: false, salaVista: false,
      });
      lembrar();
      const b = base();
      parar.push(T.ouvir(`${b}/info`, (v) => { S.info = v; mudou(); }));
      parar.push(T.ouvir(`${b}/jogadores`, (v) => { S.jogadores = v || {}; mudou(); }));
      parar.push(T.ouvir(`${b}/presenca`, (v) => { S.presenca = v || {}; mudou(); }));
      parar.push(T.ouvir(`${b}/estado`, (v) => { S.estado = v; mudou(); }));
      parar.push(
        T.aoMudarConexao((on) => {
          S.conectado = on;
          if (on && S.codigo === codigo) {
            T.aoDesconectar(`${b}/presenca/${eu}`, { online: false, vistoEm: T.CARIMBO });
            T.definir(`${b}/presenca/${eu}`, { online: true, vistoEm: T.CARIMBO });
          }
          notificar("conexao");
        })
      );
      relogio = setInterval(verificarDono, 3000);
    }

    /* ---------- Dono da sala ---------- */

    async function verificarDono() {
      if (!S.codigo || !S.info || !S.conectado) return;
      const devido = L.donoDevido(listaJogadores(), S.presenca, S.info.dono, S.info.donoPrincipal, T.agora());
      if (devido !== S.eu || S.info.dono === S.eu) return;
      await T.transacao(`${base()}/info/dono`, (atual) => (atual === S.eu ? undefined : S.eu));
    }

    /* ---------- O dono faz as contas ---------- */

    function ativos() {
      const e = S.estado || {};
      return (e.participantes || []).filter((id) => S.jogadores[id]);
    }

    async function avaliar() {
      if (!S.info || S.info.dono !== S.eu || !S.estado) return;
      if (avaliando) {
        reavaliar = true;
        return;
      }
      avaliando = true;
      try {
        do {
          reavaliar = false;
          await passoDoDono();
        } while (reavaliar);
      } catch (err) {
        console.error(err);
      } finally {
        avaliando = false;
      }
    }

    async function gravarEstado(novo, extra = {}) {
      const b = base();
      await T.atualizar({ [`${b}/estado`]: novo, [`${b}/info/atualizadaEm`]: T.CARIMBO, ...extra });
    }

    async function passoDoDono() {
      const e = S.estado;
      const k = rk(e);
      if (!FASES_JOGO.includes(e.fase)) return;
      const at = ativos();
      if (at.length < LIM.minJogadores) {
        await gravarEstado({ ...e, fase: "final", motivo: "poucos", participantes: at });
        return;
      }
      if (chaveDono !== k) return; // ainda carregando as definições da rodada
      if (e.fase === "escrita") {
        if (L.faltam(at, S.defs, e.pulados).length) return;
        const palavra = porId.get(e.palavraId);
        const defs = {};
        at.forEach((id) => { if (S.defs[id] != null) defs[id] = S.defs[id]; });
        const c = L.montarCedula(defs, palavra.definicao, at);
        await gravarEstado(
          { ...e, fase: "votacao", cedula: c.opcoes, pulados: null },
          { [`${base()}/privado/${k}`]: { autoria: c.autoria, verdadeiraId: c.verdadeiraId, iguaisVerdadeira: c.iguaisVerdadeira } }
        );
      } else if (e.fase === "votacao") {
        if (!S.privado) return;
        if (L.faltam(at, S.votos, e.pulados).length) return;
        const cedula = {
          opcoes: e.cedula,
          autoria: S.privado.autoria || {},
          verdadeiraId: S.privado.verdadeiraId,
          iguaisVerdadeira: S.privado.iguaisVerdadeira || [],
        };
        const votos = {};
        at.forEach((id) => {
          if (S.votos[id] != null && L.votoValido(cedula, id, S.votos[id])) votos[id] = S.votos[id];
        });
        const defs = {};
        at.forEach((id) => { if (S.defs[id] != null) defs[id] = S.defs[id]; });
        const resultado = L.calcularRodada(cedula, votos, at, defs);
        const placarAntes = e.placar || L.placarVazio(at);
        await gravarEstado({
          ...e,
          fase: "revelacao",
          passo: 1,
          pulados: null,
          revelado: {
            autoria: cedula.autoria,
            verdadeiraId: cedula.verdadeiraId,
            iguaisVerdadeira: cedula.iguaisVerdadeira,
            votos,
            resultado,
          },
          placarAntes,
          placar: L.somarPlacar(placarAntes, resultado),
        });
      }
    }

    function estadoDaRodada(e, rodada) {
      const palavra = L.sortearPalavra(banco, e.usadas || []);
      const usadas = (e.usadas || []).concat(palavra.id);
      return {
        ...e,
        fase: "escrita",
        rodada,
        palavraId: palavra.id,
        usadas: usadas.length >= banco.length ? [palavra.id] : usadas,
        cedula: null,
        revelado: null,
        pulados: null,
        passo: 0,
      };
    }

    /* ---------- Ações ---------- */

    async function iniciar() {
      S.uid = await T.iniciar();
      return S.uid;
    }

    async function criar(nome, avatar) {
      const n = L.normalizarNome(nome);
      const erro = L.validarEntrada(n, avatar, []);
      if (erro) throw new Error(erro);
      T.apagarSalasVelhas(LIM.salaExpiraMs).catch(() => {});
      const eu = novoId();
      for (let tentativa = 0; tentativa < 12; tentativa++) {
        const codigo = L.gerarCodigo();
        const b = `salas/${codigo}`;
        /* 1) reserva o código (livre ou sala velha, sem uso há mais de 24 h) */
        const res = await T.transacao(`${b}/info`, (atual) => {
          if (atual && atual.atualizadaEm && T.agora() - atual.atualizadaEm < LIM.salaExpiraMs) return undefined; // ocupada
          return { criadaEm: T.CARIMBO, atualizadaEm: T.CARIMBO, dono: eu, donoPrincipal: eu, rodadas: LIM.rodadasPadrao };
        });
        if (!res.confirmado) continue;
        /* 2) entra como primeiro jogador (apaga jogadores de uma sala velha com o mesmo código) */
        await T.atualizar({
          [`${b}/jogadores`]: { [eu]: { nome: n, avatar, ordem: 1, uid: S.uid } },
          [`${b}/uids/${S.uid}`]: eu,
        });
        /* 3) já como dono: limpa o resto de uma sala velha e abre a sala de espera */
        await T.atualizar({
          [`${b}/estado`]: { fase: "espera", partida: 1 },
          [`${b}/presenca`]: null,
          [`${b}/defs`]: null,
          [`${b}/votos`]: null,
          [`${b}/prontos`]: null,
          [`${b}/privado`]: null,
          [`${b}/uids`]: { [S.uid]: eu },
        });
        conectar(codigo, eu);
        return codigo;
      }
      throw new Error("NÃO FOI POSSÍVEL CRIAR A SALA. TENTE DE NOVO");
    }

    /* Consulta antes de entrar: devolve { erro } ou { fase, jogadores, presenca }. */
    async function consultar(codigo) {
      if (!L.codigoValido(codigo)) return { erro: "SALA NÃO ENCONTRADA" };
      const [info, estado, jogadores, presenca] = await Promise.all([
        T.ler(`salas/${codigo}/info`),
        T.ler(`salas/${codigo}/estado`),
        T.ler(`salas/${codigo}/jogadores`),
        T.ler(`salas/${codigo}/presenca`),
      ]);
      if (!info || T.agora() - (info.atualizadaEm || 0) > LIM.salaExpiraMs) return { erro: "SALA NÃO ENCONTRADA" };
      const lista = Object.entries(jogadores || {})
        .map(([id, j]) => ({ id, ...j, online: !!(presenca && presenca[id] && presenca[id].online) }))
        .sort((a, b) => a.ordem - b.ordem);
      const fase = (estado && estado.fase) || "espera";
      if (fase !== "espera") return { fase, jogadores: lista, comecou: true };
      if (lista.length >= LIM.maxJogadores) return { erro: "SALA CHEIA", jogadores: lista, fase };
      return { fase, jogadores: lista };
    }

    async function entrar(codigo, nome, avatar) {
      const c = await consultar(codigo);
      if (c.erro) throw new Error(c.erro);
      if (c.comecou) throw new Error("A PARTIDA JÁ COMEÇOU");
      const n = L.normalizarNome(nome);
      const previo = L.validarEntrada(n, avatar, []);
      if (previo) throw new Error(previo);
      const eu = novoId();
      let erro = null;
      const res = await T.transacao(`salas/${codigo}/jogadores`, (atual) => {
        const lista = Object.entries(atual || {}).map(([id, j]) => ({ id, ...j }));
        erro = L.validarEntrada(n, avatar, lista);
        if (erro && atual) return undefined;
        const ordem = lista.reduce((m, j) => Math.max(m, j.ordem || 0), 0) + 1;
        return { ...(atual || {}), [eu]: { nome: n, avatar, ordem, uid: S.uid } };
      });
      if (!res.confirmado) throw new Error(erro || "NÃO FOI POSSÍVEL ENTRAR. TENTE DE NOVO");
      await T.definir(`salas/${codigo}/uids/${S.uid}`, eu);
      conectar(codigo, eu);
      return eu;
    }

    /* Volta para a partida como um jogador que já estava nela (este aparelho ou outro). */
    async function reconectar(codigo, id) {
      const j = await T.ler(`salas/${codigo}/jogadores/${id}`);
      if (!j) throw new Error("ESSE JOGADOR NÃO ESTÁ MAIS NA SALA");
      if (j.uid !== S.uid) {
        const p = await T.ler(`salas/${codigo}/presenca/${id}`);
        if (p && p.online) throw new Error("ESSE JOGADOR ESTÁ CONECTADO EM OUTRO APARELHO");
        await T.definir(`salas/${codigo}/jogadores/${id}/uid`, S.uid);
      }
      await T.definir(`salas/${codigo}/uids/${S.uid}`, id);
      conectar(codigo, id);
    }

    /* Este aparelho estava numa sala que ainda existe? */
    async function salaLembrada() {
      const m = lembrada();
      if (!m || !m.codigo || !m.eu) return null;
      const info = await T.ler(`salas/${m.codigo}/info`);
      const j = await T.ler(`salas/${m.codigo}/jogadores/${m.eu}`);
      if (!info || !j || T.agora() - (info.atualizadaEm || 0) > LIM.salaExpiraMs) {
        esquecer();
        return null;
      }
      return m;
    }

    async function sair() {
      if (!S.codigo) return;
      const b = base();
      const eu = S.eu;
      const e = S.estado || {};
      const info = S.info || {};
      pararTudo();
      await T.cancelarDesconexao(`${b}/presenca/${eu}`);
      if (e.fase === "espera" || e.fase === "final") {
        const outros = listaJogadores().filter((j) => j.id !== eu);
        if (!outros.length) {
          await T.remover(b);
        } else {
          const mapa = { [`${b}/jogadores/${eu}`]: null, [`${b}/presenca/${eu}`]: null };
          if (info.dono === eu || info.donoPrincipal === eu) {
            const prox = (outros.find((j) => j.online) || outros[0]).id;
            if (info.dono === eu) mapa[`${b}/info/dono`] = prox;
            if (info.donoPrincipal === eu) mapa[`${b}/info/donoPrincipal`] = prox;
          }
          await T.atualizar(mapa);
        }
        esquecer();
      } else {
        await T.definir(`${b}/presenca/${eu}`, { online: false, vistoEm: T.CARIMBO });
        lembrar(true);
      }
      S.codigo = null;
      S.eu = null;
    }

    const exigirDono = () => {
      if (!S.info || S.info.dono !== S.eu) throw new Error("SÓ O DONO DA SALA PODE FAZER ISSO");
    };

    async function escolherRodadas(n) {
      exigirDono();
      if (!LIM.rodadas.includes(n)) return;
      await T.definir(`${base()}/info/rodadas`, n);
    }

    async function comecar() {
      exigirDono();
      const jogadores = listaJogadores();
      if (jogadores.length < LIM.minJogadores) throw new Error("FALTAM JOGADORES");
      const e = S.estado || { partida: 1 };
      const ids = jogadores.map((j) => j.id);
      const novo = estadoDaRodada(
        {
          fase: "escrita",
          partida: e.partida || 1,
          usadas: e.usadas || [],
          totalRodadas: (S.info && S.info.rodadas) || LIM.rodadasPadrao,
          participantes: ids,
          placar: L.placarVazio(ids),
          placarAntes: null,
          motivo: null,
        },
        1
      );
      await gravarEstado(novo);
    }

    async function enviarDefinicao(texto) {
      const erro = L.validarDefinicao(texto);
      if (erro) throw new Error(erro);
      const k = rk();
      if (!k || S.estado.fase !== "escrita") return;
      const t = String(texto).replace(/\s+/g, " ").trim().slice(0, LIM.maxDefinicao);
      await T.atualizar({
        [`${base()}/defs/${k}/${S.eu}`]: t,
        [`${base()}/prontos/${k}/escrita/${S.eu}`]: true,
      });
    }

    async function votar(opcao) {
      const k = rk();
      if (!k || S.estado.fase !== "votacao") return;
      const propria = L.opcaoPropria(S.estado.cedula || [], S.minhaDef);
      if (opcao === propria) throw new Error("NÃO PODE VOTAR NA SUA");
      await T.atualizar({
        [`${base()}/votos/${k}/${S.eu}`]: opcao,
        [`${base()}/prontos/${k}/votacao/${S.eu}`]: true,
      });
    }

    async function avancar() {
      exigirDono();
      const e = S.estado;
      if (e.fase === "revelacao") {
        if ((e.passo || 1) < 4) await gravarEstado({ ...e, passo: (e.passo || 1) + 1 });
        else await gravarEstado({ ...e, fase: "placar" });
      } else if (e.fase === "placar") {
        if (e.rodada >= e.totalRodadas) await gravarEstado({ ...e, fase: "final", motivo: "fim" });
        else await gravarEstado(estadoDaRodada(e, e.rodada + 1));
      }
    }

    async function encerrar() {
      exigirDono();
      await gravarEstado({ ...S.estado, fase: "final", motivo: "encerrada", participantes: ativos() });
    }

    async function jogarDeNovo() {
      exigirDono();
      const e = S.estado || {};
      const b = base();
      await gravarEstado(
        { fase: "espera", partida: (e.partida || 1) + 1, usadas: e.usadas || [] },
        { [`${b}/defs`]: null, [`${b}/votos`]: null, [`${b}/prontos`]: null, [`${b}/privado`]: null }
      );
    }

    async function remover(id) {
      exigirDono();
      if (id === S.eu) return;
      const b = base();
      const mapa = { [`${b}/jogadores/${id}`]: null, [`${b}/presenca/${id}`]: null };
      if (S.info.donoPrincipal === id) mapa[`${b}/info/donoPrincipal`] = S.eu;
      await T.atualizar(mapa);
    }

    async function seguirSemEle(id) {
      exigirDono();
      const e = S.estado;
      if (e.fase !== "escrita" && e.fase !== "votacao") return;
      await T.definir(`${base()}/estado/pulados/${id}`, true);
    }

    return {
      get tipo() { return T.tipo; },
      iniciar,
      criar,
      consultar,
      entrar,
      reconectar,
      salaLembrada,
      sair,
      escolherRodadas,
      comecar,
      enviarDefinicao,
      votar,
      avancar,
      encerrar,
      jogarDeNovo,
      remover,
      seguirSemEle,
      visao,
      estaNaSala: () => !!S.codigo,
      aoMudar(cb) {
        ouvintesApp.add(cb);
        return () => ouvintesApp.delete(cb);
      },
    };
  }

  window.Sala = { criarSala };
})();
