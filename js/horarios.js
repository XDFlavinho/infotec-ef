// Horários de atendimento e status do dia (cache local + atualização do admin).
(function(){
  var PADRAO={segSex:[17,22],sab:[13,20],dom:[8,18]};
  var atual=JSON.parse(JSON.stringify(PADRAO));
  function fmt(h){var H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H++;M=0;}return M?H+"h"+String(M).padStart(2,"0"):H+"h";}
  function faixa(a){return fmt(a[0])+" às "+fmt(a[1]);}
  function valido(h){
    if(!h||typeof h!=="object")return false;
    return ["segSex","sab","dom"].every(function(k){
      return Array.isArray(h[k])&&h[k].length===2&&isFinite(h[k][0])&&isFinite(h[k][1])&&h[k][0]>=0&&h[k][1]<=24&&h[k][1]>h[k][0];
    });
  }
  function setText(sel,txt){document.querySelectorAll(sel).forEach(function(el){el.textContent=txt;});}
  function applyHours(h){
    if(!valido(h))h=PADRAO;
    atual=JSON.parse(JSON.stringify(h));
    window.__horariosAtual=atual;
    window.__horariosResumo="seg a sex "+faixa(h.segSex)+", sáb "+faixa(h.sab)+", dom "+faixa(h.dom);
    setText('[data-hours="chip"]',"Seg a sex "+faixa(h.segSex)+" · Sáb "+faixa(h.sab)+" · Dom "+faixa(h.dom));
    setText('[data-hours="segSex"]',faixa(h.segSex));
    setText('[data-hours="sab"]',faixa(h.sab));
    setText('[data-hours="dom"]',faixa(h.dom));
    var trust=document.querySelector('[data-hours="trust"]');
    if(trust)trust.innerHTML="<strong>Segunda a sexta</strong> "+faixa(h.segSex)+" · <strong>sábado</strong> "+faixa(h.sab)+" · <strong>domingo</strong> "+faixa(h.dom)+".";
    setText('[data-hours="faq"]',"Franca e Patrocínio Paulista, com atendimento presencial, coleta e entrega. Segunda a sexta "+faixa(h.segSex)+", sábado "+faixa(h.sab)+" e domingo "+faixa(h.dom)+". De manhã, respondo as mensagens assim que dá.");
    setText('[data-hours="footer"]',"Serviços de informática em Franca e Patrocínio Paulista/SP. Atendimento presencial, coleta e entrega: segunda a sexta "+faixa(h.segSex)+", sábado "+faixa(h.sab)+", domingo "+faixa(h.dom)+".");
    setText('[data-hours="terms"]',"Atendimento presencial em Franca e Patrocínio Paulista/SP, com coleta e entrega combinadas na conversa. Horários: segunda a sexta "+faixa(h.segSex)+", sábado "+faixa(h.sab)+" e domingo "+faixa(h.dom)+".");
    var opts={segSex:["Segunda a sexta, "+faixa(h.segSex),"Seg a sex, "+faixa(h.segSex)],
              sab:["Sábado, "+faixa(h.sab),"Sábado, "+faixa(h.sab)],
              dom:["Domingo, "+faixa(h.dom),"Domingo, "+faixa(h.dom)]};
    Object.keys(opts).forEach(function(k){
      var o=document.querySelector('[data-hour-option="'+k+'"]');
      if(o){o.value=opts[k][0];o.textContent=opts[k][1];}
    });
    var now=new Date(),day=now.getDay(),hora=now.getHours()+now.getMinutes()/60;
    var hoje=day===0?h.dom:(day===6?h.sab:h.segSex);
    var nome=day===0?"domingo":(day===6?"sábado":"hoje");
    var txt;
    if(hora>=hoje[0]&&hora<hoje[1])txt="Atendendo agora · "+nome+" até "+fmt(hoje[1]);
    else if(hora<hoje[0])txt="Hoje ("+nome+"): atendimento a partir das "+fmt(hoje[0]);
    else txt="Hoje ("+nome+") já encerrou às "+fmt(hoje[1]);
    var st=document.getElementById("statusText");if(st)st.textContent=txt;
    preencherInputs(h);
  }
  function horaInput(v){var H=Math.floor(v),M=Math.round((v-H)*60);if(M===60){H++;M=0;}return String(H).padStart(2,"0")+":"+String(M).padStart(2,"0");}
  function preencherInputs(h){
    var map={admSegAbre:h.segSex[0],admSegFecha:h.segSex[1],admSabAbre:h.sab[0],admSabFecha:h.sab[1],admDomAbre:h.dom[0],admDomFecha:h.dom[1]};
    Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el&&document.activeElement!==el)el.value=horaInput(map[id]);});
  }
  function lerInputs(){
    function v(id){var t=(document.getElementById(id).value||"").split(":");return (+t[0]||0)+(+t[1]||0)/60;}
    return {segSex:[v("admSegAbre"),v("admSegFecha")],sab:[v("admSabAbre"),v("admSabFecha")],dom:[v("admDomAbre"),v("admDomFecha")]};
  }
  function status(msg,err){
    var el=document.getElementById("adminStatus");
    el.textContent=msg||"";el.className="admin-status"+(err?" err":"");
  }
  window.__applyHours=applyHours;
  window.__adminStatus=status;
  window.__lerHorariosAdmin=lerInputs;
  window.__horariosValidos=valido;
  /* cache local primeiro (funciona offline), Firebase atualiza depois */
  try{
    var cache=JSON.parse(localStorage.getItem("infotecef-horarios")||"null");
    applyHours(valido(cache)?cache:PADRAO);
  }catch(e){applyHours(PADRAO);}
  setInterval(function(){applyHours(atual);},60000);
  document.getElementById("admPrever").addEventListener("click",function(){
    var h=lerInputs();
    if(!valido(h)){status("Confere os horários: o fechamento tem que ser depois da abertura.",true);return;}
    applyHours(h);status("Pré-visualizando no site (ainda não salvou). Fecha o admin pra ver como ficou.");
  });
  document.getElementById("admSalvarLocal").addEventListener("click",function(){
    var h=lerInputs();
    if(!valido(h)){status("Confere os horários: o fechamento tem que ser depois da abertura.",true);return;}
    try{localStorage.setItem("infotecef-horarios",JSON.stringify(h));}catch(e){}
    applyHours(h);status("Salvo só neste aparelho. Pra valer pra todo visitante, entra no admin e toca em Salvar e publicar.");
  });
  document.getElementById("admPadrao").addEventListener("click",function(){
    try{localStorage.removeItem("infotecef-horarios");}catch(e){}
    applyHours(PADRAO);status("Voltou ao padrão: seg a sex 17h às 22h, sábado 13h às 20h, domingo 8h às 18h. Pra publicar esse padrão pra todo mundo, salva no Firebase logado.");
  });
  var panel=document.getElementById("adminPanel");
  function syncRoute(){
    var open=location.hash==="#admin";
    panel.hidden=!open;panel.classList.toggle("open",open);
    document.body.style.overflow=open?"hidden":"";
    if(open){panel.scrollTop=0;dispatchEvent(new CustomEvent("infotec-admin-open"));}
  }
  document.getElementById("adminClose").addEventListener("click",function(){
    history.replaceState(null,"",location.pathname+location.search);syncRoute();
  });
  addEventListener("hashchange",syncRoute);
  syncRoute();
})();
