// Compatibilidade do montador peça por peça (socket, RAM, fonte, gabinete, cooler) e totais.
(function(){
"use strict";
function sel(i){return document.querySelector('[data-piece="'+i+'"]');}
function sock(x){var m=(x||"").match(/AM4|AM5|LGA1700|LGA1851/);return m?m[0]:"";}
function ramType(x){x=x||"";return x.indexOf("DDR5")>=0?"DDR5":x.indexOf("DDR4")>=0?"DDR4":"";}
function generic(x){return !x||x.indexOf("Já tenho")===0||x.indexOf("Quero trocar")===0;}
function cpuRam(cpu){var s=sock(cpu);if(s==="AM4")return["DDR4"];if(s==="AM5"||s==="LGA1851")return["DDR5"];if(s==="LGA1700")return["DDR4","DDR5"];return[];}
function cpuIgpu(cpu){cpu=cpu||"";
 if(/vídeo integrado/.test(cpu))return true;
 if(/AM5/.test(cpu)&&!/7500F|8400F|8700F/.test(cpu))return true;
 if(/LGA1700|LGA1851/.test(cpu)&&!/F\s*\(/.test(cpu))return true;
 return false;}
function semCoolerBox(cpu){return /(?:X3D|KF|K|F|X)\s*\(/.test(cpu||"")&&!/9700X/.test(cpu||"");}
function cpuWatt(cpu){cpu=cpu||"";
 if(/14900|13900|285K|9950|7950/.test(cpu))return 250;
 if(/14700|13700|9900|7900X|265K|12700K/.test(cpu))return 190;
 if(/9800X3D|7800X3D|9700X|7700X|9600X|7600X|245K|14600|13600|5800X|5700X3D|5950|5900/.test(cpu))return 140;
 return 90;}
function boardFF(x){if(!x||generic(x))return"";if(/[A-Z][0-9]{3}I\b/.test(x))return"ITX";
 return /[A-Z][0-9]{3}M\b/.test(x)?"mATX":"ATX";}
var CASE_META=window.CASE_META;
var COOLER_META=window.COOLER_META;
function caseMeta(x){return CASE_META[x]||null;}
function coolerMeta(x){return COOLER_META[x]||null;}
function gpuMeta(x){x=x||"";if(!x||generic(x)||x.indexOf("integrado")>=0)return{len:0,w:450,conn:""};
 if(/5090/.test(x))return{len:360,w:1000,conn:"16 pinos ATX 3.1"};
 if(/4090/.test(x))return{len:360,w:850,conn:"16 pinos ATX 3.1"};
 if(/5080/.test(x))return{len:340,w:850,conn:"16 pinos ATX 3.1"};
 if(/4080|4070 Ti Super|5070 Ti/.test(x))return{len:330,w:750,conn:"16 pinos ATX 3.1"};
 if(/7900 XTX|7900 XT/.test(x))return{len:330,w:850,conn:"2x 8 pinos"};
 if(/9070 XT|7800 XT|7900 GRE|4070 Super/.test(x))return{len:320,w:750,conn:"8 pinos"};
 if(/4070|7700 XT|9060 XT|5070|5060 Ti/.test(x))return{len:300,w:650,conn:"8 pinos"};
 if(/4060|7600|6700|B580|5060/.test(x))return{len:280,w:550,conn:"8 pinos"};
 return{len:240,w:500,conn:"8 pinos"};}
function psuWatt(x){var m=(x||"").match(/(\d+)W/);return m?Number(m[1]):0;}
function psuFormato(x){return (x||"").indexOf("SFX")>=0?"SFX":"ATX";}
function psuLen(x){var w=psuWatt(x);if(psuFormato(x)==="SFX")return 125;
 if(w>=1200)return 180;if(w>=1000)return 170;if(w>=850)return 160;return 150;}
function psuMinima(gpu,cpu){var w=gpuMeta(gpu).w;
 if(cpu&&!generic(cpu)&&cpuWatt(cpu)>=190)w+=100;return w;}
function psuServe(psu,gpu,cpu){if(!psu||generic(psu))return true;
 if(psuWatt(psu)<psuMinima(gpu,cpu))return false;
 if(gpuMeta(gpu).conn.indexOf("16 pinos")>=0&&psu.indexOf("ATX 3.1")<0)return false;return true;}
function boardNvmeGen(x){x=x||"";if(/A520|B450|H610/.test(x))return 3;
 if(/B850|X670|X870|Z890/.test(x))return 5;return 4;}
function storageGen(x){var m=(x||"").match(/Gen([345])/);return m?Number(m[1]):0;}
function ramGB(x){var m=(x||"").match(/^(\d+)GB/);return m?Number(m[1]):0;}
var PRECO_DATA="18/12/2026";
var PRECOS=window.PRECOS_PECAS;
function precoDe(x){return Object.prototype.hasOwnProperty.call(PRECOS,x)?PRECOS[x]:null;}
function brl(v){return "R$ "+v.toLocaleString("pt-BR");}
function maoObra(){var v=Math.round(+window.__maoObraMontagem);return v>=1?v:200;}
function motivo(i,v,s){
 if(generic(v))return "";
 var cpu=s[0],board=s[1],ram=s[2],sto=s[3],gpu=s[4],psu=s[5],caso=s[6],cool=s[7];
 var g=caseMeta(caso),cm=coolerMeta(cool);
 if(i===0){
  if(board&&!generic(board)&&sock(board)!==sock(v))return "placa é "+sock(board);
  if(ram&&!generic(ram)&&cpuRam(v).indexOf(ramType(ram))<0)return "memória é "+ramType(ram);
  if(gpu&&gpu.indexOf("integrado")>=0&&!cpuIgpu(v))return "sem vídeo integrado";
  if(cool&&cool.indexOf("Cooler box")===0&&semCoolerBox(v))return "não acompanha cooler box";
  if(cm&&cpuWatt(v)>cm.cap)return "cooler escolhido não aguenta esse processador";
  if(psu&&!generic(psu)&&gpu&&!generic(gpu)&&!psuServe(psu,gpu,v))return "fonte escolhida fica fraca com essa CPU+GPU";
 }
 if(i===1){
  if(cpu&&!generic(cpu)&&sock(cpu)!==sock(v))return "processador é "+sock(cpu);
  if(ram&&!generic(ram)&&ramType(v)!==ramType(ram))return "memória é "+ramType(ram);
  if(g&&g.ff.indexOf(boardFF(v))<0)return "placa "+boardFF(v)+" não cabe no gabinete";
  if(ram&&ramGB(ram)>96&&!/X670E|X870E|Z790|Z890/.test(v))return "placa não suporta "+ramGB(ram)+"GB";
 }
 if(i===2){
  if(cpu&&!generic(cpu)&&cpuRam(cpu).indexOf(ramType(v))<0)return "processador usa "+cpuRam(cpu).join("/");
  if(board&&!generic(board)&&ramType(board)!==ramType(v))return "placa usa "+ramType(board);
  if(board&&ramGB(v)>96&&!/X670E|X870E|Z790|Z890/.test(board))return "placa não suporta "+ramGB(v)+"GB";
 }
 if(i===3){ if(g&&v.indexOf("HD ")===0&&!g.hd35)return "gabinete sem baia 3,5\" pra HD"; }
 if(i===4){ var gm=gpuMeta(v);
  if(v.indexOf("integrado")>=0&&cpu&&!generic(cpu)&&!cpuIgpu(cpu))return "processador sem vídeo integrado";
  if(g&&gm.len>g.gpu)return "GPU ~"+gm.len+"mm não cabe (gabinete até "+g.gpu+"mm)";
  if(psu&&!generic(psu)&&!psuServe(psu,v,cpu))return "fonte escolhida é fraca/sem conector pra essa GPU";
 }
 if(i===5){
  if(g&&psuFormato(v)!==g.psu)return "gabinete pede fonte "+g.psu;
  if(g&&psuLen(v)>g.psuLen)return "fonte ~"+psuLen(v)+"mm não cabe (gabinete até "+g.psuLen+"mm)";
  if(gpu&&!generic(gpu)&&!psuServe(v,gpu,cpu))return "fraca pra GPU: mínimo "+psuMinima(gpu,cpu)+"W"+(gpuMeta(gpu).conn?" + "+gpuMeta(gpu).conn:"");
 }
 if(i===6){ var cg=caseMeta(v);if(!cg)return "";
  if(board&&!generic(board)&&cg.ff.indexOf(boardFF(board))<0)return "não aceita placa "+boardFF(board);
  if(cm&&cm.rad&&cg.rad<cm.rad)return "radiador "+cm.rad+"mm não cabe (até "+cg.rad+"mm)";
  if(cm&&cm.air&&cg.air<cm.air)return "cooler torre ~"+cm.air+"mm não cabe (até "+cg.air+"mm)";
  if(gpu&&!generic(gpu)&&gpuMeta(gpu).len>cg.gpu)return "GPU ~"+gpuMeta(gpu).len+"mm não cabe (até "+cg.gpu+"mm)";
  if(psu&&!generic(psu)&&psuFormato(psu)!==cg.psu)return "fonte escolhida é "+psuFormato(psu)+", gabinete pede "+cg.psu;
  if(psu&&!generic(psu)&&psuLen(psu)>cg.psuLen)return "fonte ~"+psuLen(psu)+"mm não cabe (até "+cg.psuLen+"mm)";
  if(sto&&sto.indexOf("HD ")===0&&!cg.hd35)return "sem baia 3,5\" pro HD escolhido";
 }
 if(i===7){ var m=coolerMeta(v);
  if(v.indexOf("Cooler box")===0&&cpu&&!generic(cpu)&&semCoolerBox(cpu))return "processador não acompanha cooler box";
  if(m&&cpu&&!generic(cpu)&&cpuWatt(cpu)>m.cap)return "não aguenta esse processador (confira TDP)";
  if(g&&m&&m.rad&&g.rad<m.rad)return "radiador "+m.rad+"mm não cabe no gabinete (até "+g.rad+"mm)";
  if(g&&m&&m.air&&g.air<m.air)return "torre ~"+m.air+"mm não cabe no gabinete (até "+g.air+"mm)";
 }
 return "";
}
function rotulo(i,o){
 var v=o.value;
 if(!v)return "Me ajuda a escolher";
 if(generic(v))return v;
 var p=precoDe(v),preco=p===null?"":(p===0?"incluso · ":brl(p)+" · ");
 var extra="";
 if(i===1)extra=" — "+boardFF(v);
 if(i===6){var g=caseMeta(v);if(g)extra=" — placa "+g.ff.join("/")+", GPU até "+g.gpu+"mm, fonte "+g.psu+", radiador até "+g.rad+"mm";}
 if(i===4){var gm=gpuMeta(v);if(gm.len)extra=" — ~"+gm.len+"mm, fonte "+gm.w+"W+";}
 if(i===5)extra=" — "+psuFormato(v)+" ~"+psuLen(v)+"mm"+(v.indexOf("ATX 3.1")>=0?", 16 pinos":"");
 if(i===7){var m=coolerMeta(v);if(m)extra=m.rad?" — radiador "+m.rad+"mm":" — altura ~"+m.air+"mm";
  if(v.indexOf("Kit ")===0)extra=" — ventoinha de gabinete, não resfria a CPU";}
 return preco+v+extra;
}
var selects=[];
function valores(){return selects.map(function(x){return x?x.value:"";});}
function aplicar(){
 var s=valores(),mudou=true,voltas=0;
 while(mudou&&voltas<12){
  mudou=false;voltas++;
  selects.forEach(function(x,i){if(x&&x.value&&motivo(i,x.value,s)){x.value="";s=valores();mudou=true;}});
 }
 selects.forEach(function(x,i){if(!x)return;
  Array.prototype.forEach.call(x.options,function(o){
   var m=o.value?motivo(i,o.value,s):"";
   o.disabled=!!m;
   o.textContent=rotulo(i,o)+(m?" ⛔ "+m:"");
  });
  Array.prototype.forEach.call(x.querySelectorAll("optgroup"),function(gr){
   var opts=gr.querySelectorAll("option");
   gr.disabled=opts.length>0&&Array.prototype.every.call(opts,function(o){return o.disabled;});
  });
 });
 avisos(s);precosResumo(s);
 if(typeof renderMontador==="function")renderMontador();
}
function avisos(s){
 var cpu=s[0],board=s[1],sto=s[3],gpu=s[4],psu=s[5],caso=s[6],cool=s[7],msgs=[];
 if(cpu&&!generic(cpu))msgs.push("🔒 Processador "+sock(cpu)+" só combina com placa "+sock(cpu)+" e memória "+cpuRam(cpu).join(" ou ")+". Incompatível fica desativado com o motivo.");
 if(caso&&!generic(caso)){var g=caseMeta(caso);
  msgs.push("🔒 Gabinete trava: placa "+g.ff.join("/")+", radiador até "+g.rad+"mm, cooler torre até "+g.air+"mm, GPU até "+g.gpu+"mm, fonte "+g.psu+" até "+g.psuLen+"mm.");}
 if(gpu&&!generic(gpu)&&gpuMeta(gpu).len)msgs.push("🔒 GPU pede fonte de "+psuMinima(gpu,cpu)+"W ou mais"+(gpuMeta(gpu).conn?" com conector "+gpuMeta(gpu).conn:"")+".");
 if(sto&&board&&storageGen(sto)>boardNvmeGen(board))msgs.push("⚠️ SSD Gen"+storageGen(sto)+" funciona nessa placa, mas limitado a Gen"+boardNvmeGen(board)+".");
 if(cool&&!generic(cool)&&cool.indexOf("Cooler box")!==0&&cool.indexOf("Kit ")!==0&&sock(cpu))
  msgs.push("Cooler: confira se a caixa traz suporte "+sock(cpu)+".");
 if(cool&&cool.indexOf("Kit ")===0)msgs.push("⚠️ Kit de ventoinhas é do gabinete — o processador ainda precisa de cooler.");
 var el=document.getElementById("montadorAviso");
 if(el)el.textContent=msgs.join(" ");
}
function linkBusca(v){
 var q=encodeURIComponent(v.replace(/\s*\([^)]*\)/g,"").replace(/^Placa-mãe /,"placa mãe "));
 return '<a href="https://www.kabum.com.br/busca/'+q+'" target="_blank" rel="noopener">KaBuM</a> · '
 +'<a href="https://www.pichau.com.br/search?q='+q+'" target="_blank" rel="noopener">Pichau</a> · '
 +'<a href="https://www.terabyteshop.com.br/busca?str='+q+'" target="_blank" rel="noopener">Terabyte</a> · '
 +'<a href="https://www.amazon.com.br/s?k='+q+'" target="_blank" rel="noopener">Amazon</a> · '
 +'<a href="https://www.magazineluiza.com.br/busca/'+q+'" target="_blank" rel="noopener">Magalu</a>';
}
var painel=null;
function precosResumo(s){
 var resumo=document.getElementById("montadorResumo");if(!resumo)return;
 if(!painel){painel=document.createElement("div");painel.id="montadorPrecos";
  painel.style.cssText="margin-top:12px;font-weight:800;line-height:1.7";
  resumo.parentNode.insertBefore(painel,resumo.nextSibling);}
 var labels=["Processador","Placa-mãe","Memória","Armazenamento","Placa de vídeo","Fonte","Gabinete","Cooler"];
 var subtotal=0,faltam=0,linhas=[];
 s.forEach(function(v,i){if(!v)return;
  if(generic(v)){faltam++;linhas.push(labels[i]+": "+v+" (sem preço)");return;}
  var p=precoDe(v);if(p===null){faltam++;return;}
  subtotal+=p;
  linhas.push(labels[i]+": "+v+" — <b>"+(p===0?"incluso":brl(p))+"</b> <small>conferir: "+linkBusca(v)+"</small>");
 });
 if(!linhas.length){painel.innerHTML="";window.__montadorTotais=null;return;}
 var mo=maoObra(),total=subtotal+mo;
 window.__montadorTotais={subtotal:subtotal,maoObra:mo,total:total,faltam:faltam};
 painel.innerHTML=linhas.join("<br>")
  +"<hr><span class=\"dot-est\">✕</span> Subtotal das peças (valor estimado): <b>"+brl(subtotal)+"</b>"
  +"<br>Mão de obra de montagem: <b>"+brl(mo)+"</b>"
  +"<div style=\"margin-top:10px;padding:14px;border:3px solid #95ec13;border-radius:14px;background:#f6fdec;box-shadow:0 0 14px rgba(149,236,19,.55);text-align:center\">"
  +"<span style=\"display:block;font-weight:950\">💰 TOTAL ESTIMADO DO PC (peças + mão de obra)</span>"
  +"<b style=\"font-size:2em;line-height:1.15\">"+brl(total)+"</b>"
  +"<span style=\"display:block\"><small>peças "+brl(subtotal)+" + mão de obra "+brl(mo)+" · valor estimado, conferir na loja</small></span></div>"
  +(faltam?"<br><small>"+faltam+" peça(s) sem preço entram no fechamento.</small>":"")
  +"<br><small>Preço médio de referência de "+PRECO_DATA+" (KaBuM/Pichau/Terabyte/Amazon/Magalu e Achadinhos). Não é preço ao vivo: conferir na loja antes de comprar. Frete à parte.</small>";
}
function precosPreMontados(){
 document.querySelectorAll("[data-config]").forEach(function(btn){
  var cfg=(window.CONFIGS_PC||{})[btn.dataset.config];if(!cfg)return;
  var total=cfg.reduce(function(a,v){var p=precoDe(v);return a+(p||0);},0);
  var card=btn.closest("article")||btn.parentNode;
  var el=card.querySelector(".preco-premontado");
  if(!el){el=document.createElement("p");el.className="preco-premontado";btn.parentNode.insertBefore(el,btn);}
  el.innerHTML='<span class="dot-est">✕</span> Peças ~<b>'+brl(total)+'</b> + mão de obra <b>'+brl(maoObra())
   +'</b> = total estimado <b>'+brl(total+maoObra())+'</b><br><small>valor estimado de '+PRECO_DATA+', conferir na loja</small>';
 });
}
/* Trava o value original de cada opção: o rótulo ganha preço na frente,
   e sem value explícito o valor da opção mudava junto, quebrando a
   seleção automática dos pré-montados (clique não selecionava nada). */
document.querySelectorAll("[data-piece] option").forEach(function(o){
 if(!o.hasAttribute("value"))o.value=o.textContent.trim();});
for(var i=0;i<8;i++)selects.push(sel(i));
selects.forEach(function(x){if(x)x.addEventListener("change",aplicar);});
document.querySelectorAll("[data-config]").forEach(function(b){
 b.addEventListener("click",function(){aplicar();});});
var limpar=document.getElementById("montadorLimpar");
if(limpar)limpar.addEventListener("click",function(){aplicar();});
var textoOriginal=window.__montadorTexto;
if(typeof textoOriginal==="function")window.__montadorTexto=function(){
 var linhas=textoOriginal(),t=window.__montadorTotais;
 if(linhas.length&&t)linhas=linhas.concat(["Subtotal peças (estimado): "+brl(t.subtotal),
  "Mão de obra montagem: "+brl(t.maoObra),"Total estimado PC inteiro: "+brl(t.total)+" (preço médio "+PRECO_DATA+", conferir na loja)"]);
 return linhas;};
window.__montadorPrecos={precoDe:precoDe,motivo:motivo,aplicar:aplicar,precosPreMontados:precosPreMontados,data:PRECO_DATA};
aplicar();precosPreMontados();
})();
