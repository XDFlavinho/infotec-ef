// InfoTec EF — catálogo, orçamento e WhatsApp. Sem tema, sem splash.
(function(){
"use strict";
var WHATS="5516994335780";
var servicos=window.SERVICES||[];
var precosOverride={};
var carrinho=[]; // {id,nome,preco}
var $=function(id){return document.getElementById(id)};
var esc=function(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")};
var moeda=function(v){return "R$ "+Number(v).toLocaleString("pt-BR")};
function preco(s){return precosOverride[s[0]]!=null?Number(precosOverride[s[0]]):s[3]}
function tempo(id){var t=(window.TIMES||{})[id];if(!t)return"";var f=function(m){return m>=60?(m/60).toString().replace(".",",")+"h":m+"min"};return "Tempo estimado: "+f(t[0])+" a "+f(t[1])}
function card(s,extra){
  var mao=s[6]?"<small>somente mão de obra — peça à parte</small>":"";
  var prefixo=s[7]?"<small>"+esc(s[7])+"</small>":"";
  return '<article class="item"><h3>'+esc(s[1])+'</h3><p>'+esc(s[2])+'</p>'+(extra||"")+
    '<p class="tempo">'+tempo(s[0])+'</p><p class="preco">'+prefixo+moeda(preco(s))+mao+'</p>'+
    '<button class="btn btn-azul" type="button" data-add="'+esc(s[0])+'">Adicionar ao orçamento</button></article>';
}
var catAtual="todos";
function renderServicos(){
  var q=($("busca").value||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  var lista=servicos.filter(function(s){return s[4]!=="combos"}).filter(function(s){
    if(catAtual!=="todos"&&s[4]!==catAtual)return false;
    if(!q)return true;
    var hay=(s[1]+" "+s[2]+" "+((window.KEYWORDS||{})[s[0]]||"")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    return q.split(/\s+/).every(function(w){return hay.indexOf(w)>=0});
  });
  var ordem=$("ordem").value;
  if(ordem==="menor")lista=lista.slice().sort(function(a,b){return preco(a)-preco(b)});
  if(ordem==="maior")lista=lista.slice().sort(function(a,b){return preco(b)-preco(a)});
  $("listaServicos").innerHTML=lista.map(function(s){return card(s)}).join("");
  $("semResultado").hidden=lista.length>0;
}
function renderCombos(){
  var porId={};servicos.forEach(function(s){porId[s[0]]=s});
  var partes={};(window.COMBO_PARTS||[]).forEach(function(c){partes[c.combo]=c.parts});
  $("listaCombos").innerHTML=servicos.filter(function(s){return s[4]==="combos"}).map(function(s){
    var ps=(partes[s[0]]||[]).map(function(id){return porId[id]}).filter(Boolean);
    var soma=ps.reduce(function(a,p){return a+preco(p)},0);
    var extra=ps.length?'<p class="tempo">Separado: '+moeda(soma)+' · você economiza '+moeda(Math.max(0,soma-preco(s)))+'</p>':"";
    return card(s,extra);
  }).join("");
}
var PREMONT=[["basico","Escritório",250],["gamer-entrada","Gamer",250],["gamer-intermediario","Intermediário",250],["monstro","MONSTRO",250]];
function renderPremontados(){
  $("listaPremontados").innerHTML=PREMONT.map(function(p){
    var pecas=(window.CONFIGS_PC||{})[p[0]]||[];
    var totalPecas=pecas.reduce(function(a,nome){return a+((window.PRECOS_PECAS||{})[nome]||0)},0);
    return '<article class="item"><h3>'+esc(p[1])+'</h3><p>'+pecas.map(esc).join("<br>")+'</p>'+
      '<p class="tempo">Peças ~'+moeda(totalPecas)+' + mão de obra '+moeda(p[2])+' = total estimado '+moeda(totalPecas+p[2])+'</p>'+
      '<button class="btn btn-azul" type="button" data-premontado="'+p[0]+'">Quero esse — preencher montador</button></article>';
  }).join("");
}
function renderOrcamento(){
  var box=$("itensOrcamento");
  if(!carrinho.length){box.innerHTML='<p class="nota">Nenhum serviço adicionado ainda. Escolhe nos preços acima ou chama direto no WhatsApp.</p>'}
  else box.innerHTML=carrinho.map(function(it,i){
    return '<div class="linha-item"><span>'+esc(it.nome)+'</span><strong>'+moeda(it.preco)+'</strong>'+
      '<button class="remover" type="button" data-remover="'+i+'" aria-label="Remover">×</button></div>';
  }).join("");
  $("totalOrcamento").textContent=moeda(carrinho.reduce(function(a,it){return a+it.preco},0));
}
window.__addOrcamento=function(id,nome,precoItem){
  carrinho.push({id:id,nome:nome,preco:precoItem});renderOrcamento();
  if(window.__metrica)window.__metrica("servico",id);
};
document.addEventListener("click",function(e){
  var add=e.target.closest("[data-add]");
  if(add){var s=servicos.filter(function(x){return x[0]===add.dataset.add})[0];
    if(s){window.__addOrcamento(s[0],s[1],preco(s));add.textContent="Adicionado ✓";
      setTimeout(function(){add.textContent="Adicionar ao orçamento"},1400)}return}
  var rem=e.target.closest("[data-remover]");
  if(rem){carrinho.splice(Number(rem.dataset.remover),1);renderOrcamento();return}
  var pre=e.target.closest("[data-premontado]");
  if(pre&&window.__preencherMontador){window.__preencherMontador(pre.dataset.premontado);
    document.getElementById("montar").scrollIntoView({behavior:"smooth"})}
});
document.querySelectorAll(".aba").forEach(function(b){b.addEventListener("click",function(){
  document.querySelectorAll(".aba").forEach(function(x){x.classList.remove("ativa")});
  b.classList.add("ativa");catAtual=b.dataset.cat;renderServicos();
})});
$("busca").addEventListener("input",renderServicos);
$("ordem").addEventListener("change",renderServicos);
$("limparOrcamento").addEventListener("click",function(){carrinho=[];renderOrcamento()});
$("enviarWhats").addEventListener("click",function(){
  var nome=$("nomeCliente").value.trim(),prob=$("problemaCliente").value.trim();
  var linhas=["Oi! Vi o site da InfoTec EF."];
  if(nome)linhas.push("Meu nome é "+nome+".");
  if(prob)linhas.push("Problema: "+prob);
  if(carrinho.length){linhas.push("Orçamento que montei no site:");
    carrinho.forEach(function(it){linhas.push("- "+it.nome+": "+moeda(it.preco))});
    linhas.push("Total estimado: "+moeda(carrinho.reduce(function(a,it){return a+it.preco},0)))}
  linhas.push("Quanto fica pra arrumar?");
  if(window.__metrica)window.__metrica("orcamento","whatsapp");
  window.open("https://wa.me/"+WHATS+"?text="+encodeURIComponent(linhas.join("\n")),"_blank");
});
document.querySelectorAll('a[href*="wa.me"]').forEach(function(a){
  a.addEventListener("click",function(){if(window.__metrica)window.__metrica("whatsapp","link")});
});
// Preços alterados pelo admin (site/config.precos) sem travar o site se falhar.
window.__aplicarPrecos=function(p){if(p&&typeof p==="object"){precosOverride=p;renderServicos();renderCombos()}};
renderServicos();renderCombos();renderPremontados();renderOrcamento();
})();
