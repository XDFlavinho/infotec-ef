// Admin escondido em #admin: login Firebase, preços/promos/horários/personalização e moderação.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot, collection, query, orderBy, limit, updateDoc, deleteDoc }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const firebaseConfig=window.FIREBASE_CONFIG;
const app = initializeApp(firebaseConfig, "infotec-admin");
const auth = getAuth(app);
const db = getFirestore(app);
const configRef = doc(db, "site", "config");
const status = (msg, err) => { if (window.__adminStatus) window.__adminStatus(msg, err); };

let cfgAtual={}, promosDraft=[], precosDraft={}, extrasDraft=[], editExtraId=null;
const $id=id=>document.getElementById(id);
const escA=x=>String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const SECOES=window.SECOES_ADMIN;
const PREMONT=window.PREMONT_ADMIN;
function renderPersonalizaChecks(){
 const sb=$id("admSecoes");if(sb&&!sb.children.length)sb.innerHTML=SECOES.map(x=>'<label class="admin-check"><input type="checkbox" data-adm-secao="'+x[0]+'" checked> '+x[1]+"</label>").join("");
 const pb=$id("admPreMontados");if(pb&&!pb.children.length)pb.innerHTML=PREMONT.map(x=>'<label class="admin-check"><input type="checkbox" data-adm-pre="'+x[0]+'" checked> '+x[1]+"</label>").join("");
}
function applyPersonaliza(cfg){
 const p=(cfg&&cfg.personaliza)||{};
 const h1=document.querySelector(".hero h1");
 if(h1&&p.heroTitulo)h1.innerHTML=escA(p.heroTitulo).replace(/\n/g,"<br>");
 const lead=document.querySelector(".hero p.lead");
 if(lead&&p.heroTexto)lead.textContent=p.heroTexto;
 if(p.cidades){document.querySelectorAll("dd").forEach(d=>{if(/Franca/.test(d.textContent)&&/Patroc/.test(d.textContent))d.textContent=p.cidades;});
  document.querySelectorAll(".chip").forEach(c=>{if(/Franca e Patroc/.test(c.textContent))c.lastChild.textContent=p.cidades.replace("·","e");});}
 const dias=Math.round(+p.garantiaDias);
 if(dias>0){document.querySelectorAll("dd,.chip").forEach(d=>{if(/Garantia de 90 dias|90 dias na mão/.test(d.textContent))d.textContent=d.textContent.replace(/90 dias/,dias+" dias");});
  const big=document.querySelector("#garantia .big");if(big)big.textContent=dias+" dias";}
 const mo=Math.round(+p.maoObraMontagem);
 if(mo>=1){window.__maoObraMontagem=mo;
  document.querySelectorAll("#recomendacoes .price-big").forEach(e=>e.textContent="R$ "+mo);
  if(window.__montadorPrecos){window.__montadorPrecos.aplicar();window.__montadorPrecos.precosPreMontados();}}
 if(p.cor&&/^#[0-9a-fA-F]{6}$/.test(p.cor)){const r=document.documentElement.style;
  r.setProperty("--accent",p.cor);r.setProperty("--mid",p.cor);r.setProperty("--neon-azul",p.cor);}
 const links=p.links||{};
 if(window.LINKS){["instagram","telegram","facebook","tiktok"].forEach(k=>{if(links[k])window.LINKS[k]=links[k];});}
 document.querySelectorAll("footer nav a").forEach(a=>{
  const t=a.textContent.trim().toLowerCase();
  if(links[t])a.href=links[t];});
 const secoes=p.secoes||{};
 SECOES.forEach(x=>{const el=document.getElementById(x[0]);const show=secoes[x[0]]!==false;
  if(el)el.style.display=show?"":"none";
  document.querySelectorAll('a[href="#'+x[0]+'"]').forEach(a=>{if(a.closest("header,footer"))a.style.display=show?"":"none";});});
 const pre=p.preMontados||{};
 PREMONT.forEach(x=>{document.querySelectorAll('[data-config="'+x[0]+'"]').forEach(b=>{
  const card=b.closest("article");if(card)card.style.display=pre[x[0]]===false?"none":"";});});
}
function applyDisplay(cfg){
 const a=cfg.anuncio||{}, n=cfg.noticia||{};
 applyPersonaliza(cfg);
 const topo=$id("anuncioTopo");
 if(topo){const show=!!(a.ativo&&a.texto);topo.classList.toggle("show",show);
  topo.innerHTML=show?(a.link?'<a href="'+escA(a.link)+'" target="_blank" rel="noopener">'+escA(a.texto)+'</a>':escA(a.texto)):"";}
 const card=$id("noticiaCard");
 if(card){const show=!!(n.ativo&&(n.titulo||n.texto));card.classList.toggle("show",show);
  $id("noticiaTitulo").textContent=n.titulo||"";$id("noticiaTexto").textContent=n.texto||"";
  $id("noticiaData").textContent=n.data?new Date(n.data+"T12:00:00").toLocaleDateString("pt-BR"):"";}
}
function catalogo(){return window.__catalogoBase?window.__catalogoBase():[];}
function renderPromoSelect(){const sel=$id("admPromoItem");if(!sel)return;const atual=sel.value;
 sel.innerHTML=catalogo().map(x=>'<option value="'+escA(x.id)+'">'+escA(x.name)+" — R$ "+x.price+"</option>").join("");
 if(atual)sel.value=atual;}
