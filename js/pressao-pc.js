/* ============================================================
   InfoTec EF — prévia violeta (2026-12-19)
   pressao-pc.js: medidor de pressão. Chacoalhar o cursor de
   lado a lado sobre o PC ou rolar rápido enche a pílula; ela
   decai rápido se parar. O PC treme/inclina conforme a
   pressão e, em 100%, "liga" com payoff em tela cheia.
   O clique-tremer continua no pc-scroll.js. Código próprio.
   ============================================================ */
(function () {
  "use strict";
  var cena = document.querySelector(".pc-cena");
  var pc = document.getElementById("pcGamer");
  var nivel = document.getElementById("pressaoNivel");
  var valor = document.getElementById("pressaoValor");
  var pilula = document.getElementById("pressaoPill");
  var payoff = document.getElementById("pcLigado");
  if (!cena || !pc || !nivel || !payoff) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var pressao = 0, ultimoX = null, ultimaDirecao = 0, ultimoScroll = window.scrollY;
  var rodando = false, ultimoTempo = 0, esfriandoAte = 0;

  function desenhar() {
    nivel.style.width = pressao.toFixed(0) + "%";
    valor.textContent = pressao.toFixed(0) + "%";
    pilula.classList.toggle("cheia", pressao > 78);
  }
  function ligar() {
    pressao = 0; desenhar();
    esfriandoAte = performance.now() + 2600;
    pc.classList.add("ligado");
    payoff.hidden = false;
    requestAnimationFrame(function () { payoff.classList.add("mostra"); });
    setTimeout(function () {
      payoff.classList.remove("mostra");
      pc.classList.remove("ligado");
      setTimeout(function () { payoff.hidden = true; }, 320);
    }, 1700);
  }
  function encher(quanto) {
    if (performance.now() < esfriandoAte) return;
    pressao = Math.min(100, pressao + quanto);
    desenhar();
    if (pressao >= 100) { ligar(); return; }
    if (!rodando) { rodando = true; ultimoTempo = performance.now(); requestAnimationFrame(quadro); }
  }
  function quadro(agora) {
    var dt = Math.min((agora - ultimoTempo) / 1000, 0.05);
    ultimoTempo = agora;
    pressao = Math.max(0, pressao - 30 * dt); /* decai rápido se parar */
    desenhar();
    if (pressao > 24) {
      var forca = pressao / 100;
      cena.style.setProperty("--pressao-treme", ((Math.random() - 0.5) * 13 * forca).toFixed(1) + "px");
      cena.style.setProperty("--pressao-inclina", (Math.sin(agora / 55) * 4.5 * forca).toFixed(2) + "deg");
    } else {
      cena.style.setProperty("--pressao-treme", "0px");
      cena.style.setProperty("--pressao-inclina", "0deg");
    }
    if (pressao > 0) requestAnimationFrame(quadro);
    else rodando = false;
  }

  /* chacoalhar o cursor/dedo de lado a lado sobre o PC */
  pc.addEventListener("pointermove", function (ev) {
    if (ultimoX === null) { ultimoX = ev.clientX; return; }
    var dx = ev.clientX - ultimoX;
    ultimoX = ev.clientX;
    if (Math.abs(dx) < 5) return;
    var direcao = dx > 0 ? 1 : -1;
    if (ultimaDirecao && direcao !== ultimaDirecao) encher(10); /* virou de lado */
    else encher(Math.min(3, Math.abs(dx) / 26));
    ultimaDirecao = direcao;
  }, { passive: true });
  pc.addEventListener("pointerleave", function () { ultimoX = null; ultimaDirecao = 0; });

  /* rolar rápido também enche */
  window.addEventListener("scroll", function () {
    var dy = Math.abs(window.scrollY - ultimoScroll);
    ultimoScroll = window.scrollY;
    if (dy > 55) encher(Math.min(7, dy / 42));
  }, { passive: true });

  desenhar();
})();
