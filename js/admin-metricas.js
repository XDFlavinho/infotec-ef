// Dashboard de métricas no admin: lê a coleção "metricas" (últimos 30 dias).
// ?metricas-demo=1 mostra dados de exemplo rotulados, só pra prévia/print.

const $ = id => document.getElementById(id);
const esc = x => String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const hojeStr = () => new Date().toLocaleDateString("sv-SE",{timeZone:"America/Sao_Paulo"});
function diasAtras(n){ const d=new Date(hojeStr()+"T12:00:00"); d.setDate(d.getDate()-n);
  return d.toISOString().slice(0,10); }

function demo(){
  const evs=[]; const origens=["google","instagram","facebook","direto","tiktok"];
  const secoes=["servicos","orcamento","montar","combos","duvidas"];
  const servicos=["formatacao","pc-lento","diagnostico","montagem","upgrade-ssd"];
  for(let d=29;d>=0;d--){ const dia=diasAtras(d); const n=4+Math.round(Math.random()*14);
    for(let i=0;i<n;i++){ const anon="a"+Math.floor(Math.random()*40);
      evs.push({tipo:"visita",dia,anon,origem:origens[i%5],dispositivo:i%3?"celular":"computador"});
      if(i%2)evs.push({tipo:"secao",dia,anon,detalhe:secoes[i%5]});
      if(i%4===0)evs.push({tipo:"servico",dia,anon,detalhe:servicos[i%5]});
      if(i%7===0)evs.push({tipo:"orcamento",dia,anon,detalhe:i%14?"whatsapp":"telegram"});
      if(i%5===0)evs.push({tipo:"whatsapp",dia,anon,detalhe:"link"});
    } }
  return evs;
}

function contar(evs, tipo, desde){
  return evs.filter(e=>e.tipo===tipo && (!desde || e.dia>=desde)).length;
}
function top(evs, tipo, campo, n){
  const m={};
  evs.filter(e=>e.tipo===tipo).forEach(e=>{ const k=e[campo]||"—"; m[k]=(m[k]||0)+1; });
  return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,n||6);
}
function lista(el, pares){
  if(!el) return;
  const max = pares.length ? pares[0][1] : 1;
  el.innerHTML = pares.length ? pares.map(([k,v]) =>
    '<div class="met-row"><span>'+esc(k)+'</span><span class="met-bar"><i style="width:'+
    Math.max(4,Math.round(v/max*100))+'%"></i></span><b>'+v+'</b></div>').join("")
    : '<p class="hint">Ainda sem dados — começa a contar quando publicar.</p>';
}
let periodo = 7, eventos = [];
function grafico(){
  const box=$("metGrafico"); if(!box) return;
  const dias=[]; for(let d=periodo-1;d>=0;d--) dias.push(diasAtras(d));
  const vals=dias.map(dia=>eventos.filter(e=>e.tipo==="visita"&&e.dia===dia).length);
  const max=Math.max(1,...vals);
  box.innerHTML = dias.map((dia,i)=>
    '<div class="met-col" title="'+dia+': '+vals[i]+' visitas"><i style="height:'+
    Math.max(3,Math.round(vals[i]/max*100))+'%"></i><span>'+
    (periodo===7 ? dia.slice(8,10)+"/"+dia.slice(5,7) : (i%5===0?dia.slice(8,10):""))+
    '</span></div>').join("");
  document.querySelectorAll("[data-met-periodo]").forEach(b=>
    b.classList.toggle("ativo", +b.dataset.metPeriodo===periodo));
}
function render(evs, demoMode){
  eventos = evs;
  const hoje=hojeStr(), d7=diasAtras(6), d30=diasAtras(29);
  const visitas=contar(evs,"visita"), orc=contar(evs,"orcamento");
  const unicos=new Set(evs.filter(e=>e.tipo==="visita").map(e=>e.anon)).size;
  $("metTotal").textContent=visitas;
  $("metHoje").textContent=contar(evs,"visita",hoje);
  $("met7").textContent=contar(evs,"visita",d7);
  $("met30").textContent=contar(evs,"visita",d30);
  $("metUnicos").textContent=unicos;
  $("metOrc").textContent=orc;
  $("metWhats").textContent=contar(evs,"whatsapp")+evs.filter(e=>e.tipo==="orcamento"&&e.detalhe==="whatsapp").length;
  $("metConv").textContent=visitas? (orc/visitas*100).toFixed(1).replace(".",",")+"%" : "—";
  lista($("metOrigem"), top(evs,"visita","origem"));
  lista($("metDisp"), top(evs,"visita","dispositivo",3));
  lista($("metSecoes"), top(evs,"secao","detalhe"));
  lista($("metServicos"), top(evs,"servico","detalhe"));
  lista($("metCanais"), top(evs,"orcamento","detalhe"));
  $("metNota").textContent = demoMode
    ? "DADOS DE EXEMPLO (prévia) — ao publicar, conta do zero, desde a ativação, sem dado pessoal."
    : "Contando desde a ativação das métricas. Visitantes únicos são aproximados (id anônimo no aparelho). Sem nome, sem IP, sem dado pessoal.";
  grafico();
}
document.querySelectorAll("[data-met-periodo]").forEach(b=>
  b.onclick=()=>{ periodo=+b.dataset.metPeriodo; grafico(); });

async function carregar(){
  try{
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js");
    const { getFirestore, collection, query, where, orderBy, limit, getDocs } =
      await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js");
    const db=getFirestore(initializeApp(window.FIREBASE_CONFIG,"infotec-metricas-admin"));
    const q=query(collection(db,"metricas"), where("dia",">=",diasAtras(29)),
      orderBy("dia","desc"), limit(5000));
    const snap=await getDocs(q);
    render(snap.docs.map(d=>d.data()), false);
  }catch(e){
    const nota=$("metNota");
    if(nota) nota.textContent="Métricas ainda não liberadas no Firebase: precisa permitir criar na coleção 'metricas' (visitante) e ler só logado como admin. Regra pronta no arquivo REGRAS-FIREBASE-METRICAS.txt da prévia.";
    render([], false);
  }
}
let _metCarregou=false;
const _metTimer=setInterval(()=>{const a=document.getElementById("adminArea");
  if(a&&!a.hidden&&!_metCarregou){_metCarregou=true;carregar();}
  if(a&&a.hidden)_metCarregou=false;},800);
