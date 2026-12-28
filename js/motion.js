/* InfoTec EF — motion (GSAP 3.13 + ScrollTrigger, locais em js/vendor/)
   - Entrada do hero (expo/power4, 600–900ms, stagger 70ms, só transform/opacity)
   - Revelação por rolagem (350–500ms, power3.out, stagger 60–90ms)
   - Contagem de preços terminando exata no valor original
   - Barra fixa de total no celular (MutationObserver no #totalOrcamento)
   - prefers-reduced-motion desliga tudo; sem GSAP nada fica escondido. */
(function () {
  "use strict";

  /* ---------- Barra fixa de total (mobile) — funciona sempre ---------- */
  function initBarraTotal() {
    var total = document.getElementById("totalOrcamento");
    var bar = document.getElementById("totalMobile");
    var val = document.getElementById("totalMobileValor");
    if (!total || !bar || !val) return;
    function sync() {
      var txt = (total.textContent || "").trim();
      var num = parseInt(txt.replace(/\D/g, ""), 10) || 0;
      var on = num > 0;
      val.textContent = on ? txt : "R$ 0";
      if (on) { if (bar.hidden) bar.hidden = false; }
      else { if (!bar.hidden) bar.hidden = true; }
      document.body.classList.toggle("tem-total", on);
    }
    sync();
    try {
      new MutationObserver(sync).observe(total, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }
  initBarraTotal();

  /* ---------- Preferências / suporte ---------- */
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST) return;
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  if (reduce) return;

  try {
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
  } catch (e) { return; }

  var $ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  function visivel(el) {
    if (!el || el.hidden) return false;
    try { return el.getClientRects().length > 0; } catch (e) { return false; }
  }
  function marcar(el) { el.dataset.motion = "1"; }

  function limparTudo() {
    try {
      gsap.set("[data-motion]", { clearProps: "opacity,transform" });
    } catch (e) {
      $("[data-motion]").forEach(function (el) { el.style.opacity = ""; el.style.transform = ""; });
    }
  }

  /* ---------- Contadores de preço (terminam no valor exato) ---------- */
  function prepararContadores() {
    $("[data-contar]").forEach(function (el) {
      if (el.dataset.motion) return;
      if (!visivel(el)) return;
      var alvo = parseInt((el.textContent || "").replace(/\D/g, ""), 10);
      if (!isFinite(alvo) || alvo <= 0) return;
      marcar(el);
      var obj = { v: 0 };
      ST.create({
        trigger: el,
        start: "top 94%",
        once: true,
        onEnter: function () {
          if (el.dataset.motionDone) return;
          el.dataset.motionDone = "1";
          var fim = function () { el.textContent = String(alvo); };
          try {
            el.textContent = "0";
            gsap.to(obj, {
              v: alvo, duration: 0.9, ease: "expo.out",
              onUpdate: function () { el.textContent = String(Math.round(obj.v)); },
              onComplete: fim
            });
          } catch (e) { fim(); }
        }
      });
    });
  }

  /* ---------- Revelação em grupo (lista com stagger) ---------- */
  function revelarGrupo(itens, gatilho, y) {
    if (!itens.length) return;
    var d = 0.5, st = 0.07;
    gsap.set(itens, { opacity: 0, y: typeof y === "number" ? y : 16 });
    ST.create({
      trigger: gatilho || itens[0],
      start: "top 86%",
      once: true,
      onEnter: function () {
        gsap.to(itens, { opacity: 1, y: 0, duration: d, ease: "power3.out", stagger: st, overwrite: true });
      }
    });
  }

  /* ---------- Prepara as seções visíveis (cabeçalhos, listas, cards, contadores) ---------- */
  function prepararSecao(sec) {
    if (sec.dataset.motion) return;
    if (!visivel(sec)) return;
    marcar(sec);

    /* Cabeçalhos: filhos diretos (kicker/h2/sub) ou filhos do .faixa-conteudo */
    var cabecas = [];
    Array.prototype.forEach.call(sec.children, function (c) {
      if (c.matches(".kicker, h2, .sub")) cabecas.push(c);
      else if (c.classList.contains("faixa-conteudo")) {
        Array.prototype.forEach.call(c.children, function (n) { cabecas.push(n); });
      }
    });
    if (cabecas.length) {
      gsap.set(cabecas, { opacity: 0, y: 14 });
      ST.create({
        trigger: sec,
        start: "top 86%",
        once: true,
        onEnter: function () {
          gsap.to(cabecas, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.07, overwrite: true });
        }
      });
    }
    Array.prototype.forEach.call(cabecas, marcar);

    /* Planos em destaque */
    $(".planos", sec).forEach(function (box) {
      if (box.dataset.motion) return;
      marcar(box);
      revelarGrupo($(".plano", box), box, 20);
    });

    /* Passos (como funciona) */
    $(".passos", sec).forEach(function (box) {
      if (box.dataset.motion) return;
      marcar(box);
      revelarGrupo($(":scope > li", box), box, 16);
    });

    /* Montador + resumo */
    $(".montar-grid", sec).forEach(function (box) {
      if (box.dataset.motion) return;
      marcar(box);
      revelarGrupo($(":scope > *", box), box, 18);
    });

    /* FAQ */
    if (sec.id === "duvidas") {
      var faq = $(":scope > details", sec);
      if (faq.length) revelarGrupo(faq, sec, 14);
    }

    /* Formulário de avaliação */
    $(":scope > #reviewForm, :scope > form#reviewForm", sec).forEach(function (form) {
      if (form.dataset.motion) return;
      marcar(form);
      revelarGrupo([form], form, 16);
    });

    /* Grades de cards (serviços, combos, pré-montados, avaliações) — em lote */
    $(".grade", sec).forEach(function (grade) {
      if (grade.dataset.motion) return;
      marcar(grade);
      var cards = $(":scope > .item", grade);
      if (!cards.length) return;
      gsap.set(cards, { opacity: 0, y: 18 });
      ST.batch(cards, {
        start: "top 92%",
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.07, overwrite: true });
        }
      });
    });

    prepararContadores();
  }

  function prepararVisiveis() {
    var secoes = $("main .secao, main .faixa");
    secoes.forEach(function (s) {
      if (s.dataset.motion) return;
      prepararSecao(s);
    });
    prepararContadores();
  }

  /* ---------- Hero ---------- */
  function animarHero() {
    var hero = document.querySelector("main .hero");
    if (!hero || !visivel(hero)) return;
    var kicker = hero.querySelector(".kicker");
    var titulo = hero.querySelector("#heroTitulo");
    var lead = hero.querySelector(".lead");
    var botoes = hero.querySelectorAll(".hero-botoes .btn");
    var nota = hero.querySelector(".hero-nota");
    var ficha = hero.querySelector(".hero-ficha");
    var fatos = hero.querySelectorAll(".hero-fatos li");
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    if (kicker) tl.from(kicker, { opacity: 0, y: 14, duration: 0.55 }, 0);
    if (titulo) tl.from(titulo, { opacity: 0, y: 26, duration: 0.85 }, 0.08);
    if (lead) tl.from(lead, { opacity: 0, y: 18, duration: 0.7 }, 0.18);
    if (botoes.length) tl.from(botoes, { opacity: 0, y: 16, duration: 0.6, stagger: 0.07 }, 0.28);
    if (nota) tl.from(nota, { opacity: 0, y: 12, duration: 0.55 }, 0.4);
    if (ficha) tl.from(ficha, { opacity: 0, y: 26, duration: 0.9, ease: "expo.out" }, 0.2);
    if (fatos.length) tl.from(fatos, { opacity: 0, y: 12, duration: 0.5, ease: "power4.out", stagger: 0.07 }, 0.46);
  }

  /* ---------- Avaliações novas (renderizadas depois pelo Firebase) ----------
     As avaliações entram no DOM como .item já visíveis. Não animamos pelo GSAP
     aqui: o parser de transform do GSAP insere um nó temporário dentro da própria
     #reviewsList, o que realimentava o MutationObserver em loop. */

  /* ---------- Troca de aba: prepara a aba nova, fade curto e recalcula gatilhos ---------- */
  function observarAbas() {
    if (!window.MutationObserver) return;
    var ultima = document.body.getAttribute("data-aba");
    new MutationObserver(function () {
      var atual = document.body.getAttribute("data-aba");
      if (atual === ultima) return;
      ultima = atual;
      prepararVisiveis();
      try { ST.refresh(); } catch (e) {}
      var grupo = atual ? document.querySelector('main > [data-grupo="' + atual + '"]') : null;
      if (grupo && visivel(grupo)) {
        try {
          gsap.fromTo(grupo, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "opacity,transform" });
        } catch (e) {}
      }
      setTimeout(function () { try { ST.refresh(); } catch (e) {} }, 70);
    }).observe(document.body, { attributes: true, attributeFilter: ["data-aba"] });
  }

  function iniciar() {
    try { animarHero(); } catch (e) { limparTudo(); }
    try { prepararVisiveis(); } catch (e) { limparTudo(); }
    try { observarAbas(); } catch (e) {}
    try { ST.refresh(); } catch (e) {}

    /* Rede de segurança: nada que esteja na tela pode ficar invisível */
    try {
      window.addEventListener("load", function () {
        setTimeout(function () {
          $("[data-motion]").forEach(function (el) {
            if (!visivel(el)) return;
            var r = el.getBoundingClientRect();
            if (r.bottom <= 0 || r.top >= window.innerHeight) return;
            if (parseFloat(getComputedStyle(el).opacity || "1") < 0.05) {
              try { gsap.set(el, { clearProps: "opacity,transform" }); } catch (e) {}
            }
          });
        }, 2200);
      });
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
