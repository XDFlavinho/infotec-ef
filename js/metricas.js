// Métricas anônimas InfoTec EF: sem dado pessoal, sem IP, sem nome.
// Registra eventos na coleção "metricas" do Firebase existente.
// Não conta: admin (#admin), localhost/file, bots óbvios, webdriver.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

(function(){
  var ua = navigator.userAgent || "";
  if (location.hash === "#admin") return;
  if (location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname)) return;
  if (navigator.webdriver) return;
  if (/bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(ua)) return;
  if (new URLSearchParams(location.search).has("metricas-demo")) return;

  var db;
  try { db = getFirestore(initializeApp(window.FIREBASE_CONFIG, "infotec-metricas")); }
  catch(e){ return; }
  var ref = collection(db, "metricas");

  function anonId(){
    try{
      var id = localStorage.getItem("infotec-anon");
      if(!id){ id = "a" + Math.random().toString(36).slice(2,10) + Date.now().toString(36);
        localStorage.setItem("infotec-anon", id); }
      return id;
    }catch(e){ return "sem-id"; }
  }
  function origem(){
    var r = document.referrer || "";
    if(!r) return "direto";
    try{
      var h = new URL(r).hostname.replace(/^www\./,"");
      if(h === location.hostname) return "direto";
      if(/google\./.test(h)) return "google";
      if(/instagram\.com/.test(h)) return "instagram";
      if(/facebook\.com|fb\.com/.test(h)) return "facebook";
      if(/tiktok\.com/.test(h)) return "tiktok";
      if(/youtube\.com|youtu\.be/.test(h)) return "youtube";
      if(/t\.me|telegram/.test(h)) return "telegram";
      return h.slice(0,40);
    }catch(e){ return "direto"; }
  }
  var base = {
    anon: anonId(),
    origem: origem(),
    dispositivo: innerWidth < 768 ? "celular" : "computador",
    dia: new Date().toLocaleDateString("sv-SE",{timeZone:"America/Sao_Paulo"})
  };
  var fila = [], timer = null;
  function enviar(tipo, detalhe){
    fila.push(Object.assign({}, base, {tipo:tipo, detalhe:String(detalhe||"").slice(0,80)}));
    if(timer) return;
    timer = setTimeout(function(){
      timer = null;
      fila.splice(0).forEach(function(ev){
        ev.criadoEm = serverTimestamp();
        addDoc(ref, ev).catch(function(){});
      });
    }, 800);
  }
  window.__metrica = enviar;

  enviar("visita", location.pathname);

  // Seções mais vistas (uma vez por seção por visita)
  if("IntersectionObserver" in window){
    var vistas = {};
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(en.isIntersecting && !vistas[en.target.id]){
          vistas[en.target.id] = 1;
          enviar("secao", en.target.id);
        }
      });
    }, {threshold: 0.35});
    document.querySelectorAll("section[id]").forEach(function(s){ io.observe(s); });
  }

  // Serviços adicionados, orçamento enviado por canal, cliques WhatsApp
  document.addEventListener("click", function(e){
    var add = e.target.closest("[data-add],[data-add-combo]");
    if(add) enviar("servico", add.getAttribute("data-add") || add.getAttribute("data-add-combo"));
    var send = e.target.closest("[data-send]");
    if(send) enviar("orcamento", send.getAttribute("data-send"));
    var a = e.target.closest("a[href]");
    if(a && /wa\.me\/5516994335780/.test(a.href) && !send) enviar("whatsapp", "link");
  }, true);
})();
