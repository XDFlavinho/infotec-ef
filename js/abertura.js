// Abertura animada: some sozinha, toque/clique/Esc fecha na hora.
// No admin (#admin) nem aparece.
(function(){
  "use strict";
  var el=document.getElementById("abertura");
  if(!el)return;
  if(location.hash.indexOf("admin")>-1){el.remove();return;}
  var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fechado=false;
  function fechar(){
    if(fechado)return;fechado=true;
    el.classList.add("abertura-saindo");
    setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},reduz?0:450);
  }
  el.addEventListener("pointerdown",fechar);
  document.addEventListener("keydown",function(e){if(e.key==="Escape")fechar();});
  setTimeout(fechar,reduz?900:3200);
})();
