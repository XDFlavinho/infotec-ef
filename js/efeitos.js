// Efeitos visuais InfoTec EF + Achadinhos (24/12): letras do título,
// reveal ao rolar e contagem das métricas. Leve, sem som,
// respeita prefers-reduced-motion. Sem JS, tudo continua visível.
(function(){
  "use strict";
  var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduz)return;

  // 1) Letras do título principal sobem uma a uma
  var h1=document.querySelector(".hero h1");
  if(h1 && !h1.dataset.letras){
    h1.dataset.letras="1";
    h1.setAttribute("aria-label",h1.textContent.trim());
    var i=0;
    function split(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType===3){
          var frag=document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(parte){
            if(!parte)return;
            if(/^\s+$/.test(parte)){frag.appendChild(document.createTextNode(" "));return;}
            var palavra=document.createElement("span");palavra.className="palavra";palavra.setAttribute("aria-hidden","true");
            parte.split("").forEach(function(ch){
              var s=document.createElement("span");s.className="letra";s.textContent=ch;
              s.style.animationDelay=(i++*0.025)+"s";palavra.appendChild(s);
            });
            frag.appendChild(palavra);
          });
          node.replaceChild(frag,n);
        }else if(n.nodeType===1){split(n);}
      });
    }
    split(h1);
  }

  // 2) Reveal ao rolar: seções, cards, planos, passos, ofertas
  var alvos=document.querySelectorAll(
    ".secao,.faixa,.item,.plano,.passos li,.card,.store-btn,.bento .celula,details,.peca");
  if("IntersectionObserver" in window && alvos.length){
    var io=new IntersectionObserver(function(entradas){
      entradas.forEach(function(e){
        if(e.isIntersecting){e.target.classList.add("visivel");io.unobserve(e.target);}
      });
    },{threshold:0.08,rootMargin:"0px 0px -4% 0px"});
    alvos.forEach(function(el,idx){
      el.classList.add("reveal");
      el.style.transitionDelay=((idx%4)*0.1)+"s";
      var r=el.getBoundingClientRect();
      if(r.top<window.innerHeight && r.bottom>0){
        requestAnimationFrame(function(){el.classList.add("visivel");});
      }else{io.observe(el);}
    });
    // rede de segurança: nada fica invisível se o observer falhar
    setTimeout(function(){
      document.querySelectorAll(".reveal:not(.visivel)").forEach(function(el){
        var r=el.getBoundingClientRect();
        if(r.top<window.innerHeight)el.classList.add("visivel");
      });
    },1600);
    // cards de oferta que nascem depois (busca/filtro/mostrar mais)
    var grade=document.getElementById("grid");
    if(grade && "MutationObserver" in window){
      new MutationObserver(function(){
        grade.querySelectorAll(".card:not(.reveal)").forEach(function(el,idx){
          el.classList.add("reveal");
          el.style.transitionDelay=((idx%4)*0.1)+"s";
          io.observe(el);
        });
      }).observe(grade,{childList:true});
    }
  }

})();
