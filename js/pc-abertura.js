/* InfoTec EF — PC ligado só na abertura (2026-12-19).
   Mostra o splash por 2–3s e remove do DOM; toque/clique/Esc
   fecha na hora. Depois de removido, rolar/clicar/navegar nunca
   faz voltar. Não trava a rolagem da página atrás. */
(function () {
  var el = document.getElementById('pcAbertura');
  if (!el) return;
  /* quem entra direto no admin não precisa esperar o splash */
  if (location.hash === '#admin') { el.remove(); return; }

  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fechou = false;

  function fechar() {
    if (fechou) return;
    fechou = true;
    el.classList.add('saindo'); /* fade + pointer-events desligado no CSS */
    window.setTimeout(function () { el.remove(); }, reduz ? 180 : 500);
  }

  el.addEventListener('pointerdown', fechar);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') fechar();
  });
  window.setTimeout(fechar, reduz ? 800 : 2400);
})();
