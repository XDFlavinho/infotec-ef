/* Aviso de cookies/privacidade — discreto, roxo+preto. Sem rastreador: so localStorage. */
(function(){try{if(localStorage.getItem('xd-cookies-ok'))return;}catch(e){return;}
var d=document.createElement('div');
d.setAttribute('role','region');d.setAttribute('aria-label','Aviso de privacidade');
d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:auto;background:#16131f;color:#fff;border:1px solid #9D6BFF;border-radius:14px;padding:12px 14px;font:14px/1.45 Inter,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45)';
d.innerHTML='Este site usa só o armazenamento do seu navegador (login, favoritos e preferências). Sem rastreador de publicidade. <a href="privacidade.html" style="color:#c4a6ff">Privacidade e cookies</a> <button type="button" style="background:#9D6BFF;color:#fff;border:0;border-radius:10px;padding:7px 14px;font-weight:700;cursor:pointer;margin-left:8px">Entendi</button>';
d.querySelector('button').onclick=function(){try{localStorage.setItem('xd-cookies-ok','1');}catch(e){}d.remove();};
document.body.appendChild(d);})();
