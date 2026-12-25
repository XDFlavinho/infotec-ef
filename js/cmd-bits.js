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
// Robozinho moderno conversando no hero
(function(){
"use strict";
if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var hero=document.querySelector(".hero");if(!hero||document.querySelector(".robo"))return;
var st=document.createElement("style");
st.textContent=".robo{display:flex;align-items:center;gap:14px;max-width:560px;margin:28px 0 0;opacity:1!important;cursor:pointer;text-decoration:none}"+
"@keyframes sobeRobo{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}"+
".robo svg{width:104px;height:104px;flex:none;filter:drop-shadow(0 14px 30px rgba(123,63,242,.5));animation:flutuaRobo 3s ease-in-out infinite}"+
"@keyframes flutuaRobo{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}"+
".robo .olho{animation:piscaOlho 3.6s infinite;transform-origin:center;transform-box:fill-box}@keyframes piscaOlho{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.12)}}"+
".balao{min-height:52px;display:flex;align-items:center;position:relative;background:rgba(22,19,31,.92);border:1px solid #3a3160;border-radius:18px;padding:14px 18px;color:#f2efff;font-size:17px;line-height:1.45;box-shadow:0 16px 40px rgba(0,0,0,.45)}"+
".balao::before{content:'';position:absolute;left:-9px;top:38px;width:16px;height:16px;background:rgba(22,19,31,.92);border-left:1px solid #3a3160;border-bottom:1px solid #3a3160;transform:rotate(45deg)}"+
".balao b{color:#c4a8ff}.balao .cursor{display:inline-block;width:8px;height:15px;background:#c4a8ff;vertical-align:-2px;animation:piscaCur .8s steps(1) infinite}@keyframes piscaCur{50%{opacity:0}}";
document.head.appendChild(st);
var a=document.createElement("a");a.className="robo";
a.href="https://wa.me/5516994335780?text="+encodeURIComponent("Oi! Vi o site da InfoTec EF, preciso de ajuda com meu PC.");
a.target="_blank";a.rel="noopener";a.title="Falar no WhatsApp";
a.innerHTML='<svg viewBox="0 0 160 160"><defs><linearGradient id="rg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4a8ff"/><stop offset="1" stop-color="#7b3ff2"/></linearGradient><linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2342"/><stop offset="1" stop-color="#120e20"/></linearGradient></defs><ellipse cx="80" cy="144" rx="42" ry="8" fill="rgba(157,107,255,.25)"/><rect x="34" y="30" width="92" height="76" rx="30" fill="url(#rg2)" stroke="url(#rg1)" stroke-width="3"/><rect x="46" y="46" width="68" height="42" rx="20" fill="#08060f"/><circle class="olho" cx="66" cy="67" r="7" fill="#c4a8ff"/><circle class="olho" cx="94" cy="67" r="7" fill="#c4a8ff"/><path d="M68 80q12 8 24 0" stroke="#c4a8ff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 58a46 40 0 0 1 92 0" fill="none" stroke="url(#rg1)" stroke-width="7" stroke-linecap="round"/><rect x="24" y="54" width="16" height="30" rx="8" fill="url(#rg1)"/><rect x="120" y="54" width="16" height="30" rx="8" fill="url(#rg1)"/><path d="M128 84q0 20-30 22" fill="none" stroke="#c4a8ff" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="106" r="5" fill="#c4a8ff"/><rect x="58" y="110" width="44" height="24" rx="12" fill="url(#rg1)"/><circle cx="80" cy="122" r="6" fill="#fff" opacity=".9"/></svg><span class="balao"><span class="fala"></span><span class="cursor"></span></span>';
var nota=hero.querySelector(".hero-nota");
if(nota)nota.after(a);else hero.appendChild(a);
var frases=["Oi! Precisa de ajuda?","Deixa que a gente resolve. 💜","PC lento, vírus ou formatação?","Chama no WhatsApp, só clicar aqui 👆"];
var fala=a.querySelector(".fala"),fi=0,ci=0,apagando=false;
function tick(){
 var f=frases[fi];
 if(!apagando){ci++;fala.textContent=f.slice(0,ci);
  if(ci>=f.length){apagando=true;setTimeout(tick,2400);return}
  setTimeout(tick,42);
 }else{ci--;fala.textContent=f.slice(0,ci);
  if(ci<=0){apagando=false;fi=(fi+1)%frases.length;setTimeout(tick,350);return}
  setTimeout(tick,16);
 }
}
setTimeout(tick,600);
})();
// CMD moderno ao lado do robozinho
(function(){
"use strict";
if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var robo=document.querySelector(".robo");if(!robo||document.querySelector(".cmd-term"))return;
var st=document.createElement("style");
st.textContent=".cmd-linha{display:flex;flex-direction:column;gap:16px;align-items:flex-start;margin-top:28px}.cmd-linha .robo{margin:0}"+
".cmd-term{flex:1;min-width:300px;max-width:560px;background:rgba(5,4,10,.9);border:1px solid #2c2742;border-radius:16px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.5);opacity:1!important}"+
".cmd-bar{display:flex;align-items:center;gap:7px;background:#16131f;padding:10px 14px}.cmd-bar span{width:11px;height:11px;border-radius:50%;background:#9D6BFF}.cmd-bar span:nth-child(2){background:#5b2ee5}.cmd-bar span:nth-child(3){background:#d0b3ff}.cmd-bar b{color:#b9b2d6;font-size:13px;margin-left:8px;font-family:Consolas,monospace;font-weight:600}"+
".cmd-body{margin:0;padding:16px 18px;font-family:Consolas,monospace;font-size:14px;line-height:1.7;color:#c9f7d4;min-height:196px;white-space:pre-wrap}"+
".cmd-body .roxo{color:#c4a8ff}.cmd-cur{display:inline-block;width:9px;height:16px;background:#c9f7d4;vertical-align:-2px;animation:piscaCur .8s steps(1) infinite}";
document.head.appendChild(st);
var wrap=document.createElement("div");wrap.className="cmd-linha";
robo.parentNode.insertBefore(wrap,robo);wrap.appendChild(robo);
var term=document.createElement("div");term.className="cmd-term";
term.innerHTML='<div class="cmd-bar"><span></span><span></span><span></span><b>cmd — InfoTec EF</b></div><pre class="cmd-body"></pre>';
wrap.appendChild(term);
var linhas=[
 "C:\\InfoTecEF> diagnostico --pc-lento",
 "  [OK] vírus removidos ......... 100%",
 "  [OK] poeira limpa ............ temperatura -18°C",
 "  [OK] SSD instalado ........... boot em 12s",
 "C:\\InfoTecEF> formatacao --com-backup",
 "  [OK] arquivos salvos ......... nada perdido",
 "C:\\InfoTecEF> garantia --ativar",
 "  garantia de 90 dias ATIVA ✓"
];
var body=term.querySelector(".cmd-body"),li=0,ci=0,txt="";
function esc(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function marca(t){return esc(t).replace(/(C:\\InfoTecEF&gt;)/,'<span class="roxo">$1</span>')}
function digita(){
 if(li>=linhas.length){body.innerHTML=txt+'<span class="cmd-cur"></span>';
  setTimeout(function(){li=0;ci=0;txt="";digita()},7000);return}
 var linha=linhas[li];
 if(ci<=linha.length){
  body.innerHTML=txt+marca(linha.slice(0,ci))+'<span class="cmd-cur"></span>';
  ci++;setTimeout(digita,linha.indexOf("C:")===0?30:10);
 }else{txt+=marca(linha)+"\n";li++;ci=0;setTimeout(digita,300)}
}
setTimeout(digita,700);
})();
