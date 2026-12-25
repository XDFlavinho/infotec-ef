// Chuva de bits no fundo + terminal CMD digitando no hero. Leve, pausa com aba oculta.
(function(){
"use strict";
if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
// --- chuva de bits ---
var cv=document.createElement("canvas");cv.id="bitsRain";
cv.style.cssText="position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.9";
document.body.prepend(cv);
var ctx=cv.getContext("2d"),cols=[],W,H,rodando=true;
function resize(){W=cv.width=innerWidth;H=cv.height=innerHeight;
 var n=Math.floor(W/10);cols=Array.from({length:n},function(){return{y:Math.random()*H,v:70+Math.random()*140}});}
resize();addEventListener("resize",resize);
document.addEventListener("visibilitychange",function(){rodando=!document.hidden;if(rodando)requestAnimationFrame(tick)});
var ultimo=0;
function tick(t){
 if(!rodando)return;
 if(t-ultimo>50){ultimo=t;
  ctx.fillStyle="rgba(11,10,16,.16)";ctx.fillRect(0,0,W,H);
  ctx.font="bold 17px monospace";
  cols.forEach(function(c,i){
   ctx.fillStyle=Math.random()<.12?"#d0b3ff":"rgba(176,132,255,.95)";
   ctx.fillText(Math.random()<.5?"0":"1",i*10,c.y);
   c.y+=c.v*.05;if(c.y>H+20){c.y=-20;c.v=70+Math.random()*140}
  });
 }
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
var st=document.createElement("style");
st.textContent=".blob,.glow,.hero::before,.hero::after{display:none!important}.hero{background:none!important}body{background:#0B0A10!important}header{background:rgba(11,10,16,.92)!important;backdrop-filter:blur(10px)}.hero{padding-top:44px!important}.kicker{margin-top:10px!important;position:relative;z-index:1}";
document.head.appendChild(st);
// conteúdo acima do canvas
document.querySelectorAll("main,footer").forEach(function(el){
 if(getComputedStyle(el).position==="static")el.style.position="relative";
 el.style.zIndex="1";
});
var hd=document.querySelector("header");if(hd){hd.style.zIndex="60";}
})();
