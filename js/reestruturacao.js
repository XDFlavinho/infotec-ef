// Reestruturacao preto/verde: menu mobile, alternancia de tema e cards rapidos.
// Nao substitui a logica existente: card rapido clica no botao real do catalogo.
(function () {
  "use strict";

  /* menu mobile acessivel */
  var menuBtn = document.getElementById("menuBtn");
  var menu = document.getElementById("menuPrincipal");
  function fecharMenu() {
    if (!menu || !menuBtn) return;
    menu.classList.remove("aberto");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menu");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      menuBtn.setAttribute("aria-expanded", aberto ? "true" : "false");
      menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) fecharMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("aberto")) {
        fecharMenu();
        menuBtn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (menu.classList.contains("aberto") && !e.target.closest(".nav")) fecharMenu();
    });
  }

  /* tema: padrao escuro (preto), claro como alternativa persistida */
  var temaBtn = document.getElementById("temaBtn");
  function aplicarTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", tema === "light" ? "#f8fbf4" : "#0d1008");
    if (temaBtn) {
      temaBtn.setAttribute("aria-pressed", tema === "light" ? "true" : "false");
      temaBtn.setAttribute("aria-label",
        tema === "light" ? "Voltar pro tema escuro" : "Usar tema claro");
    }
  }
  aplicarTema(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
  if (temaBtn) {
    temaBtn.addEventListener("click", function () {
      var novo = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      aplicarTema(novo);
      try { localStorage.setItem("infotecef-tema", novo); } catch (e) {}
    });
  }

  /* cards rapidos: delegam pro botao real do catalogo (mesma selecao/total) */
  function sincronizarRapidos() {
    document.querySelectorAll("[data-quick-add]").forEach(function (btn) {
      var id = btn.getAttribute("data-quick-add");
      var real = document.querySelector('#serviceGrid [data-add="' + id + '"]');
      var ativo = !!(real && real.getAttribute("aria-pressed") === "true");
      btn.textContent = ativo ? "Adicionado ✓" : "Adicionar";
      btn.setAttribute("aria-pressed", ativo ? "true" : "false");
      var card = btn.closest("[data-quick-card]");
      if (card) card.classList.toggle("selected", ativo);
    });
  }
  document.querySelectorAll("[data-quick-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var real = document.querySelector(
        '#serviceGrid [data-add="' + btn.getAttribute("data-quick-add") + '"]');
      if (real) real.click();
      sincronizarRapidos();
    });
  });
  var total = document.getElementById("totalValue");
  if (total && "MutationObserver" in window) {
    new MutationObserver(sincronizarRapidos).observe(total,
      { childList: true, characterData: true, subtree: true });
  }
  sincronizarRapidos();
})();
