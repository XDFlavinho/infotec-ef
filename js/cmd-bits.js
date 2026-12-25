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
 var n=Math.floor(W/26);cols=Array.from({length:n},function(){return{y:Math.random()*H,v:40+Math.random()*90}});}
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
   ctx.fillText(Math.random()<.5?"0":"1",i*26,c.y);
   c.y+=c.v*.05;if(c.y>H+20){c.y=-20;c.v=40+Math.random()*90}
  });
 }
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
// conteúdo acima do canvas
document.querySelectorAll("header,main,footer,section").forEach(function(el){
 if(getComputedStyle(el).position==="static")el.style.position="relative";
 el.style.zIndex="1";
});
// --- terminal CMD ---
var hero=document.querySelector(".hero");if(!hero)return;
var term=document.createElement("div");
term.className="cmd-term";
term.innerHTML='<div class="cmd-bar"><span></span><span></span><span></span><b>cmd — InfoTec EF</b></div><pre class="cmd-body"></pre>';
var st=document.createElement("style");
st.textContent=".cmd-term{max-width:560px;margin:26px auto 0;background:rgba(5,4,10,.88);border:1px solid #2c2742;border-radius:14px;overflow:hidden;text-align:left;box-shadow:0 18px 50px rgba(0,0,0,.5);animation:sobeCmd .8s .2s both}"+
"@keyframes sobeCmd{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}"+
".cmd-bar{display:flex;align-items:center;gap:7px;background:#16131f;padding:10px 14px}.cmd-bar span{width:11px;height:11px;border-radius:50%;background:#9D6BFF}.cmd-bar span:nth-child(2){background:#5b2ee5}.cmd-bar span:nth-child(3){background:#d0b3ff}.cmd-bar b{color:#b9b2d6;font-size:13px;margin-left:8px;font-family:monospace}"+
".cmd-body{margin:0;padding:16px;font-family:Consolas,monospace;font-size:14px;line-height:1.65;color:#c9f7d4;min-height:118px;white-space:pre-wrap}"+
".cmd-body .roxo{color:#c4a8ff}.cmd-cursor{display:inline-block;width:9px;height:16px;background:#c9f7d4;vertical-align:-2px;animation:pisca .8s steps(1) infinite}@keyframes pisca{50%{opacity:0}}";
document.head.appendChild(st);
var botoes=hero.querySelector(".hero-botoes");if(botoes)botoes.after(term);else hero.appendChild(term);
var linhas=[
 "C:\\InfoTecEF> diagnostico --pc-lento",
 "  [OK] vírus removidos ......... 100%",
 "  [OK] SSD instalado ........... boot em 12s",
 "C:\\InfoTecEF> garantia --ativar",
 "  garantia de 90 dias ATIVA ✓"
];
var body=term.querySelector(".cmd-body"),li=0,ci=0,txt="";
function digita(){
 if(li>=linhas.length){body.innerHTML=txt+'<span class="cmd-cursor"></span>';return}
 var linha=linhas[li];
 if(ci<=linha.length){
  body.innerHTML=txt+linha.slice(0,ci).replace(/(C:\\\\InfoTecEF>)/,'<span class="roxo">$1</span>')+'<span class="cmd-cursor"></span>';
  ci++;setTimeout(digita,linha.startsWith("C:")?34:12);
 }else{txt+=linha.replace(/(C:\\InfoTecEF>)/,'<span class="roxo">$1</span>')+"\n";li++;ci=0;setTimeout(digita,320)}
}
setTimeout(digita,500);
})();
