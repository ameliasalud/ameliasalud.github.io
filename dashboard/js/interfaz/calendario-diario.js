// Calendario por folio y producto. Una fecha contratada puede no tener turnos.
(() => {
  const by=id=>document.getElementById(id);
  const calendar=by('agendaServicio'), detail=by('asignarDia');
  const grid=by('diasAgenda'), form=by('formTurnoDia');
  const type=form.elements.turno, person=form.elements.prof;
  const start=form.elements.horaInicio, end=form.elements.horaFin;
  const iso=d=>new Date(d).toISOString().slice(0,10);
  const hour=h=>String(h%24).padStart(2,'0')+':00';
  const norm=s=>(s||'').toLowerCase().trim().replace('í','i').replace(/^diurno$/,'dia');
  const dateLabel=(date,options)=>new Date(date+'T12:00:00Z').toLocaleDateString('es-MX',{timeZone:'UTC',...options});
  const active=t=>t.profesional && norm(t.estado)!=='cancelado';
  let key,data,busy=false,changed=false,selected;
  const errors={
    51101:'No se encontró el servicio para este proveedor.',
    51102:'La fecha está cerrada o fuera del servicio.',
    51103:'La asignación cambió o no tiene un servicio identificado. Revisa el calendario.',
    51104:'Revisa el turno y el profesional seleccionado.',
    51105:'Ya existe un turno de ese tipo o uno incompatible en esta fecha.',
    51106:'El horario se cruza con otro turno del servicio o del profesional. Revisa también el día anterior y el siguiente.',
    51107:'Revisa la duración del turno.'
  };
  async function request(accion,values={}){
    const response=await ameliaFetch(cn+'CalendarioDiario',{method:'POST',headers:{'X-Amelia':'Admin'},
      body:new URLSearchParams({...key,accion,...values})});
    const result=await response.json().catch(()=>null);
    if(!response.ok || !result) throw Error(errors[result?.codigo] || (response.status===401?'Vuelve a iniciar sesión.':'No se pudo consultar o actualizar el calendario. Intenta de nuevo.'));
    return result;
  }
  function add(parent,tag,cls,text){
    const node=document.createElement(tag);
    node.className=cls;
    if(text!=null)node.textContent=text;
    parent.append(node);
    return node;
  }
  function status(d){
    const tasks=d.turnos.filter(active);
    const has=s=>tasks.some(t=>norm(t.estado)===s);
    if(tasks.length && tasks.every(t=>norm(t.estado)==='finalizado'))return ['Finalizado','success','success'];
    if(d.fecha<data.hoy && (has('iniciado')||has('incompleto')||has('incidencia')))return ['Incompleto','white','warning'];
    if(has('iniciado'))return ['Iniciado','info','primary'];
    if(has('incompleto')||has('incidencia'))return ['Incompleto','white','warning'];
    if(d.turnos.length && d.turnos.every(t=>norm(t.estado)==='cancelado'))return ['Cancelado','danger','danger'];
    if(d.fecha<data.hoy || has('vencido'))return ['Vencido','danger','danger'];
    return tasks.length?['Asignado','primary','info']:['Pendiente','warning','warning'];
  }
  function showShift(parent,t,full){
    const row=add(parent,'span','franja');
    const label=add(row,'small','');
    add(label,'b','text-capitalize',t.tipo);
    const hours=t.inicio && t.fin?t.inicio+'–'+t.fin:'';
    label.append(' '+hours+(full && hours && t.fin<=t.inicio?' (+1 día)':''));
    if(full) add(row,'small','',t.estado);
    const who=add(row,'span','persona');
    const photo=add(who,'img','');
    photo.alt='';
    photo.onerror=()=>{photo.onerror=null;photo.src='img/avatarp.png';};
    photo.src=t.foto?imagenAPI(t.foto.includes('/')?t.foto:'img/users/'+t.foto):'img/avatarp.png';
    const name=t.nombre?.trim()||(t.profesional?'Profesional asignado':'Sin asignar');
    add(who,'span','',name).title=name;
    row.title=[t.tipo,hours,name,t.estado].join(' · ');
  }
  function draw(){
    grid.replaceChildren();
    const days=data.dias||[];
    if(!days.length){by('notaAgenda').textContent='Este servicio no tiene fechas registradas.';return;}
    by('notaAgenda').textContent=data.cerrado?'Solo consulta':'Selecciona un día para consultar o asignar turnos.';
    for(const label of ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'])add(grid,'strong','',label);
    let lastWeek;
    for(const d of days){
      d.turnos??=[];
      const date=new Date(d.fecha+'T00:00:00Z');
      const col=(date.getUTCDay()+6)%7;
      const week=iso(date.getTime()-col*86400000);
      if(lastWeek!==week){
        for(let i=0;i<7;i++)add(grid,'span','dia vacio','—');
        lastWeek=week;
      }
      const [state,tone,badge]=status(d);
      const card=document.createElement('button');
      card.type='button';
      card.className='dia tono-'+tone;
      card.dataset.fecha=d.fecha;
      card.title=dateLabel(d.fecha,{dateStyle:'full'});
      const top=add(card,'span','fecha');
      add(top,'b','',dateLabel(d.fecha,{day:'numeric',month:'short'}));
      add(top,'span','badge bg-'+badge,state);
      const assigned=d.turnos.filter(t=>t.profesional);
      for(const t of assigned) showShift(card,t,false);
      if(!assigned.length)add(card,'span','sin','Sin asignar');
      card.onclick=()=>openDay(d);
      grid.children[grid.children.length-7+col].replaceWith(card);
    }
  }
  function updateTime(){
    const all=type.value==='24 Horas';
    end.readOnly=all;
    if(all)end.value=start.value;
    end.setCustomValidity(!all&&start.value===end.value?'La hora final debe ser diferente.':'');
    by('otroDia').textContent=end.value && end.value<=start.value?'Termina al día siguiente.':'';
  }
  type.onchange=()=>{
    const item=data.tipos.find(t=>t.nombre===type.value);
    start.value=item?hour(item.inicio):'';
    end.value=item?hour(item.fin):'';
    updateTime();
  };
  start.oninput=end.oninput=updateTime;
  function openDay(d){
    selected=d;
    by('fechaAgenda').textContent=dateLabel(d.fecha,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const list=by('turnosDia');
    list.replaceChildren();
    const canEdit=!data.cerrado && d.editable;
    let used=0;
    for(const t of d.turnos){
      if(!t.profesional && norm(t.estado)==='pendiente')continue;
      if(norm(t.estado)!=='cancelado')used|=data.tipos.find(k=>norm(k.nombre)===norm(t.tipo))?.grupo??7;
      const row=add(list,'div','fila');
      showShift(row,t,true);
      if(canEdit && t.profesional && ['asignado','aceptado'].includes(norm(t.estado))){
        add(row,'button','btn btn-sm btn-outline-danger','Liberar').onclick=async()=>{
          if(await confirmarAmelia('¿Liberar el turno '+t.tipo+' de '+t.nombre+' en esta fecha?'))
            await save('liberar',{registro:t.id,prof:t.profesional});
        };
      }
    }
    if(!list.children.length)add(list,'div','text-muted','Sin turnos asignados');
    type.replaceChildren(new Option('Selecciona un turno',''));
    for(const t of data.tipos)if(!(used&t.grupo))type.add(new Option(t.nombre[0].toUpperCase()+t.nombre.slice(1),t.nombre));
    type.onchange();
    person.replaceChildren(new Option('Selecciona un profesional',''));
    for(const p of data.profesionales||[])person.add(new Option(p.nombre,p.id));
    form.hidden=!canEdit||type.length===1;
    by('notaDia').textContent=!canEdit?'Solo consulta':form.hidden?'Ya están cubiertos los tipos de turno disponibles.':'';
    if(!detail.open)detail.showModal();
    if(window.jQuery?.fn.select2){
      if($(person).data('select2'))$(person).select2('destroy');
      if(!form.hidden)$(person).select2({width:'100%',dropdownParent:$(detail),placeholder:'Selecciona un profesional'});
    }
  }
  async function save(action,values){
    if(busy)return;
    busy=true;
    detail.inert=true;
    try{
      const result=await request(action,{fecha:selected.fecha,...values});
      if(!result.ok)throw Error('No se confirmó el cambio.');
      changed=true;
      detail.close();
      grid.inert=true;
      try{data=await request('ver');draw();}
      catch{calendar.close();throw Error('Cambio guardado. Vuelve a abrir el calendario para actualizarlo.');}
      await msgAlert('success','Mensaje',action==='liberar'?'Turno liberado.':'Turno asignado.');
    }catch(e){await msgAlert('warning','Mensaje',e.message);}
    finally{busy=false;detail.inert=false;grid.inert=false;}
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(form.hidden||!person.value||!type.value)return;
    save('asignar',Object.fromEntries(new FormData(form)));
  };
  for(const dialog of [calendar,detail]){
    dialog.querySelector('.btn-close').onclick=()=>{if(!busy)dialog.close();};
    dialog.oncancel=e=>{if(busy)e.preventDefault();};
  }
  calendar.onclose=()=>{if(changed)listarServiciosAdmin();changed=false;};
  window.abrirCalendarioDia=async(id,producto)=>{
    if(busy||calendar.open)return;
    busy=true;
    key={id,producto};
    try{
      by('tituloAgenda').textContent='Calendario · '+id.toUpperCase();
      data=await request('ver');
      draw();
      calendar.showModal();
      calendar.querySelector('.zona').scrollTop=0;
    }catch(e){msgAlert('danger','Mensaje',e.message);}
    finally{busy=false;}
  };
})();
