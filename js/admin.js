// Admin escondido em #admin: deslogado só aparece o login. Painel só após Firebase confirmar.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, collection, query, orderBy, limit, getDocs, doc, setDoc, deleteDoc, updateDoc, onSnapshot }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const app=initializeApp(window.FIREBASE_CONFIG,"infotec-admin");
const auth=getAuth(app), db=getFirestore(app);
const $=id=>document.getElementById(id);
const esc=x=>String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
function mostrarAdmin(){ $("admin").hidden = location.hash!=="#admin"; }
addEventListener("hashchange",mostrarAdmin); mostrarAdmin();
function status(msg,ok){const s=$("adminStatus");s.textContent=msg;s.className="review-status "+(ok?"ok":"err")}
const ADMINS=["flavincxzxxc@gmail.com","z270gaming8@gmail.com"];
// Papel de admin: só os e-mails do dono. Conta de cliente comum NUNCA abre o painel,
// mesmo logada no site — e toda escrita abaixo confere de novo (não só esconder a tela).
const ehAdmin=u=>!!u&&ADMINS.includes((u.email||"").toLowerCase());
let falhasLogin=0;
$("adminLogin").addEventListener("submit",async e=>{
  e.preventDefault();
  const btn=e.target.querySelector("button[type=submit],button");if(btn)btn.disabled=true;
  try{const cred=await signInWithEmailAndPassword(auth,$("adminEmail").value.trim().slice(0,120),$("adminSenha").value);
    falhasLogin=0;
    // "Entrou." só pro dono que realmente abre o painel. Conta comum é
    // recusada aqui também (não só no onAuthStateChanged), senão esta
    // mensagem de sucesso sobrescrevia o aviso de recusa.
    if(ehAdmin(cred.user)){status("Entrou.",true)}
    else{status("Este login não é o do dono. Admin fechado.",false);await signOut(auth)}}
  catch(err){falhasLogin++;const espera=Math.min(30,falhasLogin*falhasLogin*2);
    status("Login não aceito. Confere e-mail e senha."+(espera>2?" Espera "+espera+"s pra tentar de novo.":""),false);
    await new Promise(r=>setTimeout(r,espera*1000))}
  if(btn)btn.disabled=false;
});
$("adminSair").addEventListener("click",()=>signOut(auth));
onAuthStateChanged(auth,user=>{
  const ok=ehAdmin(user);
  $("adminLogin").hidden=ok;
  $("adminPainel").hidden=!ok;
  if(user&&!ok){status("Este login não é o do dono. Admin fechado.",false);signOut(auth)}
  if(ok){carregarMetricas();carregarAvaliacoes();}
});
function diasAtras(n){const d=new Date(new Date().toLocaleDateString("sv-SE",{timeZone:"America/Sao_Paulo"})+"T12:00:00");
  d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)}
