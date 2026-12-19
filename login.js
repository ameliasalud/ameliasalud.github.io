'use strict';
const form = document.getElementById('acceso');
const aviso = document.getElementById('aviso');
const btn = document.getElementById('entrar');
const pwd = document.getElementById('password');
const url = window.cn;
let active = false;
async function request(cmd, body, check = false) {
  const options = {credentials:'include', cache:'no-store', signal:AbortSignal.timeout(25000)};
  if (body || check) options.headers = {'X-Amelia':'Admin'};
  if (body) Object.assign(options,{method:'POST', body});
  const r = await fetch(url+cmd,options);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
async function display(session, message) {
  if(session){
    const p=await request('Infouserapp');
    if(!p.idu) throw new Error('401');
    for(const k of ['idu','idprovsalud','nombre','Apellido','rol','email'])localStorage.setItem(k,p[k]??'');
    localStorage.setItem('usuario',p.email);
    localStorage.setItem('Nombre',p.nombre);
    localStorage.setItem('sesion','1');
    location.replace('/panelprincipal.html');
    return;
  }
  active = session;
  for (const input of form.querySelectorAll('input')) input.disabled = session;
  btn.textContent = session ? 'Cerrar sesión' : 'Acceso';
  btn.disabled = false;
  aviso.textContent = message;
}
async function init() {
  try {
    const state = await request('EstadoLocal');
    if (typeof state.activa !== 'boolean') throw new Error();
    try {
      await request('EstadoLocal',null,true);
    } catch {
      aviso.textContent='Somee responde, pero el navegador todavía no puede enviar el inicio de sesión. Recarga al actualizar el servidor.';
      return;
    }
    await display(state.activa,state.activa ? 'Sesión activa. Abriendo panel…' : 'Sandbox conectado. Usa solo una cuenta de prueba.');
  } catch {
    aviso.textContent='No se pudo consultar la sesión de Somee. Recarga para reintentar.';
  }
}
document.getElementById('iconPassword').onclick=()=>{pwd.type=pwd.type==='password'?'text':'password';};
form.addEventListener('submit', async event=>{
  event.preventDefault();
  if(btn.disabled)return;
  if(active && !await confirmarAmelia('¿Estás seguro de que deseas cerrar sesión?'))return;
  btn.disabled=true;
  aviso.textContent='Verificando…';
  try {
    if(active){
      await request('CerrarSesion',new URLSearchParams());
      display(false,'Sesión cerrada.');
      return;
    }
    const data=new URLSearchParams({User:document.getElementById('username').value.trim(),Pwd:pwd.value,Recordar:document.getElementById('customCheck').checked?'1':'0'});
    const result=await request('LoginappSecure',data);
    if(String(result.status)!=='1')throw new Error('401');
    const state=await request('EstadoLocal');
    await display(state.activa,state.activa?'Sesión iniciada. Abriendo panel…':'El navegador no conservó la cookie de sesión de Somee.');
  }catch(e){
    aviso.textContent=({'401':'Verifica tu cuenta de prueba y tus permisos.','429':'Espera un minuto antes de volver a intentar.'})[e.message]||'No se pudo completar la operación con Somee.';
  }finally{pwd.value='';btn.disabled=false;}
});
init();

