/* ============================================================
   InfoTec EF — prévia violeta (2026-12-19)
   chuva-pecas.js: chuva contínua de peças de PC (RAM, SSD,
   ventoinha, GPU, CPU e cubos de vidro) + bolhinhas subindo,
   em 3 profundidades, atrás do conteúdo. Reduzida no celular,
   quase some na seção creme, pausa com a aba oculta e desliga
   com prefers-reduced-motion. Sem biblioteca. Código próprio.
   ============================================================ */
(function () {
  "use strict";
  var canvas = document.getElementById("chuvaPecas");
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var ctx = canvas.getContext("2d");
  var CORES = ["#a855f7", "#e879f9", "#c4b5fd", "#7c3aed", "#f0abfc"];
  var TIPOS = ["ram", "ssd", "fan", "gpu", "cpu", "cubo"];
  var pecas = [], bolhas = [], largura = 0, altura = 0, rodando = true, ultimo = 0;

  function aleatorio(min, max) { return min + Math.random() * (max - min); }

  function novaPeca(noTopo) {
    var prof = Math.random(); /* 0 = longe (pequena/lenta), 1 = perto */
    return {
      tipo: TIPOS[(Math.random() * TIPOS.length) | 0],
      cor: CORES[(Math.random() * CORES.length) | 0],
      x: Math.random() < 0.3 ? (Math.random() < 0.5 ? aleatorio(-24, 40) : aleatorio(largura - 40, largura + 24)) : Math.random() * largura,
      y: noTopo ? aleatorio(-140, -30) : Math.random() * altura,
      tam: 15 + prof * 52,
      vel: 20 + prof * 54,            /* px por segundo, lento */
      balanco: aleatorio(6, 26),
      fase: Math.random() * Math.PI * 2,
      giro: aleatorio(-0.5, 0.5),
      ang: Math.random() * Math.PI * 2,
      alfa: 0.10 + prof * 0.38
    };
  }

  function novaBolha(embaixo) {
    return {
      x: Math.random() * largura,
      y: embaixo ? altura + aleatorio(6, 60) : Math.random() * altura,
      r: aleatorio(2, 6.5), vel: aleatorio(16, 44),
      fase: Math.random() * Math.PI * 2, alfa: aleatorio(0.14, 0.4)
    };
  }

  function dimensionar() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    largura = window.innerWidth; altura = window.innerHeight;
    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(altura * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var total = largura <= 640 ? 18 : 36;   /* reduzida no mobile */
    pecas = [];
    for (var i = 0; i < total; i++) pecas.push(novaPeca(false));
    bolhas = [];
    var nBolhas = largura <= 640 ? 12 : 22;
    for (var b = 0; b < nBolhas; b++) bolhas.push(novaBolha(false));
  }

  /* ---------- desenhos simples de cada peça (unidade = tam) ---------- */
  function ret(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function desenhar(p) {
    var t = p.tam;
    ctx.save();
    ctx.translate(p.x + Math.sin(p.fase) * p.balanco, p.y);
    ctx.rotate(p.ang);
    ctx.globalAlpha = p.alfa;
    ctx.strokeStyle = p.cor; ctx.fillStyle = p.cor; ctx.lineWidth = Math.max(1.4, t * 0.05);
    if (p.tipo === "ram") {
      ret(-t * 0.5, -t * 0.16, t, t * 0.32, t * 0.05); ctx.stroke();
      for (var i = 0; i < 4; i++) ctx.fillRect(-t * 0.42 + i * t * 0.23, -t * 0.09, t * 0.15, t * 0.18);
      for (var j = 0; j < 7; j++) ctx.fillRect(-t * 0.46 + j * t * 0.14, t * 0.16, t * 0.07, t * 0.1);
    } else if (p.tipo === "ssd") {
      ret(-t * 0.32, -t * 0.5, t * 0.64, t, t * 0.09); ctx.stroke();
      ret(-t * 0.2, -t * 0.34, t * 0.4, t * 0.42, t * 0.05); ctx.fill();
      ctx.beginPath(); ctx.arc(0, t * 0.3, t * 0.07, 0, 6.283); ctx.fill();
    } else if (p.tipo === "fan") {
      ctx.beginPath(); ctx.arc(0, 0, t * 0.48, 0, 6.283); ctx.stroke();
      for (var k = 0; k < 5; k++) {
        ctx.save(); ctx.rotate(k * 1.257 + p.fase * 2);
        ctx.beginPath(); ctx.ellipse(t * 0.24, 0, t * 0.2, t * 0.1, 0.6, 0, 6.283); ctx.fill();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, t * 0.13, 0, 6.283); ctx.fill();
    } else if (p.tipo === "gpu") {
      ret(-t * 0.55, -t * 0.2, t * 1.1, t * 0.4, t * 0.06); ctx.stroke();
      ctx.beginPath(); ctx.arc(-t * 0.28, 0, t * 0.13, 0, 6.283); ctx.stroke();
      ctx.beginPath(); ctx.arc(t * 0.12, 0, t * 0.13, 0, 6.283); ctx.stroke();
      ctx.fillRect(t * 0.36, -t * 0.08, t * 0.14, t * 0.16);
      for (var m = 0; m < 5; m++) ctx.fillRect(-t * 0.5 + m * t * 0.13, t * 0.2, t * 0.07, t * 0.09);
    } else if (p.tipo === "cubo") {
      var d = t * 0.22;
      ret(-t * 0.42, -t * 0.2, t * 0.84, t * 0.62, t * 0.06); ctx.stroke();
      ret(-t * 0.42 + d, -t * 0.2 - d, t * 0.84, t * 0.62, t * 0.06); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-t * 0.42, -t * 0.2); ctx.lineTo(-t * 0.42 + d, -t * 0.2 - d);
      ctx.moveTo(t * 0.42, -t * 0.2); ctx.lineTo(t * 0.42 + d, -t * 0.2 - d);
      ctx.moveTo(t * 0.42, t * 0.42); ctx.lineTo(t * 0.42 + d, t * 0.42 - d);
      ctx.moveTo(-t * 0.42, t * 0.42); ctx.lineTo(-t * 0.42 + d, t * 0.42 - d);
      ctx.stroke();
      ctx.globalAlpha = p.alfa * 0.35;
      ret(-t * 0.42, -t * 0.2, t * 0.84, t * 0.62, t * 0.06); ctx.fill();
    } else { /* cpu */
      ret(-t * 0.42, -t * 0.42, t * 0.84, t * 0.84, t * 0.08); ctx.stroke();
      ret(-t * 0.2, -t * 0.2, t * 0.4, t * 0.4, t * 0.05); ctx.fill();
      for (var n = -2; n <= 2; n++) {
        ctx.fillRect(n * t * 0.17 - 1, -t * 0.52, 2, t * 0.1);
        ctx.fillRect(n * t * 0.17 - 1, t * 0.42, 2, t * 0.1);
        ctx.fillRect(-t * 0.52, n * t * 0.17 - 1, t * 0.1, 2);
        ctx.fillRect(t * 0.42, n * t * 0.17 - 1, t * 0.1, 2);
      }
    }
    ctx.restore();
  }

  function quadro(agora) {
    if (!rodando) return;
    var dt = Math.min((agora - ultimo) / 1000 || 0.016, 0.05);
    ultimo = agora;
    ctx.clearRect(0, 0, largura, altura);
    for (var i = 0; i < pecas.length; i++) {
      var p = pecas[i];
      p.y += p.vel * dt;
      p.fase += dt * 1.4;
      p.ang += p.giro * dt;
      if (p.y - p.tam > altura) pecas[i] = novaPeca(true);
      else desenhar(p);
    }
    for (var j = 0; j < bolhas.length; j++) {
      var bolha = bolhas[j];
      bolha.y -= bolha.vel * dt;
      bolha.fase += dt * 2;
      if (bolha.y + 10 < 0) { bolhas[j] = novaBolha(true); continue; }
      ctx.save();
      ctx.globalAlpha = bolha.alfa;
      ctx.strokeStyle = "#f0abfc"; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bolha.x + Math.sin(bolha.fase) * 7, bolha.y, bolha.r, 0, 6.283);
      ctx.stroke();
      ctx.fillStyle = "rgba(240,171,252,.5)";
      ctx.beginPath();
      ctx.arc(bolha.x + Math.sin(bolha.fase) * 7 - bolha.r * 0.3, bolha.y - bolha.r * 0.3, bolha.r * 0.28, 0, 6.283);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(quadro);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { rodando = false; }
    else if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); }
  });
  var timerResize = null;
  window.addEventListener("resize", function () {
    clearTimeout(timerResize); timerResize = setTimeout(dimensionar, 180);
  }, { passive: true });

  var creme = document.getElementById("garantia");
  if (creme && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      canvas.style.opacity = entradas[0].isIntersecting ? "0.07" : "";
    }, { threshold: 0.12 }).observe(creme);
  }

  dimensionar();
  ultimo = performance.now();
  requestAnimationFrame(quadro);
})();
