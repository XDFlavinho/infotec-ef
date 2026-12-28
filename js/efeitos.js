/* InfoTec EF — efeitos leves de fundo (sem bibliotecas, sem WebGL)
   - Chuva de bits em canvas 2D: ~16 fps, DPR 1, poucas colunas (mais leve no celular),
     pausa com a aba oculta, some com prefers-reduced-motion.
   - PC 3D do hero (CSS puro): pausa a animação quando sai da tela.
   Nada aqui bloqueia clique nem leitura; o conteúdo fica acima (z-index). */
(function () {
  "use strict";

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* ---------- PC 3D: pausa fora da tela (economiza bateria) ---------- */
  function pausarPc() {
    var pc = document.querySelector(".hero-pc");
    if (!pc || !("IntersectionObserver" in window)) return;
    try {
      new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          pc.classList.toggle("pausado", !en.isIntersecting);
        });
      }, { rootMargin: "40px" }).observe(pc);
    } catch (e) {}
  }

  /* ---------- Chuva de bits ---------- */
  function chuva() {
    if (reduce) return;
    var cv = document.createElement("canvas");
    cv.id = "chuvaBits";
    cv.setAttribute("aria-hidden", "true");
    document.body.insertBefore(cv, document.body.firstChild);
    var ctx = null;
    try { ctx = cv.getContext("2d", { alpha: true }); } catch (e) {}
    if (!ctx) { cv.remove(); return; }

    var W = 0, H = 0, cols = [], rodando = true, raf = 0, ultimo = 0, timerResize = 0;
    var FONTE = 14, LARG = 19, PASSO = 62; /* ms entre quadros (~16 fps) */
    var HEX = "0123456789ABCDEF";

    function criarColuna(x, espalhada) {
      var linhas = Math.ceil(H / (FONTE + 4));
      return {
        x: x,
        y: espalhada ? Math.random() * (linhas + 2) - 2 : -Math.random() * 6 - 1,
        vel: 0.4 + Math.random() * 0.85,
        ultima: -1
      };
    }

    function medir() {
      W = window.innerWidth;
      H = window.innerHeight;
      if (W < 1 || H < 1) return;
      cv.width = W;
      cv.height = H;
      FONTE = W < 768 ? 13 : 15;
      LARG = W < 768 ? 17 : 19;
      var n = Math.min(110, Math.ceil(W / LARG));
      cols = [];
      for (var i = 0; i < n; i++) cols.push(criarColuna(i * LARG + 2, true));
    }

    function glyph() {
      var r = Math.random();
      if (r < 0.8) return Math.random() < 0.5 ? "0" : "1";
      if (r < 0.92) return HEX.charAt(Math.floor(Math.random() * HEX.length));
      return Math.random() < 0.5 ? ":" : "·";
    }

    function quadro(agora) {
      raf = 0;
      if (!rodando) return;
      if (agora - ultimo >= PASSO) {
        ultimo = agora;
        /* apaga suave o rastro, mantendo o canvas transparente sobre o fundo */
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "rgba(0,0,0,0.14)";
        ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "source-over";
        ctx.font = "600 " + FONTE + "px ui-monospace, Consolas, monospace";
        ctx.textBaseline = "top";
        for (var i = 0; i < cols.length; i++) {
          var c = cols[i];
          c.y += c.vel;
          var linha = Math.floor(c.y);
          if (linha === c.ultima || linha < 0) continue;
          var py = linha * FONTE;
          if (py > H + FONTE) {
            c.y = -Math.random() * 8 - 1;
            c.ultima = -1;
            c.vel = 0.4 + Math.random() * 0.85;
            continue;
          }
          c.ultima = linha;
          var tom = Math.random();
          ctx.fillStyle = tom < 0.08 ? "rgba(255,243,214,0.62)"
            : tom < 0.24 ? "rgba(224,200,255,0.85)"
            : "rgba(178,107,255,0.72)";
          ctx.fillText(glyph(), c.x, py);
        }
      }
      raf = requestAnimationFrame(quadro);
    }

    function iniciarLoop() {
      if (raf || !rodando) return;
      ultimo = performance.now() - PASSO;
      raf = requestAnimationFrame(quadro);
    }

    medir();
    iniciarLoop();

    window.addEventListener("resize", function () {
      clearTimeout(timerResize);
      timerResize = setTimeout(function () {
        if (rodando) { medir(); ctx.clearRect(0, 0, W, H); }
      }, 180);
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        rodando = false;
      } else {
        rodando = true;
        iniciarLoop();
      }
    });

    /* Se o visitante mudar para "reduzir movimento" com o site aberto, desliga */
    try {
      var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      var aoMudar = function (ev) {
        if (ev.matches) {
          rodando = false;
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          cv.remove();
        }
      };
      if (mq.addEventListener) mq.addEventListener("change", aoMudar);
      else if (mq.addListener) mq.addListener(aoMudar);
    } catch (e) {}
  }

  function iniciar() {
    try { pausarPc(); } catch (e) {}
    try { chuva(); } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
