// Montador peça por peça com compatibilidade travada (socket/RAM/fonte/gabinete/cooler).
(function(){
"use strict";
var pecas=window.PECAS||[], precos=window.PRECOS_PECAS||{};
var box=document.getElementById("montador"); if(!box)return;
var esc=function(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")};
var moeda=function(v){return "R$ "+Number(v).toLocaleString("pt-BR")};
box.innerHTML=pecas.map(function(p,i){
  return '<div class="peca"><label for="peca'+i+'">'+(i+1)+". "+esc(p.label)+'</label>'+
    '<select id="peca'+i+'" data-piece="'+i+'">'+p.opcoes.map(function(o){return '<option>'+esc(o)+'</option>'}).join("")+'</select>'+
    '<p class="preco-peca" id="precoPeca'+i+'"></p></div>';
}).join("");
function sel(i){return box.querySelector('[data-piece="'+i+'"]')}
function val(i){var s=sel(i);return s?s.value:""}
function escolhida(v){return v&&v!=="Me ajuda a escolher"}
function sock(x){var m=(x||"").match(/AM4|AM5|LGA1700|LGA1851/);return m?m[0]:""}
function ram(x){return /DDR5/.test(x)?"DDR5":/DDR4/.test(x)?"DDR4":""}
function cpuRam(cpu){var s=sock(cpu);return s==="AM4"?["DDR4"]:(s==="AM5"||s==="LGA1851")?["DDR5"]:s==="LGA1700"?["DDR4","DDR5"]:[]}
function gpuW(x){if(!escolhida(x)||/integrado/.test(x))return 450;
  if(/5090|4090/.test(x))return 1000; if(/5080|4080|7900/.test(x))return 850;
  if(/4070|7800|9070|7700|9060|5070/.test(x))return 650; if(/4060|7600|5060|6700|B580/.test(x))return 550; return 500}
function gpuLen(x){if(!escolhida(x)||/integrado/.test(x))return 0;
  if(/5090|4090/.test(x))return 360; if(/5080|4080|7900/.test(x))return 340;
  if(/4070|7800|9070/.test(x))return 320; if(/4060|7600|5060/.test(x))return 280; return 240}
function psuW(x){var m=(x||"").match(/(\d+)W/);return m?Number(m[1]):0}
function boardFF(x){if(!escolhida(x))return"";if(/[A-Z][0-9]{3}I\b/.test(x))return"ITX";return/[A-Z][0-9]{3}M\b/.test(x)?"mATX":"ATX"}
// Retorna motivo de incompatibilidade da opção `op` na peça `i` dado o resto escolhido, ou "".
function motivo(i,op,vals){
  if(!escolhida(op))return"";
  var cpu=vals[0],board=vals[1],mem=vals[2],gpu=vals[4],psu=vals[5],gabinete=vals[6],cooler=vals[7];
  var cm=(window.CASE_META||{})[gabinete], km=(window.COOLER_META||{})[cooler];
  if(i===0){ // processador
    if(escolhida(board)&&sock(op)&&sock(board)&&sock(op)!==sock(board))return"socket diferente da placa-mãe";
    if(escolhida(mem)&&cpuRam(op).length&&cpuRam(op).indexOf(ram(mem))<0)return"não aceita "+ram(mem);
  }
  if(i===1){
    if(escolhida(cpu)&&sock(op)&&sock(cpu)&&sock(op)!==sock(cpu))return"socket diferente do processador";
    if(escolhida(mem)&&ram(op)&&ram(mem)&&ram(op)!==ram(mem))return"placa "+ram(op)+", memória "+ram(mem);
    var ff=boardFF(op); if(cm&&ff&&cm.ff.indexOf(ff)<0)return"gabinete não aceita placa "+ff;
  }
  if(i===2){
    if(escolhida(cpu)&&cpuRam(cpu).length&&cpuRam(cpu).indexOf(ram(op))<0)return"processador não aceita "+ram(op);
    if(escolhida(board)&&ram(board)&&ram(op)!==ram(board))return"placa-mãe é "+ram(board);
  }
  if(i===4){
    if(cm&&gpuLen(op)>cm.gpu)return"placa de vídeo não cabe no gabinete";
    if(escolhida(psu)&&psuW(psu)<gpuW(op))return"fonte fraca pra essa placa (mín. "+gpuW(op)+"W)";
  }
  if(i===5){
    if(escolhida(gpu)&&psuW(op)<gpuW(gpu))return"fraca pra placa de vídeo (mín. "+gpuW(gpu)+"W)";
    if(cm&&cm.psu&&((/SFX/.test(op)?"SFX":"ATX")!==cm.psu))return"gabinete pede fonte "+cm.psu;
  }
  if(i===6){
    var m=(window.CASE_META||{})[op];
    if(m){
      var bff=boardFF(board); if(escolhida(board)&&bff&&m.ff.indexOf(bff)<0)return"não aceita placa "+bff;
      if(escolhida(gpu)&&gpuLen(gpu)>m.gpu)return"placa de vídeo não cabe";
      if(escolhida(psu)&&((/SFX/.test(psu)?"SFX":"ATX")!==m.psu))return"fonte incompatível (pede "+m.psu+")";
      if(km&&km.air&&m.air&&km.air>m.air)return"cooler alto demais pra esse gabinete";
      if(km&&km.rad&&m.rad&&km.rad>m.rad)return"water cooler não cabe (máx. "+m.rad+"mm)";
    }
  }
  if(i===7){
    var k=(window.COOLER_META||{})[op];
    if(k&&cm){
      if(k.air&&cm.air&&k.air>cm.air)return"alto demais pro gabinete";
      if(k.rad&&cm.rad&&k.rad>cm.rad)return"radiador não cabe (máx. "+cm.rad+"mm)";
    }
  }
  return"";
}
function atualizar(){
  var vals=pecas.map(function(_,i){return val(i)});
  pecas.forEach(function(p,i){
    var s=sel(i);
    Array.prototype.forEach.call(s.options,function(o){
      var base=o.dataset.base||(o.dataset.base=o.value);
      var m=motivo(i,base,vals);
      o.value=base;
      o.disabled=!!m&&base!==vals[i];
      o.textContent=base+(m&&base!==vals[i]?" — incompatível: "+m:"");
    });
    var pr=precos[vals[i]];
    document.getElementById("precoPeca"+i).textContent=escolhida(vals[i])?(pr?"~"+moeda(pr):"preço a conferir"):"";
  });
  var escolhidas=vals.map(function(v,i){return{label:pecas[i].label,nome:v,preco:precos[v]||0}}).filter(function(x){return escolhida(x.nome)});
  var totalPecas=escolhidas.reduce(function(a,x){return a+x.preco},0);
  var avisos=[];
  vals.forEach(function(v,i){var m=motivo(i,v,vals);if(m)avisos.push(pecas[i].label+": "+m)});
  if(escolhida(vals[0])&&!/vídeo integrado/.test(vals[0])&&!escolhida(vals[4])&&!/AM5|LGA/.test(vals[0]))
    avisos.push("Esse processador não tem vídeo integrado: escolhe uma placa de vídeo.");
  document.getElementById("avisosMontagem").textContent=avisos.join("\n");
  document.getElementById("resumoMontagem").innerHTML=escolhidas.length?
    escolhidas.map(function(x){return '<div class="linha-item"><span>'+esc(x.label)+": "+esc(x.nome)+'</span><strong>'+(x.preco?"~"+moeda(x.preco):"a conferir")+'</strong></div>'}).join("")+
    '<p class="total">Peças ~'+moeda(totalPecas)+' + mão de obra '+moeda(window.__maoObraMontagem||250)+' = <strong>'+moeda(totalPecas+(window.__maoObraMontagem||250))+'</strong></p>'
    :'<p class="nota">Nenhuma peça escolhida ainda.</p>';
  return{escolhidas:escolhidas,totalPecas:totalPecas,avisos:avisos};
}
pecas.forEach(function(_,i){sel(i).addEventListener("change",atualizar)});
window.__preencherMontador=function(id){
  var lista=(window.CONFIGS_PC||{})[id]||[];
  lista.forEach(function(nome,i){if(sel(i)){sel(i).value=nome}});
  atualizar();
};
document.getElementById("limparMontagem").addEventListener("click",function(){
  pecas.forEach(function(_,i){sel(i).selectedIndex=0});atualizar();
});
document.getElementById("addMontagem").addEventListener("click",function(){
  var r=atualizar();
  if(!r.escolhidas.length){alert("Escolhe pelo menos uma peça ou um pré-montado.");return}
  if(r.avisos.length){alert("Tem incompatibilidade na montagem:\n"+r.avisos.join("\n"));return}
  var compra=document.querySelector('input[name="compra"]:checked').value;
  var nome="Montagem de PC ("+r.escolhidas.map(function(x){return x.nome}).join("; ")+") — "+
    (compra==="flavio"?"Flavio compra as peças":"cliente compra pelos links")+" — peças ~"+moeda(r.totalPecas)+" + mão de obra";
  window.__addOrcamento("montagem-pc",nome,r.totalPecas+(window.__maoObraMontagem||250));
  location.hash="orcamento";
});
atualizar();
})();
