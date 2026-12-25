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
// conteúdo acima do canvas
document.querySelectorAll("header,main,footer,section").forEach(function(el){
 if(getComputedStyle(el).position==="static")el.style.position="relative";
 el.style.zIndex="1";
});
// --- terminal CMD ---
var hero=document.querySelector(".hero");if(!hero)return;
var term=document.createElement("div");
term.className="cmd-term";
var wrap=document.createElement("div");wrap.className="cmd-wrap";
wrap.innerHTML='<div class="carinha" aria-hidden="true"><svg viewBox="0 0 160 160"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4a8ff"/><stop offset="1" stop-color="#7b3ff2"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2342"/><stop offset="1" stop-color="#120e20"/></linearGradient></defs><ellipse cx="80" cy="142" rx="42" ry="8" fill="rgba(157,107,255,.25)"/><rect x="34" y="30" width="92" height="76" rx="30" fill="url(#g2)" stroke="url(#g1)" stroke-width="3"/><rect x="46" y="46" width="68" height="42" rx="20" fill="#08060f"/><circle class="olho" cx="66" cy="67" r="7" fill="#c4a8ff"/><circle class="olho" cx="94" cy="67" r="7" fill="#c4a8ff"/><path d="M68 80q12 8 24 0" stroke="#c4a8ff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 58a46 40 0 0 1 92 0" fill="none" stroke="url(#g1)" stroke-width="7" stroke-linecap="round"/><rect x="24" y="54" width="16" height="30" rx="8" fill="url(#g1)"/><rect x="120" y="54" width="16" height="30" rx="8" fill="url(#g1)"/><path d="M128 84q0 20-30 22" fill="none" stroke="#c4a8ff" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="106" r="5" fill="#c4a8ff"/><rect x="58" y="110" width="44" height="24" rx="12" fill="url(#g1)"/><circle cx="80" cy="122" r="6" fill="#fff" opacity=".9"/></svg><small>InfoTec EF online</small></div>';
term.innerHTML='<div class="cmd-bar"><span></span><span></span><span></span><b>cmd — InfoTec EF</b></div><pre class="cmd-body"></pre>';
var st=document.createElement("style");
st.textContent=".cmd-wrap{display:flex;gap:18px;align-items:center;justify-content:center;max-width:820px;margin:26px auto 0;flex-wrap:wrap}"+
".carinha{text-align:center;color:#b9b2d6;font-size:13px;animation:balanca 2.4s ease-in-out infinite}.carinha svg{width:170px;height:170px;filter:drop-shadow(0 14px 30px rgba(123,63,242,.45));display:block}"+
"@keyframes balanca{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}"+
".carinha .olho{animation:piscaOlho 3.6s infinite;transform-origin:center}@keyframes piscaOlho{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.12)}}"+

".cmd-term{flex:1;min-width:290px;margin:0;background:rgba(5,4,10,.88);border:1px solid #2c2742;border-radius:14px;overflow:hidden;text-align:left;box-shadow:0 18px 50px rgba(0,0,0,.5);animation:sobeCmd .8s .2s both}"+
"@keyframes sobeCmd{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}"+
".cmd-bar{display:flex;align-items:center;gap:7px;background:#16131f;padding:10px 14px}.cmd-bar span{width:11px;height:11px;border-radius:50%;background:#9D6BFF}.cmd-bar span:nth-child(2){background:#5b2ee5}.cmd-bar span:nth-child(3){background:#d0b3ff}.cmd-bar b{color:#b9b2d6;font-size:13px;margin-left:8px;font-family:monospace}"+
".cmd-body{margin:0;padding:16px;font-family:Consolas,monospace;font-size:14px;line-height:1.65;color:#c9f7d4;min-height:230px;white-space:pre-wrap}"+
".cmd-body .roxo{color:#c4a8ff}.cmd-cursor{display:inline-block;width:9px;height:16px;background:#c9f7d4;vertical-align:-2px;animation:pisca .8s steps(1) infinite}@keyframes pisca{50%{opacity:0}}";
st.textContent+=".blob,.glow,.hero::before,.hero::after{display:none!important}.hero{background:none!important}body{background:#0B0A10!important}";
document.head.appendChild(st);
wrap.appendChild(term);
var botoes=hero.querySelector(".hero-botoes");if(botoes)botoes.after(wrap);else hero.appendChild(wrap);
var linhas=[
 "C:\\InfoTecEF> diagnostico --pc-lento",
 "  [OK] vírus removidos ......... 100%",
 "  [OK] poeira limpa ............ temperatura -18°C",
 "  [OK] SSD instalado ........... boot em 12s",
 "C:\\InfoTecEF> formatacao --com-backup",
 "  [OK] arquivos salvos ......... nada perdido",
 "  [OK] Windows limpo ........... drivers atualizados",
 "C:\\InfoTecEF> orcamento --preco-fechado",
 "  preço fechado antes de começar ✓",
 "C:\\InfoTecEF> garantia --ativar",
 "  garantia de 90 dias ATIVA ✓",
 "C:\\InfoTecEF> busca-e-entrega --franca",
 "  buscando seu PC... entregue hoje ✓"
];
var body=term.querySelector(".cmd-body"),li=0,ci=0,txt="";
function digita(){
 if(li>=linhas.length){body.innerHTML=txt+'<span class="cmd-cursor"></span>';setTimeout(function(){li=0;ci=0;txt="";digita()},6000);return}
 var linha=linhas[li];
 if(ci<=linha.length){
  body.innerHTML=txt+linha.slice(0,ci).replace(/(C:\\\\InfoTecEF>)/,'<span class="roxo">$1</span>')+'<span class="cmd-cursor"></span>';
  ci++;setTimeout(digita,linha.startsWith("C:")?34:12);
 }else{txt+=linha.replace(/(C:\\InfoTecEF>)/,'<span class="roxo">$1</span>')+"\n";li++;ci=0;setTimeout(digita,320)}
}
setTimeout(digita,500);
})();