function renderPromoLista(){const box=$id("admPromoLista");if(!box)return;
 box.innerHTML=promosDraft.length?promosDraft.map((p,i)=>'<div class="promo-row"><span>'+escA((catalogo().find(x=>x.id===p.item)||{}).name||p.item)+" — "+(p.tipo==="fixo"?"R$ "+p.valor:p.valor+"% off")+(p.validade?" até "+escA(p.validade):"")+(p.ativo===false?" (pausada)":"")+'</span><span class="row-actions"><button type="button" class="admin-btn ghost" data-promo-toggle="'+i+'">'+(p.ativo===false?"Ativar":"Pausar")+'</button><button type="button" class="admin-btn danger" data-promo-del="'+i+'">Apagar</button></span></div>').join(""):"<p>Nenhuma promoção cadastrada.</p>";
 box.querySelectorAll("[data-promo-toggle]").forEach(b=>b.onclick=()=>{const p=promosDraft[+b.dataset.promoToggle];p.ativo=p.ativo===false;renderPromoLista();});
 box.querySelectorAll("[data-promo-del]").forEach(b=>b.onclick=()=>{if(confirm("Apagar esta promoção?")){promosDraft.splice(+b.dataset.promoDel,1);renderPromoLista();}});}
function renderPrecoLista(){const box=$id("admPrecoLista");if(!box)return;const q=($id("admPrecoBusca").value||"").toLowerCase();
 box.innerHTML=catalogo().filter(x=>x.name.toLowerCase().includes(q)).map(x=>'<div class="price-row"><span>'+escA(x.name)+'<br><small>tabela R$ '+x.basePrice+'</small></span><input type="number" min="1" step="1" data-preco="'+escA(x.id)+'" value="'+(precosDraft[x.id]!=null?precosDraft[x.id]:"")+'" placeholder="'+x.basePrice+'" aria-label="Preço de '+escA(x.name)+'"></div>').join("");
 box.querySelectorAll("[data-preco]").forEach(inp=>inp.onchange=()=>{const v=Math.round(+inp.value);if(v>=1)precosDraft[inp.dataset.preco]=v;else delete precosDraft[inp.dataset.preco];renderPromoSelect();});}
function renderExtraLista(){const box=$id("admExtraLista");if(!box)return;
 box.innerHTML=extrasDraft.length?extrasDraft.map((x,i)=>'<div class="extra-row"><span>'+escA(x.nome)+" — R$ "+x.preco+'</span><span class="row-actions"><button type="button" class="admin-btn ghost" data-extra-edit="'+i+'">Editar</button><button type="button" class="admin-btn danger" data-extra-del="'+i+'">Apagar</button></span></div>').join(""):"<p>Nenhum serviço extra cadastrado.</p>";
 box.querySelectorAll("[data-extra-edit]").forEach(b=>b.onclick=()=>{const x=extrasDraft[+b.dataset.extraEdit];editExtraId=x.id;
  $id("admExtraNome").value=x.nome;$id("admExtraDesc").value=x.descricao||"";$id("admExtraPreco").value=x.preco;$id("admExtraCat").value=x.categoria||"sistema";$id("admExtraMO").checked=!!x.maoDeObra;});
 box.querySelectorAll("[data-extra-del]").forEach(b=>b.onclick=()=>{if(confirm("Apagar este serviço extra do site?")){extrasDraft.splice(+b.dataset.extraDel,1);renderExtraLista();}});}
