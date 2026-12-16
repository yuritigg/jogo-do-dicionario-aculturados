/* DICIONÁRIO PARALELO · ACULTURADOS: telas e fluxo da partida no celular. */
(function () {
  "use strict";

  const NOME_JOGO = "DICIONÁRIO PARALELO";
  const L = window.Logica;
  const LIM = L.LIMITES;
  const T = window.Transporte.criarTransporte();
  const sala = window.Sala.criarSala(T, window.PALAVRAS || []);

  const tela = document.getElementById("tela");
  const camada = document.getElementById("camada");
  const fundo = document.getElementById("fundo");
  const MENOS_MOVIMENTO = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Estado das telas (o estado da partida vem da sala). */
  const E = {
    tela: "carregando", // inicio | regras | entrar | perfil | sala | carregando
    chave: null,
    v: null, // visão atual da sala
    voltarRegras: "inicio",
    regraPagina: 0,
    perfil: { modo: "criar", codigo: "", nome: "", avatar: null, aviso: "", consulta: null },
    entrar: { codigo: "", aviso: "", comecou: false },
    lembrada: null,
    selecao: null,
    texto: "",
    confirmando: null,
    vistosEspera: new Set(),
    passoMostrado: 0,
    ocupado: false,
  };

  let timerConsulta = null;
  let timerConfirma = null;

  /* ================= Utilidades ================= */

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MAI = (s) => String(s == null ? "" : s).toLocaleUpperCase("pt-BR");

  function semente(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  const espera = (ms) => new Promise((r) => setTimeout(r, MENOS_MOVIMENTO ? 0 : ms));
  const vibrar = (ms = 15) => {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) { /* sem vibração */ }
  };

  function nomesJuntos(lista) {
    const n = lista.map((x) => MAI(x));
    return n.length <= 1 ? n.join("") : n.slice(0, -1).join(", ") + " E " + n[n.length - 1];
  }

  /* ================= Peças visuais ================= */

  /* Letras recortadas de revista (cada palavra fica inteira na mesma linha). */
  function recorte(texto, o = {}) {
    const rnd = L.aleatorio(semente(texto + (o.seed || "")));
    const cores = o.cores || ["c-verde", "c-azul", "c-branco", "c-preto", "c-verde", "c-azul"];
    const fontes = ["f1", "f2", "f3", "f1", "f4", "f2"];
    const atraso = o.atraso || 0;
    const passo = o.passo == null ? 0.045 : o.passo;
    let i = 0;
    const palavras = String(texto).split(" ").map((p) => {
      let h = "";
      for (const ch of p) {
        const cor = cores[Math.floor(rnd() * cores.length)];
        const fonte = fontes[Math.floor(rnd() * fontes.length)];
        const r = (rnd() * 12 - 6).toFixed(1);
        const y = (rnd() * 8 - 4).toFixed(0);
        const k = (0.9 + rnd() * 0.2).toFixed(2);
        h += `<span class="letra ${cor} ${fonte}" style="--r:${r}deg;--y:${y}px;--d:${(atraso + i * passo).toFixed(2)}s;font-size:${k}em">${esc(ch)}</span>`;
        i++;
      }
      return `<span class="palavra-recorte">${h}</span>`;
    });
    return `<span class="recorte ${o.classe || ""}" aria-label="${esc(texto)}">${palavras.join('<span class="espaco"></span>')}</span>`;
  }

  /* Folha de caderno colada. */
  function folha(o) {
    const titulo = o.titulo ? `<div class="titulo-folha" data-caber>${recorte(o.titulo, { atraso: (o.atraso || 0) + 0.3, passo: 0.04 })}</div>` : "";
    return `
      <div class="folha-wrap ${o.titulo ? "" : "sem-titulo"} ${o.classe || ""}" style="--r:${o.r || 0}deg;--atraso:${o.atraso || 0}s" ${o.id ? `id="${o.id}"` : ""}>
        <span class="fita tl"></span><span class="fita tr"></span>
        ${o.alfinete === false ? "" : '<span class="alfinete"></span>'}
        ${titulo}
        <div class="folha">
          <div class="furos"></div>
          ${o.conteudo || ""}
        </div>
      </div>`;
  }

  function rasgarFolhas(raiz) {
    raiz.querySelectorAll(".folha").forEach((f) => {
      const w = f.offsetWidth;
      const h = f.offsetHeight;
      if (!w || !h) return;
      const rnd = L.aleatorio(semente(w + "x" + Math.round(h / 40)));
      const pts = ["0px 0px", `${w}px 0px`];
      for (let y = 24; y < h - 16; y += 26) pts.push(`${(w - rnd() * 5).toFixed(1)}px ${y}px`);
      pts.push(`${w - 3}px ${h - 5}px`);
      for (let x = w - 12; x > 8; x -= 12) pts.push(`${x}px ${(h - 2 - rnd() * 10).toFixed(1)}px`);
      pts.push(`0px ${h - 6}px`);
      f.style.clipPath = `polygon(${pts.join(",")})`;
    });
  }

  /* Refaz os traços de caneta no tamanho real (evita traço esticado ou quebrado). */
  function ajustarCanetas(raiz) {
    raiz.querySelectorAll('svg[preserveAspectRatio="none"]').forEach((svg) => {
      const w = svg.clientWidth;
      const h = svg.clientHeight;
      const vb = svg.viewBox && svg.viewBox.baseVal;
      if (!w || !h || !vb || !vb.width) return;
      const sx = w / vb.width;
      const sy = h / vb.height;
      svg.querySelectorAll("path").forEach((p) => {
        let k = 0;
        const d = p.getAttribute("d").replace(/-?\d*\.?\d+/g, (n) => (parseFloat(n) * (k++ % 2 === 0 ? sx : sy)).toFixed(1));
        p.setAttribute("d", d);
        p.removeAttribute("vector-effect");
      });
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.removeAttribute("preserveAspectRatio");
    });
  }

  /* Diminui textos recortados que não cabem na largura do contêiner. */
  function caberTextos(raiz) {
    raiz.querySelectorAll("[data-caber]").forEach((el) => {
      const max = el.parentElement ? el.parentElement.clientWidth - 8 : 300;
      if (max < 120) return; // tela ainda sem tamanho: tenta de novo depois
      const alvo = el.firstElementChild || el;
      el.style.fontSize = ""; // sempre parte do tamanho original
      const original = parseFloat(getComputedStyle(el).fontSize);
      let fs = original;
      let g = 0;
      while (alvo.offsetWidth > max && fs > original * 0.45 && g++ < 30) {
        fs *= 0.94;
        el.style.fontSize = fs + "px";
      }
    });
  }

  function retocar(raiz = tela) {
    caberTextos(raiz);
    rasgarFolhas(raiz);
    ajustarCanetas(raiz);
  }

  const corAvatar = (n) => (n % 2 === 1 ? "" : "azul");

  function rabiscos() {
    return `<svg class="rabiscos" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M12 17 c0-3 4-4 5-1 c1 4-5 6-7 2 c-3-5 3-10 8-8 c6 2 6 10 1 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M87 6 l1.6 4.2 4.4.3-3.4 2.9 1.1 4.3-3.7-2.4-3.8 2.4 1.1-4.3-3.4-2.9 4.4-.3z" fill="currentColor"/>
      <path d="M72 14 c1-4 3-6 4-8 M80 15 c-1-4 0-7 1-9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M8 62 l1 2.6 2.8.2-2.2 1.8.7 2.7-2.3-1.5-2.4 1.5.7-2.7-2.2-1.8 2.8-.2z" fill="currentColor"/>
      <path d="M90 70 c3 0 4 4 1 5 c-3 1-5-3-2-5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;
  }

  function cartao(avatar, o = {}) {
    const n = String(avatar || 1).padStart(2, "0");
    return `<div class="cartao ${corAvatar(avatar)} ${o.classe || ""}" style="--r:${o.r == null ? 0 : o.r}deg;${o.estilo || ""}">
      ${o.rabiscos === false ? "" : rabiscos()}
      ${o.coroa ? '<img class="coroa-dono" src="assets/adesivos/adesivo-coroa.png" alt="" draggable="false">' : ""}
      <img src="assets/avatares/avatar-${n}.png" alt="" draggable="false">
    </div>`;
  }

  function adesivo(nome, estilo, r, d) {
    return `<img class="adesivo" src="assets/${nome}" alt="" draggable="false" style="${estilo};--r:${r}deg;--d:${d}s">`;
  }

  const svgCirculo = (cor, d = 0, larg = 5, classe = "circulo", anim = true) =>
    `<svg class="marca-caneta marca ${classe}" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="caneta ${anim ? "" : "sem-anim"}" pathLength="1" style="--d:${d}s;--dur:.7s" stroke="${cor}" stroke-width="${larg}" vector-effect="non-scaling-stroke"
        d="M22 60 C16 26 88 4 150 6 C196 10 200 66 160 92 C118 102 38 98 10 72 C0 52 2 14 62 3"/>
    </svg>`;
  const svgRisco = (cor, d = 0, larg = 6, anim = true) =>
    `<svg class="marca-caneta marca risco" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
      <path class="caneta ${anim ? "" : "sem-anim"}" pathLength="1" style="--d:${d}s;--dur:.35s" stroke="${cor}" stroke-width="${larg}" vector-effect="non-scaling-stroke"
        d="M2 20 C50 8 130 24 198 9"/>
    </svg>`;
  const svgContorno = (cor) =>
    `<svg class="marca-caneta contorno" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="caneta" pathLength="1" style="--d:0s;--dur:.45s" stroke="${cor}" stroke-width="4" vector-effect="non-scaling-stroke"
        d="M6 10 C60 4 140 6 194 8 C197 40 196 70 193 92 C130 96 60 95 8 93 C4 64 5 36 9 6"/>
    </svg>`;

  function assinatura() {
    return `<a class="assinatura" href="https://www.instagram.com/ydtiggemann/" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/>
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>
      <span>Jogo desenvolvido por: Yuri Tiggemann - @ydtiggemann</span></a>`;
  }

  function definirFundo(tipo) {
    fundo.className = tipo;
  }

  function linkSala(codigo) {
    const u = new URL(location.href);
    u.search = "";
    u.hash = "";
    const atual = new URLSearchParams(location.search);
    if (atual.get("emulador")) u.searchParams.set("emulador", "1");
    else if (sala.tipo === "local") u.searchParams.set("local", "1");
    u.searchParams.set("sala", codigo);
    return u.toString();
  }

  /* ================= Troca de tela ================= */

  async function trocar(render) {
    if (E.ocupado) {
      E.pendente = render;
      return;
    }
    E.ocupado = true;
    const folhas = tela.querySelectorAll(".folha-wrap, .etiqueta-codigo, .inicio-logo");
    if (folhas.length && !MENOS_MOVIMENTO) {
      folhas.forEach((f) => f.classList.add("saindo"));
      await espera(280);
    }
    camada.querySelectorAll(".sobreposicao").forEach((s) => s.remove());
    window.scrollTo(0, 0);
    try {
      render();
    } catch (err) {
      console.error(err);
    }
    retocar();
    setTimeout(() => retocar(), 700);
    E.ocupado = false;
    if (E.pendente) {
      const p = E.pendente;
      E.pendente = null;
      trocar(p);
    }
  }

  function irPara(nome) {
    E.tela = nome;
    E.chave = nome;
    botaoMenu(false);
    trocar(TELAS_LOCAIS[nome]);
  }

  /* ================= Avisos e sobreposições ================= */

  function avisoCurto(texto) {
    let box = camada.querySelector(".avisos");
    if (!box) {
      box = document.createElement("div");
      box.className = "avisos";
      camada.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "aviso-curto";
    el.textContent = texto;
    box.appendChild(el);
    setTimeout(() => el.classList.add("saindo"), 2600);
    setTimeout(() => el.remove(), 3000);
  }

  function sobreposicao(html, aoMontar) {
    camada.querySelectorAll(".sobreposicao").forEach((s) => s.remove());
    const el = document.createElement("div");
    el.className = "sobreposicao";
    el.innerHTML = html;
    camada.appendChild(el);
    retocar(el);
    if (aoMontar) aoMontar(el);
    el.addEventListener("click", (e) => {
      if (e.target === el) el.remove();
    });
    return el;
  }
  const fecharSobreposicao = () => camada.querySelectorAll(".sobreposicao").forEach((s) => s.remove());

  function confirmar(pergunta, textoSim = "SIM", classeSim = "vermelho") {
    return new Promise((ok) => {
      const el = sobreposicao(
        folha({
          titulo: "CERTEZA?",
          conteudo: `<p class="texto">${esc(pergunta)}</p>
            <div class="botoes">
              <button class="botao ${classeSim}" data-r="sim" style="--d:.2s">${esc(textoSim)}</button>
              <button class="botao branco" data-r="nao" style="--d:.25s">NÃO</button>
            </div>`,
        })
      );
      el.querySelectorAll("[data-r]").forEach((b) =>
        b.addEventListener("click", () => {
          el.remove();
          ok(b.dataset.r === "sim");
        })
      );
      el.addEventListener("click", (e) => {
        if (e.target === el) ok(false);
      });
    });
  }

  function botaoMenu(mostrar) {
    let b = document.getElementById("botao-menu");
    if (!mostrar) {
      if (b) b.remove();
      return;
    }
    if (b) return;
    b = document.createElement("button");
    b.id = "botao-menu";
    b.className = "botao-menu";
    b.textContent = "MENU";
    b.addEventListener("click", abrirMenu);
    document.body.appendChild(b);
  }

  function abrirMenu() {
    const v = E.v;
    if (!v) return;
    const emJogo = ["escrita", "votacao", "revelacao", "placar"].includes(v.estado.fase);
    const outros = v.jogadores.filter((j) => j.id !== v.eu);
    const el = sobreposicao(
      folha({
        titulo: "MENU",
        conteudo: `<p class="contexto">SALA ${esc(v.codigo)}</p>
          <div class="botoes" style="margin-top:12px">
            <button class="botao branco" data-m="regras" style="--d:.15s">COMO JOGAR</button>
            ${v.souDono && outros.length ? '<button class="botao branco" data-m="remover" style="--d:.2s">REMOVER JOGADOR</button>' : ""}
            ${v.souDono && emJogo ? '<button class="botao amarelo" data-m="encerrar" style="--d:.25s">ENCERRAR PARTIDA</button>' : ""}
            <button class="botao vermelho" data-m="sair" style="--d:.3s">SAIR DA SALA</button>
            <button class="botao azul fechar" data-m="fechar" style="--d:.35s">VOLTAR</button>
          </div>`,
      })
    );
    el.querySelectorAll("[data-m]").forEach((b) =>
      b.addEventListener("click", async () => {
        const m = b.dataset.m;
        if (m === "fechar") return el.remove();
        if (m === "regras") return abrirRegrasSobre();
        if (m === "remover") return abrirRemover();
        if (m === "encerrar") {
          if (await confirmar("A PARTIDA ACABA AGORA E VAI DIRETO PARA O RESULTADO, COM OS PONTOS ATÉ AQUI.", "ENCERRAR")) acao(() => sala.encerrar());
          return;
        }
        if (m === "sair") {
          const msg = emJogo
            ? "VOCÊ SAI DA PARTIDA, MAS PODE VOLTAR DEPOIS PELA TELA INICIAL. ENQUANTO ISSO, VAI APARECER COMO DESCONECTADO."
            : "VOCÊ SAI DA SALA.";
          if (await confirmar(msg, "SAIR")) {
            await sala.sair();
            E.v = null;
            botaoMenu(false);
            await verLembrada();
            irPara("inicio");
          }
        }
      })
    );
  }

  function abrirRemover() {
    const v = E.v;
    const outros = v.jogadores.filter((j) => j.id !== v.eu);
    const el = sobreposicao(
      folha({
        titulo: "REMOVER",
        conteudo: `<p class="texto">QUEM SAI DA SALA?</p>
          <div class="lista-remover">${outros
            .map((j) => `<button data-id="${esc(j.id)}">${cartao(j.avatar, { classe: "mini", rabiscos: false })}<span>${esc(MAI(j.nome))}</span></button>`)
            .join("")}</div>
          <div class="botoes" style="margin-top:16px"><button class="botao azul" data-fechar>VOLTAR</button></div>`,
      })
    );
    el.querySelector("[data-fechar]").addEventListener("click", () => el.remove());
    el.querySelectorAll("[data-id]").forEach((b) =>
      b.addEventListener("click", async () => {
        const j = outros.find((x) => x.id === b.dataset.id);
        if (await confirmar(`REMOVER ${MAI(j.nome)} DA SALA? OS PONTOS DELE SOMEM DO PLACAR.`, "REMOVER")) acao(() => sala.remover(j.id));
      })
    );
  }

  function abrirRegrasSobre() {
    E.regraPagina = 0;
    const desenhar = () => {
      const p = PAGINAS_REGRAS[E.regraPagina];
      const el = sobreposicao(
        `<div style="width:100%;max-width:420px">${folha({ titulo: p.titulo, conteudo: p.html + navRegras() })}</div>`
      );
      ligarNavRegras(el, desenhar, () => el.remove());
    };
    desenhar();
  }

  /* Executa uma ação da sala mostrando o erro, se houver. */
  async function acao(fn) {
    try {
      await fn();
    } catch (err) {
      avisoCurto(err && err.message ? err.message : "ALGO DEU ERRADO. TENTE DE NOVO");
    }
  }

  /* ================= Como jogar ================= */

  const PAGINAS_REGRAS = [
    {
      titulo: "O JOGO",
      html: `<p class="texto">Aparece uma palavra estranha, que existe de verdade, mas quase ninguém conhece.</p>
        <p class="texto">Cada um inventa uma definição para ela, tentando fazer os outros acreditarem que é a verdadeira.</p>
        <p class="texto">Vence quem tiver mais pontos no fim das rodadas.</p>`,
    },
    {
      titulo: "ESCREVA",
      html: `<p class="texto">Escreva uma frase curta, com cara de dicionário. Ninguém vê o que você escreveu.</p>
        <div class="exemplo"><div class="opcao" style="--r:-.6deg"><span class="letra-op">?</span><span class="texto-op">VASILHA DE BARRO USADA PARA GUARDAR ÁGUA</span></div></div>
        <p class="texto">Não tem tempo: quando todos confirmarem, abre a votação.</p>`,
    },
    {
      titulo: "VOTE",
      html: `<p class="texto">Todas as definições aparecem misturadas com a verdadeira, todas em maiúsculas e sem ponto final, para ninguém reconhecer a letra de ninguém.</p>
        <p class="texto">Vote na que você acha que é a verdadeira. Na sua, não vale.</p>`,
    },
    {
      titulo: "PONTOS",
      html: `<p class="texto"><span class="etiqueta verde">+2 ACERTOU</span> quem vota na verdadeira.</p>
        <p class="texto"><span class="etiqueta azul">+1 ENGANOU</span> para você a cada pessoa que votar na sua definição.</p>
        <p class="texto">Empate no fim: vence quem acertou mais vezes; depois, quem enganou mais.</p>`,
    },
    {
      titulo: "A SALA",
      html: `<p class="texto">Um jogador cria a sala e passa o código para os outros. De 3 a 10 jogadores, cada um no seu celular.</p>
        <p class="texto">Quem criou é o dono: escolhe o número de rodadas, começa a partida e passa a revelação no tempo do grupo.</p>
        <p class="texto">Se o celular fechar, é só abrir o jogo de novo para voltar.</p>`,
    },
  ];

  function navRegras() {
    const n = PAGINAS_REGRAS.length;
    const pts = PAGINAS_REGRAS.map((_, i) => `<span class="${i === E.regraPagina ? "ativo" : ""}" style="border-color:#0d0d0d"></span>`).join("");
    return `<div class="pontinhos">${pts}</div>
      <div class="botoes-linha">
        <button class="botao branco pequeno" data-nav="ant" ${E.regraPagina === 0 ? "disabled" : ""} style="--d:.3s">ANTERIOR</button>
        ${
          E.regraPagina < n - 1
            ? '<button class="botao azul pequeno" data-nav="prox" style="--d:.35s">PRÓXIMA</button>'
            : '<button class="botao pequeno" data-nav="fim" style="--d:.35s">ENTENDI</button>'
        }
      </div>`;
  }

  function ligarNavRegras(raiz, redesenhar, sair) {
    raiz.querySelectorAll("[data-nav]").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.nav === "ant") E.regraPagina = Math.max(0, E.regraPagina - 1);
        else if (b.dataset.nav === "prox") E.regraPagina += 1;
        else return sair();
        redesenhar();
      })
    );
  }

  /* ================= Telas fora da sala ================= */

  const TELAS_LOCAIS = {
    carregando() {
      definirFundo("armarios");
      tela.className = "";
      tela.innerHTML = `<div class="carregando">${recorte("CARREGANDO", { passo: 0.06 })}</div>`;
    },

    inicio() {
      definirFundo("armarios");
      tela.className = "inicio";
      const lembrada = E.lembrada;
      tela.innerHTML = `
        ${adesivo("logo/c-gotico.png", "left:-6px;top:22px;width:74px", -10, 1.6)}
        ${adesivo("adesivos/adesivo-rock.png", "right:-4px;top:40px;width:62px", 12, 1.8)}
        ${adesivo("adesivos/adesivo-estrelas.png", "left:6px;bottom:30px;width:88px", -8, 2)}
        ${adesivo("adesivos/adesivo-aviao.png", "right:0;bottom:46px;width:104px", 8, 2.2)}
        <div class="inicio-titulo">
          <div class="l1" data-caber>${recorte("DICIONÁRIO", { atraso: 0.1, passo: 0.06 })}</div>
          <div class="l2" data-caber>${recorte("PARALELO", { atraso: 0.7, passo: 0.06, seed: "2" })}</div>
        </div>
        <img class="inicio-logo" src="assets/logo/logo-aculturados.png" alt="Aculturados" draggable="false">
        <div class="botoes">
          ${lembrada ? `<button class="botao amarelo chamativo" data-a="voltar" style="--d:1.5s;--r:1deg">VOLTAR PARA A SALA ${esc(lembrada.codigo)}</button>` : ""}
          <button class="botao ${lembrada ? "" : "chamativo"}" data-a="criar" style="--d:1.6s">CRIAR SALA</button>
          <button class="botao azul" data-a="entrar" style="--d:1.7s;--r:.8deg">ENTRAR NUMA SALA</button>
          <button class="botao branco" data-a="regras" style="--d:1.8s;--r:-1deg">COMO JOGAR</button>
        </div>
        ${
          sala.tipo === "local"
            ? `<p class="modo-local">MODO LOCAL: CADA ABA DESTE NAVEGADOR É UM JOGADOR. PARA JOGAR EM CELULARES DIFERENTES, CONFIGURE O FIREBASE (VEJA O README).</p>`
            : ""
        }`;
      tela.querySelectorAll("[data-a]").forEach((b) =>
        b.addEventListener("click", async () => {
          const a = b.dataset.a;
          if (a === "criar") {
            E.perfil = { modo: "criar", codigo: "", nome: E.perfil.nome || "", avatar: null, aviso: "", consulta: null };
            irPara("perfil");
          } else if (a === "entrar") {
            E.entrar = { codigo: "", aviso: "", comecou: false };
            irPara("entrar");
          } else if (a === "regras") {
            E.regraPagina = 0;
            E.voltarRegras = "inicio";
            irPara("regras");
          } else if (a === "voltar") {
            b.disabled = true;
            try {
              await sala.reconectar(lembrada.codigo, lembrada.eu);
            } catch (err) {
              avisoCurto(err.message);
              E.lembrada = null;
              irPara("inicio");
            }
          }
        })
      );
    },

    regras() {
      definirFundo("escuro");
      tela.className = "";
      const p = PAGINAS_REGRAS[E.regraPagina];
      tela.innerHTML = `
        <button class="link-voltar" data-voltar>VOLTAR</button>
        ${folha({ titulo: p.titulo, conteudo: p.html + navRegras(), r: E.regraPagina % 2 ? 0.6 : -0.6 })}`;
      tela.querySelector("[data-voltar]").addEventListener("click", () => irPara(E.voltarRegras));
      ligarNavRegras(tela, () => trocar(TELAS_LOCAIS.regras), () => irPara(E.voltarRegras));
    },

    entrar() {
      definirFundo("armarios");
      tela.className = "";
      const en = E.entrar;
      tela.innerHTML = `
        <button class="link-voltar" data-voltar>VOLTAR</button>
        ${folha({
          titulo: "QUAL É A SALA?",
          conteudo: `
            <label class="rotulo" for="campo-codigo">CÓDIGO DE 4 LETRAS</label>
            <input id="campo-codigo" class="campo campo-codigo" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" value="${esc(en.codigo)}">
            <div id="aviso-entrar" style="margin-top:10px">${en.aviso ? `<span class="aviso">${esc(en.aviso)}</span>` : ""}</div>
            <div class="botoes" style="margin-top:18px">
              <button class="botao azul" data-continuar ${en.codigo.length === 4 ? "" : "disabled"} style="--d:.5s">CONTINUAR</button>
              ${en.comecou ? '<button class="botao amarelo" data-sou style="--d:.1s">SOU DESSA PARTIDA</button>' : ""}
            </div>`,
        })}`;
      const campo = tela.querySelector("#campo-codigo");
      const btn = tela.querySelector("[data-continuar]");
      campo.addEventListener("input", () => {
        const c = L.limparCodigo(campo.value);
        if (campo.value !== c) campo.value = c;
        en.codigo = c;
        btn.disabled = c.length !== 4;
      });
      campo.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !btn.disabled) btn.click();
      });
      tela.querySelector("[data-voltar]").addEventListener("click", () => irPara("inicio"));
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        const c = await sala.consultar(en.codigo).catch(() => ({ erro: "SEM CONEXÃO. TENTE DE NOVO" }));
        if (c.erro) {
          en.aviso = c.erro;
          en.comecou = false;
          return trocarParcial(() => TELAS_LOCAIS.entrar());
        }
        if (c.comecou) {
          en.aviso = "A PARTIDA JÁ COMEÇOU";
          en.comecou = true;
          return trocarParcial(() => TELAS_LOCAIS.entrar());
        }
        E.perfil = { modo: "entrar", codigo: en.codigo, nome: E.perfil.nome || "", avatar: null, aviso: "", consulta: c };
        irPara("perfil");
      });
      const sou = tela.querySelector("[data-sou]");
      if (sou)
        sou.addEventListener("click", async () => {
          const c = await sala.consultar(en.codigo);
          E.perfil = { modo: "reconectar", codigo: en.codigo, nome: "", avatar: null, aviso: "", consulta: c };
          irPara("perfil");
        });
      if (!("ontouchstart" in window)) setTimeout(() => campo.focus(), 400);
    },

    perfil() {
      definirFundo("armarios");
      tela.className = "";
      const p = E.perfil;
      if (p.modo === "reconectar") return telaReconectar();
      const c = p.consulta;
      const tomados = new Set(((c && c.jogadores) || []).map((j) => j.avatar));
      const grade = Array.from({ length: LIM.avatares }, (_, i) => {
        const n = i + 1;
        const tomado = tomados.has(n);
        const sel = p.avatar === n;
        return `<button class="escolha-avatar" data-av="${n}" ${tomado ? "disabled" : ""} style="--d:${(0.4 + i * 0.03).toFixed(2)}s" aria-label="Avatar ${n}">
          ${cartao(n, { r: i % 2 ? 2 : -2, rabiscos: false })}
          ${sel ? svgCirculo("#1f5bff", 0, 4) : ""}
          ${tomado ? svgRisco("#e5383b", 0, 5, false) : ""}
        </button>`;
      }).join("");
      tela.innerHTML = `
        <button class="link-voltar" data-voltar>VOLTAR</button>
        ${folha({
          titulo: "QUEM É VOCÊ?",
          conteudo: `
            ${p.codigo ? `<p class="contexto">SALA ${esc(p.codigo)}</p>` : ""}
            <label class="rotulo" for="campo-nome" style="margin-top:6px">SEU NOME</label>
            <input id="campo-nome" class="campo" maxlength="${LIM.maxNome}" autocomplete="off" spellcheck="false" value="${esc(p.nome)}">
            <label class="rotulo" style="margin-top:18px">SEU AVATAR</label>
            <div class="grade-avatares" id="grade-avatares">${grade}</div>
            <div id="aviso-perfil" style="margin-top:12px">${p.aviso ? `<span class="aviso">${esc(p.aviso)}</span>` : ""}</div>
            <div class="botoes" style="margin-top:16px">
              <button class="botao chamativo" data-ok style="--d:.8s">${p.modo === "criar" ? "CRIAR SALA" : "ENTRAR"}</button>
            </div>`,
        })}`;
      const campo = tela.querySelector("#campo-nome");
      const ok = tela.querySelector("[data-ok]");
      const atualizarBotao = () => (ok.disabled = !L.normalizarNome(p.nome) || !p.avatar);
      atualizarBotao();
      campo.addEventListener("input", () => {
        p.nome = campo.value;
        atualizarBotao();
      });
      tela.querySelectorAll("[data-av]").forEach((b) =>
        b.addEventListener("click", () => {
          p.avatar = Number(b.dataset.av);
          vibrar(8);
          tela.querySelectorAll(".escolha-avatar .marca.circulo").forEach((m) => m.remove());
          b.insertAdjacentHTML("beforeend", svgCirculo("#1f5bff", 0, 4));
          ajustarCanetas(b);
          atualizarBotao();
        })
      );
      tela.querySelector("[data-voltar]").addEventListener("click", () => {
        clearInterval(timerConsulta);
        irPara(p.modo === "criar" ? "inicio" : "entrar");
      });
      ok.addEventListener("click", async () => {
        ok.disabled = true;
        try {
          if (p.modo === "criar") await sala.criar(p.nome, p.avatar);
          else await sala.entrar(p.codigo, p.nome, p.avatar);
          clearInterval(timerConsulta);
          vibrar(25);
        } catch (err) {
          p.aviso = err.message;
          if (p.modo === "entrar") p.consulta = await sala.consultar(p.codigo).catch(() => p.consulta);
          if (err.message === "ESSE AVATAR ACABOU DE SER ESCOLHIDO") p.avatar = null;
          trocarParcial(() => TELAS_LOCAIS.perfil());
        }
      });
      /* Mantém os avatares escolhidos pelos outros atualizados. */
      clearInterval(timerConsulta);
      if (p.modo === "entrar") {
        timerConsulta = setInterval(async () => {
          if (E.tela !== "perfil") return clearInterval(timerConsulta);
          const nova = await sala.consultar(p.codigo).catch(() => null);
          if (!nova || nova.erro || nova.comecou) return;
          const antes = JSON.stringify((p.consulta && p.consulta.jogadores || []).map((j) => j.avatar));
          const depois = JSON.stringify(nova.jogadores.map((j) => j.avatar));
          p.consulta = nova;
          if (antes !== depois) {
            const tomadosNovos = new Set(nova.jogadores.map((j) => j.avatar));
            tela.querySelectorAll("[data-av]").forEach((b) => {
              const n = Number(b.dataset.av);
              const t = tomadosNovos.has(n);
              if (t && !b.disabled) {
                b.disabled = true;
                b.insertAdjacentHTML("beforeend", svgRisco("#e5383b", 0, 5));
                ajustarCanetas(b);
                if (p.avatar === n) {
                  p.avatar = null;
                  b.querySelectorAll(".marca.circulo").forEach((m) => m.remove());
                  atualizarBotao();
                }
              } else if (!t && b.disabled) {
                b.disabled = false;
                b.querySelectorAll(".marca.risco").forEach((m) => m.remove());
              }
            });
          }
        }, 2500);
      }
    },
  };

  function telaReconectar() {
    const p = E.perfil;
    const lista = ((p.consulta && p.consulta.jogadores) || []).filter((j) => !j.online);
    tela.innerHTML = `
      <button class="link-voltar" data-voltar>VOLTAR</button>
      ${folha({
        titulo: "QUEM É VOCÊ?",
        conteudo: `
          <p class="contexto">SALA ${esc(p.codigo)} · PARTIDA EM ANDAMENTO</p>
          <p class="texto" style="margin-top:8px">${lista.length ? "TOQUE NO SEU NOME PARA VOLTAR PARA A PARTIDA." : "NINGUÉM ESTÁ DESCONECTADO NESTA PARTIDA."}</p>
          <div class="lista-remover">${lista
            .map((j) => `<button data-id="${esc(j.id)}">${cartao(j.avatar, { classe: "mini", rabiscos: false })}<span>${esc(MAI(j.nome))}</span></button>`)
            .join("")}</div>
          <div id="aviso-perfil" style="margin-top:12px">${p.aviso ? `<span class="aviso">${esc(p.aviso)}</span>` : ""}</div>`,
      })}`;
    tela.querySelector("[data-voltar]").addEventListener("click", () => irPara("entrar"));
    tela.querySelectorAll("[data-id]").forEach((b) =>
      b.addEventListener("click", async () => {
        const j = lista.find((x) => x.id === b.dataset.id);
        if (!(await confirmar(`VOLTAR PARA A PARTIDA COMO ${MAI(j.nome)}?`, "VOLTAR PARA A PARTIDA", "azul"))) return;
        try {
          await sala.reconectar(p.codigo, j.id);
        } catch (err) {
          p.aviso = err.message;
          p.consulta = await sala.consultar(p.codigo).catch(() => p.consulta);
          trocarParcial(() => TELAS_LOCAIS.perfil());
        }
      })
    );
  }

  /* Redesenha a tela atual sem a folha sair voando (para avisos de erro). */
  function trocarParcial(render) {
    render();
    tela.querySelectorAll(".folha-wrap, .botao, .escolha-avatar, .letra, .fita, .alfinete").forEach((el) => (el.style.animation = "none"));
    retocar();
  }

  /* ================= Telas da sala ================= */

  function chaveDaSala(v) {
    const e = v.estado;
    if (e.fase === "espera") return "espera-" + (e.partida || 1);
    if (e.fase === "final") return "final-" + (e.partida || 1);
    return `${e.fase}-${e.partida || 1}-${e.rodada}`;
  }

  const nomeDe = (v, id) => {
    const j = v.jogadores.find((x) => x.id === id);
    return j ? j.nome : "?";
  };
  const jogadorDe = (v, id) => v.jogadores.find((x) => x.id === id);
  const donoDe = (v) => jogadorDe(v, v.info && v.info.dono);

  function linhaContexto(v) {
    const e = v.estado;
    return `RODADA ${e.rodada} DE ${e.totalRodadas} · SALA ${esc(v.codigo)}`;
  }

  function cabecaPalavra(v, pequena) {
    const p = v.palavra ? MAI(v.palavra.palavra) : "";
    const tam = p.length > 11 ? "longa" : p.length > 8 ? "media" : "";
    return `<div class="cabeca-rodada">
      <span class="contexto claro">${linhaContexto(v)}</span>
      <div class="palavra ${pequena ? "palavra-pequena" : tam}" data-caber>${recorte(p, { atraso: 0.15, passo: pequena ? 0.02 : 0.08, seed: v.estado.rodada })}</div>
    </div>`;
  }

  function rodapeAguardando(v, texto) {
    const d = donoDe(v);
    return `<div class="espera-msg escura">${esc(texto || "AGUARDANDO " + MAI(d ? d.nome : "O DONO"))} <span class="pontinhos-anim"><i></i><i></i><i></i></span></div>`;
  }

  /* Painel "quem já foi". fase: "escrita" | "votacao". */
  function painel(v, fase) {
    const feitos = (v.prontos && v.prontos[fase]) || {};
    const pulados = v.estado.pulados || {};
    const itens = v.participantes
      .map((id) => {
        const j = jogadorDe(v, id);
        if (!j) return "";
        let estado = "esperando";
        let selo = '<span class="pontinhos-anim"><i></i><i></i><i></i></span>';
        if (feitos[id]) {
          estado = "pronto";
          selo = '<span class="selo pronto">PRONTO</span>';
        } else if (pulados[id]) {
          estado = "fora";
          selo = '<span class="selo fora">FORA</span>';
        } else if (!j.online) {
          estado = "caiu";
          selo = '<span class="selo caiu">CAIU</span>';
        }
        const seguir = v.souDono && estado === "caiu" ? `<button class="seguir" data-seguir="${esc(id)}">SEGUIR SEM ELE</button>` : "";
        return `<div class="status-jogador ${estado}" data-status="${esc(id)}:${estado}">
          ${cartao(j.avatar, { rabiscos: false, coroa: v.info && v.info.dono === id })}
          ${selo}
          <span class="nome">${esc(j.nome)}</span>
          ${seguir}
        </div>`;
      })
      .join("");
    const prontos = v.participantes.filter((id) => feitos[id] || pulados[id]).length;
    return `<span class="contexto">${fase === "escrita" ? "QUEM JÁ ESCREVEU" : "QUEM JÁ VOTOU"} · ${prontos} DE ${v.participantes.length}</span>
      <div class="painel-jogadores">${itens}</div>`;
  }

  function ligarPainel(raiz, v) {
    raiz.querySelectorAll("[data-seguir]").forEach((b) =>
      b.addEventListener("click", async () => {
        const j = jogadorDe(v, b.dataset.seguir);
        const fase = v.estado.fase === "escrita" ? "FICA SEM DEFINIÇÃO NESTA RODADA" : "FICA SEM VOTO NESTA RODADA";
        if (await confirmar(`SEGUIR SEM ${MAI(j ? j.nome : "")}? ELE ${fase}, MAS CONTINUA NA PARTIDA.`, "SEGUIR SEM ELE", "amarelo"))
          acao(() => sala.seguirSemEle(b.dataset.seguir));
      })
    );
  }

  /* Atualiza o painel só se algo mudou (para não repetir as animações). */
  function atualizarPainel(v, fase) {
    const box = document.getElementById("painel");
    if (!box) return;
    const html = painel(v, fase);
    const assinaturaNova = [...html.matchAll(/data-status="([^"]+)"/g)].map((m) => m[1]).join("|") + (v.souDono ? "D" : "");
    if (box.dataset.ass === assinaturaNova) return;
    const antes = new Set((box.dataset.ass || "").split("|"));
    box.dataset.ass = assinaturaNova;
    box.innerHTML = html;
    box.querySelectorAll(".status-jogador").forEach((el) => {
      if (antes.has(el.dataset.status)) el.querySelectorAll(".selo").forEach((s) => (s.style.animation = "none"));
    });
    ligarPainel(box, v);
  }

  /* ---------- Sala de espera ---------- */

  function telaEspera(v) {
    definirFundo("armarios");
    tela.className = "";
    E.vistosEspera = new Set();
    tela.innerHTML = `
      ${adesivo("logo/c-gotico.png", "left:-4px;top:150px;width:54px", -12, 1.2)}
      ${adesivo("adesivos/adesivo-estrelas.png", "right:-2px;top:120px;width:64px", 10, 1.4)}
      <div class="etiqueta-codigo">
        <span class="fita tl"></span><span class="fita tr"></span>
        <span class="contexto">CÓDIGO DA SALA</span>
        <div class="codigo">${recorte(v.codigo, { atraso: 0.2, passo: 0.1 })}</div>
        <div class="botoes-linha">
          <button class="botao azul pequeno" data-compartilhar style="--d:.7s">COMPARTILHAR</button>
          <button class="botao branco pequeno" data-copiar style="--d:.75s;--r:1deg">COPIAR LINK</button>
        </div>
      </div>
      ${folha({ titulo: "QUEM VAI JOGAR?", conteudo: `<div id="espera-corpo"></div>`, atraso: 0.2 })}
      <div class="rodape-acao" id="espera-rodape"></div>`;
    tela.querySelector("[data-compartilhar]").addEventListener("click", compartilhar);
    tela.querySelector("[data-copiar]").addEventListener("click", copiarLink);
    atualizarEspera(v);
  }

  function atualizarEspera(v) {
    const corpo = document.getElementById("espera-corpo");
    const rodape = document.getElementById("espera-rodape");
    if (!corpo) return;
    const rodadas = (v.info && v.info.rodadas) || LIM.rodadasPadrao;
    const jogadores = v.jogadores
      .map((j, i) => {
        const novo = !E.vistosEspera.has(j.id);
        E.vistosEspera.add(j.id);
        return `<div class="jogador-sala ${novo ? "novo" : ""} ${j.online ? "" : "fora"}" style="animation-delay:${novo ? (0.1 + i * 0.05).toFixed(2) : 0}s">
          ${cartao(j.avatar, { r: i % 2 ? 3 : -3, coroa: v.info && v.info.dono === j.id })}
          <span class="nome">${esc(j.nome)}</span>${j.id === v.eu ? '<span class="voce">VOCÊ</span>' : ""}
          ${v.souDono && j.id !== v.eu ? `<button class="remover" data-remover="${esc(j.id)}" aria-label="Remover ${esc(j.nome)}">X</button>` : ""}
        </div>`;
      })
      .join("");
    const html = `
      <div class="contador">${v.jogadores.length} DE ${LIM.maxJogadores}</div>
      <div class="lista-jogadores">${jogadores}</div>
      <label class="rotulo" style="margin-top:18px">NÚMERO DE RODADAS</label>
      <div class="escolha-rodadas">${LIM.rodadas
        .map(
          (n) => `<button data-rodadas="${n}" class="${n === rodadas ? "ativo" : ""}" ${v.souDono ? "" : "disabled"}>${n}<small>${
            n === 5 ? "CURTA" : n === 15 ? "MÉDIA" : "LONGA"
          }</small></button>`
        )
        .join("")}</div>`;
    if (corpo.dataset.html !== html.replace(/ novo|animation-delay:[^"]+/g, "")) {
      corpo.innerHTML = html;
      corpo.dataset.html = html.replace(/ novo|animation-delay:[^"]+/g, "");
      corpo.querySelectorAll("[data-remover]").forEach((b) =>
        b.addEventListener("click", async () => {
          const j = jogadorDe(v, b.dataset.remover);
          if (await confirmar(`REMOVER ${MAI(j ? j.nome : "")} DA SALA?`, "REMOVER")) acao(() => sala.remover(b.dataset.remover));
        })
      );
      corpo.querySelectorAll("[data-rodadas]").forEach((b) =>
        b.addEventListener("click", () => acao(() => sala.escolherRodadas(Number(b.dataset.rodadas))))
      );
      retocar(tela);
    }
    const faltam = LIM.minJogadores - v.jogadores.length;
    const d = donoDe(v);
    const rod = v.souDono
      ? `<div class="botoes">
          ${faltam > 0 ? `<div class="espera-msg">${faltam === 1 ? "FALTA 1 JOGADOR" : `FALTAM ${faltam} JOGADORES`} <span class="pontinhos-anim"><i></i><i></i><i></i></span></div>` : ""}
          <button class="botao ${faltam > 0 ? "" : "chamativo"}" data-comecar ${faltam > 0 ? "disabled" : ""} style="--d:0s">COMEÇAR</button>
          <button class="botao branco pequeno" data-sair style="--d:0s">SAIR DA SALA</button>
        </div>`
      : `<div class="botoes">
          <div class="espera-msg">ESPERANDO ${esc(MAI(d ? d.nome : "O DONO"))} COMEÇAR <span class="pontinhos-anim"><i></i><i></i><i></i></span></div>
          <button class="botao branco pequeno" data-sair style="--d:0s">SAIR DA SALA</button>
        </div>`;
    if (rodape.dataset.html !== rod) {
      rodape.innerHTML = rod;
      rodape.dataset.html = rod;
      const c = rodape.querySelector("[data-comecar]");
      if (c)
        c.addEventListener("click", () => {
          c.disabled = true;
          vibrar(25);
          acao(() => sala.comecar());
        });
      rodape.querySelector("[data-sair]").addEventListener("click", async () => {
        if (await confirmar("VOCÊ SAI DA SALA.", "SAIR")) {
          await sala.sair();
          E.v = null;
          botaoMenu(false);
          await verLembrada();
          irPara("inicio");
        }
      });
    }
  }

  async function compartilhar() {
    const v = E.v;
    const url = linkSala(v.codigo);
    if (navigator.share) {
      try {
        await navigator.share({ title: "Dicionário Paralelo", text: `Entra na minha sala do Dicionário Paralelo: ${v.codigo}`, url });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    copiarLink();
  }
  async function copiarLink() {
    const url = linkSala(E.v.codigo);
    try {
      await navigator.clipboard.writeText(url);
      avisoCurto("LINK COPIADO");
    } catch (e) {
      sobreposicao(folha({ titulo: "LINK", conteudo: `<p class="texto" style="word-break:break-all;user-select:all">${esc(url)}</p>` }));
    }
  }

  /* ---------- Escrita ---------- */

  function telaEscrita(v) {
    definirFundo("escuro");
    tela.className = "";
    E.texto = "";
    E.confirmando = null;
    tela.innerHTML = `
      ${cabecaPalavra(v)}
      ${folha({ titulo: "SUA DEFINIÇÃO", conteudo: `<div id="area-escrita"></div>`, atraso: 0.3, r: -0.4 })}
      <div class="painel" id="painel"></div>`;
    atualizarEscrita(v, true);
  }

  function atualizarEscrita(v, inicial) {
    const area = document.getElementById("area-escrita");
    if (!area) return;
    const pulado = v.estado.pulados && v.estado.pulados[v.eu];
    const modo = v.minhaDef != null ? "enviada" : pulado ? "fora" : !v.souParticipante ? "fora" : "escrevendo";
    if (area.dataset.modo !== modo) {
      area.dataset.modo = modo;
      if (modo === "escrevendo") {
        area.innerHTML = `
          <div class="papel-pautado">
            <textarea id="campo-def" maxlength="${LIM.maxDefinicao}" rows="4" placeholder="EX.: VASILHA DE BARRO USADA PARA GUARDAR ÁGUA" autocomplete="off" spellcheck="false" enterkeyhint="done"></textarea>
          </div>
          <div class="contador-letras" id="contador-def">0/${LIM.maxDefinicao}</div>
          <button class="botao azul" id="btn-def" disabled style="--d:${inicial ? ".8s" : "0s"}">CONFIRMAR</button>`;
        const campo = area.querySelector("#campo-def");
        const btn = area.querySelector("#btn-def");
        const cont = area.querySelector("#contador-def");
        campo.value = E.texto;
        const atualizar = () => {
          E.texto = campo.value.replace(/\n/g, " ");
          if (campo.value !== E.texto) campo.value = E.texto;
          cont.textContent = `${E.texto.length}/${LIM.maxDefinicao}`;
          cont.classList.toggle("perto", E.texto.length > LIM.maxDefinicao - 15);
          btn.disabled = !!L.validarDefinicao(E.texto);
          if (E.confirmando) cancelarConfirmacao(btn, "CONFIRMAR");
        };
        campo.addEventListener("input", atualizar);
        atualizar();
        btn.addEventListener("click", async () => {
          if (!E.confirmando) {
            E.confirmando = "def";
            btn.classList.add("confirmando");
            btn.textContent = "CONFIRMAR? NÃO DÁ PARA MUDAR";
            clearTimeout(timerConfirma);
            timerConfirma = setTimeout(() => cancelarConfirmacao(btn, "CONFIRMAR"), 3500);
            return;
          }
          clearTimeout(timerConfirma);
          btn.disabled = true;
          campo.disabled = true;
          vibrar(25);
          try {
            await sala.enviarDefinicao(E.texto);
          } catch (err) {
            avisoCurto(err.message);
            campo.disabled = false;
            cancelarConfirmacao(btn, "CONFIRMAR");
            btn.disabled = false;
          }
        });
      } else if (modo === "enviada") {
        area.innerHTML = `
          <div class="definicao-enviada">
            ${esc(L.normalizarDefinicao(v.minhaDef))}
            <span class="carimbo-canto etiqueta verde">ENVIADA</span>
          </div>
          <div style="margin-top:16px">${rodapeAguardando(v, "ESPERANDO OS OUTROS")}</div>`;
      } else {
        area.innerHTML = `<div class="espera-msg">VOCÊ FICOU DE FORA DESTA ETAPA. NA VOTAÇÃO VOCÊ JOGA DE NOVO</div>`;
      }
    }
    atualizarPainel(v, "escrita");
  }

  function cancelarConfirmacao(btn, texto) {
    E.confirmando = null;
    clearTimeout(timerConfirma);
    if (!btn) return;
    btn.classList.remove("confirmando");
    btn.textContent = texto;
  }

  /* ---------- Votação ---------- */

  function telaVotacao(v) {
    definirFundo("escuro");
    tela.className = "";
    E.selecao = null;
    E.confirmando = null;
    tela.innerHTML = `
      ${cabecaPalavra(v, true)}
      <p class="pergunta-votar centro-texto">QUAL É A VERDADEIRA?</p>
      <div class="cedula" id="cedula"></div>
      <div id="acao-voto" class="rodape-acao"></div>
      <div class="painel" id="painel"></div>`;
    atualizarVotacao(v, true);
  }

  function atualizarVotacao(v, inicial) {
    const ced = document.getElementById("cedula");
    const acaoBox = document.getElementById("acao-voto");
    if (!ced) return;
    const opcoes = v.estado.cedula || [];
    const propria = L.opcaoPropria(opcoes, v.minhaDef);
    const pulado = v.estado.pulados && v.estado.pulados[v.eu];
    const podeVotar = v.souParticipante && v.meuVoto == null && !pulado;
    const fs = L.tamanhoCedula(opcoes.length);
    const ass = `${opcoes.map((o) => o.id).join("")}|${propria}|${v.meuVoto}|${E.selecao}|${podeVotar}`;
    if (ced.dataset.ass !== ass) {
      const primeira = !ced.dataset.ass;
      ced.dataset.ass = ass;
      ced.style.setProperty("--fs", fs + "px");
      ced.innerHTML = opcoes
        .map((o, i) => {
          const ehPropria = o.id === propria;
          const sel = E.selecao === o.id && podeVotar;
          const voto = v.meuVoto === o.id;
          const cls = ["opcao", ehPropria ? "propria" : "", sel ? "selecionada" : "", voto ? "meu-voto" : ""].join(" ");
          return `<button class="${cls}" data-op="${o.id}" ${ehPropria || !podeVotar ? "disabled" : ""} style="--r:${i % 2 ? 0.5 : -0.5}deg;--d:${
            primeira && inicial ? (0.4 + i * 0.08).toFixed(2) : 0
          }s;${primeira && inicial ? "" : "animation:none"}">
            <span class="letra-op">${o.id}</span>
            <span class="texto-op">${esc(o.texto)}</span>
            ${ehPropria ? '<span class="etiqueta-op etiqueta cinza">A SUA</span>' : ""}
            ${voto ? '<span class="etiqueta-op etiqueta azul">SEU VOTO</span>' : ""}
            ${sel ? svgContorno("#1f5bff") : ""}
          </button>`;
        })
        .join("");
      ced.querySelectorAll("[data-op]").forEach((b) =>
        b.addEventListener("click", () => {
          if (b.disabled) return;
          E.selecao = b.dataset.op;
          E.confirmando = null;
          vibrar(8);
          atualizarVotacao(E.v);
        })
      );
      ajustarCanetas(ced);
    }
    let html;
    if (v.meuVoto != null) html = rodapeAguardando(v, "VOTO GUARDADO. ESPERANDO OS OUTROS");
    else if (pulado || !v.souParticipante) html = `<div class="espera-msg escura">VOCÊ FICOU DE FORA DESTA VOTAÇÃO</div>`;
    else if (E.selecao) html = `<button class="botao ${E.confirmando ? "confirmando" : "chamativo"}" id="btn-voto" style="--d:0s">${E.confirmando ? `VOTAR NA ${E.selecao}? NÃO DÁ PARA MUDAR` : `VOTAR NA ${E.selecao}`}</button>`;
    else html = `<div class="espera-msg escura">TOQUE NA DEFINIÇÃO QUE VOCÊ ACHA QUE É A VERDADEIRA</div>`;
    if (acaoBox.dataset.html !== html) {
      acaoBox.dataset.html = html;
      acaoBox.innerHTML = html;
      const btn = acaoBox.querySelector("#btn-voto");
      if (btn)
        btn.addEventListener("click", async () => {
          if (!E.confirmando) {
            E.confirmando = "voto";
            atualizarVotacao(E.v);
            clearTimeout(timerConfirma);
            timerConfirma = setTimeout(() => {
              E.confirmando = null;
              if (E.v && E.v.estado.fase === "votacao") atualizarVotacao(E.v);
            }, 3500);
            return;
          }
          clearTimeout(timerConfirma);
          btn.disabled = true;
          vibrar(25);
          const escolha = E.selecao;
          E.confirmando = null;
          try {
            await sala.votar(escolha);
          } catch (err) {
            avisoCurto(err.message);
            btn.disabled = false;
          }
        });
    }
    atualizarPainel(v, "votacao");
  }

  /* ---------- Revelação ---------- */

  function telaRevelacao(v) {
    definirFundo("escuro");
    tela.className = "";
    E.passoMostrado = 0;
    tela.innerHTML = `
      ${cabecaPalavra(v, true)}
      <div id="rev-corpo"></div>
      <div id="rev-rodape" class="rodape-acao"></div>`;
    atualizarRevelacao(v);
  }

  function atualizarRevelacao(v) {
    const corpo = document.getElementById("rev-corpo");
    const rodape = document.getElementById("rev-rodape");
    if (!corpo) return;
    const e = v.estado;
    const passo = e.passo || 1;
    if (corpo.dataset.passo !== String(passo)) {
      const antes = E.passoMostrado;
      corpo.dataset.passo = String(passo);
      corpo.innerHTML = passo < 4 ? cedulaRevelada(v, passo, antes) : pontosDaRodada(v);
      E.passoMostrado = passo;
      retocar(corpo);
      if (passo > antes && antes > 0) vibrar(12);
      const alvo = passo === 3 ? corpo.querySelector(".opcao.verdadeira") : null;
      if (alvo && alvo.scrollIntoView) setTimeout(() => alvo.scrollIntoView({ behavior: MENOS_MOVIMENTO ? "auto" : "smooth", block: "center" }), 250);
      if (passo === 4) window.scrollTo({ top: 0, behavior: MENOS_MOVIMENTO ? "auto" : "smooth" });
    }
    const rotulo = passo < 4 ? ["", "QUEM ESCREVEU?", "QUAL É A VERDADEIRA?", "PONTOS DA RODADA"][passo] : "VER PLACAR";
    const html = v.souDono
      ? `<button class="botao chamativo" id="btn-avancar" style="--d:.3s">${rotulo}</button>`
      : rodapeAguardando(v);
    if (rodape.dataset.html !== html) {
      rodape.dataset.html = html;
      rodape.innerHTML = html;
      const b = rodape.querySelector("#btn-avancar");
      if (b)
        b.addEventListener("click", () => {
          b.disabled = true;
          acao(() => sala.avancar());
        });
    }
  }

  function cedulaRevelada(v, passo, antes) {
    const e = v.estado;
    const r = e.revelado || {};
    const votos = r.votos || {};
    const autoria = r.autoria || {};
    const iguais = r.iguaisVerdadeira || [];
    const opcoes = e.cedula || [];
    const novo = (s) => s > antes; // anima só o que aparece agora
    const titulo = ["", "OS VOTOS", "AS MENTIRAS", "A VERDADEIRA"][passo];
    const fs = L.tamanhoCedula(opcoes.length);
    const itens = opcoes
      .map((o, i) => {
        const ehVerdadeira = o.id === r.verdadeiraId;
        const eleitores = Object.keys(votos).filter((id) => votos[id] === o.id);
        const cls = ["opcao", passo >= 2 && !ehVerdadeira ? "falsa" : "", passo >= 3 && ehVerdadeira ? "verdadeira" : ""].join(" ");
        let extra = "";
        if (passo >= 1) {
          extra += `<div class="votos-op ${novo(1) ? "" : "sem-anim"}">${
            eleitores.length
              ? eleitores
                  .map((id, k) => {
                    const j = jogadorDe(v, id);
                    return j ? cartao(j.avatar, { classe: "mini", rabiscos: false, r: k % 2 ? 4 : -4, estilo: `--d:${(0.2 + i * 0.25 + k * 0.15).toFixed(2)}s` }) : "";
                  })
                  .join("")
              : `<span class="contexto" style="font-size:12px">NENHUM VOTO</span>`
          }</div>`;
        }
        if (passo >= 2 && !ehVerdadeira) {
          const autores = autoria[o.id] || [];
          extra += `<div class="autoria ${novo(2) ? "" : "sem-anim"}">${autores
            .map((id) => {
              const j = jogadorDe(v, id);
              return j ? cartao(j.avatar, { classe: "mini", rabiscos: false }) : "";
            })
            .join("")}
            <span class="etiqueta vermelho" style="--d:${(0.3 + i * 0.2).toFixed(2)}s">MENTIRA DE ${esc(nomesJuntos(autores.map((id) => nomeDe(v, id))))}</span></div>`;
          extra += svgRisco("#e5383b", 0.2 + i * 0.2, 5, novo(2));
        }
        if (passo >= 3 && ehVerdadeira) {
          const p = v.palavra || {};
          extra += `<div class="autoria ${novo(3) ? "" : "sem-anim"}"><span class="etiqueta verde" style="--d:.6s">VERDADEIRA</span>
            ${iguais.length ? `<span class="etiqueta branco" style="--d:.8s">TAMBÉM ESCRITA POR ${esc(nomesJuntos(iguais.map((id) => nomeDe(v, id))))}</span>` : ""}</div>
            <span class="classe-palavra">${esc(MAI(p.classe || ""))}${p.tema ? " · " + esc(MAI(p.tema)) : ""}</span>`;
          extra += svgCirculo("#3ddc5a", 0.2, 5, "circulo", novo(3));
        }
        const svgs = extra.match(/<svg[\s\S]*?<\/svg>/g) || [];
        const risco = svgs.filter((x) => x.includes("risco")).join("");
        const circulo = svgs.filter((x) => !x.includes("risco")).join("");
        return `<div class="${cls}" style="--r:${i % 2 ? 0.5 : -0.5}deg;animation:none">
          <span class="letra-op">${o.id}</span>
          <span class="texto-op"><span class="texto-linha">${esc(o.texto)}${risco}</span>
            ${extra.replace(/<svg[\s\S]*?<\/svg>/g, "")}
          </span>
          ${circulo}
        </div>`;
      })
      .join("");
    return `<p class="pergunta-votar centro-texto" style="margin:0 0 10px">${titulo}</p>
      <div class="cedula" style="--fs:${fs}px">${itens}</div>`;
  }

  function pontosDaRodada(v) {
    const r = (v.estado.revelado && v.estado.revelado.resultado) || {};
    const lista = v.participantes
      .map((id) => ({ j: jogadorDe(v, id), r: r[id] || { pontos: 0 } }))
      .filter((x) => x.j)
      .sort((a, b) => (b.r.pontos || 0) - (a.r.pontos || 0) || a.j.ordem - b.j.ordem);
    const linhas = lista
      .map(({ j, r: x }, i) => {
        const tags = [];
        let d = 0.5 + i * 0.12;
        if (x.acertou) tags.push(`<span class="etiqueta verde" style="--d:${(d += 0.15).toFixed(2)}s">+2 ACERTOU</span>`);
        const eng = x.enganadosPor || [];
        if (eng.length === 1) tags.push(`<span class="etiqueta azul" style="--d:${(d += 0.15).toFixed(2)}s">+1 ENGANOU ${esc(MAI(nomeDe(v, eng[0])))}</span>`);
        else if (eng.length > 1)
          tags.push(`<span class="etiqueta azul" style="--d:${(d += 0.15).toFixed(2)}s">+${eng.length} ENGANOU ${eng.length}</span><span class="quem-enganou">${esc(nomesJuntos(eng.map((id) => nomeDe(v, id))))}</span>`);
        if (x.semDefinicao && x.semVoto) tags.push(`<span class="etiqueta cinza" style="--d:${(d += 0.15).toFixed(2)}s">FICOU DE FORA</span>`);
        else if (x.semDefinicao) tags.push(`<span class="etiqueta cinza" style="--d:${(d += 0.15).toFixed(2)}s">SEM DEFINIÇÃO</span>`);
        else if (x.semVoto) tags.push(`<span class="etiqueta cinza" style="--d:${(d += 0.15).toFixed(2)}s">SEM VOTO</span>`);
        return `<div class="linha-pontos" style="--d:${(0.3 + i * 0.12).toFixed(2)}s">
          ${cartao(j.avatar, { rabiscos: false, r: i % 2 ? 3 : -3 })}
          <div class="meio"><div class="nome">${esc(j.nome)}</div><div class="etiquetas">${tags.join("")}</div></div>
          <div class="total ${x.pontos ? "" : "zero"}">${x.pontos ? "+" + x.pontos : "0"}</div>
        </div>`;
      })
      .join("");
    return folha({ titulo: "PONTOS DA RODADA", conteudo: `<div class="lista-pontos">${linhas}</div>`, r: 0.4 });
  }

  /* ---------- Placar ---------- */

  function telaPlacar(v) {
    definirFundo("escuro");
    tela.className = "";
    const e = v.estado;
    const jogadores = v.participantes.map((id) => jogadorDe(v, id)).filter(Boolean);
    const cl = L.classificar(jogadores, e.placar || {});
    const antes = L.classificar(jogadores, e.placarAntes || {});
    const posAntes = new Map(antes.map((j, i) => [j.id, i]));
    const r = (e.revelado && e.revelado.resultado) || {};
    const linhas = cl
      .map((j, i) => {
        const de = (posAntes.get(j.id) ?? i) - i;
        const ganho = r[j.id] && r[j.id].pontos ? `+${r[j.id].pontos}` : "";
        return `<div class="linha-placar ${j.posicao === 1 ? "lider" : ""}" style="--d:${(0.5 + i * 0.1).toFixed(2)}s;--de:${(de * 64).toFixed(0)}px">
          ${de > 0 && e.rodada > 1 ? `<span class="sobe etiqueta verde" style="--d:${(1.2 + i * 0.1).toFixed(2)}s">SUBIU</span>` : ""}
          <span class="pos">${j.posicao}º</span>
          ${cartao(j.avatar, { rabiscos: false, r: i % 2 ? 3 : -3, coroa: j.posicao === 1 && j.pontos > 0 })}
          <span class="nome">${esc(j.nome)}</span>
          <span class="ganho">${ganho}</span>
          <span class="pts">${j.pontos}</span>
        </div>`;
      })
      .join("");
    const ultima = e.rodada >= e.totalRodadas;
    tela.innerHTML = `
      <span class="contexto claro centro-texto">${linhaContexto(v)}</span>
      ${folha({ titulo: "PLACAR", conteudo: `<p class="contexto">DEPOIS DA RODADA ${e.rodada} DE ${e.totalRodadas}</p><div class="placar" style="margin-top:10px">${linhas}</div>`, r: -0.5 })}
      <div class="rodape-acao" id="placar-rodape"></div>`;
    const rod = tela.querySelector("#placar-rodape");
    rod.innerHTML = v.souDono
      ? `<button class="botao chamativo" id="btn-prox" style="--d:1s">${ultima ? "VER RESULTADO" : "PRÓXIMA RODADA"}</button>`
      : rodapeAguardando(v);
    const b = rod.querySelector("#btn-prox");
    if (b)
      b.addEventListener("click", () => {
        b.disabled = true;
        acao(() => sala.avancar());
      });
  }

  function atualizarPlacar(v) {
    const rod = document.getElementById("placar-rodape");
    if (!rod) return;
    const tem = !!rod.querySelector("#btn-prox");
    if (tem !== v.souDono) telaPlacar(v); // mudou o dono: refaz
  }

  /* ---------- Resultado final ---------- */

  function telaFinal(v) {
    definirFundo("vitoria");
    tela.className = "tela-final";
    const e = v.estado;
    const jogadores = v.participantes.map((id) => jogadorDe(v, id)).filter(Boolean);
    const cl = L.classificar(jogadores, e.placar || {});
    const venc = L.vencedores(cl);
    const dest = L.destaques(cl);
    const varios = venc.length > 1;
    const motivo =
      e.motivo === "encerrada"
        ? "PARTIDA ENCERRADA PELO DONO DA SALA"
        : e.motivo === "poucos"
          ? "A PARTIDA ACABOU: FICARAM MENOS DE 3 JOGADORES"
          : `FIM DAS ${e.totalRodadas} RODADAS`;
    const cores = ["#3ddc5a", "#1f5bff", "#ffd21f", "#0d0d0d", "#ffffff", "#e5383b"];
    let confete = "";
    if (!MENOS_MOVIMENTO)
      for (let i = 0; i < 60; i++) {
        const w = 7 + Math.random() * 10;
        confete += `<span class="confete" style="left:${(Math.random() * 100).toFixed(1)}vw;width:${w.toFixed(0)}px;height:${(w * 1.4).toFixed(0)}px;background:${cores[i % cores.length]};
          --dx:${(Math.random() * 160 - 80).toFixed(0)}px;--giro:${(Math.random() * 1440 - 720).toFixed(0)}deg;
          animation-duration:${(3 + Math.random() * 4).toFixed(2)}s;animation-delay:${(1.2 + Math.random() * 4).toFixed(2)}s;
          clip-path:polygon(0 ${(Math.random() * 20).toFixed(0)}%,100% 0,${(80 + Math.random() * 20).toFixed(0)}% 100%,${(Math.random() * 15).toFixed(0)}% 90%)"></span>`;
      }
    const temPontos = cl.some((j) => j.pontos > 0);
    const linhas = cl
      .map(
        (j, i) => `<div class="linha-placar ${j.posicao === 1 ? "lider" : ""}" style="--d:${(1.6 + i * 0.1).toFixed(2)}s">
          <span class="pos">${j.posicao}º</span>
          ${cartao(j.avatar, { rabiscos: false, r: i % 2 ? 3 : -3 })}
          <span class="nome">${esc(j.nome)}<span class="sub">ACERTOU ${j.acertos} · ENGANOU ${j.enganos}</span></span>
          <span class="pts">${j.pontos}</span>
        </div>`
      )
      .join("");
    const linhasDest = [];
    if (dest.mentiroso) linhasDest.push(`<span class="contexto">MAIOR MENTIROSO: ${esc(MAI(dest.mentiroso.nome))} (ENGANOU ${dest.mentiroso.enganos} ${dest.mentiroso.enganos === 1 ? "VEZ" : "VEZES"})</span>`);
    if (dest.detetive) linhasDest.push(`<span class="contexto">MELHOR DETETIVE: ${esc(MAI(dest.detetive.nome))} (ACERTOU ${dest.detetive.acertos} ${dest.detetive.acertos === 1 ? "VEZ" : "VEZES"})</span>`);
    tela.innerHTML = `
      <div style="position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:0">${confete}</div>
      ${adesivo("adesivos/adesivo-estrelas.png", "left:-8px;top:330px;width:58px", -10, 1.4)}
      ${adesivo("adesivos/adesivo-rock.png", "right:-6px;top:300px;width:44px", 12, 1.6)}
      <div class="final-topo">
        <div class="final-titulo" data-caber>${recorte(!temPontos ? "FIM DE JOGO" : varios ? "CAMPEÕES!" : "CAMPEÃO!", { atraso: 0.2, passo: 0.07, cores: ["c-verde", "c-azul", "c-preto", "c-branco"] })}</div>
        <span class="contexto motivo-fim">${esc(motivo)}</span>
      </div>
      ${
        temPontos
          ? `<div class="vencedores ${varios ? "varios" : ""}">${venc
              .map(
                (j) => `<div class="vencedor">
                <img class="coroa" src="assets/adesivos/adesivo-coroa.png" alt="" draggable="false">
                ${cartao(j.avatar, { r: -3 })}
                <span class="nome-vencedor">${esc(j.nome)}</span>
              </div>`
              )
              .join("")}</div>`
          : ""
      }
      ${folha({
        titulo: "PLACAR FINAL",
        atraso: 1.2,
        r: 0.5,
        conteudo: `<div class="placar">${linhas}</div>${linhasDest.length ? `<div class="destaques">${linhasDest.join("")}</div>` : ""}`,
      })}
      <div class="rodape-acao" id="final-rodape"></div>
      ${assinatura()}`;
    atualizarFinal(v);
  }

  function atualizarFinal(v) {
    const rod = document.getElementById("final-rodape");
    if (!rod) return;
    const html = `<div class="botoes">
      ${v.souDono ? '<button class="botao azul chamativo" data-denovo style="--d:2s">JOGAR DE NOVO</button>' : ""}
      <button class="botao branco" data-sair style="--d:2.1s">SAIR</button>
    </div>`;
    if (rod.dataset.html === html) return;
    rod.dataset.html = html;
    rod.innerHTML = html;
    const d = rod.querySelector("[data-denovo]");
    if (d)
      d.addEventListener("click", () => {
        d.disabled = true;
        acao(() => sala.jogarDeNovo());
      });
    rod.querySelector("[data-sair]").addEventListener("click", async () => {
      await sala.sair();
      E.v = null;
      botaoMenu(false);
      E.lembrada = null;
      irPara("inicio");
    });
  }

  const TELAS_SALA = {
    espera: [telaEspera, atualizarEspera],
    escrita: [telaEscrita, atualizarEscrita],
    votacao: [telaVotacao, atualizarVotacao],
    revelacao: [telaRevelacao, atualizarRevelacao],
    placar: [telaPlacar, atualizarPlacar],
    final: [telaFinal, atualizarFinal],
  };

  /* ================= Reação às mudanças da sala ================= */

  const jaOnline = new Set();
  function avisosDeMudanca(antes, depois) {
    if (!depois) return;
    const ja = new Set(jaOnline);
    depois.jogadores.forEach((j) => j.online && jaOnline.add(j.id));
    if (!antes || antes.codigo !== depois.codigo) return;
    const a = new Map(antes.jogadores.map((j) => [j.id, j]));
    for (const j of depois.jogadores) {
      const old = a.get(j.id);
      if (j.id === depois.eu) continue;
      if (!old) avisoCurto(`${j.nome} ENTROU`);
      else if (old.online && !j.online) avisoCurto(`${j.nome} CAIU`);
      else if (!old.online && j.online && ja.has(j.id)) avisoCurto(`${j.nome} VOLTOU`);
    }
    const ids = new Set(depois.jogadores.map((j) => j.id));
    for (const j of antes.jogadores) if (!ids.has(j.id) && j.id !== depois.eu) avisoCurto(`${j.nome} SAIU`);
    const da = antes.info && antes.info.dono;
    const dd = depois.info && depois.info.dono;
    if (da && dd && da !== dd) {
      const j = jogadorDe(depois, dd);
      avisoCurto(dd === depois.eu ? "AGORA VOCÊ É O DONO DA SALA" : `AGORA O DONO É ${j ? j.nome : ""}`);
    }
  }

  function aoMudarSala(v, tipo, msg) {
    if (tipo === "saiu") {
      E.v = null;
      botaoMenu(false);
      E.lembrada = null;
      irPara("inicio");
      setTimeout(() => avisoCurto(msg), 400);
      return;
    }
    if (!v || !v.info || !v.jogadores.some((j) => j.id === v.eu)) return; // ainda carregando
    document.body.classList.toggle("offline", !v.conectado);
    faixaConexao(v.conectado);
    avisosDeMudanca(E.v, v);
    E.v = v;
    const chave = chaveDaSala(v);
    const [render, atualizar] = TELAS_SALA[v.estado.fase] || TELAS_SALA.espera;
    if (E.tela !== "sala" || E.chave !== chave) {
      if (v.estado.fase !== "espera" && v.estado.fase !== "final" && v.estado.rodada && !v.palavra) return; // palavra ainda carregando
      E.tela = "sala";
      E.chave = chave;
      clearInterval(timerConsulta);
      cancelarConfirmacao(null);
      const url = new URL(location.href);
      if (url.searchParams.has("sala")) {
        url.searchParams.delete("sala");
        history.replaceState(null, "", url.toString());
      }
      botaoMenu(true);
      trocar(() => render(E.v));
      return;
    }
    if (E.ocupado) {
      E.pendente = () => {
        render(E.v);
      };
      return;
    }
    atualizar(v);
  }

  function faixaConexao(on) {
    let f = document.getElementById("faixa-conexao");
    if (on) {
      if (f) f.remove();
      return;
    }
    if (f) return;
    f = document.createElement("div");
    f.id = "faixa-conexao";
    f.className = "faixa-conexao";
    f.textContent = "SEM CONEXÃO. TENTANDO DE NOVO...";
    document.body.appendChild(f);
  }

  async function verLembrada() {
    E.lembrada = await sala.salaLembrada().catch(() => null);
    return E.lembrada;
  }

  /* ================= Início ================= */

  async function iniciar() {
    TELAS_LOCAIS.carregando();
    sala.aoMudar(aoMudarSala);
    let timerResize = null;
    window.addEventListener("resize", () => {
      clearTimeout(timerResize);
      timerResize = setTimeout(() => retocar(), 200);
    });
    try {
      await sala.iniciar();
    } catch (err) {
      console.error(err);
      tela.innerHTML = folha({
        titulo: "OPS",
        conteudo: `<p class="texto">NÃO FOI POSSÍVEL CONECTAR. CONFIRA A INTERNET E TENTE DE NOVO.</p>
          <button class="botao azul" onclick="location.reload()">TENTAR DE NOVO</button>`,
      });
      retocar();
      return;
    }
    const m = await verLembrada();
    const q = new URLSearchParams(location.search);
    const convite = L.limparCodigo(q.get("sala") || "");
    if (m && !m.saiu && (!convite || convite === m.codigo)) {
      try {
        await sala.reconectar(m.codigo, m.eu);
        return;
      } catch (err) {
        E.lembrada = null;
      }
    }
    if (convite.length === 4) {
      const c = await sala.consultar(convite).catch(() => ({ erro: "SEM CONEXÃO" }));
      if (!c.erro && !c.comecou) {
        E.perfil = { modo: "entrar", codigo: convite, nome: "", avatar: null, aviso: "", consulta: c };
        return irPara("perfil");
      }
      E.entrar = { codigo: convite, aviso: c.erro || "A PARTIDA JÁ COMEÇOU", comecou: !!c.comecou };
      return irPara("entrar");
    }
    irPara("inicio");
  }

  /* Para os testes automáticos. */
  window.__jogo = { E, sala, L };

  iniciar();
})();
