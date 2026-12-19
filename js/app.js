// Aplicação principal: serviços, busca/filtro, orçamento, combos, montador (UI), pedido, cookies, modais e reveal.
(function(){
"use strict";
var ICONS=window.ICONS;
function icon(name){
  return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[name]||ICONS.check)+'</svg>';
}

/* id, nome, descrição, preço, categoria, ícone, somente mão de obra, sufixo */
var SERVICES=window.SERVICES;
/* tempo estimado em minutos [mínimo, máximo] — confirmado no diagnóstico */
var TIMES=window.TIMES;
/* palavras que o cliente usa pra procurar cada serviço */
var KEYWORDS=window.KEYWORDS;
var byId={};
SERVICES.forEach(function(s){byId[s[0]]={id:s[0],name:s[1],desc:s[2],price:s[3],basePrice:s[3],cat:s[4],icon:s[5],labor:s[6],suffix:s[7],time:TIMES[s[0]]||[60,120],kw:KEYWORDS[s[0]]||""};});
function fmtMin(m){if(m<60)return m+" min";var h=m/60;return (h%1===0?h:h.toFixed(1).replace(".",","))+"h";}
function fmtRange(a,b){return a===b?fmtMin(a):fmtMin(a)+"–"+fmtMin(b);}
function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}

var selected={};
var qty={cameras:1};
var grid=document.getElementById("serviceGrid");
var sumList=document.getElementById("sumList");
var totalValue=document.getElementById("totalValue");
var dock=document.getElementById("dock");
var dockTotal=document.getElementById("dockTotal");
var dockCount=document.getElementById("dockCount");
var toast=document.getElementById("toast");
var toastTimer=null;

function money(v){return "R$ "+v.toLocaleString("pt-BR");}
function showToast(msg){
  toast.textContent=msg;toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){toast.classList.remove("show");},3400);
}

function renderServices(){
  grid.innerHTML=SERVICES.map(function(s){
    var sv=byId[s[0]];
    var tag=(sv.labor?'<span class="tag">somente mão de obra · peça à parte</span>':"")+(sv.promo?'<span class="promo-badge">'+sv.promo+'</span>':"");
    var suffix=sv.suffix?'<small>'+sv.suffix+' </small>':"";
    return '<article class="card glass" data-id="'+sv.id+'" data-cat="'+sv.cat+'" data-price="'+sv.price+'" data-search="'+norm(sv.name+" "+sv.desc+" "+sv.kw)+'">'
      +'<div class="icon">'+icon(sv.icon)+'</div>'
      +tag
      +'<h3>'+sv.name+'</h3><p>'+sv.desc+'</p>'
      +'<p class="prazo"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>Tempo estimado: '+fmtRange(sv.time[0],sv.time[1])+(sv.id==="cameras"?" por câmera":"")+'</p>'
      +'<div class="row"><span class="price">'+suffix+(sv.oldPrice?'<s>'+money(sv.oldPrice)+'</s> ':'')+money(sv.price)+'</span>'
      +'<button type="button" class="add" data-add="'+sv.id+'" aria-pressed="false" aria-label="Adicionar '+sv.name+' ao orçamento">Adicionar</button></div>'
      +'</article>';
  }).join("");
}

function totals(){
  var ids=Object.keys(selected);
  var sum=0,tMin=0,tMax=0;
  ids.forEach(function(id){
    var q=qty[id]||1;
    sum+=byId[id].price*q;
    tMin+=byId[id].time[0]*q;tMax+=byId[id].time[1]*q;
  });
  var diagFree=!!selected["diagnostico"]&&ids.length>1;
  if(diagFree)sum-=byId["diagnostico"].price;
  return {ids:ids,sum:sum,diagFree:diagFree,tMin:tMin,tMax:tMax};
}