async function carregarMetricas(){
  try{
    const snap=await getDocs(query(collection(db,"metricas"),orderBy("criadoEm","desc"),limit(3000)));
    const evs=[];snap.forEach(d=>evs.push(d.data()));
    const desde7=diasAtras(6),desde30=diasAtras(29);
    const conta=(tipo,desde)=>evs.filter(e=>e.tipo===tipo&&e.dia>=desde).length;
    const unicos=desde=>new Set(evs.filter(e=>e.tipo==="visita"&&e.dia>=desde).map(e=>e.anon)).size;
    const cards=[["Visitas hoje",conta("visita",diasAtras(0))],["Visitas 7 dias",conta("visita",desde7)],
      ["Visitas 30 dias",conta("visita",desde30)],["Visitantes únicos 30d",unicos(desde30)],
      ["Cliques WhatsApp 30d",conta("whatsapp",desde30)],["Orçamentos enviados 30d",conta("orcamento",desde30)]];
    $("metResumo").innerHTML=cards.map(c=>'<article class="item"><h3>'+c[1]+'</h3><p>'+c[0]+'</p></article>').join("");
    const dias=[];for(let d=13;d>=0;d--)dias.push(diasAtras(d));
    const vals=dias.map(dia=>evs.filter(e=>e.tipo==="visita"&&e.dia===dia).length);
    const max=Math.max(1,...vals);
    $("metGrafico").innerHTML=dias.map((dia,i)=>'<div class="met-col" title="'+dia+": "+vals[i]+' visitas"><i style="height:'+Math.max(3,Math.round(vals[i]/max*100))+'%"></i></div>').join("");
    const top=(tipo,campo)=>{const m={};evs.filter(e=>e.tipo===tipo&&e.dia>=desde30)
      .forEach(e=>{const k=e[campo]||"—";m[k]=(m[k]||0)+1});
      return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6)};
    const lista=(el,pares)=>{const mx=pares.length?pares[0][1]:1;
      $(el).innerHTML=pares.length?pares.map(p=>'<div class="met-row"><span>'+esc(p[0])+'</span><span class="met-bar"><i style="width:'+Math.max(4,Math.round(p[1]/mx*100))+'%"></i></span><b>'+p[1]+'</b></div>').join("")
      :'<p class="nota">Ainda sem dados.</p>'};
    lista("metOrigem",top("visita","origem"));
    lista("metSecoes",top("secao","detalhe"));
    lista("metServicos",top("servico","detalhe"));
  }catch(e){$("metResumo").innerHTML='<p class="nota">Não consegui ler as métricas: '+esc(e.message)+'</p>'}
}
async function carregarAvaliacoes(){
  try{
    const snap=await getDocs(query(collection(db,"avaliacoes"),orderBy("criadoEm","desc"),limit(30)));
    const itens=[];snap.forEach(d=>itens.push({id:d.id,...d.data()}));
    $("admAvaliacoes").innerHTML=itens.length?itens.map(a=>
      '<div class="linha-item"><span><strong>'+esc(a.nome)+'</strong> ('+(a.nota||0)+'★) '+esc(a.comentario)+'</span>'+
      '<span class="adm-acoes"><button class="remover" type="button" data-ocultar-av="'+a.id+'">'+(a.oculta?"Mostrar":"Ocultar")+'</button>'+
      '<button class="remover" type="button" data-apagar-av="'+a.id+'">Apagar</button></span></div>').join("")
      :'<p class="nota">Nenhuma avaliação.</p>';
    $("admAvaliacoes").querySelectorAll("[data-ocultar-av]").forEach(b=>b.onclick=async()=>{
      if(!ehAdmin(auth.currentUser))return;
      const item=itens.find(x=>x.id===b.dataset.ocultarAv);
      await updateDoc(doc(db,"avaliacoes",b.dataset.ocultarAv),{oculta:!item.oculta});carregarAvaliacoes();
    });
    $("admAvaliacoes").querySelectorAll("[data-apagar-av]").forEach(b=>b.addEventListener("click",async()=>{
      if(!ehAdmin(auth.currentUser))return;
      if(!confirm("Apagar essa avaliação?"))return;
      await deleteDoc(doc(db,"avaliacoes",b.dataset.apagarAv));carregarAvaliacoes();
    }));
  }catch(e){$("admAvaliacoes").innerHTML='<p class="nota">Erro: '+esc(e.message)+'</p>'}
}

// ===== Configurações completas do site (Firestore site/config) =====
const configRef=doc(db,"site","config");
let promosDraft=[],precosDraft={},extrasDraft=[],editExtraId=null,cfgSujo=false;
function cfgStatus(msg,ok){const s=$("admCfgStatus");s.textContent=msg;s.className="review-status "+(ok?"ok":"err")}
$("adminPainel").addEventListener("input",()=>{cfgSujo=true});
function catalogo(){
  const base=(window.SERVICES||[]).map(s=>({id:s[0],nome:s[1],preco:s[3]}));
  return base.concat(extrasDraft.map(x=>({id:x.id,nome:x.nome,preco:x.preco})));
}
function renderChecks(){
  const sb=$("admSecoes");
  if(!sb.children.length)sb.innerHTML=(window.SECOES_ADMIN||[]).map(x=>
    '<label class="adm-check"><input type="checkbox" data-adm-secao="'+x[0]+'" checked> '+esc(x[1])+"</label>").join("");
  const pb=$("admPreMontados");
  if(!pb.children.length)pb.innerHTML=(window.PREMONT_ADMIN||[]).map(x=>
    '<label class="adm-check"><input type="checkbox" data-adm-pre="'+x[0]+'" checked> '+esc(x[1])+"</label>").join("");
}
function renderPromoSelect(){const sel=$("admPromoItem"),atual=sel.value;
  sel.innerHTML=catalogo().map(x=>'<option value="'+esc(x.id)+'">'+esc(x.nome)+" — R$ "+x.preco+"</option>").join("");
  if(atual)sel.value=atual;}
