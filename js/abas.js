// InfoTec EF — abas por hash: #inicio #servicos #montar #orcamento
// #avaliacoes #duvidas. Links antigos (#precos, #combos, #como-funciona...)
// caem na aba certa e rolam até a seção. #admin continua só do dono.
(function(){
"use strict";
var MAPA={inicio:"inicio",precos:"inicio",noticiaCard:"inicio",
  "como-funciona":"inicio",garantia:"inicio",achadinhos:"inicio",
  servicos:"servicos",combos:"servicos",
  recomendacoes:"montar",montar:"montar",
  orcamento:"orcamento",avaliacoes:"avaliacoes",duvidas:"duvidas"};
var ABAS=["inicio","servicos","montar","orcamento","avaliacoes","duvidas"];
function aplicar(rolar){
  var id=(location.hash||"#inicio").slice(1);
  if(id==="admin"){document.body.removeAttribute("data-aba");return}
  var aba=MAPA[id]||"inicio";
  document.body.dataset.aba=aba;
  document.querySelectorAll(".abas-topo a[data-aba-link]").forEach(function(a){
    var on=a.dataset.abaLink===aba;
    a.classList.toggle("ativa",on);
    if(on){a.setAttribute("aria-current","page");
      var nav=a.parentElement;
      nav.scrollTo({left:a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2,behavior:"smooth"})}
    else a.removeAttribute("aria-current");
  });
  if(rolar){
    if(id && id!==aba && document.getElementById(id)){
      document.getElementById(id).scrollIntoView({behavior:"smooth"});
    }else{window.scrollTo(0,0)}
  }
}
addEventListener("hashchange",function(){aplicar(true)});
// clique em âncora da mesma aba: rola sem trocar de aba à toa
document.addEventListener("click",function(e){
  var a=e.target.closest('a[href^="#"]');if(!a)return;
  var id=a.getAttribute("href").slice(1);
  if(MAPA[id]&&MAPA[id]===document.body.dataset.aba&&id!==MAPA[id]){
    e.preventDefault();
    history.pushState(null,"","#"+id);
    var el=document.getElementById(id);
    if(el)el.scrollIntoView({behavior:"smooth"});
  }
});
aplicar(true);
addEventListener("load",function(){
  var id=(location.hash||"#inicio").slice(1);
  if(ABAS.indexOf(id)>=0)window.scrollTo(0,0);
});
})();