function fillAdmin(cfg){
 if(!auth.currentUser)return;
 cfgAtual=cfg||{};
 const a=cfgAtual.anuncio||{},n=cfgAtual.noticia||{};
 $id("admAnuncioAtivo").checked=!!a.ativo;$id("admAnuncioTexto").value=a.texto||"";$id("admAnuncioLink").value=a.link||"";
 $id("admNoticiaAtivo").checked=!!n.ativo;$id("admNoticiaTitulo").value=n.titulo||"";$id("admNoticiaTexto").value=n.texto||"";$id("admNoticiaData").value=n.data||"";
 promosDraft=Array.isArray(cfgAtual.promos)?JSON.parse(JSON.stringify(cfgAtual.promos)):[];
 precosDraft=(cfgAtual.precos&&typeof cfgAtual.precos==="object")?{...cfgAtual.precos}:{};
 extrasDraft=Array.isArray(cfgAtual.servicos)?JSON.parse(JSON.stringify(cfgAtual.servicos)):[];
 renderPromoSelect();renderPromoLista();renderPrecoLista();renderExtraLista();
 renderPersonalizaChecks();
 const p=cfgAtual.personaliza||{},lk=p.links||{};
 $id("admHeroTitulo").value=p.heroTitulo||"";$id("admHeroTexto").value=p.heroTexto||"";
 $id("admCidades").value=p.cidades||"";$id("admGarantiaDias").value=p.garantiaDias||"";
 $id("admMaoObra").value=p.maoObraMontagem||"";if(p.cor)$id("admCor").value=p.cor;
 $id("admLinkInstagram").value=lk.instagram||"";$id("admLinkTelegram").value=lk.telegram||"";
 $id("admLinkFacebook").value=lk.facebook||"";$id("admLinkTiktok").value=lk.tiktok||"";
 $id("admLinkYoutube").value=lk.youtube||"";
 document.querySelectorAll("[data-adm-secao]").forEach(c=>c.checked=(p.secoes||{})[c.dataset.admSecao]!==false);
 document.querySelectorAll("[data-adm-pre]").forEach(c=>c.checked=(p.preMontados||{})[c.dataset.admPre]!==false);
}
function collectCfg(){
 const precos={};Object.keys(precosDraft).forEach(k=>{const v=Math.round(+precosDraft[k]);if(v>=1)precos[k]=v;});
 return {horarios:window.__lerHorariosAdmin(),anuncio:{ativo:$id("admAnuncioAtivo").checked,texto:$id("admAnuncioTexto").value.trim(),link:$id("admAnuncioLink").value.trim()},
 noticia:{ativo:$id("admNoticiaAtivo").checked,titulo:$id("admNoticiaTitulo").value.trim(),texto:$id("admNoticiaTexto").value.trim(),data:$id("admNoticiaData").value},
 promos:promosDraft,precos:precos,servicos:extrasDraft,
 personaliza:{heroTitulo:$id("admHeroTitulo").value.trim(),heroTexto:$id("admHeroTexto").value.trim(),
  cidades:$id("admCidades").value.trim(),garantiaDias:Math.round(+$id("admGarantiaDias").value)||"",
  maoObraMontagem:Math.round(+$id("admMaoObra").value)||"",cor:$id("admCor").value,
  links:{instagram:$id("admLinkInstagram").value.trim(),telegram:$id("admLinkTelegram").value.trim(),
   facebook:$id("admLinkFacebook").value.trim(),tiktok:$id("admLinkTiktok").value.trim(),youtube:$id("admLinkYoutube").value.trim()},
  secoes:Object.fromEntries(Array.from(document.querySelectorAll("[data-adm-secao]")).map(c=>[c.dataset.admSecao,c.checked])),
  preMontados:Object.fromEntries(Array.from(document.querySelectorAll("[data-adm-pre]")).map(c=>[c.dataset.admPre,c.checked]))},
 atualizadoEm:new Date().toISOString()};
}
function applyCfg(cfg){applyDisplay(cfg);if(window.__applyCatalogConfig)window.__applyCatalogConfig(cfg);
 if(cfg.horarios&&window.__horariosValidos(cfg.horarios))window.__applyHours(cfg.horarios);renderPromoSelect();}