function renderPromoLista(){const box=$("admPromoLista");
  box.innerHTML=promosDraft.length?promosDraft.map((p,i)=>
    '<div class="adm-linha"><span>'+esc((catalogo().find(x=>x.id===p.item)||{}).nome||p.item)+" — "+
    (p.tipo==="fixo"?"R$ "+p.valor:p.valor+"% off")+(p.validade?" até "+esc(p.validade):"")+(p.ativo===false?" (pausada)":"")+
    '</span><span class="adm-acoes"><button type="button" class="remover" data-promo-toggle="'+i+'">'+(p.ativo===false?"Ativar":"Pausar")+
    '</button><button type="button" class="remover" data-promo-del="'+i+'">Apagar</button></span></div>').join("")
    :'<p class="nota">Nenhuma promoção cadastrada.</p>';
  box.querySelectorAll("[data-promo-toggle]").forEach(b=>b.onclick=()=>{
    const p=promosDraft[+b.dataset.promoToggle];p.ativo=p.ativo===false;cfgSujo=true;renderPromoLista()});
  box.querySelectorAll("[data-promo-del]").forEach(b=>b.onclick=()=>{
    if(confirm("Apagar esta promoção?")){promosDraft.splice(+b.dataset.promoDel,1);cfgSujo=true;renderPromoLista()}});}
function renderPrecoLista(){const box=$("admPrecoLista");
  const q=($("admPrecoBusca").value||"").toLowerCase();
  box.innerHTML=catalogo().filter(x=>x.nome.toLowerCase().includes(q)).map(x=>
    '<div class="adm-linha"><span>'+esc(x.nome)+'<br><small>tabela R$ '+x.preco+'</small></span>'+
    '<input type="number" min="1" step="1" data-preco="'+esc(x.id)+'" value="'+(precosDraft[x.id]!=null?precosDraft[x.id]:"")+
    '" placeholder="'+x.preco+'" aria-label="Preço de '+esc(x.nome)+'"></div>').join("");
  box.querySelectorAll("[data-preco]").forEach(inp=>inp.onchange=()=>{
    const v=Math.round(+inp.value);
    if(v>=1)precosDraft[inp.dataset.preco]=v;else delete precosDraft[inp.dataset.preco];
    cfgSujo=true;renderPromoSelect()});}
function renderExtraLista(){const box=$("admExtraLista");
  box.innerHTML=extrasDraft.length?extrasDraft.map((x,i)=>
    '<div class="adm-linha"><span>'+esc(x.nome)+" — R$ "+x.preco+
    '</span><span class="adm-acoes"><button type="button" class="remover" data-extra-edit="'+i+'">Editar</button>'+
    '<button type="button" class="remover" data-extra-del="'+i+'">Apagar</button></span></div>').join("")
    :'<p class="nota">Nenhum serviço extra cadastrado.</p>';
  box.querySelectorAll("[data-extra-edit]").forEach(b=>b.onclick=()=>{const x=extrasDraft[+b.dataset.extraEdit];
    editExtraId=x.id;$("admExtraNome").value=x.nome;$("admExtraDesc").value=x.descricao||"";
    $("admExtraPreco").value=x.preco;$("admExtraCat").value=x.categoria||"sistema";$("admExtraMO").checked=!!x.maoDeObra;});
  box.querySelectorAll("[data-extra-del]").forEach(b=>b.onclick=()=>{
    if(confirm("Apagar este serviço extra do site?")){extrasDraft.splice(+b.dataset.extraDel,1);cfgSujo=true;
      renderExtraLista();renderPrecoLista();renderPromoSelect()}});}
function horaInput(v){const H=Math.floor(v),M=Math.round((v-H)*60);
  return String(M===60?H+1:H).padStart(2,"0")+":"+String(M===60?0:M).padStart(2,"0")}
function preencherHorarios(h){if(!h)return;
  const m={admSegAbre:h.segSex[0],admSegFecha:h.segSex[1],admSabAbre:h.sab[0],
    admSabFecha:h.sab[1],admDomAbre:h.dom[0],admDomFecha:h.dom[1]};
  Object.keys(m).forEach(id=>{$(id).value=horaInput(m[id])});}
