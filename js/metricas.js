// Métricas anônimas: sem nome, sem IP. Não conta admin/localhost/bots.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
(function(){
  if(location.hash==="#admin"||location.protocol==="file:")return;
  if(/^(localhost|127\.)/.test(location.hostname)||navigator.webdriver)return;
  if(/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent||""))return;
  let db;try{db=getFirestore(initializeApp(window.FIREBASE_CONFIG,"infotec-metricas"))}catch(e){return}
  const ref=collection(db,"metricas");
  let anon="sem-id";
  try{anon=localStorage.getItem("infotec-anon")||("a"+Math.random().toString(36).slice(2,10));
    localStorage.setItem("infotec-anon",anon)}catch(e){}
  const r=document.referrer||"";let origem="direto";
  if(r){try{const h=new URL(r).hostname.replace(/^www\./,"");
    origem=/google\./.test(h)?"google":/instagram/.test(h)?"instagram":/facebook|fb\.com/.test(h)?"facebook":
      /tiktok/.test(h)?"tiktok":/youtube|youtu\.be/.test(h)?"youtube":/t\.me|telegram/.test(h)?"telegram":h.slice(0,40);
    if(h===location.hostname)origem="direto";}catch(e){}}
  const base={anon,origem,dispositivo:innerWidth<768?"celular":"computador",
    dia:new Date().toLocaleDateString("sv-SE",{timeZone:"America/Sao_Paulo"})};
  window.__metrica=(tipo,detalhe)=>{
    addDoc(ref,Object.assign({},base,{tipo,detalhe:String(detalhe||"").slice(0,80),criadoEm:serverTimestamp()})).catch(()=>{});
  };
  window.__metrica("visita",location.pathname);
  const vistas=new Set();
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting&&e.target.id&&!vistas.has(e.target.id)){vistas.add(e.target.id);window.__metrica("secao",e.target.id)}
  }),{threshold:.3});
  document.querySelectorAll("main section[id]").forEach(s=>io.observe(s));
})();