$id("admPromoAdd").onclick=()=>{if(!auth.currentUser)return;const item=$id("admPromoItem").value,tipo=$id("admPromoTipo").value,valor=Math.round(+$id("admPromoValor").value);
 if(!item||!(valor>=1)){status("Escolhe o serviço e um valor de promoção válido.",true);return;}
 promosDraft=promosDraft.filter(p=>p.item!==item);
 promosDraft.push({item,tipo,valor,selo:$id("admPromoSelo").value.trim()||"Promoção",validade:$id("admPromoValidade").value,ativo:true});
 renderPromoLista();status("Promoção adicionada na prévia. Salva e publica pra valer pra todo mundo.");};
$id("admPrecoBusca").oninput=renderPrecoLista;
$id("admExtraAdd").onclick=()=>{if(!auth.currentUser)return;const nome=$id("admExtraNome").value.trim(),preco=Math.round(+$id("admExtraPreco").value);
 if(nome.length<3||!(preco>=1)){status("Preenche nome e preço do serviço.",true);return;}
 const id=editExtraId||("extra-"+nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""));
 const item={id,nome,descricao:$id("admExtraDesc").value.trim(),preco,categoria:$id("admExtraCat").value,maoDeObra:$id("admExtraMO").checked,extra:true};
 const ix=extrasDraft.findIndex(x=>x.id===id);if(ix>=0)extrasDraft[ix]=item;else extrasDraft.push(item);
 editExtraId=null;$id("admExtraNome").value="";$id("admExtraDesc").value="";$id("admExtraPreco").value="";$id("admExtraMO").checked=false;
 renderExtraLista();status("Serviço salvo na prévia. Salva e publica pra entrar no site.");};
async function salvarTudo(){
 if(!auth.currentUser){status("Entra no admin primeiro pra publicar pra todo mundo.",true);return;}
 const cfg=collectCfg();
 if(!window.__horariosValidos(cfg.horarios)){status("Confere os horários: fechamento depois da abertura.",true);return;}
 const btn=$id("admSalvarTudo");btn.disabled=true;
 try{await setDoc(configRef,cfg,{merge:true});applyCfg(cfg);fillAdmin(cfg);
  status("Tudo salvo e publicado! Horários, anúncio, notícia, promoções, preços e serviços já valem pra todo visitante.");
 }catch(e){status("Não deu pra salvar no Firebase. Confere login e regras de segurança/UID.",true);}
 finally{btn.disabled=!auth.currentUser;}
}
$id("admSalvarTudo").onclick=salvarTudo;
/* moderação de avaliações: só admin logado, com confirmação */
function renderAdminReviews(docs){
 const box=$id("admReviewsLista");if(!box)return;
 if(!auth.currentUser){box.innerHTML="";return;}
 if(!docs.length){box.innerHTML="<p>Nenhuma avaliação.</p>";return;}
 box.innerHTML=docs.map(d=>{const a=d.data();const oculta=a.oculta===true;
  return '<div class="extra-row"><span><b>'+escA(a.nome||"Cliente")+"</b> — "+escA(a.nota||0)+"★"+(oculta?" (oculta)":"")+"<br>"+escA(a.comentario||"")+'</span><span class="row-actions">'
  +'<button type="button" class="admin-btn ghost" data-review-hide="'+d.id+'" '+(auth.currentUser?"":"disabled")+">"+(oculta?"Mostrar":"Ocultar")+"</button>"
  +'<button type="button" class="admin-btn danger" data-review-del="'+d.id+'" '+(auth.currentUser?"":"disabled")+">Apagar</button></span></div>";}).join("")
  +(auth.currentUser?"":"<p>Entra no admin pra ocultar/apagar avaliação ofensiva ou spam.</p>");
 box.querySelectorAll("[data-review-hide]").forEach(b=>b.onclick=async()=>{
  if(!auth.currentUser){status("Só admin logado pode moderar avaliação.",true);return;}
  const d=docs.find(x=>x.id===b.dataset.reviewHide);const oculta=d.data().oculta===true;
  if(!confirm(oculta?"Mostrar esta avaliação de novo no site?":"Ocultar esta avaliação do site? Dá pra mostrar de novo depois."))return;
  try{await updateDoc(doc(db,"avaliacoes",d.id),{oculta:!oculta});status(oculta?"Avaliação mostrada de novo.":"Avaliação ocultada do site.");}
  catch(e){status("Não deu pra ocultar. A regra do Firebase precisa permitir update só pro seu UID de admin.",true);}});
 box.querySelectorAll("[data-review-del]").forEach(b=>b.onclick=async()=>{
  if(!auth.currentUser){status("Só admin logado pode apagar avaliação.",true);return;}
  const d=docs.find(x=>x.id===b.dataset.reviewDel);
  if(!confirm("Apagar DEFINITIVAMENTE a avaliação de "+(d.data().nome||"Cliente")+"? Isso não tem volta. Se for só spam/ofensa, prefere Ocultar."))return;
  try{await deleteDoc(doc(db,"avaliacoes",d.id));status("Avaliação apagada definitivamente.");}
  catch(e){status("Não deu pra apagar. A regra do Firebase precisa permitir delete só pro seu UID de admin.",true);}});
}
try{onSnapshot(query(collection(db,"avaliacoes"),orderBy("criadoEm","desc"),limit(50)),
 snap=>renderAdminReviews(snap.docs),
 ()=>{const box=$id("admReviewsLista");if(box)box.innerHTML="<p>Não deu pra carregar as avaliações pra moderação.</p>";});}catch(e){}