function renderSummary(){
  var t=totals();
  if(!t.ids.length){
    sumList.innerHTML='<p class="sum-empty">Nenhum serviço escolhido ainda.<br>Adicione aqui em cima que ele aparece nesta lista.</p>';
  }else{
    sumList.innerHTML=t.ids.map(function(id){
      var sv=byId[id];
      var free=id==="diagnostico"&&t.diagFree;
      var note=sv.labor?"somente mão de obra":(free?"abatido, você fechou o serviço":"");
      var q=qty[id]||1;
      var qtyHtml=id==="cameras"?'<span class="qty"><button type="button" data-qty="-1" aria-label="Diminuir quantidade de câmeras">−</button><b aria-label="Quantidade">'+q+'</b><button type="button" data-qty="1" aria-label="Aumentar quantidade de câmeras">+</button></span>':"";
      return '<div class="sum-item"><div class="nm">'+sv.name+(note?'<small>'+note+'</small>':"")+'</div>'
        +qtyHtml
        +'<span class="vl'+(free?" free":"")+'">'+(free?"grátis":money(sv.price*q))+'</span>'
        +'<button type="button" class="rm" data-remove="'+id+'" aria-label="Remover '+sv.name+'">×</button></div>';
    }).join("");
  }
  totalValue.textContent=money(t.sum);
  var prazoRow=document.getElementById("prazoRow");
  prazoRow.hidden=!t.ids.length;
  if(t.ids.length)document.getElementById("prazoValue").textContent=fmtRange(t.tMin,t.tMax)+" (confirmado no diagnóstico)";
  renderComboHint();
  dockTotal.textContent=money(t.sum);
  dockCount.textContent=t.ids.length+(t.ids.length===1?" serviço":" serviços");
  dock.classList.toggle("show",t.ids.length>0);
  if(typeof banner!=="undefined"&&banner)banner.style.bottom=t.ids.length?"104px":"";
  dock.setAttribute("aria-hidden",t.ids.length?"false":"true");
  document.getElementById("svcErr").classList.remove("show");
  saveDraft();
}

var COMBO_PARTS=window.COMBO_PARTS;
function renderComboHint(){
  var hint=document.getElementById("comboHint");
  if(!hint)return;
  for(var i=0;i<COMBO_PARTS.length;i++){
    var c=COMBO_PARTS[i];
    if(selected[c.combo])continue;
    if(c.parts.every(function(id){return selected[id];})){
      var avulso=c.parts.reduce(function(s,id){return s+byId[id].price;},0);
      var economia=avulso-byId[c.combo].price;
      if(economia>0){
        hint.innerHTML="Você escolheu os serviços do <strong>"+byId[c.combo].name+"</strong>. Trocando pelo combo, sai "+money(byId[c.combo].price)+" em vez de "+money(avulso)+" — <strong>economia de "+money(economia)+"</strong>."
          +'<button type="button" class="btn btn-green" data-swap-combo="'+c.combo+'">Trocar pelo '+byId[c.combo].name+'</button>';
        hint.classList.add("show");
        return;
      }
    }
  }
  hint.classList.remove("show");hint.innerHTML="";
}
document.getElementById("comboHint").addEventListener("click",function(e){
  var btn=e.target.closest("[data-swap-combo]");
  if(!btn)return;
  var c=COMBO_PARTS.filter(function(x){return x.combo===btn.getAttribute("data-swap-combo");})[0];
  c.parts.forEach(function(id){if(selected[id])toggleService(id);});
  if(!selected[c.combo])toggleService(c.combo);
  showToast("Pronto! Trocado pelo "+byId[c.combo].name+".");
});
document.querySelectorAll("[data-add-combo]").forEach(function(btn){
  btn.addEventListener("click",function(){
    var id=btn.getAttribute("data-add-combo");
    if(!selected[id])toggleService(id);
    showToast(byId[id].name+" no orçamento. Veja o total aqui embaixo.");
    document.getElementById("orcamento").scrollIntoView({behavior:"smooth"});
  });
});

