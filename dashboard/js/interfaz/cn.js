(function () {
    'use strict';
    // Activa una sola base. El proxy local de AmeliaAdmin escucha en 55894.
    // const apiBase = 'http://127.0.0.1:55894/';
    const apiBase = 'https://apiameliasandbox.somee.com/';
    const baseImagenes = apiBase;
    const baseLogos = baseImagenes + 'img/prov/';
    const baseFotos = baseImagenes + 'img/users/';
    function imagenAPI(valor) {
        const ruta = String(valor || '').trim().replace(/\\/g, '/');
        const normal = ruta.startsWith(baseImagenes) ? ruta.slice(baseImagenes.length) : ruta;
        const local=normal.match(/^\/?img\/local\/([a-f0-9]{32})\.png$/i);
        if(local)return apiBase+'Admin/index.ashx?Comando=ImagenLocal&foto='+local[1];
        const foto = normal.match(/^\/?img\/(prov|users)\/([a-z0-9_-][\w.-]*\.(?:png|jpe?g|webp|gif))$/i);
        if (foto) return (foto[1].toLowerCase()==='prov' ? baseLogos : baseFotos) + foto[2];
        return /^\/?img\/(?!prov\/|users\/)[\w/-]+\.(?:png|jpe?g|webp|gif)$/i.test(normal)
            ? '/' + normal.replace(/^\//,'') : '/img/avatar.png';
    }
    const pantallas = {
    "codigossat.html": "Admin/CodigosSat.ashx",
    "cotizacionespendientes.html": "Admin/CotizacionesPendientes.ashx",
    "cotizacionespendientesr.html": "Admin/CotizacionesPendientesR.ashx",
    "matriculas.html": "Admin/Matriculas.ashx",
    "pacientesadmin.html": "Admin/PacientesAdmin.ashx",
    "servicios.html": "Admin/Servicios.ashx",
    "addpaciente.html": "Admin/addPaciente.ashx",
    "addpacienteservicio.html": "Admin/addPacienteServicio.ashx",
    "addprofesional.html": "Admin/addProfesional.ashx",
    "addprofesionalr.html": "Admin/addProfesionalR.ashx",
    "addserviciosolicitado.html": "Admin/addServicioSolicitado.ashx",
    "addempresa.html": "Admin/addempresa.ashx",
    "addpedido.html": "Admin/addpedido.ashx",
    "cartadeservicio - copia - copia.html": "Admin/cartadeservicio_copia_copia.ashx",
    "cartadeservicio - copia.html": "Admin/cartadeservicio_copia.ashx",
    "cartadeservicio.html": "Admin/cartadeservicio.ashx",
    "citas.html": "Admin/citas.ashx",
    "citas_add.html": "Admin/citas_add.ashx",
    "consentimiento.html": "Admin/consentimiento.ashx",
    "documento.html": "Admin/documento.ashx",
    "hojaclinica.html": "Admin/hojaclinica.ashx",
    "hojaclinicar.html": "Admin/hojaclinicaR.ashx",
    "hojaclinicara.html": "Admin/hojaclinicaRA.ashx",
    "hojaclinica_rangor.html": "Admin/hojaclinica_rangoR.ashx",
    "hojaclinica_rangor2.html": "Admin/hojaclinica_rangoR2.ashx",
    "index.html": "Admin/index.ashx",
    "listaasistencias.html": "Admin/listaasistencias.ashx",
    "ordenes.html": "Admin/ordenes.ashx",
    "pacientes.html": "Admin/pacientes.ashx",
    "panel_proveedor.html": "Admin/panel_proveedor.ashx",
    "panelprincipal.html": "Admin/panelprincipal.ashx",
    "panelprincipalr.html": "Admin/panelprincipalR.ashx",
    "panelservicios.html": "Admin/panelservicios.ashx",
    "perfilprofesional.html": "Admin/perfilProfesional.ashx",
    "productos.html": "Admin/productos.ashx",
    "productos_prov.html": "Admin/productos_prov.ashx",
    "profecional_add.html": "Admin/profecional_add.ashx",
    "profesionales.html": "Admin/profesionales.ashx",
    "profesionalesdesalud.html": "Admin/profesionalesdesalud.ashx",
    "rcp3.html": "Admin/rcp3.ashx",
    "receta_add.html": "Admin/receta_add.ashx",
    "recetas.html": "Admin/recetas.ashx",
    "recovery.html": "Admin/recovery.ashx",
    "registro.html": "Admin/registro.ashx",
    "servicios_cruzroja.html": "Admin/servicios_cruzroja.ashx",
    "servicios_prov.html": "Admin/servicios_prov.ashx",
    "servicios_solicitados.html": "Admin/servicios_solicitados.ashx",
    "serviciossolicitados.html": "Admin/serviciossolicitados.ashx",
    "soporte.html": "Admin/soporte.ashx",
    "sucursal_add.html": "Admin/sucursal_add.ashx",
    "valoracion.html": "Admin/valoracion.ashx"
};
    if (typeof window === 'undefined') {
        module.exports = {pantallas, baseLogos, baseFotos, imagenAPI};
        return;
    }
    // Live Server solo sirve archivos. La sesion y los ASHX comparten el origen de AmeliaAdmin.
    if (['localhost','127.0.0.1'].includes(location.hostname) && ['5500','5501'].includes(location.port)) {
        window.ameliaRedirigiendo = true;
        location.replace('http://127.0.0.1:55894/index.html');
        return;
    }
    const pagina = decodeURIComponent(location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const handler = pantallas[pagina];
    // No usar REQ como respaldo. Las pantallas sin contrato quedan sin ruta.
    window.imagenAPI = imagenAPI;
    window.root = apiBase;
    window.ameliaEndpoint = handler ? window.root + handler : '/sin-interfaz';
    window.cn = window.ameliaEndpoint + '?Comando=';
    window.ameliaPendientes = ["CatalogoMedikit"];

    if (pagina==='index.html') window.ameliaPendientes=window.ameliaPendientes.filter(x=>x!=='Infouserapp');
    if (typeof document==='undefined') return;
    window.ameliaFetch = (url, options={}) => fetch(url, {...options, credentials:'include'});
    // Las páginas cargan distintas versiones de jQuery. Aplicar la cookie solo a la API.
    const open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url, ...args) {
        const result = open.call(this,method,url,...args);
        if (new URL(url,location.href).origin === new URL(apiBase).origin && new URL(url,location.href).pathname.startsWith('/Admin/')) {
            this.withCredentials=true;
            this.addEventListener('load',()=>{
                if(this.status===401 && localStorage.getItem('sesion')==='1' && pagina!=='index.html'){
                    localStorage.removeItem('sesion');
                    location.replace('/index.html');
                }
            },{once:true});
        }
        return result;
    };
    let saliendo=false;
    async function salir(){
        if(saliendo)return;
        saliendo=true;
        if(!await confirmarAmelia('¿Estás seguro de que deseas cerrar sesión?')){
            saliendo=false;
            return;
        }
        try{
            const r=await fetch(apiBase+'Admin/index.ashx?Comando=CerrarSesion',{credentials:'include',method:'POST',headers:{'X-Amelia':'Admin'}});
            if(!r.ok)throw Error();
            localStorage.clear();sessionStorage.clear();location.replace('/index.html');
        }catch(e){saliendo=false;alert('No se pudo cerrar la sesión. Revisa la conexión y vuelve a intentarlo.');}
    }
    window.cerrar=salir;
    document.addEventListener('click',e=>{
        const el=e.target.closest('[onclick*="cerrar("],a[href="index.html"],[data-target="#logoutModal"],[data-bs-target="#logoutModal"]');
        if(el && (el.getAttribute('onclick')||el.matches('[data-target="#logoutModal"],[data-bs-target="#logoutModal"]')||/cerrar|salir/i.test(el.textContent))){
            e.preventDefault();e.stopImmediatePropagation();salir();
        }
    },true);
    if(pagina!=='index.html'){
        window.addEventListener('pageshow',async()=>{
            try{
                const r=await fetch(apiBase+'Admin/index.ashx?Comando=Infouserapp',{cache:'no-store', credentials:'include'});
                if(r.status===401){localStorage.clear();location.replace('/index.html');}
            }catch(e){}
        });
    }
})();

