// Inovação InfoTec: spotlight, marquee, contadores reais, reveal, tilt, FAQ suave e CTA coordenado.
(function(){
 "use strict";
 var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var hero=document.querySelector(".hero");
 // Spotlight + gradiente animado leve no hero (CSS, sem canvas pesado)
 if(hero&&!reduz&&window.matchMedia("(hover:hover)").matches){
  var pendente=false;
  hero.addEventListener("pointermove",function(e){
   if(pendente)return;pendente=true;
   requestAnimationFrame(function(){
    var r=hero.getBoundingClientRect();
    hero.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
    hero.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
    pendente=false;
   });
  },{passive:true});
 }
 if(hero){
  // Marquee de serviços/confiança (sem preço, só o que o site já promete)
  var itens=["Formatação com busca e entrega","PC lento resolvido","Upgrade SSD e memória",
   "Montagem de PC gamer","Limpeza completa","Remoção de vírus","Garantia de 90 dias na mão de obra",
   "Franca e Patrocínio Paulista","Preço na tela antes de chamar","Coleta e entrega"];
  var marquee=document.createElement("div");marquee.className="marquee";
  marquee.setAttribute("aria-hidden","true");
  var metade=itens.map(function(t){return "<span>"+t+"</span>";}).join("");
  marquee.innerHTML='<div class="marquee-trilho">'+metade+metade+"</div>";
  hero.parentNode.insertBefore(marquee,hero.nextSibling);
  // Bento com contadores de números reais já presentes no site
  var nServicos=document.querySelectorAll("#serviceGrid .card").length;
  var nCombos=document.querySelectorAll("#combos .combo").length;
  var bento=document.createElement("div");bento.className="bento";
  bento.setAttribute("aria-label","Resumo da InfoTec EF");
  bento.innerHTML=
   '<div class="celula"><b data-conta="'+nServicos+'">'+nServicos+'</b><span>serviços com preço na tela</span></div>'+
   '<div class="celula"><b data-conta="'+nCombos+'">'+nCombos+'</b><span>combos que saem mais baratos</span></div>'+
   '<div class="celula"><b data-conta="90">90</b><span>dias de garantia na mão de obra</span></div>'+
   '<div class="celula"><b data-conta="2">2</b><span>cidades atendidas</span></div>';
  marquee.parentNode.insertBefore(bento,marquee.nextSibling);
  function contar(el){
   var alvo=+el.getAttribute("data-conta");
   if(reduz||!alvo){el.textContent=alvo;return;}
   var inicio=null;
   function passo(ts){
    if(!inicio)inicio=ts;
    var p=Math.min(1,(ts-inicio)/900);
    el.textContent=Math.round(alvo*(1-Math.pow(1-p,3)));
    if(p<1)requestAnimationFrame(passo);
   }
   requestAnimationFrame(passo);
  }
  if("IntersectionObserver" in window){
   var ioConta=new IntersectionObserver(function(en){
    if(en[0].isIntersecting){
     bento.querySelectorAll("[data-conta]").forEach(contar);ioConta.disconnect();
    }
   },{threshold:.1,rootMargin:"0px 0px 45% 0px"});
   ioConta.observe(bento);
  }else{bento.querySelectorAll("[data-conta]").forEach(contar);}
 }
 // Reveal extra nos títulos de seção (o reveal original dos cards continua)
 var titulos=document.querySelectorAll("section .sec-head");
 if("IntersectionObserver" in window&&!reduz){
  var ioRev=new IntersectionObserver(function(entries){
   entries.forEach(function(en){
    en.target.classList.toggle("in",en.isIntersecting);
   });
  },{threshold:.15,rootMargin:"0px 0px -6% 0px"});
  titulos.forEach(function(t){t.classList.add("inov-reveal");ioRev.observe(t);});
 }
 // Tilt leve nos cards (só mouse fino; toque no celular não é afetado)
 if(!reduz&&window.matchMedia("(hover:hover) and (pointer:fine)").matches){
  document.addEventListener("pointermove",function(e){
   var card=e.target.closest(".card,.combo,.restore-card");
   document.querySelectorAll(".tilt").forEach(function(c){
    if(c!==card){c.classList.remove("tilt");c.style.removeProperty("--rx");c.style.removeProperty("--ry");}
   });
   if(!card||card.closest("#adminPanel"))return;
   var r=card.getBoundingClientRect();
   var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   card.style.setProperty("--ry",(x*6).toFixed(2)+"deg");
   card.style.setProperty("--rx",(-y*6).toFixed(2)+"deg");
   card.classList.add("tilt");
  },{passive:true});
 }
 // FAQ com abertura/fechamento suave (details nativo + WAAPI)
 if(!reduz){
  document.querySelectorAll(".faq details").forEach(function(det){
   var summary=det.querySelector("summary");
   if(!summary)return;
   summary.addEventListener("click",function(e){
    e.preventDefault();
    var abrindo=!det.open;
    if(abrindo)det.open=true;
    var alturaAtual=det.offsetHeight;
    var alturaAlvo=abrindo?det.scrollHeight:summary.offsetHeight;
    var anim=det.animate(
     [{height:alturaAtual+"px"},{height:alturaAlvo+"px"}],
     {duration:280,easing:"cubic-bezier(.2,.9,.3,1)"});
    anim.onfinish=function(){if(!abrindo)det.open=false;};
    anim.oncancel=function(){if(!abrindo)det.open=false;};
   });
  });
 }
 // CTA flutuante some quando o dock do orçamento aparece (não empilha sobre botão)
 var dock=document.getElementById("dock");
 if(dock&&"MutationObserver" in window){
  var syncDock=function(){document.body.classList.toggle("dock-aberto",dock.classList.contains("show"));};
  syncDock();
  new MutationObserver(syncDock).observe(dock,{attributes:true,attributeFilter:["class"]});
 }
})();
