// Admin escondido em #admin: deslogado só aparece o login. Painel só após Firebase confirmar.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, collection, query, orderBy, limit, getDocs, doc, getDoc, setDoc, deleteDoc }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const app=initializeApp(window.FIREBASE_CONFIG,"infotec-admin");
const auth=getAuth(app), db=getFirestore(app);
const $=id=>document.getElementById(id);
const esc=x=>String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function mostrarAdmin(){ $("admin").hidden = location.hash!=="#admin"; }
addEventListener("hashchange",mostrarAdmin); mostrarAdmin();
function status(msg,ok){const s=$("adminStatus");s.textContent=msg;s.className="review-status "+(ok?"ok":"err")}
$("adminLogin").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await signInWithEmailAndPassword(auth,$("adminEmail").value.trim(),$("adminSenha").value);status("Entrou.",true)}
  catch(err){status("Login não aceito. Confere e-mail e senha.",false)}
});
$("adminSair").addEventListener("click",()=>signOut(auth));
onAuthStateChanged(auth,user=>{
  $("adminLogin").hidden=!!user;
  $("adminPainel").hidden=!user;
  if(user){carregarMetricas();carregarAvaliacoes();preencherServicos();}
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
function preencherServicos(){
  $("admPrecoServico").innerHTML=(window.SERVICES||[]).map(s=>'<option value="'+esc(s[0])+'">'+esc(s[1])+" — R$ "+s[3]+'</option>').join("");
}
$("admPrecoSalvar").addEventListener("click",async()=>{
  const id=$("admPrecoServico").value,valor=Number($("admPrecoValor").value);
  if(!id||!(valor>=0))return status("Escolhe o serviço e um preço válido.",false);
  try{const ref=doc(db,"site","config");const snap=await getDoc(ref);
    const cfg=snap.exists()?snap.data():{};cfg.precos=Object.assign({},cfg.precos,{[id]:valor});
    await setDoc(ref,cfg,{merge:true});status("Preço salvo.",true);}
  catch(e){status("Não salvou: "+e.message,false)}
});
async function carregarAvaliacoes(){
  try{
    const snap=await getDocs(query(collection(db,"avaliacoes"),orderBy("criadoEm","desc"),limit(30)));
    const itens=[];snap.forEach(d=>itens.push({id:d.id,...d.data()}));
    $("admAvaliacoes").innerHTML=itens.length?itens.map(a=>
      '<div class="linha-item"><span><strong>'+esc(a.nome)+'</strong> ('+(a.nota||0)+'★) '+esc(a.comentario)+'</span>'+
      '<button class="remover" type="button" data-apagar-av="'+a.id+'">Apagar</button></div>').join("")
      :'<p class="nota">Nenhuma avaliação.</p>';
    $("admAvaliacoes").querySelectorAll("[data-apagar-av]").forEach(b=>b.addEventListener("click",async()=>{
      if(!confirm("Apagar essa avaliação?"))return;
      await deleteDoc(doc(db,"avaliacoes",b.dataset.apagarAv));carregarAvaliacoes();
    }));
  }catch(e){$("admAvaliacoes").innerHTML='<p class="nota">Erro: '+esc(e.message)+'</p>'}
}
