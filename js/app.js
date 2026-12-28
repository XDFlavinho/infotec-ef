// InfoTec EF — catálogo, orçamento e WhatsApp. Sem tema, sem splash.
(function(){
"use strict";
var WHATS="5516994335780";
var servicosBase=window.SERVICES||[];
var servicos=servicosBase.slice();
var precosOverride={};
var promosAtivas={};
var maoObra=250;
var premontOcultos={};
var carrinho=[]; // {id,nome,preco}
var $=function(id){return document.getElementById(id)};
var esc=function(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")};
var moeda=function(v){return "R$ "+Number(v).toLocaleString("pt-BR")};
var urlSegura=function(u){try{var x=new URL(u);return x.protocol==="https:"?x.href:""}catch(e){return ""}};
var precoValido=function(v){v=Math.round(Number(v));return isFinite(v)&&v>=1&&v<=100000?v:null};
function precoBase(s){var v=precoValido(precosOverride[s[0]]);return v!=null?v:s[3]}
function promoDe(s){var p=promosAtivas[s[0]];if(!p)return null;
  var hoje=new Date().toLocaleDateString("sv-SE",{timeZone:"America/Sao_Paulo"});
  if(p.ativo===false||(p.validade&&p.validade<hoje))return null;return p}
function preco(s){var p=promoDe(s),base=precoBase(s);if(!p)return base;
  if(p.tipo==="fixo"){var f=precoValido(p.valor);return f!=null?f:base}
  var pct=Number(p.valor);if(!isFinite(pct)||pct<1||pct>90)return base;
  return Math.max(1,Math.round(base*(1-pct/100)))}
function tempo(id){var t=(window.TIMES||{})[id];if(!t)return"";var f=function(m){return m>=60?(m/60).toString().replace(".",",")+"h":m+"min"};return "Tempo estimado: "+f(t[0])+" a "+f(t[1])}
function card(s,extra){
  var mao=s[6]?"<small>somente mão de obra — peça à parte</small>":"";
  var prefixo=s[7]?"<small>"+esc(s[7])+"</small>":"";
  var promo=promoDe(s);
  var selo=promo?'<p class="selo-promo">'+esc(promo.selo||"Promoção")+'</p>':"";
  var de=promo?'<small class="preco-de">de '+moeda(precoBase(s))+'</small>':"";
  return '<article class="item"><h3>'+esc(s[1])+'</h3>'+selo+'<p>'+esc(s[2])+'</p>'+(extra||"")+
    '<p class="tempo">'+tempo(s[0])+'</p><p class="preco">'+prefixo+de+moeda(preco(s))+mao+'</p>'+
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
var PREMONT=[["basico","Escritório"],["gamer-entrada","Gamer"],["gamer-intermediario","Intermediário"],["monstro","MONSTRO"]];
function renderPremontados(){
  $("listaPremontados").innerHTML=PREMONT.filter(function(p){return !premontOcultos[p[0]]}).map(function(p){
    var pecas=(window.CONFIGS_PC||{})[p[0]]||[];
    var totalPecas=pecas.reduce(function(a,nome){return a+((window.PRECOS_PECAS||{})[nome]||0)},0);
    return '<article class="item"><h3>'+esc(p[1])+'</h3><p>'+pecas.map(esc).join("<br>")+'</p>'+
      '<p class="tempo">Peças ~'+moeda(totalPecas)+' + mão de obra '+moeda(maoObra)+' = total estimado '+moeda(totalPecas+maoObra)+'</p>'+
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
  var s=servicos.filter(function(x){return x[0]===id})[0];
  if(s){nome=s[1];precoItem=preco(s)}
  else if(id==="montagem-pc"){nome=String(nome||"Montagem de PC").slice(0,600);
    precoItem=Math.max(0,Math.min(100000,Math.round(Number(precoItem))||0))}
  else return;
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
    location.hash="montar"}
});
document.querySelectorAll(".aba").forEach(function(b){b.addEventListener("click",function(){
  document.querySelectorAll(".aba").forEach(function(x){x.classList.remove("ativa")});
  b.classList.add("ativa");catAtual=b.dataset.cat;renderServicos();
})});
$("busca").addEventListener("input",renderServicos);
$("ordem").addEventListener("change",renderServicos);
$("limparOrcamento").addEventListener("click",function(){carrinho=[];renderOrcamento()});
$("enviarWhats").addEventListener("click",function(){
  var nome=$("nomeCliente").value.trim().slice(0,80),prob=$("problemaCliente").value.trim().slice(0,600);
  var linhas=["Oi! Vi o site da InfoTec EF."];
  if(nome)linhas.push("Meu nome é "+nome+".");
  if(prob)linhas.push("Problema: "+prob);
  if(carrinho.length){linhas.push("Orçamento que montei no site:");
    carrinho.forEach(function(it){linhas.push("- "+it.nome+": "+moeda(it.preco))});
    linhas.push("Total estimado: "+moeda(carrinho.reduce(function(a,it){return a+it.preco},0)))}
  linhas.push(carrinho.length?"Esse valor tá certo? Como faço pra agendar?":"Quanto fica pra arrumar?");
  if(window.__metrica)window.__metrica("orcamento","whatsapp");
  window.open("https://wa.me/"+WHATS+"?text="+encodeURIComponent(linhas.join("\n")),"_blank");
});
document.querySelectorAll('a[href*="wa.me"]').forEach(function(a){
  a.addEventListener("click",function(){if(window.__metrica)window.__metrica("whatsapp","link")});
});
// Configurações do admin (Firestore site/config) aplicadas no site público.
window.__aplicarPrecos=function(p){if(p&&typeof p==="object"){precosOverride=p;renderServicos();renderCombos()}};
var padroes={};
document.querySelectorAll("[data-cidades],[data-garantia],[data-horario],[data-horarios-texto],[data-horarios-curto],[data-mao-obra]").forEach(function(el,i){
  el.dataset.padrao=el.textContent;padroes[i]=el;});
var heroPadrao=$("heroTitulo").innerHTML, leadPadrao=$("heroTexto").textContent;
var linksPadrao={};document.querySelectorAll("[data-link]").forEach(function(el){linksPadrao[el.dataset.link]=el.href});
function fmtHora(h){var H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H++;M=0}
  return M?H+"h"+String(M).padStart(2,"0"):H+"h"}
function faixaHorario(a){return fmtHora(a[0])+" às "+fmtHora(a[1])}
function horariosValidos(h){return h&&["segSex","sab","dom"].every(function(k){
  return Array.isArray(h[k])&&h[k].length===2&&isFinite(h[k][0])&&isFinite(h[k][1])&&h[k][1]>h[k][0]})}
window.__horariosValidos=horariosValidos;
// Valores antigos salvos no Firestore (horários 09–19/09–19/09–14 ou 8–19/8–16/8–13 e cor azul #0047ff)
// são tratados como "padrão de fábrica": valem os horários e o neon confirmados no HTML/CSS.
function horariosLegados(h){return !!h&&Array.isArray(h.segSex)&&Array.isArray(h.sab)&&Array.isArray(h.dom)&&
  ((h.segSex[0]===9&&h.segSex[1]===19&&h.sab[0]===9&&h.sab[1]===19&&h.dom[0]===9&&h.dom[1]===14)||
   (h.segSex[0]===8&&h.segSex[1]===19&&h.sab[0]===8&&h.sab[1]===16&&h.dom[0]===8&&h.dom[1]===13))}
function corLegada(c){return String(c||"").toLowerCase()==="#0047ff"}
window.__horariosLegados=horariosLegados;window.__corLegada=corLegada;
function aplicarHorarios(h){
  document.querySelectorAll("[data-horario]").forEach(function(el){
    el.textContent=h?faixaHorario(h[el.dataset.horario]):el.dataset.padrao});
  document.querySelectorAll("[data-horarios-texto]").forEach(function(el){
    el.textContent=h?("segunda a sexta "+faixaHorario(h.segSex)+", sábado "+faixaHorario(h.sab)+" e domingo "+faixaHorario(h.dom)):el.dataset.padrao});
  document.querySelectorAll("[data-horarios-curto]").forEach(function(el){
    el.textContent=h?("Seg–sex "+faixaHorario(h.segSex)+" · Sáb "+faixaHorario(h.sab)+" · Dom "+faixaHorario(h.dom)):el.dataset.padrao});
}
try{var cacheH=JSON.parse(localStorage.getItem("infotecef-horarios")||"null");
  if(horariosValidos(cacheH)&&!horariosLegados(cacheH))aplicarHorarios(cacheH);}catch(e){}
window.__aplicarConfig=function(cfg){
  cfg=cfg||{};var p=cfg.personaliza||{};
  precosOverride=(cfg.precos&&typeof cfg.precos==="object")?cfg.precos:{};
  promosAtivas={};(Array.isArray(cfg.promos)?cfg.promos:[]).forEach(function(pr){if(pr&&pr.item)promosAtivas[pr.item]=pr});
  var extras=(Array.isArray(cfg.servicos)?cfg.servicos:[]).filter(function(x){return x&&x.id&&x.nome}).map(function(x){
    return [String(x.id).slice(0,60),String(x.nome).slice(0,80),String(x.descricao||"").slice(0,240),precoValido(x.preco)||0,x.categoria||"sistema","extra",!!x.maoDeObra,""]});
  servicos=servicosBase.concat(extras);
  maoObra=Math.round(+p.maoObraMontagem)>=1?Math.round(+p.maoObraMontagem):250;
  window.__maoObraMontagem=maoObra;
  document.querySelectorAll("[data-mao-obra]").forEach(function(el){el.textContent=moeda(maoObra)});
  premontOcultos={};var pre=p.preMontados||{};
  Object.keys(pre).forEach(function(k){if(pre[k]===false)premontOcultos[k]=true});
  renderServicos();renderCombos();renderPremontados();
  // anúncio no topo e notícia
  var an=cfg.anuncio||{},topo=$("anuncioTopo");
  var mostraAn=!!(an.ativo&&an.texto);topo.hidden=!mostraAn;
  var anLink=urlSegura(an.link);topo.innerHTML=mostraAn?(anLink?'<a href="'+esc(anLink)+'" target="_blank" rel="noopener noreferrer">'+esc(an.texto)+'</a>':esc(an.texto)):"";
  var no=cfg.noticia||{},card=$("noticiaCard");
  card.hidden=!(no.ativo&&(no.titulo||no.texto));
  $("noticiaTitulo").textContent=no.titulo||"";$("noticiaTexto").textContent=no.texto||"";
  $("noticiaData").textContent=no.data?new Date(no.data+"T12:00:00").toLocaleDateString("pt-BR"):"";
  // horários
  if(horariosValidos(cfg.horarios)&&!horariosLegados(cfg.horarios)){aplicarHorarios(cfg.horarios);
    try{localStorage.setItem("infotecef-horarios",JSON.stringify(cfg.horarios))}catch(e){}}
  else aplicarHorarios(null);
  // personalização
  $("heroTitulo").innerHTML=p.heroTitulo?esc(p.heroTitulo).replace(/\n/g,"<br>"):heroPadrao;
  $("heroTexto").textContent=p.heroTexto||leadPadrao;
  document.querySelectorAll("[data-cidades]").forEach(function(el){
    el.textContent=p.cidades?(el.dataset.padrao===el.dataset.padrao.toUpperCase()?p.cidades.toUpperCase():p.cidades):el.dataset.padrao});
  var dias=Math.round(+p.garantiaDias);
  document.querySelectorAll("[data-garantia]").forEach(function(el){el.textContent=dias>0?dias:el.dataset.padrao});
  if(p.cor&&!corLegada(p.cor)&&/^#[0-9a-fA-F]{6}$/.test(p.cor))document.documentElement.style.setProperty("--azul",p.cor);
  else document.documentElement.style.removeProperty("--azul");
  var links=p.links||{};
  document.querySelectorAll("[data-link]").forEach(function(el){
    el.href=urlSegura(links[el.dataset.link])||linksPadrao[el.dataset.link]});
  var secoes=p.secoes||{};
  (window.SECOES_ADMIN||[]).forEach(function(x){
    var id=x[0]==="depoimentos"?"avaliacoes":x[0];
    var el=document.getElementById(id),show=secoes[x[0]]!==false;
    if(el)el.style.display=show?"":"none";
    document.querySelectorAll('a[href="#'+id+'"]').forEach(function(a){
      if(a.closest("header,footer"))a.style.display=show?"":"none"})});
};
renderServicos();renderCombos();renderPremontados();renderOrcamento();
})();