/* horarios publicados valem pra todo visitante; cache local cobre offline */
try {
  onSnapshot(configRef, (snap) => {
    const data = snap.exists() ? snap.data() : null;
    if (data) {
      if (window.__horariosValidos && window.__horariosValidos(data.horarios)) {
        try { localStorage.setItem("infotecef-horarios", JSON.stringify(data.horarios)); } catch(e) {}
      }
      applyCfg(data); cfgAtual=data; fillAdmin(data);
    }
  }, () => { /* sem leitura publica ainda: fica cache/padrao */ });
} catch(e) {}
const loginState = document.getElementById("adminLoginState");
const btnSalvar = document.getElementById("admSalvarFirebase");
const btnEntrar = document.getElementById("admEntrar");
const btnSair = document.getElementById("admSair");
onAuthStateChanged(auth, (user) => {
  const area=document.getElementById("adminArea"); if(area)area.hidden=!user;
  if (user) { if(cfgAtual&&Object.keys(cfgAtual).length)fillAdmin(cfgAtual);
    loginState.textContent = "Logado como " + (user.email || "admin") + ". Já pode salvar e publicar.";
    btnSalvar.disabled = false; document.getElementById("admSalvarTudo").disabled=false; btnSair.hidden = false; btnEntrar.hidden = true; document.querySelectorAll("[data-review-hide],[data-review-del]").forEach(b=>b.disabled=false);
  } else {
    loginState.textContent = "Você não está logado.";
    btnSalvar.disabled = true; document.getElementById("admSalvarTudo").disabled=true; btnSair.hidden = true; btnEntrar.hidden = false; document.querySelectorAll("[data-review-hide],[data-review-del]").forEach(b=>b.disabled=true);
  }
});
btnEntrar.addEventListener("click", async () => {
  const email = document.getElementById("admEmail").value.trim();
  const senha = document.getElementById("admSenha").value;
  if (!email || !senha) { status("Preenche e-mail e senha do admin.", true); return; }
  btnEntrar.disabled = true;
  try {
    await signInWithEmailAndPassword(auth, email, senha);
    document.getElementById("admSenha").value = "";
    status("Entrou! Agora muda os horários e toca em Salvar e publicar pra todo mundo.");
  } catch (err) {
    const code = (err && err.code) || "";
    if (code.includes("operation-not-allowed") || code.includes("configuration-not-found"))
      status("O login ainda não foi ativado no Firebase. Segue o passo a passo de ativação (uma vez só) e tenta de novo.", true);
    else if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found"))
      status("E-mail ou senha não conferem. Confere e tenta de novo — não manda a senha pra ninguém.", true);
    else
      status("Não deu pra entrar agora. Confere a internet e tenta de novo.", true);
  } finally { btnEntrar.disabled = false; }
});
btnSair.addEventListener("click", async () => {
  try { await signOut(auth); status("Saiu do admin."); } catch(e) { status("Não deu pra sair agora.", true); }
});
btnSalvar.addEventListener("click", salvarTudo);
