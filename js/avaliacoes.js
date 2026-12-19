// Avaliações públicas via Firebase/Firestore (módulo ES; se a CDN falhar, o resto do site segue).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig=window.FIREBASE_CONFIG;
const db = getFirestore(initializeApp(firebaseConfig));
const avaliacoesRef = collection(db, "avaliacoes");

const form = document.getElementById("reviewForm");
const nameEl = document.getElementById("reviewName");
const commentEl = document.getElementById("reviewComment");
const countEl = document.getElementById("reviewCount");
const submitEl = document.getElementById("reviewSubmit");
const statusEl = document.getElementById("reviewStatus");
const listEl = document.getElementById("reviewsList");
const avgEl = document.getElementById("reviewsAvg");
const avgStarsEl = document.getElementById("reviewsAvgStars");
const totalEl = document.getElementById("reviewsTotal");
const starLabelEl = document.getElementById("starLabel");
const starLabels = {1:"1 estrela — ruim",2:"2 estrelas — fraco",3:"3 estrelas — ok",4:"4 estrelas — bom",5:"5 estrelas — excelente"};

function notaSelecionada(){
  const r = form.querySelector('input[name="reviewNota"]:checked');
  return r ? parseInt(r.value, 10) : 0;
}
function pintarEstrelas(n){
  form.querySelectorAll(".star-pick label").forEach(l => {
    l.classList.toggle("on", parseInt(l.dataset.star, 10) <= n);
  });
  starLabelEl.textContent = n ? starLabels[n] : "";
}
form.querySelectorAll('input[name="reviewNota"]').forEach(r => {
  r.addEventListener("change", () => pintarEstrelas(notaSelecionada()));
});
form.querySelectorAll(".star-pick label").forEach(l => {
  l.addEventListener("mouseenter", () => pintarEstrelas(parseInt(l.dataset.star, 10)));
  l.addEventListener("mouseleave", () => pintarEstrelas(notaSelecionada()));
});
commentEl.addEventListener("input", () => { countEl.textContent = commentEl.value.length; });

function mostrarStatus(msg, ok){
  statusEl.textContent = msg;
  statusEl.className = "review-status show " + (ok ? "ok" : "err");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nome = nameEl.value.trim();
  const comentario = commentEl.value.trim();
  const nota = notaSelecionada();
  if (nome.length < 2) { mostrarStatus("Escreve seu nome pra publicar a avaliação.", false); nameEl.focus(); return; }
  if (!nota) { mostrarStatus("Escolhe uma nota de 1 a 5 estrelas.", false); return; }
  if (comentario.length < 3) { mostrarStatus("Escreve um comentário curtinho sobre o atendimento.", false); commentEl.focus(); return; }
  submitEl.disabled = true;
  submitEl.textContent = "Publicando…";
  try {
    await addDoc(avaliacoesRef, { nome, nota, comentario, criadoEm: serverTimestamp() });
    form.reset();
    countEl.textContent = "0";
    pintarEstrelas(0);
    mostrarStatus("Avaliação publicada! Obrigado — ela já aparece aqui no site pra todo mundo ver.", true);
  } catch (err) {
    mostrarStatus("Não deu pra publicar agora. Confere a internet e tenta de novo em instantes.", false);
  } finally {
    submitEl.disabled = false;
    submitEl.textContent = "Publicar avaliação";
  }
});

function estrelas(nota){
  const n = Math.max(0, Math.min(5, Math.round(nota)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}
function renderizar(docs){
  listEl.textContent = "";
  if (!docs.length) {
    avgEl.textContent = "—";
    avgStarsEl.textContent = "☆☆☆☆☆";
    totalEl.textContent = "Ainda não tem avaliação publicada. Seja o primeiro!";
    const p = document.createElement("p");
    p.className = "reviews-state";
    p.textContent = "Nenhuma avaliação ainda. Se você já foi atendido, deixa a sua aqui do lado.";
    listEl.appendChild(p);
    return;
  }
  let soma = 0;
  docs.forEach(d => {
    const a = d.data();
    const nota = typeof a.nota === "number" ? a.nota : 0;
    soma += nota;
    const card = document.createElement("article");
    card.className = "review-card";
    const stars = document.createElement("div");
    stars.className = "stars";
    stars.setAttribute("aria-label", nota + " de 5 estrelas");
    stars.textContent = estrelas(nota);
    const texto = document.createElement("p");
    texto.textContent = a.comentario || "";
    const quem = document.createElement("div");
    const nome = document.createElement("span");
    nome.className = "who";
    nome.textContent = a.nome || "Cliente";
    quem.appendChild(nome);
    if (a.criadoEm && typeof a.criadoEm.toDate === "function") {
      const time = document.createElement("time");
      time.textContent = a.criadoEm.toDate().toLocaleDateString("pt-BR");
      quem.appendChild(time);
    }
    card.append(stars, texto, quem);
    listEl.appendChild(card);
  });
  const media = soma / docs.length;
  avgEl.textContent = media.toFixed(1).replace(".", ",");
  avgStarsEl.textContent = estrelas(media);
  totalEl.textContent = docs.length === 1
    ? "1 avaliação de cliente"
    : docs.length + " avaliações de clientes" + (docs.length >= 50 ? " (as 50 mais recentes)" : "");
}

onSnapshot(
  query(avaliacoesRef, orderBy("criadoEm", "desc"), limit(50)),
  snap => renderizar(snap.docs.filter(d => d.data().oculta !== true)),
  () => {
    avgEl.textContent = "—";
    totalEl.textContent = "Não deu pra carregar as avaliações agora.";
    listEl.textContent = "";
    const p = document.createElement("p");
    p.className = "reviews-state";
    p.textContent = "As avaliações não carregaram. Confere a internet e recarrega a página.";
    listEl.appendChild(p);
  }
);