function toggleService(id){
  if(selected[id])delete selected[id];else selected[id]=true;
  var card=grid.querySelector('[data-id="'+id+'"]');
  if(card){
    card.classList.toggle("selected",!!selected[id]);
    var btn=card.querySelector(".add");
    btn.textContent=selected[id]?"Adicionado ✓":"Adicionar";
    btn.setAttribute("aria-pressed",selected[id]?"true":"false");
  }
  renderSummary();
}

grid.addEventListener("click",function(e){
  var btn=e.target.closest("[data-add]");
  if(btn)toggleService(btn.getAttribute("data-add"));
});
sumList.addEventListener("click",function(e){
  var q=e.target.closest("[data-qty]");
  if(q){
    qty.cameras=Math.min(20,Math.max(1,(qty.cameras||1)+parseInt(q.getAttribute("data-qty"),10)));
    renderSummary();
    return;
  }
  var btn=e.target.closest("[data-remove]");
  if(btn)toggleService(btn.getAttribute("data-remove"));
});

var activeCat="todos";
function applyFilter(){
  var q=norm(document.getElementById("busca").value.trim());
  var visible=0;
  grid.querySelectorAll(".card").forEach(function(card){
    var ok=(activeCat==="todos"||card.getAttribute("data-cat")===activeCat)
      &&(!q||card.getAttribute("data-search").indexOf(q)>-1);
    card.classList.toggle("hidden",!ok);
    if(ok)visible++;
  });
  document.getElementById("resultCount").textContent=q||activeCat!=="todos"
    ?visible+(visible===1?" serviço encontrado":" serviços encontrados"):"";
  document.getElementById("emptyState").classList.toggle("show",visible===0);
  document.getElementById("searchBox").classList.toggle("has-q",!!q);
}
document.querySelectorAll(".filter").forEach(function(f){
  f.addEventListener("click",function(){
    document.querySelectorAll(".filter").forEach(function(x){x.classList.remove("on");x.setAttribute("aria-pressed","false");});
    f.classList.add("on");f.setAttribute("aria-pressed","true");
    activeCat=f.getAttribute("data-filter");
    applyFilter();
  });
});
document.getElementById("busca").addEventListener("input",applyFilter);
function resetSearch(){
  document.getElementById("busca").value="";
  activeCat="todos";
  document.querySelectorAll(".filter").forEach(function(x){
    var on=x.getAttribute("data-filter")==="todos";
    x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false");
  });
  applyFilter();
}
document.getElementById("clearSearch").addEventListener("click",function(){
  document.getElementById("busca").value="";applyFilter();document.getElementById("busca").focus();
});
document.getElementById("resetSearch").addEventListener("click",resetSearch);
document.getElementById("ordenar").addEventListener("change",function(){
  var mode=this.value;
  var cards=Array.prototype.slice.call(grid.querySelectorAll(".card"));
  var order={};SERVICES.forEach(function(s,i){order[s[0]]=i;});
  cards.sort(function(a,b){
    if(mode==="menor")return (+a.getAttribute("data-price"))-(+b.getAttribute("data-price"));
    if(mode==="maior")return (+b.getAttribute("data-price"))-(+a.getAttribute("data-price"));
    if(mode==="nome")return byId[a.getAttribute("data-id")].name.localeCompare(byId[b.getAttribute("data-id")].name,"pt-BR");
    return order[a.getAttribute("data-id")]-order[b.getAttribute("data-id")];
  });
  cards.forEach(function(c){grid.appendChild(c);});
});

