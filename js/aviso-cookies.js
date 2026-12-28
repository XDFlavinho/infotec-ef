/* Aviso de cookies/privacidade — discreto, paleta Bancada noturna. Sem rastreador: só localStorage. */
(function(){try{if(localStorage.getItem('xd-cookies-ok'))return;}catch(e){return;}
var d=document.createElement('div');
d.className='aviso-cookies';d.setAttribute('role','region');d.setAttribute('aria-label','Aviso de privacidade');
if(document.body)document.body.classList.add('tem-aviso-cookies');
d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:auto;background:#120A24;color:#F4F0FF;border:1px solid #B26BFF;border-radius:14px;padding:12px 14px;font:14px/1.5 Inter,system-ui,Arial,sans-serif;box-shadow:0 16px 40px rgba(5,2,12,.6)';
d.innerHTML='Este site usa só o armazenamento do seu navegador (login, favoritos e preferências). Sem rastreador de publicidade. <a href="privacidade.html" style="color:#FFF3D6">Privacidade e cookies</a> <button type="button" style="background:#B26BFF;color:#160826;border:0;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer;margin-left:8px;font-family:inherit">Entendi</button>';
d.querySelector('button').onclick=function(){try{localStorage.setItem('xd-cookies-ok','1');}catch(e){}d.remove();if(document.body)document.body.classList.remove('tem-aviso-cookies');};
document.body.appendChild(d);})();
