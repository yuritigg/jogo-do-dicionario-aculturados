/* Conexão com o "banco" da sala. Duas versões com a mesma interface:
   - Firebase Realtime Database (para jogar de verdade, em celulares diferentes);
   - Local (simula o banco no próprio navegador; cada aba é um jogador). Usada nos testes
     e para experimentar o jogo sem configurar o Firebase.

   Interface (todas as funções que gravam devolvem Promise):
     iniciar()                      -> Promise<uid do aparelho>
     ler(caminho)                   -> Promise<valor | null>
     definir(caminho, valor)
     atualizar({ caminho: valor })  gravações em vários caminhos de uma vez (null apaga)
     remover(caminho)
     ouvir(caminho, cb)             -> função para parar de ouvir
     transacao(caminho, fn)         -> Promise<{ confirmado, valor }>; fn devolve undefined para desistir
     aoDesconectar(caminho, valor)  grava quando o aparelho cair ou fechar a página
     cancelarDesconexao(caminho)
     aoMudarConexao(cb(bool))
     agora()                        hora do servidor (estimada), em ms
     CARIMBO                        marca de "hora do servidor" para gravar
     apagarSalasVelhas(limiteMs)
*/
(function () {
  "use strict";

  const partes = (c) => String(c).split("/").filter(Boolean);
  const copia = (v) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));

  function lerEm(raiz, caminho) {
    let n = raiz;
    for (const p of partes(caminho)) {
      if (n == null || typeof n !== "object") return null;
      n = n[p];
    }
    return n === undefined ? null : n;
  }

  /* Grava no objeto; null apaga e remove pais vazios (como o Firebase). */
  function gravarEm(raiz, caminho, valor) {
    const ps = partes(caminho);
    if (!ps.length) return valor == null ? {} : valor;
    const pilha = [];
    let n = raiz;
    for (let i = 0; i < ps.length - 1; i++) {
      if (n[ps[i]] == null || typeof n[ps[i]] !== "object") {
        if (valor == null) return raiz;
        n[ps[i]] = {};
      }
      pilha.push([n, ps[i]]);
      n = n[ps[i]];
    }
    const ult = ps[ps.length - 1];
    if (valor == null) delete n[ult];
    else n[ult] = valor;
    for (let i = pilha.length - 1; i >= 0; i--) {
      const [pai, k] = pilha[i];
      if (pai[k] && typeof pai[k] === "object" && !Object.keys(pai[k]).length) delete pai[k];
    }
    return raiz;
  }

  /* Troca CARIMBO pela hora atual (versão local). */
  function resolverCarimbos(v, agora) {
    if (v && typeof v === "object") {
      if (v[".sv"] === "timestamp") return agora;
      const o = Array.isArray(v) ? [] : {};
      for (const k of Object.keys(v)) o[k] = resolverCarimbos(v[k], agora);
      return o;
    }
    return v;
  }

  /* ================= Versão local ================= */

  function criarLocal() {
    const CHAVE = "dp-banco-local-v1";
    const ouvintes = new Set();
    const desconexoes = new Map();
    let uid = null;

    const carregar = () => {
      try {
        return JSON.parse(localStorage.getItem(CHAVE)) || {};
      } catch (e) {
        return {};
      }
    };

    function avisar() {
      const banco = carregar();
      for (const o of ouvintes) {
        const v = lerEm(banco, o.caminho);
        const s = JSON.stringify(v);
        if (s !== o.ultimo) {
          o.ultimo = s;
          try {
            o.cb(copia(v));
          } catch (e) {
            console.error(e);
          }
        }
      }
    }

    /* Leitura-alteração-gravação com trava entre abas (quando o navegador permite). */
    function alterar(fn) {
      const fazer = () => {
        const banco = carregar();
        const r = fn(banco);
        localStorage.setItem(CHAVE, JSON.stringify(banco));
        setTimeout(avisar, 0);
        return r;
      };
      if (navigator.locks && window.isSecureContext) return navigator.locks.request(CHAVE, fazer);
      return Promise.resolve(fazer());
    }

    window.addEventListener("storage", (e) => {
      if (e.key === CHAVE) avisar();
    });

    function executarDesconexoes() {
      if (!desconexoes.size) return;
      const banco = carregar();
      for (const [c, v] of desconexoes) gravarEm(banco, c, resolverCarimbos(copia(v), Date.now()));
      localStorage.setItem(CHAVE, JSON.stringify(banco));
    }
    window.addEventListener("pagehide", executarDesconexoes);

    return {
      tipo: "local",
      CARIMBO: { ".sv": "timestamp" },
      async iniciar() {
        uid = sessionStorage.getItem("dp-local-uid");
        if (!uid) {
          uid = "u" + Math.random().toString(36).slice(2, 10);
          sessionStorage.setItem("dp-local-uid", uid);
        }
        return uid;
      },
      async ler(c) {
        return copia(lerEm(carregar(), c));
      },
      definir(c, v) {
        return alterar((b) => gravarEm(b, c, resolverCarimbos(copia(v), Date.now())));
      },
      atualizar(mapa) {
        return alterar((b) => {
          for (const [c, v] of Object.entries(mapa)) gravarEm(b, c, resolverCarimbos(copia(v), Date.now()));
        });
      },
      remover(c) {
        return alterar((b) => gravarEm(b, c, null));
      },
      ouvir(c, cb) {
        const o = { caminho: c, cb, ultimo: undefined };
        ouvintes.add(o);
        setTimeout(() => {
          if (!ouvintes.has(o)) return;
          const v = lerEm(carregar(), c);
          o.ultimo = JSON.stringify(v);
          cb(copia(v));
        }, 0);
        return () => ouvintes.delete(o);
      },
      transacao(c, fn) {
        return alterar((b) => {
          const atual = copia(lerEm(b, c));
          const novo = fn(atual);
          if (novo === undefined) return { confirmado: false, valor: atual };
          const v = resolverCarimbos(copia(novo), Date.now());
          gravarEm(b, c, v);
          return { confirmado: true, valor: v };
        });
      },
      aoDesconectar(c, v) {
        desconexoes.set(c, v);
        return Promise.resolve();
      },
      cancelarDesconexao(c) {
        desconexoes.delete(c);
        return Promise.resolve();
      },
      aoMudarConexao(cb) {
        setTimeout(() => cb(true), 0);
        return () => {};
      },
      agora: () => Date.now(),
      apagarSalasVelhas(limite) {
        return alterar((b) => {
          const salas = (b && b.salas) || {};
          for (const [cod, s] of Object.entries(salas)) {
            const t = (s && s.info && s.info.atualizadaEm) || 0;
            if (Date.now() - t > limite) delete salas[cod];
          }
        });
      },
    };
  }

  /* ================= Versão Firebase ================= */

  function criarFirebase(config, opcoes = {}) {
    const F = window.FirebaseSDK;
    const app = F.initializeApp(config);
    const auth = F.getAuth(app);
    const db = F.getDatabase(app);
    if (opcoes.emulador) {
      F.connectDatabaseEmulator(db, opcoes.emulador.host, opcoes.emulador.portaBanco);
      F.connectAuthEmulator(auth, `http://${opcoes.emulador.host}:${opcoes.emulador.portaAuth}`, { disableWarnings: true });
    }
    let desvio = 0;
    F.onValue(F.ref(db, ".info/serverTimeOffset"), (s) => (desvio = s.val() || 0));
    const r = (c) => F.ref(db, c);

    return {
      tipo: "firebase",
      CARIMBO: F.serverTimestamp(),
      iniciar() {
        return new Promise((ok, erro) => {
          const parar = F.onAuthStateChanged(auth, (u) => {
            if (u) {
              parar();
              ok(u.uid);
            }
          });
          F.signInAnonymously(auth).catch(erro);
        });
      },
      async ler(c) {
        const s = await F.get(r(c));
        return s.exists() ? s.val() : null;
      },
      definir: (c, v) => F.set(r(c), v),
      atualizar: (mapa) => F.update(r("/"), mapa),
      remover: (c) => F.remove(r(c)),
      ouvir(c, cb) {
        return F.onValue(
          r(c),
          (s) => cb(s.exists() ? s.val() : null),
          (e) => console.warn("Sem permissão para ler " + c, e && e.code)
        );
      },
      async transacao(c, fn) {
        const res = await F.runTransaction(r(c), (atual) => fn(atual), { applyLocally: false });
        return { confirmado: res.committed, valor: res.snapshot.val() };
      },
      aoDesconectar: (c, v) => F.onDisconnect(r(c)).set(v),
      cancelarDesconexao: (c) => F.onDisconnect(r(c)).cancel(),
      aoMudarConexao(cb) {
        return F.onValue(r(".info/connected"), (s) => cb(!!s.val()));
      },
      agora: () => Date.now() + desvio,
      /* No Firebase, as salas velhas não são apagadas daqui (o jogo não tem permissão de listar
         todas as salas). Uma sala sem uso há mais de 24 h é tratada como inexistente e o código
         pode ser reaproveitado; ver README para limpar o banco de vez em quando. */
      apagarSalasVelhas: () => Promise.resolve(),
    };
  }

  /* Escolhe a versão: Firebase quando há configuração (e o SDK carregou), senão local.
     ?local=1 força o modo local; ?emulador=1 usa o emulador do Firebase (testes). */
  function criarTransporte() {
    const q = new URLSearchParams(location.search);
    const cfg = window.FIREBASE_CONFIG;
    if (q.get("emulador") && window.FirebaseSDK) {
      return criarFirebase(
        { apiKey: "teste", projectId: "demo-dicionario", databaseURL: "http://127.0.0.1:9000?ns=demo-dicionario-default-rtdb" },
        { emulador: { host: "127.0.0.1", portaBanco: 9000, portaAuth: 9099 } }
      );
    }
    if (!q.get("local") && cfg && cfg.databaseURL && window.FirebaseSDK) return criarFirebase(cfg);
    return criarLocal();
  }

  window.Transporte = { criarTransporte, _interno: { lerEm, gravarEm } };
})();
