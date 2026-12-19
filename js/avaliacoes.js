// Avaliações via Firebase/Firestore. Se a CDN falhar, o resto do site segue.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, doc, onSnapshot as onDoc }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const db=getFirestore(initializeApp(window.FIREBASE_CONFIG,"infotec-avaliacoes"));
const ref=collection(db,"avaliacoes");
const $=id=>document.getElementById(id);
const esc=x=>String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const form=$("reviewForm");
function nota(){const r=form.querySelector('input[name="reviewNota"]:checked');return r?parseInt(r.value,10):0}
function pintar(n){form.querySelectorAll(".star-pick label").forEach(l=>l.classList.toggle("on",parseInt(l.dataset.star,10)<=n));
  $("starLabel").textContent=n?n+" de 5":"";}
form.querySelectorAll('input[name="reviewNota"]').forEach(r=>r.addEventListener("change",()=>pintar(nota())));
$("reviewComment").addEventListener("input",e=>{$("reviewCount").textContent=e.target.value.length});
function status(msg,ok){const s=$("reviewStatus");s.textContent=msg;s.className="review-status "+(ok?"ok":"err")}
form.addEventListener("submit",async e=>{
  e.preventDefault();
  const nome=$("reviewName").value.trim(),comentario=$("reviewComment").value.trim(),n=nota();
  if(nome.length<2)return status("Escreve seu nome pra publicar.",false);
  if(!n)return status("Escolhe de 1 a 5 estrelas.",false);
  if(comentario.length<3)return status("Escreve um comentário curtinho.",false);
  $("reviewSubmit").disabled=true;
  try{await addDoc(ref,{nome,comentario,nota:n,criadoEm:serverTimestamp()});
    form.reset();pintar(0);$("reviewCount").textContent="0";status("Avaliação publicada. Valeu!",true);}
  catch(err){status("Não consegui publicar agora. Tenta de novo em instantes.",false)}
  $("reviewSubmit").disabled=false;
});
onSnapshot(query(ref,orderBy("criadoEm","desc"),limit(30)),snap=>{
  const itens=[];snap.forEach(d=>{const a=d.data();if(a.oculta!==true)itens.push(a)});
  $("reviewsList").innerHTML=itens.length?itens.map(a=>
    '<article class="item"><p aria-label="'+a.nota+' de 5">'+("★".repeat(a.nota||0))+("☆".repeat(5-(a.nota||0)))+'</p><p>'+esc(a.comentario)+'</p><strong>'+esc(a.nome)+'</strong></article>').join("")
    :'<p class="nota">Ainda sem avaliações aqui — seja o primeiro.</p>';
  if(itens.length){const media=itens.reduce((s,a)=>s+(a.nota||0),0)/itens.length;
    $("reviewsAvg").textContent=media.toFixed(1).replace(".",",");
    $("reviewsAvgStars").textContent="★".repeat(Math.round(media));
    $("reviewsTotal").textContent="("+itens.length+" avaliações)";}
},()=>{$("reviewsList").innerHTML='<p class="nota">Avaliações indisponíveis no momento.</p>'});
// Preços alterados pelo admin.
onDoc(doc(db,"site","config"),snap=>{
  const cfg=snap.exists()?snap.data():{};
  if(window.__aplicarConfig)window.__aplicarConfig(cfg);
},()=>{});
