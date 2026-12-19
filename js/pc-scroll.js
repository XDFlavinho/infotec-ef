/* ============================================================
   InfoTec EF — prévia violeta (2026-12-19)
   pc-scroll.js: trajeto do PC gamer na cena sticky do hero —
   começa inclinado sobre o nome gigante, endireita e cresce,
   desloca pra direita com fitas orbitando, a lateral de vidro
   abre e o giro amplo mostra um vislumbre da traseira.
   Também: fundo da página interpola de cor conforme a rolagem,
   pílulas de variante mudam a cor RGB e a pílula do orçamento
   mostra a contagem de itens do dock. JS vanilla, sem biblioteca.
   ============================================================ */
(function () {
  "use strict";
  var cena = document.querySelector(".pc-cena");
  var pc = document.getElementById("pcGamer");
  if (!cena || !pc) return;

  /* marquee e bento (inseridos após o hero pelo inovacao.js) não podem
     ficar dentro da cena sticky: vão para logo depois dela, na ordem. */
  var extras = cena.querySelectorAll(".marquee,.bento");
  for (var i = extras.length - 1; i >= 0; i--) {
    cena.parentNode.insertBefore(extras[i], cena.nextSibling);
  }

  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  function limitar(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function suave(t) { return t * t * (3 - 2 * t); } /* smoothstep */
  function trecho(p, a, b) { return suave(limitar((p - a) / (b - a), 0, 1)); }
  function misturar(a, b, t) { return a + (b - a) * t; }

  /* ---- trajeto do PC ligado ao progresso da cena ---- */
  function atualizarCena() {
    var ret = cena.getBoundingClientRect();
    var curso = ret.height - window.innerHeight;
    var p = curso > 0 ? limitar(-ret.top / curso, 0, 1) : 0;
    /* giro: frente → lateral de vidro → vislumbre da traseira */
    var rot = p < 0.55 ? misturar(-18, 28, trecho(p, 0, 0.55))
                       : misturar(28, 152, trecho(p, 0.55, 1));
    /* vidro abre no meio e fecha antes da traseira */
    var abertura = trecho(p, 0.24, 0.52) * (1 - trecho(p, 0.7, 0.9));
    /* inclinação: 15° no hero, endireita, inclina pro outro lado */
    var inclina = p < 0.45 ? misturar(15, 0, trecho(p, 0, 0.45))
                           : misturar(0, -7, trecho(p, 0.45, 1));
    var escala = p < 0.5 ? misturar(0.94, 1.1, trecho(p, 0, 0.5))
                         : misturar(1.1, 1.02, trecho(p, 0.5, 1));
    var desloca = trecho(p, 0.5, 0.95) * Math.min(58, window.innerWidth * 0.06);
    cena.style.setProperty("--pc-rot", rot.toFixed(2) + "deg");
    cena.style.setProperty("--pc-open", abertura.toFixed(3));
    cena.style.setProperty("--pc-inclina", inclina.toFixed(2) + "deg");
    cena.style.setProperty("--pc-escala", escala.toFixed(3));
    cena.style.setProperty("--pc-x", desloca.toFixed(1) + "px");
    cena.style.setProperty("--pc-y", (Math.sin(p * Math.PI * 2) * -7).toFixed(1) + "px");
    cena.style.setProperty("--pc-fitas", trecho(p, 0.42, 0.68).toFixed(3));
    /* nome gigante amplia e sai pelas bordas; textos em crossfade */
    cena.style.setProperty("--nome-escala", (1 + p * 0.9).toFixed(3));
    cena.style.setProperty("--nome-op", (0.24 * (1 - p * 0.72)).toFixed(3));
    cena.style.setProperty("--hero-txt", (1 - trecho(p, 0.52, 0.88) * 0.85).toFixed(3));
  }

  /* ---- fundo interpola de cor conforme a rolagem ---- */
  var paradas = [
    { id: "pcCena", cor: [42, 10, 74] },      /* violeta do hero */
    { id: "servicos", cor: [18, 4, 31] },    /* roxo quase preto */
    { id: "montar", cor: [30, 5, 51] },      /* roxo escuro */
    { id: "garantia", cor: [36, 16, 64] },   /* respiro antes do creme */
    { id: "duvidas", cor: [59, 7, 100] }     /* volta ao violeta */
  ];
  function atualizarFundo() {
    var y = window.scrollY + window.innerHeight * 0.4;
    var pontos = paradas.map(function (parada) {
      var el = document.getElementById(parada.id);
      return { topo: el ? el.offsetTop : 0, cor: parada.cor };
    }).sort(function (a, b) { return a.topo - b.topo; });
    var cor = pontos[pontos.length - 1].cor;
    for (var j = 0; j < pontos.length - 1; j++) {
      if (y >= pontos[j].topo && y <= pontos[j + 1].topo) {
        var t = (y - pontos[j].topo) / Math.max(1, pontos[j + 1].topo - pontos[j].topo);
        cor = pontos[j].cor.map(function (c, k) { return Math.round(misturar(c, pontos[j + 1].cor[k], t)); });
        break;
      }
    }
    if (y < pontos[0].topo) cor = pontos[0].cor;
    var raiz = document.documentElement.style;
    raiz.setProperty("--fundo-1", "rgb(" + cor.join(",") + ")");
    raiz.setProperty("--fundo-2", "rgb(" + cor.map(function (c) { return Math.round(c * 0.55); }).join(",") + ")");
  }

  var agendado = false;
  function atualizar() { agendado = false; atualizarCena(); atualizarFundo(); }
  function aoRolar() {
    if (!agendado) { agendado = true; requestAnimationFrame(atualizar); }
  }
  if (!reduzido.matches) {
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar, { passive: true });
    atualizar();
  }
  /* com movimento reduzido, o CSS deixa o PC parado e entreaberto */

  /* ---- toque/clique: treme, fans aceleram, estalo visual ---- */
  var timer = null;
  function estalar() {
    if (reduzido.matches) return;
    pc.classList.remove("treme", "estala", "acelera");
    void pc.offsetWidth; /* reinicia as animações */
    pc.classList.add("treme", "estala", "acelera");
    clearTimeout(timer);
    timer = setTimeout(function () {
      pc.classList.remove("treme", "estala", "acelera");
    }, 1000);
  }
  pc.addEventListener("click", estalar);
  pc.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); estalar(); }
  });

  /* ---- variantes: pílulas mudam a cor RGB do PC ---- */
  var variantes = cena.querySelectorAll(".pc-variante");
  variantes.forEach(function (botao) {
    botao.addEventListener("click", function () {
      variantes.forEach(function (b) { b.classList.remove("on"); b.removeAttribute("aria-pressed"); });
      botao.classList.add("on");
      botao.setAttribute("aria-pressed", "true");
      cena.style.setProperty("--rgb-giro", botao.getAttribute("data-rgb") + "deg");
    });
  });

  /* ---- pílula do orçamento com contagem de itens (nosso carrinho) ---- */
  var badge = document.getElementById("navCarrinho");
  var dockCount = document.getElementById("dockCount");
  if (badge && dockCount) {
    var sincronizar = function () {
      var n = parseInt(dockCount.textContent, 10) || 0;
      badge.textContent = n;
      badge.hidden = n === 0;
    };
    new MutationObserver(sincronizar).observe(dockCount, { childList: true, characterData: true, subtree: true });
    sincronizar();
  }
})();
