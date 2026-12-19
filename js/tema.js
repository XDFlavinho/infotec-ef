// Tema padrao escuro (preto/verde); claro so se a pessoa escolheu antes (roda no <head>).
(function(){var t="dark";try{t=localStorage.getItem("infotecef-tema")==="light"?"light":"dark";}catch(e){}
document.documentElement.setAttribute("data-theme",t);})();