/* rascunho salvo no aparelho */
var FIELDS=["nome","cidade","bairro","endereco","horario","obs"];
function saveDraft(){
  try{
    var data={selected:Object.keys(selected),qty:qty};
    FIELDS.forEach(function(id){data[id]=document.getElementById(id).value;});
    ["atendimento","pagamento"].forEach(function(name){
      var r=document.querySelector('input[name="'+name+'"]:checked');
      data[name]=r?r.value:"";
    });
    localStorage.setItem("infotecef-pedido",JSON.stringify(data));
  }catch(e){}
}
function loadDraft(){
  try{
    var raw=localStorage.getItem("infotecef-pedido");
    if(!raw)return;
    var data=JSON.parse(raw);
    (data.selected||[]).forEach(function(id){if(byId[id])selected[id]=true;});
    if(data.qty&&data.qty.cameras)qty.cameras=Math.min(20,Math.max(1,data.qty.cameras));
    FIELDS.forEach(function(id){if(data[id])document.getElementById(id).value=data[id];});
    ["atendimento","pagamento"].forEach(function(name){
      if(!data[name])return;
      document.querySelectorAll('input[name="'+name+'"]').forEach(function(r){r.checked=r.value===data[name];});
    });
    Object.keys(selected).forEach(function(id){
      var card=grid.querySelector('[data-id="'+id+'"]');
      if(card){card.classList.add("selected");var b=card.querySelector(".add");b.textContent="Adicionado ✓";b.setAttribute("aria-pressed","true");}
    });
  }catch(e){}
}
document.getElementById("quoteForm").addEventListener("input",saveDraft);
document.getElementById("quoteForm").addEventListener("change",saveDraft);


