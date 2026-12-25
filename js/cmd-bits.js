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
// CMD moderno ao lado do robozinho
(function(){
"use strict";
if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var hero=document.querySelector(".hero");if(!hero||document.querySelector(".cmd-term"))return;
var st=document.createElement("style");
st.textContent=".cmd-linha{margin-top:28px;width:100%}"+
".cmd-term{width:100%;max-width:none;background:rgba(5,4,10,.9);border:1px solid #2c2742;border-radius:16px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.5);opacity:1!important}"+
".cmd-bar{display:flex;align-items:center;gap:7px;background:#16131f;padding:10px 14px}.cmd-bar span{width:11px;height:11px;border-radius:50%;background:#9D6BFF}.cmd-bar span:nth-child(2){background:#5b2ee5}.cmd-bar span:nth-child(3){background:#d0b3ff}.cmd-bar b{color:#b9b2d6;font-size:13px;margin-left:8px;font-family:Consolas,monospace;font-weight:600}"+
".cmd-body{margin:0;padding:16px 18px;font-family:Consolas,monospace;font-size:14px;line-height:1.7;color:#c4a8ff;min-height:196px;white-space:pre-wrap}"+
".cmd-body .roxo{color:#e6dbff;font-weight:700}.cmd-cur{display:inline-block;width:9px;height:16px;background:#c4a8ff;vertical-align:-2px;animation:piscaCur .8s steps(1) infinite}";
document.head.appendChild(st);
var wrap=document.createElement("div");wrap.className="cmd-linha";
var nota=hero.querySelector(".hero-nota");if(nota)nota.after(wrap);else hero.appendChild(wrap);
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
// Menu III no celular com os atalhos do topo
(function(){
"use strict";
var header=document.querySelector("header.topo");if(!header||document.querySelector(".btn-iii"))return;
var nav=header.querySelector("nav.menu");if(!nav)return;
var st=document.createElement("style");
st.textContent=".btn-iii{display:none;background:#16131f;color:#fff;border:1px solid #3a3160;border-radius:12px;width:46px;height:46px;font-size:20px;font-weight:900;cursor:pointer;letter-spacing:2px}"+
"@media(max-width:860px){.btn-iii{display:block}header.topo{flex-wrap:wrap}header.topo nav.menu{display:none;width:100%;flex-direction:column;gap:4px;background:rgba(22,19,31,.97);border:1px solid #2c2742;border-radius:16px;padding:10px;margin-top:10px}header.topo nav.menu.aberto{display:flex}header.topo nav.menu a{padding:13px 14px;border-radius:10px;color:#f2efff;text-decoration:none;font-weight:700}header.topo nav.menu a:active{background:#9D6BFF}}";
document.head.appendChild(st);
var btn=document.createElement("button");btn.className="btn-iii";btn.type="button";
btn.textContent="III";btn.setAttribute("aria-label","Abrir menu de atalhos");btn.setAttribute("aria-expanded","false");
var whats=header.querySelector(".btn-topo");
if(whats)header.insertBefore(btn,whats);else header.appendChild(btn);
btn.onclick=function(){
 var aberto=nav.classList.toggle("aberto");
 btn.setAttribute("aria-expanded",aberto?"true":"false");
 btn.textContent=aberto?"✕":"III";
};
nav.addEventListener("click",function(e){
 if(e.target.tagName==="A"){nav.classList.remove("aberto");btn.textContent="III";btn.setAttribute("aria-expanded","false")}
});
})();
