// Una sola alerta a la vez, incluso si coinciden varias respuestas AJAX.
let colaAlertas = Promise.resolve();
function cuteAlert({type='info',title='Mensaje',message='',buttonText='Ok',confirmText='Ok',cancelText='Cancelar'}) {
  const mostrar = () => new Promise(resolve => {
    const tipo = type === 'danger' ? 'error' :
      ['question','info','warning','success','error'].includes(type) ? type : 'info';
    const dialog = document.createElement('dialog');
    dialog.className = 'alert-frame amelia-alert';
    dialog.setAttribute('aria-labelledby','amelia-alert-title');
    dialog.setAttribute('aria-describedby','amelia-alert-message');
    dialog.innerHTML = '<div class="alert-header"><button type="button" class="alert-close" aria-label="Cerrar">X</button><img class="alert-img" alt=""></div>' +
      '<div class="alert-body"><span class="alert-title" id="amelia-alert-title"></span><span class="alert-message" id="amelia-alert-message"></span><div class="question-buttons"></div></div>';
    const find = selector => dialog.querySelector(selector);
    find('.alert-header').classList.add(tipo+'-bg');
    find('img').src='/dashboard/js/img/'+tipo+'.png';
    find('.alert-title').textContent=title;
    find('.alert-message').textContent=String(message).replace(/<br\s*\/?>/gi,'\n').replace(/<\/?(b|strong)>/gi,'');
    function finish(result){
      dialog.close(result);
      dialog.remove();
      resolve(result);
    }
    const cancel=()=>finish('cancel');
    find('.alert-close').onclick=cancel;
    function button(label,css,action) {
      const b=document.createElement('button');
      b.type='button';
      b.className=css;
      b.textContent=label;
      b.onclick=action;
      find('.question-buttons').append(b);
      return b;
    }
    const ask=tipo==='question';
    const ok=button(ask?confirmText:buttonText,(ask?'confirm-button ':'alert-button ')+tipo+'-bg '+tipo+'-btn',()=>finish(ask?'confirm':'ok'));
    if(ask)button(cancelText,'cancel-button error-bg error-btn',cancel);
    dialog.oncancel=e=>{e.preventDefault();cancel();};
    dialog.onclick=e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))cancel();
    };
    document.body.append(dialog);
    dialog.showModal();
    ok.focus({preventScroll:true});
  });
  colaAlertas=colaAlertas.then(mostrar,mostrar);
  return colaAlertas;
}
function msgAlert(type,title,message){return cuteAlert({type,title,message});}
function msgQuestion(title,message){return cuteAlert({type:'question',title,message});}
async function confirmarAmelia(message){return (await msgQuestion('Mensaje',message))==='confirm';}
function msgToast(type,message){return cuteToast({type:type==='danger'?'error':type,message,timer:5000});}

// Compatibilidad con las pantallas que aún llaman a alert con texto libre.
window.alert = function(message){
  const text=String(message);
  const type=/error|fall[oó]|no se (pudo|encontró|confirmó)|failed|no soporta/i.test(text)?'danger':
    /correctamente|éxito|actualizada|guardad[oa]|eliminad[oa]/i.test(text)?'success':
    /seleccion|revisa|debe|falta|verifica|introduce|escribe|requerid|ya est|no puede|no hay/i.test(text)?'warning':'info';
  return msgAlert(type,'Mensaje',text);
};

function cuteToast({type,message,timer=1000}){return new Promise((resolve)=>{if(document.querySelector(".toast-container")){document.querySelector(".toast-container").remove();}
const body=document.querySelector("body");const scripts=document.getElementsByTagName("script");let currScript="";for(let script of scripts){if(script.src.includes("cute-alert.js")){currScript=script;}}
var ext = ".png";
if(type == "cargando"){
  ext = ".gif"
}
let src=currScript.src;src=src.substring(0,src.lastIndexOf("/"));const template=`
    <div class="toast-container ${type}-bg"
style="
    background-color:rgba(44, 116, 116, 0.67);
    z-index:100000;
    position:fixed;
    top:50%;
    left:44%;
    right:44%;
">
      <div>
        <div class="toast-frame">
          <img class="toast-img" src="${src}/img/${type}${ext}" />
          <span class="toast-message">${message}</span>
          <div class="toast-close">X</div>
        </div>
        <div class="toast-timer ${type}-timer" style="animation: timer ${timer}ms linear;"/>
      </div>
    </div>
    `;body.insertAdjacentHTML("afterend",template);const toastContainer=document.querySelector(".toast-container");setTimeout(()=>{toastContainer.remove();resolve();},timer);const toastClose=document.querySelector(".toast-close");toastClose.addEventListener("click",()=>{toastContainer.remove();resolve();});});}