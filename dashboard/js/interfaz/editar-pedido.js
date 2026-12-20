async function editarPedido(locale) {
  const id = new URLSearchParams(location.search).get('id');
  const by = key => document.getElementById(key);
  const section = by('divSeccionServicio');
  const header = document.createElement('div');
  header.className = 'card p-3 mb-3';
  header.innerHTML = '<div class="d-flex align-items-center justify-content-between"><h5 class="mb-0" id="tituloPedido">Cargando pedido…</h5><a href="panelservicios.html">Volver a servicios</a></div><div id="pacientePedido" class="mt-2"></div><div role="alert" class="text-danger" id="avisoPedido"></div>';
  section.parentElement.replaceChildren(header,section);
  section.hidden = true;
  document.documentElement.classList.remove('cargando-edicion');
  const aviso = msg => by('avisoPedido').textContent = msg;
  async function api(body) {
    const r = await ameliaFetch(cn + (body ? 'ModificarPedidoServicio' : 'ObtenerPedidoEdicion&id='+encodeURIComponent(id)), {
      method:body?'POST':'GET', headers:{'X-Amelia':'Admin','Content-Type':'application/json'},
      body:body && JSON.stringify(body), cache:'no-store'
    });
    if (!r.ok) throw Error(({401:'Sesión vencida. Inicia sesión de nuevo.',403:'Sin permiso para consultar este pedido.',404:'Pedido o función no disponible. Verifica el folio y la versión de la API.',409:'El pedido cambió o se cerró. Recarga antes de continuar.',422:'Revisa los rangos y las fechas protegidas.'})[r.status] || 'No se pudo completar la operación.');
    return r.json();
  }
  try {
    const p = await api();
    p.catalogo ??= [];
    p.servicios ??= [];
    for (const servicio of p.servicios) {
      servicio.fechas ??= [];
      servicio.definiciones ??= [];
      for (const fecha of servicio.fechas) fecha.turnos ??= [];
    }
    const read = p.soloLectura;
    by('tituloPedido').textContent = (read?'Consulta':'Editar pedido')+' · '+id;
    by('pacientePedido').textContent = [p.paciente,p.proveedor,read?'Solo lectura':'Las fechas vencidas o con actividad están protegidas. Al cambiar los días se prorratea el importe contratado.'].filter(Boolean).join(' · ');
    const right = section.children[1];
    right.className = 'col-lg-8 order-1';
    section.children[0].className = 'col-lg-4 order-0';
    right.innerHTML = '<div class="card p-3"><h5>Servicios del pedido</h5><div id="altaLinea" class="mb-3"><select class="form-select" aria-label="Agregar servicio" id="nuevoServicio"></select></div><div id="lineas"></div><div class="text-end mt-3"><strong id="importePedido"></strong></div><div class="mt-3 text-end"><button id="modificarPedido" class="btn btn-primary">Guardar cambios</button></div></div>';
    section.hidden=false;
    by('altaLinea').hidden=read;
    const save=by('modificarPedido');
    save.hidden=read;
    const money=n=>n.toLocaleString('es-MX',{style:'currency',currency:'MXN'});
    const day=s=>Date.parse(s+'T00:00:00Z')/86400000;
    const interval=(a,b)=>Array.from({length:day(b)-day(a)+1},(_,i)=>new Date((day(a)+i)*86400000).toISOString().slice(0,10));
    const continuous=dates=>dates.length && day(dates.at(-1))-day(dates[0])+1===dates.length;
    const init=s=>({...s,tipo:s.tipo?.toLowerCase()==='rango' && continuous(s.fechas.map(f=>f.fecha))?'rango':'libre',
      dates:s.fechas.map(f=>f.fecha), locked:s.fechas.filter(f=>f.bloqueada).map(f=>f.fecha)});
    const lines=p.servicios.map(init);
    let current=lines[0], picker, total, incomplete=false;
    const price=s=>s.fechas.length?Math.round(s.total*100*s.dates.length/s.fechas.length)/100:s.total;
    const payload=()=>lines.map(s=>({producto:s.producto,tipo:s.tipo,fechas:s.dates}));
    const original=JSON.stringify(payload());
    function element(parent,tag,css,label,action){
      const el=document.createElement(tag);
      el.className=css; el.textContent=label;
      if(action) el.onclick=action;
      parent.append(el);
      return el;
    }
    function render(){
      const list=by('lineas'), select=by('nuevoServicio');
      list.replaceChildren();
      select.replaceChildren(new Option('Agregar servicio al pedido…',''));
      for(const s of p.catalogo) if(!lines.some(x=>x.producto===s.producto))
        select.add(new Option(s.nombre+' · '+money(s.total),s.producto));
      if (!read) $(select).val('').trigger('change.select2');
      total=p.total-p.servicios.reduce((n,s)=>n+s.total,0);
      for(const s of lines){
        total+=price(s);
        const box=element(list,'div','border rounded p-3 mb-2 '+(s===current?'border-primary':''),'');
        box.style.cursor='pointer';
        box.addEventListener('click',event=>{
          if(s!==current && !event.target.closest('button')) choose(s);
        });
        element(box,'button','btn btn-link p-0 text-start fw-bold',(s.nombre||String(s.producto)).replace(/\s+\d+\s+d[ií]as?\s*$/i,''),()=>choose(s));
        element(box,'div','my-2',money(price(s))+' · '+s.dates.length+' fechas · '+s.tipo);
        if(!s.dates.length) element(box,'small','d-block',read?[s.inicio,s.fin].filter(Boolean).map(x=>x.slice(0,10)).join(' – '):'Selecciona las fechas en el calendario.');
        for(const d of s.dates){
          const locked=read||s.locked.includes(d);
          const shifts=s.fechas.find(f=>f.fecha===d)?.turnos||[];
          const chip=element(box,'button','btn btn-sm me-1 mb-1 '+(locked?'btn-label-secondary':'btn-outline-primary'),d.split('-').reverse().join('/')+(locked?' 🔒':' ×'),()=>{
            s.dates=s.dates.filter(x=>x!==d);
            if(!continuous(s.dates)) s.tipo='libre';
            choose(s);
          });
          chip.disabled=locked;
          chip.title=shifts.map(t=>t.turno+' '+t.estatus).join(', ') || (locked?'Protegida':'Quitar fecha');
        }
        if(!read && !s.locked.length && lines.length>1)
          element(box,'button','btn btn-sm btn-link text-danger','Quitar servicio',async()=>{
            if(!await confirmarAmelia('¿Quitar '+s.nombre+' del pedido? Los cambios se aplicarán al guardar.'))return;
            lines.splice(lines.indexOf(s),1);choose(lines[0]);});
      }
      by('importePedido').textContent='Total '+money(total);
      save.disabled=incomplete || !lines.length || lines.some(s=>!s.dates.length) || original===JSON.stringify(payload());
    }
    function choose(s){
      current=s; incomplete=false;
      picker?.destroy();
      const range=s.tipo==='rango';
      by('tipoLibre').checked=!range; by('tipoRango').checked=range;
      by('tipoLibre').disabled=by('tipoRango').disabled=read;
      by('divLibre').style.display='block';
      by('divLibre').querySelector('label').textContent=read?'Fechas contratadas':range?'Selecciona inicio y fin':'Selecciona fechas individuales';
      const dates=s.dates.filter(d=>read||!s.locked.includes(d));
      picker=flatpickr('#flatpickr-multi',{inline:true,locale,mode:range?'range':'multiple',
        minDate:read?undefined:p.hoy,
        disable:read?[]:s.locked,
        defaultDate:range&&dates.length?[dates[0],dates.at(-1)]:dates,
        onChange(values,_,fp){
          if(read)return;
          incomplete=range&&values.length===1;
          if(incomplete){render();return;}
          const chosen=values.map(d=>fp.formatDate(d,'Y-m-d'));
          s.dates=[...new Set([...s.locked,...(range&&chosen.length===2?interval(...chosen):chosen)])].sort();
          if(range&&!continuous(s.dates)){s.tipo='libre';choose(s);return;}
          render();
        }
      });
      picker.calendarContainer.inert=read;
      render();
    }
    by('tipoLibre').onchange=()=>{current.tipo='libre';choose(current);};
    by('tipoRango').onchange=async()=>{
      if(current.dates.length && !continuous(current.dates)){
        const days=interval(current.dates[0],current.dates.at(-1));
        if(days.some(d=>d<p.hoy&&!current.dates.includes(d))||!await confirmarAmelia('¿Incluir todos los días intermedios?')){choose(current);return;}
        current.dates=days;
      }
      current.tipo='rango';choose(current);
    };
    $('#nuevoServicio').on('change.pedido', e=>{
      const c=p.catalogo.find(x=>x.producto===Number(e.target.value));
      if(!c)return;
      const s=init(p.servicios.find(x=>x.producto===c.producto)||{...c,fechas:[],definiciones:[]});
      lines.push(s);choose(s);
    });
    save.onclick=async()=>{
      if(read||save.disabled)return;
      let freed=0,added=0,undefinedDays=0;
      for(const s of p.servicios){
        const next=lines.find(x=>x.producto===s.producto);
        for(const f of s.fechas) if(!next?.dates.includes(f.fecha)) freed+=f.turnos.filter(t=>t.enfermero).length;
      }
      for(const s of lines) for(const d of s.dates) if(!s.fechas.some(f=>f.fecha===d)){
        added+=s.definiciones.length;
        if(!s.definiciones.length)undefinedDays++;
      }
      if(!await confirmarAmelia(['Asignaciones que se liberan: '+freed,'Turnos nuevos sin asignar: '+added,'Fechas por definir turnos: '+undefinedDays,'Total anterior: '+money(p.total),'Nuevo total: '+money(total),'¿Guardar los cambios?'].join('\n')))return;
      save.disabled=true;section.inert=true;
      try{
        const result=await api({id,version:p.version,servicios:payload()});
        if(!result.ok)throw Error('Recarga para verificar el pedido.');
        await msgAlert('success','Mensaje','Pedido actualizado correctamente.');
        location.href='panelservicios.html';
      }catch(e){msgAlert('danger','Mensaje',e.message);section.inert=false;render();header.scrollIntoView();}
    };
    choose(current);
    if (!read && $.fn.select2) {
      $('#nuevoServicio').select2({
        placeholder: 'Agregar servicio al pedido…',
        width: '100%',
        minimumResultsForSearch: 0,
        language: { noResults: () => 'No se encontraron servicios' }
      }).on('select2:open', () => {
        document.querySelector('.select2-container--open .select2-search__field')?.focus();
      });
    }
  } catch(e){by('tituloPedido').textContent='Detalle del pedido';aviso(e.message);msgAlert('danger','Mensaje',e.message);}
}