function lerHorarios(){const v=id=>{const t=($(id).value||"").split(":");
    return (+t[0]||0)+(+t[1]||0)/60};
  return {segSex:[v("admSegAbre"),v("admSegFecha")],sab:[v("admSabAbre"),v("admSabFecha")],
    dom:[v("admDomAbre"),v("admDomFecha")]};}
function fillAdmin(cfg){cfg=cfg||{};
  const a=cfg.anuncio||{},n=cfg.noticia||{},p=cfg.personaliza||{},lk=p.links||{};
  if(cfg.horarios&&!(window.__horariosLegados&&window.__horariosLegados(cfg.horarios)))preencherHorarios(cfg.horarios);
  $("admAnuncioAtivo").checked=!!a.ativo;$("admAnuncioTexto").value=a.texto||"";$("admAnuncioLink").value=a.link||"";
  $("admNoticiaAtivo").checked=!!n.ativo;$("admNoticiaTitulo").value=n.titulo||"";
  $("admNoticiaTexto").value=n.texto||"";$("admNoticiaData").value=n.data||"";
  promosDraft=Array.isArray(cfg.promos)?JSON.parse(JSON.stringify(cfg.promos)):[];
  precosDraft=(cfg.precos&&typeof cfg.precos==="object")?{...cfg.precos}:{};
  extrasDraft=Array.isArray(cfg.servicos)?JSON.parse(JSON.stringify(cfg.servicos)):[];
  renderChecks();renderPromoSelect();renderPromoLista();renderPrecoLista();renderExtraLista();
  $("admHeroTitulo").value=p.heroTitulo||"";$("admHeroTexto").value=p.heroTexto||"";
  $("admCidades").value=p.cidades||"";$("admGarantiaDias").value=p.garantiaDias||"";
  $("admMaoObra").value=p.maoObraMontagem||"";if(p.cor&&!(window.__corLegada&&window.__corLegada(p.cor)))$("admCor").value=p.cor;
  $("admLinkInstagram").value=lk.instagram||"";$("admLinkTelegram").value=lk.telegram||"";
  $("admLinkFacebook").value=lk.facebook||"";$("admLinkTiktok").value=lk.tiktok||"";
  $("admLinkYoutube").value=lk.youtube||"";
  document.querySelectorAll("[data-adm-secao]").forEach(c=>c.checked=(p.secoes||{})[c.dataset.admSecao]!==false);
  document.querySelectorAll("[data-adm-pre]").forEach(c=>c.checked=(p.preMontados||{})[c.dataset.admPre]!==false);
  cfgSujo=false;}
function collectCfg(){
  const precos={};Object.keys(precosDraft).forEach(k=>{
    const v=Math.round(+precosDraft[k]);if(v>=1)precos[k]=v;});
  return {horarios:lerHorarios(),
    anuncio:{ativo:$("admAnuncioAtivo").checked,texto:$("admAnuncioTexto").value.trim(),link:$("admAnuncioLink").value.trim()},
    noticia:{ativo:$("admNoticiaAtivo").checked,titulo:$("admNoticiaTitulo").value.trim(),
      texto:$("admNoticiaTexto").value.trim(),data:$("admNoticiaData").value},
    promos:promosDraft,precos:precos,servicos:extrasDraft,
    personaliza:{heroTitulo:$("admHeroTitulo").value.trim(),heroTexto:$("admHeroTexto").value.trim(),
      cidades:$("admCidades").value.trim(),garantiaDias:Math.round(+$("admGarantiaDias").value)||"",
      maoObraMontagem:Math.round(+$("admMaoObra").value)||"",cor:$("admCor").value,
      links:{instagram:$("admLinkInstagram").value.trim(),telegram:$("admLinkTelegram").value.trim(),
        facebook:$("admLinkFacebook").value.trim(),tiktok:$("admLinkTiktok").value.trim(),
        youtube:$("admLinkYoutube").value.trim()},
      secoes:Object.fromEntries(Array.from(document.querySelectorAll("[data-adm-secao]")).map(c=>[c.dataset.admSecao,c.checked])),
      preMontados:Object.fromEntries(Array.from(document.querySelectorAll("[data-adm-pre]")).map(c=>[c.dataset.admPre,c.checked]))},
    atualizadoEm:new Date().toISOString()};}