function escHtml(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
window.__catalogoBase=function(){return SERVICES.map(function(s){return {id:s[0],name:s[1],basePrice:byId[s[0]].basePrice,price:byId[s[0]].price};});};
window.__applyCatalogConfig=function(cfg){
 cfg=cfg||{};
 var extras=Array.isArray(cfg.servicos)?cfg.servicos:[];
 extras.forEach(function(x){
  if(!x||!x.id||!x.nome)return;
  var price=Math.max(1,Math.round(+x.preco||0)); if(!price)return;
  if(!byId[x.id]){SERVICES.push([x.id,x.nome,x.descricao||"",price,x.categoria||"sistema","check",!!x.maoDeObra,""]);byId[x.id]={id:x.id,name:x.nome,desc:x.descricao||"",price:price,basePrice:price,cat:x.categoria||"sistema",icon:"check",labor:!!x.maoDeObra,suffix:"",time:[60,120],kw:x.nome};}
  else if(x.extra){byId[x.id].name=x.nome;byId[x.id].desc=x.descricao||"";byId[x.id].basePrice=price;byId[x.id].cat=x.categoria||"sistema";byId[x.id].labor=!!x.maoDeObra;}
  byId[x.id].extra=true;
 });
 var precos=(cfg.precos&&typeof cfg.precos==="object")?cfg.precos:{};
 var promos=Array.isArray(cfg.promos)?cfg.promos:[];
 var hoje=new Date().toISOString().slice(0,10);
 SERVICES.forEach(function(s){var sv=byId[s[0]];sv.price=precos[sv.id]>0?Math.round(precos[sv.id]):sv.basePrice;sv.oldPrice=0;sv.promo="";
  promos.forEach(function(p){if(p&&p.ativo!==false&&p.item===sv.id&&(!p.validade||p.validade>=hoje)){
   var novo=p.tipo==="fixo"?Math.round(+p.valor):Math.round(sv.price*(1-(+p.valor||0)/100));
   if(novo>=1&&novo<sv.price){sv.oldPrice=sv.price;sv.price=novo;sv.promo=p.selo||"Promoção";}
  }});});
 renderServices();applyFilter();renderSummary();
 Object.keys(selected).forEach(function(id){var card=grid.querySelector('[data-id="'+id+'"]');if(card){card.classList.add("selected");var b=card.querySelector(".add");if(b){b.textContent="Adicionado ✓";b.setAttribute("aria-pressed","true");}}});
};
/* montador peça por peça */
var CONFIGS_PC=window.CONFIGS_PC;
window.CONFIGS_PC=CONFIGS_PC;
function montadorItens(){var labels=["Processador","Placa-mãe","Memória","Armazenamento","Placa de vídeo","Fonte","Gabinete","Cooler"];var out=[];
 document.querySelectorAll("[data-piece]").forEach(function(sel){if(sel.value)out.push(labels[+sel.dataset.piece]+": "+sel.value);});return out;}
function renderMontador(){var itens=montadorItens();var el=document.getElementById("montadorResumo");
 if(el)el.innerHTML=itens.length?"<ul>"+itens.map(function(x){return "<li>"+escHtml(x)+"</li>";}).join("")+"</ul><p>Peças à parte, valor a combinar. Mão de obra de montagem a partir de R$ 200.</p>":"Nenhuma peça escolhida ainda.";
 try{localStorage.setItem("infotecef-montador",JSON.stringify(Array.from(document.querySelectorAll("[data-piece]")).map(function(x){return x.value;})));}catch(e){}}
window.__montadorTexto=function(){var i=montadorItens();if(!i.length)return[];var op=document.querySelector("input[name=montadorCompra]:checked");var compra=op&&op.value==="links"?"Opção 2: manda os links das peças com o melhor valor que você encontrar, eu compro direto na loja e você só monta, cobrando só a mão de obra.":"Opção 1: passa o valor total das peças + montagem. Eu pago/garanto o valor antes, aí você compra as peças e monta o PC para mim.";return ["","Montagem peça por peça:"].concat(i.map(function(x){return "• "+x;})).concat([compra]);};document.querySelectorAll("input[name=montadorCompra]").forEach(function(r){r.addEventListener("change",function(){try{localStorage.setItem("infotecef-montador-compra",r.value);}catch(e){}});});try{var compraSalva=localStorage.getItem("infotecef-montador-compra");if(compraSalva){var radioCompra=document.querySelector("input[name=montadorCompra][value=\""+compraSalva+"\"]");if(radioCompra)radioCompra.checked=true;}}catch(e){}
document.querySelectorAll("[data-piece]").forEach(function(sel){sel.addEventListener("change",renderMontador);});
try{var salvo=JSON.parse(localStorage.getItem("infotecef-montador")||"[]");document.querySelectorAll("[data-piece]").forEach(function(sel,i){if(salvo[i])sel.value=salvo[i];});}catch(e){}
renderMontador();
document.querySelectorAll("[data-config]").forEach(function(btn){btn.addEventListener("click",function(){var cfg=CONFIGS_PC[btn.dataset.config];if(!cfg)return;
 document.querySelectorAll("[data-piece]").forEach(function(sel,i){sel.value=cfg[i]||"";});renderMontador();
 document.getElementById("montar").scrollIntoView({behavior:"smooth"});showToast("Config encaixada no montador peça por peça.");});});
var mAdd=document.getElementById("montadorAdd");if(mAdd)mAdd.addEventListener("click",function(){if(!selected["montagem"])toggleService("montagem");document.getElementById("orcamento").scrollIntoView({behavior:"smooth"});});
var mLimpar=document.getElementById("montadorLimpar");if(mLimpar)mLimpar.addEventListener("click",function(){document.querySelectorAll("[data-piece]").forEach(function(x){x.value="";});renderMontador();});

/* mensagem do pedido */
function radioValue(name){
  var r=document.querySelector('input[name="'+name+'"]:checked');
  return r?r.value:"";
}
function buildMessage(){
  var t=totals();
  var nome=document.getElementById("nome").value.trim();
  var cidade=document.getElementById("cidade").value;
  var bairro=document.getElementById("bairro").value.trim();
  var endereco=document.getElementById("endereco").value.trim();
  var obs=document.getElementById("obs").value.trim();
  var lines=[];
  lines.push("Olá! Vim pelo site da InfoTec EF e quero um orçamento.");
  lines.push("");
  lines.push("Nome: "+nome);
  lines.push("Serviços:");
  t.ids.forEach(function(id){
    var sv=byId[id];
    var free=id==="diagnostico"&&t.diagFree;
    var q=qty[id]||1;
    lines.push("• "+sv.name+(q>1?" (x"+q+")":"")+(sv.labor?" (somente mão de obra)":"")+" — "+(free?"grátis (abatido)":money(sv.price*q)));
  });
  lines.push("Total estimado: "+money(t.sum));
  if(window.__montadorTexto)lines=lines.concat(window.__montadorTexto());
  lines.push("Tempo estimado: "+fmtRange(t.tMin,t.tMax)+" (confirmado no diagnóstico)");
  lines.push("");
  lines.push("Cidade: "+cidade+(bairro?" — bairro "+bairro:""));
  if(endereco)lines.push("Endereço: "+endereco);
  lines.push("Atendimento: "+radioValue("atendimento"));
  lines.push("Pagamento: "+radioValue("pagamento"));
  lines.push("Melhor horário: "+document.getElementById("horario").value);
  if(obs){lines.push("");lines.push("O que está acontecendo: "+obs);}
  return lines.join("\n");
}
function validate(){
  var t=totals();
  var nomeEl=document.getElementById("nome");
  var ok=true;
  if(!t.ids.length){
    document.getElementById("svcErr").classList.add("show");
    document.getElementById("servicos").scrollIntoView({behavior:"smooth"});
    ok=false;
  }
  if(nomeEl.value.trim().length<2){
    nomeEl.classList.add("err");nomeEl.setAttribute("aria-invalid","true");
    document.getElementById("nomeErr").classList.add("show");
    if(ok){nomeEl.focus();nomeEl.scrollIntoView({behavior:"smooth",block:"center"});}
    ok=false;
  }
  var endEl=document.getElementById("endereco");
  var precisaEndereco=radioValue("atendimento")!=="Levo até o técnico";
  if(precisaEndereco&&endEl.value.trim().length<5){
    endEl.classList.add("err");endEl.setAttribute("aria-invalid","true");
    document.getElementById("enderecoErr").classList.add("show");
    if(ok){endEl.focus();endEl.scrollIntoView({behavior:"smooth",block:"center"});}
    ok=false;
  }
  return ok;
}
document.getElementById("nome").addEventListener("input",function(){
  this.classList.remove("err");this.removeAttribute("aria-invalid");
  document.getElementById("nomeErr").classList.remove("show");
});
document.getElementById("endereco").addEventListener("input",function(){
  this.classList.remove("err");this.removeAttribute("aria-invalid");
  document.getElementById("enderecoErr").classList.remove("show");
});
document.getElementById("cidade").addEventListener("change",function(){
  document.getElementById("cityNote").classList.toggle("show",this.value==="Outra cidade");
});
document.getElementById("obs").addEventListener("input",function(){
  document.getElementById("obsCount").textContent=this.value.length;
});
function copyText(text){
  if(navigator.clipboard&&navigator.clipboard.writeText){
    return navigator.clipboard.writeText(text);
  }
  return new Promise(function(resolve,reject){
    var ta=document.createElement("textarea");
    ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.focus();ta.select();
    try{document.execCommand("copy");resolve();}catch(e){reject(e);}
    document.body.removeChild(ta);
  });
}
var LINKS={
  whatsapp:"https://wa.me/5516994335780",
  telegram:"https://t.me/xdflavi0",
  instagram:"https://ig.me/m/_xd_flavio_",
  facebook:"https://www.facebook.com/profile.php?id=61594462633504",
  tiktok:"https://www.tiktok.com/@xdflavio"
};
var NAMES={whatsapp:"WhatsApp",telegram:"Telegram",instagram:"Instagram",facebook:"Facebook",tiktok:"TikTok"};
document.querySelectorAll("[data-send]").forEach(function(btn){
  btn.addEventListener("click",function(){
    if(!validate())return;
    var rede=btn.getAttribute("data-send");
    if(rede==="whatsapp"){
      /* WhatsApp aceita o pedido já preenchido no link: é só enviar na conversa */
      showToast("Abrindo o WhatsApp com o pedido prontinho — é só enviar.");
      window.open(LINKS.whatsapp+"?text="+encodeURIComponent(buildMessage()),"_blank","noopener");
      return;
    }
    copyText(buildMessage()).then(function(){
      showToast("Pedido copiado! É só colar na conversa do "+NAMES[rede]+".");
    }).catch(function(){
      showToast("Não consegui copiar automaticamente. Use o botão “Só copiar o pedido”.");
    });
    window.open(LINKS[rede],"_blank","noopener");
  });
});
document.getElementById("copyBtn").addEventListener("click",function(){
  if(!validate())return;
  copyText(buildMessage()).then(function(){
    showToast("Pedido copiado! Cole onde quiser enviar.");
  }).catch(function(){
    showToast("Não consegui copiar. Tenta de novo, por favor.");
  });
});

/* compartilhar, imprimir, baixar, limpar */
function receiptText(){
  var d=new Date();
  return "InfoTec EF — Orçamento\nGerado em "+d.toLocaleDateString("pt-BR")+" às "
    +d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})+"\n\n"+buildMessage()
    +"\n\nAtendimento em Franca e Patrocínio Paulista: "+(window.__horariosResumo||"seg a sex 17h às 22h, sáb 13h às 20h, dom 8h às 18h")+". "
    +"\nValor final confirmado no diagnóstico. Peças, quando necessárias, são à parte.";
}
document.getElementById("shareBtn").addEventListener("click",function(){
  if(!validate())return;
  var text=receiptText();
  if(navigator.share){
    navigator.share({title:"Orçamento InfoTec EF",text:text}).catch(function(){});
  }else{
    copyText(text).then(function(){showToast("Orçamento copiado! Cole onde quiser compartilhar.");})
      .catch(function(){showToast("Não consegui copiar. Tenta de novo, por favor.");});
  }
});
function fillPrint(){
  var esc=function(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;");};
  document.getElementById("printArea").innerHTML="<h1>InfoTec EF</h1><p>Informática em Franca e Patrocínio Paulista</p><pre>"
    +esc(receiptText())+'</pre><p class="foot-print">© '+new Date().getFullYear()
    +" InfoTec EF. Orçamento estimado, sem compromisso. Valor final confirmado no diagnóstico.</p>";
}
document.getElementById("printBtn").addEventListener("click",function(){
  if(!validate())return;
  fillPrint();window.print();
});
window.addEventListener("beforeprint",function(){if(totals().ids.length)fillPrint();});
document.getElementById("downloadBtn").addEventListener("click",function(){
  if(!validate())return;
  var blob=new Blob([receiptText()],{type:"text/plain;charset=utf-8"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download="orcamento-infotecef.txt";
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
  showToast("Orçamento baixado em texto.");
});
document.getElementById("copyLinkBtn").addEventListener("click",function(){
  copyText(location.href).then(function(){showToast("Link do site copiado!");})
    .catch(function(){showToast("Não consegui copiar o link.");});
});
document.getElementById("clearBtn").addEventListener("click",function(){
  if(!confirm("Limpar o pedido inteiro e começar de novo?"))return;
  Object.keys(selected).forEach(function(id){toggleService(id);});
  qty.cameras=1;
  ["nome","bairro","endereco","obs"].forEach(function(id){document.getElementById(id).value="";});
  document.getElementById("obsCount").textContent="0";
  try{localStorage.removeItem("infotecef-pedido");}catch(e){}
  renderSummary();
  showToast("Pedido limpo. Pode começar de novo.");
});

/* tema padrao escuro; respeita escolha salva (claro como alternativa) */
try{document.documentElement.setAttribute("data-theme",localStorage.getItem("infotecef-tema")==="light"?"light":"dark");}catch(e){document.documentElement.setAttribute("data-theme","dark");}

/* site se montando ao navegar: revela em cascata conforme rola */
(function(){
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var groups=[
    [".hero > div,.hero-side,.chips .chip,.sec-head",""],
    [".art-tile,.card,.combo,.step,.ba-card,.trust,.panel,.summary,.reviews-summary,.review-form,.reviews-list-wrap,.google-reviews,.faq details,.foot .glass",""],
    [".filters,.toolbar","r-left"]
  ];
  var seen=[];
  groups.forEach(function(g){
    document.querySelectorAll(g[0]).forEach(function(el){
      if(seen.indexOf(el)>-1)return; seen.push(el);
      el.classList.add("reveal"); if(g[1])el.classList.add(g[1]);
    });
  });
  document.querySelectorAll(".reveal").forEach(function(el){
    if(seen.indexOf(el)===-1)seen.push(el);
    var sibs=el.parentElement?Array.prototype.filter.call(el.parentElement.children,function(c){return c.classList&&c.classList.contains("reveal");}):[el];
    var idx=Math.max(0,sibs.indexOf(el));
    el.style.setProperty("--d",Math.min(idx,7)*85+"ms");
    if(!el.classList.contains("r-left")&&idx%3===1)el.classList.add("r-left");
    else if(idx%3===2)el.classList.add("r-right");
  });
  if(reduce||!("IntersectionObserver" in window)){
    seen.forEach(function(el){el.classList.add("in");});
    return;
  }
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      /* repete toda vez: entra caindo/aparecendo e sai ao rolar pra fora, nos dois sentidos */
      en.target.classList.toggle("in",en.isIntersecting);
    });
  },{threshold:.08,rootMargin:"0px 0px -4% 0px"});
  seen.forEach(function(el){io.observe(el);});
  /* rede de segurança: nada fica invisível */
  setTimeout(function(){seen.forEach(function(el){if(el.getBoundingClientRect().top<window.innerHeight)el.classList.add("in");});},4000);
})();
var toTop=document.getElementById("toTop");
window.addEventListener("scroll",function(){
  toTop.classList.toggle("show",window.scrollY>900);
},{passive:true});
toTop.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});
var floatQuote=document.getElementById("floatQuote"),quoteSec=document.getElementById("orcamento");
if(floatQuote&&quoteSec&&"IntersectionObserver" in window){
  new IntersectionObserver(function(en){floatQuote.classList.toggle("hide",en[0].isIntersecting);},{threshold:.08}).observe(quoteSec);
}