function prever(cfg){if(window.__aplicarConfig)window.__aplicarConfig(cfg)}
async function salvarTudo(){
  if(!ehAdmin(auth.currentUser)){cfgStatus("Só o login do dono publica pra todo mundo. Painel fechado.",false);
    $("adminPainel").hidden=true;$("adminLogin").hidden=false;if(auth.currentUser)signOut(auth);return}
  const cfg=collectCfg();
  if(window.__horariosValidos&&!window.__horariosValidos(cfg.horarios)){
    cfgStatus("Confere os horários: fechamento depois da abertura.",false);return}
  try{await setDoc(configRef,cfg,{merge:true});prever(cfg);fillAdmin(cfg);
    cfgStatus("Tudo salvo e publicado! Já vale pra todo visitante.",true);}
  catch(e){cfgStatus("Não salvou: "+e.message,false)}}
$("admSalvarTudo").onclick=salvarTudo;
$("admSalvarFirebase").onclick=salvarTudo;
$("admPreverTudo").onclick=()=>{prever(collectCfg());
  cfgStatus("Pré-visualizando tudo no site (ainda não salvou). Volta pro site pra ver.",true)};
$("admPrever").onclick=()=>{prever(collectCfg());
  cfgStatus("Pré-visualizando horários no site (ainda não salvou).",true)};
$("admSalvarLocal").onclick=()=>{const h=lerHorarios();
  if(window.__horariosValidos&&!window.__horariosValidos(h)){
    cfgStatus("Confere os horários: fechamento depois da abertura.",false);return}
  try{localStorage.setItem("infotecef-horarios",JSON.stringify(h))}catch(e){}
  prever(collectCfg());cfgStatus("Horários salvos só neste aparelho.",true)};
$("admPadrao").onclick=()=>{preencherHorarios({segSex:[17,22],sab:[13,20],dom:[8,18]});
  prever(collectCfg());cfgStatus("Horários padrão na prévia. Salva e publica pra valer.",true)};
$("admRestaurarPadrao").onclick=()=>{
  if(!confirm("Restaurar tudo pro padrão do site? Isso limpa anúncio, notícia, promoções, preços alterados, serviços extras e personalização na prévia. Pra valer pra todo mundo, depois toca em Salvar e publicar tudo."))return;
  fillAdmin({});preencherHorarios({segSex:[17,22],sab:[13,20],dom:[8,18]});
  $("admCor").value="#B26BFF";cfgSujo=true;prever(collectCfg());
  cfgStatus("Padrão restaurado na prévia. Toca em Salvar e publicar tudo pra valer pra todo visitante.",true)};
$("admPromoAdd").onclick=()=>{const item=$("admPromoItem").value,tipo=$("admPromoTipo").value,
    valor=Math.round(+$("admPromoValor").value);
  if(!item||!(valor>=1)){cfgStatus("Escolhe o serviço e um valor de promoção válido.",false);return}
  promosDraft=promosDraft.filter(p=>p.item!==item);
  promosDraft.push({item,tipo,valor,selo:$("admPromoSelo").value.trim()||"Promoção",
    validade:$("admPromoValidade").value,ativo:true});
  cfgSujo=true;renderPromoLista();
  cfgStatus("Promoção adicionada. Salva e publica pra valer pra todo mundo.",true)};
$("admPrecoBusca").oninput=renderPrecoLista;
$("admExtraAdd").onclick=()=>{const nome=$("admExtraNome").value.trim(),
    preco=Math.round(+$("admExtraPreco").value);
  if(nome.length<3||!(preco>=1)){cfgStatus("Preenche nome e preço do serviço.",false);return}
  const id=editExtraId||("extra-"+nome.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""));
  const item={id,nome,descricao:$("admExtraDesc").value.trim(),preco,
    categoria:$("admExtraCat").value,maoDeObra:$("admExtraMO").checked,extra:true};
  const ix=extrasDraft.findIndex(x=>x.id===id);
  if(ix>=0)extrasDraft[ix]=item;else extrasDraft.push(item);
  editExtraId=null;$("admExtraNome").value="";$("admExtraDesc").value="";
  $("admExtraPreco").value="";$("admExtraMO").checked=false;cfgSujo=true;
  renderExtraLista();renderPrecoLista();renderPromoSelect();
  cfgStatus("Serviço salvo na lista. Salva e publica pra entrar no site.",true)};
renderChecks();renderPromoSelect();renderPromoLista();renderPrecoLista();renderExtraLista();
try{onSnapshot(configRef,snap=>{
  if(snap.exists()&&!cfgSujo)fillAdmin(snap.data());
},()=>{});}catch(e){}