/* status do dia: atualizado por __applyHours (horarios do admin) */

/* cookies necessários */
var banner=document.getElementById("cookieBanner");
try{
  if(!localStorage.getItem("infotecef-cookies"))banner.classList.add("show");
}catch(e){banner.classList.add("show");}
document.getElementById("cookieOk").addEventListener("click",function(){
  try{localStorage.setItem("infotecef-cookies","ok");}catch(e){}
  banner.classList.remove("show");
});

/* modais */
document.querySelectorAll("[data-open]").forEach(function(btn){
  btn.addEventListener("click",function(){
    var d=document.getElementById(btn.getAttribute("data-open"));
    if(d&&d.showModal)d.showModal();
  });
});
document.querySelectorAll("dialog").forEach(function(d){
  d.querySelectorAll("[data-close]").forEach(function(b){
    b.addEventListener("click",function(){d.close();});
  });
  d.addEventListener("click",function(e){if(e.target===d)d.close();});
});

var year=new Date().getFullYear();
document.getElementById("year").textContent=year;
document.querySelectorAll(".year").forEach(function(el){el.textContent=year;});

renderServices();
loadDraft();
document.getElementById("obsCount").textContent=document.getElementById("obs").value.length;
document.getElementById("cityNote").classList.toggle("show",document.getElementById("cidade").value==="Outra cidade");
renderSummary();
})();
