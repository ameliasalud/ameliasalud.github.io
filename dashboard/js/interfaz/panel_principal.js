function estadoPanel(codigo, tieneTurnoIniciado) {
    let clave = String(codigo || '').trim().toLowerCase();
    // Solo los servicios abiertos dependen del turno activo.
    if (['p','a','s','i'].includes(clave)) {
        clave = Number(tieneTurnoIniciado) === 1 ? 'i' : 'p';
    }
    const estados = {
        p:['Pendientes','Pendiente','warning','naranja'],
        i:['EnProceso','En curso','primary','azul'],
        c:['Cancelados','Cancelado','danger','rojo'],
        t:['Completados','Terminado','success','verde']
    };
    const [grupo,nombre,tono,colorPin] = Object.hasOwn(estados,clave) ? estados[clave] : [null,'Sin clasificar','secondary',0];
    return {grupo,nombre,tono,colorPin};
}

$( document ).ready(function() {
  listarServiciosAdmin();
   // listarServicios();
   listarRendimiento();
});



function definirTurnos(idServicio) {

    jQuery.noConflict();
  
  var modal = new bootstrap.Modal(document.getElementById('modalTurnos'));
            modal.show();
    document.getElementById("txtIdPedido").value = idServicio;

    // resetear primero
    document.querySelectorAll("#divTurnos .card").forEach(card => {
        card.querySelector(".turno-check").checked = false;
    });

    $.ajax({
        type: "GET",
        url: cn + "SeleccionarTurnosDefinidosServicio&idServicio=" + idServicio,
        success: function (result) {

            result = result.split("<")[0];
            let data = JSON.parse(result);

            data.forEach(turnoDB => {
                document.querySelectorAll("#divTurnos .card").forEach(card => {
                    let check = card.querySelector(".turno-check");
                    if (check.dataset.turno === turnoDB.turno) {
                        check.checked = true;
                        card.querySelector(".hora-inicio").value =
                            turnoDB.horainicio.substring(0,5);
                        card.querySelector(".hora-fin").value =
                            turnoDB.horafin.substring(0,5);
                    }
                });
            });

          
        }
    });
}

function guardarTurnos() {
    let turnos = [];
    document.querySelectorAll("#divTurnos .card").forEach(card => {
        let check = card.querySelector(".turno-check");
        if (check && check.checked) {
            let turno = check.dataset.turno;
            let inicio = card.querySelector(".hora-inicio")?.value;
            let fin = card.querySelector(".hora-fin")?.value;
            turnos.push({
                turno: turno,
                inicio: inicio,
                fin: fin
            });
        }
    });
    /*if (turnos.length === 0) {
        alert("Selecciona al menos un turno");
        return;
    }*/
   console.log(turnos);
    $.ajax({
        type: "post",
        url: cn + "GuardarTurnosServicio",
        //crossDomain: true,
        /*headers: {
            "Authorization": "Bearer " + obtenerToken()
        },*/
        data: { idServicio: document.getElementById("txtIdPedido").value,
            turnos: JSON.stringify(turnos)},
        success: function (result) {
            msgAlert("success", "Mensaje", "Turnos Definidos Correctamente");
            listarServiciosAdmin();
            var modal = bootstrap.Modal.getInstance(document.getElementById('modalTurnos'));
            modal.hide();
        },
        error: function (er) {
            msgAlert("warning", "Mensaje", "Ocurrió un error, inténtalo de nuevo" + er);
        }
    });
}

function eliminarServicio(id){
  cuteAlert({
      type: "question",
      title: "Mensaje",
      message: "¿Seguro que quiere eliminar este servicio? "+id,
      confirmText: "Ok",
      cancelText: "Cancelar"
  }).then((e)=>{
  if (e == ("confirm")){
      $.ajax({
          type: "GET",
          url: cn + "EliminarServicioAdmin&Ids=" + id,
          success: function (result) {

            listarServiciosAdmin();
            msgAlert("success", "Mensaje", "Servicio eliminado");
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {   
          }
      });  
  } else {
    console.log("cancelado");
  }
  }) 
}


function detalleEstatus(valor){



  valor = valor.split('|');
  if(valor[0] == "Pendiente"){
    document.getElementById("divDetalleServ").innerHTML = `
          <center>
          <h6>Servicio pendiente es necesario asignar un colaborador </h4>
          <table>
            <tr>
                <td> <a href="#" class="btn btn-outline-primary btn-sm" name="${valor[1]}" onclick="verProf(this.name)"><i class="fa fa-heartbeat"></i> Ver profesionales</a></td>
            </tr>
          </table>
        </center>
    `; 
    jQuery.noConflict();
    var modal = new bootstrap.Modal(document.getElementById('modalEstatus'));
modal.show();
        // $('#logoutModal').modal('hide'); // cerrar 
  }
  else if("Asignado"){
    listarTurnosAsignados(valor[1]);
    var modal = new bootstrap.Modal(
                document.getElementById('modalTurnosAsignados')
            );
            modal.show();
  }
}

function verProf(valor){
  localStorage.setItem("idserxasig", valor);
  setTimeout(function(){location.href="profesionales.html"} , 100); 
}


  function def(){
    document.getElementById("themeRadiostheme-default").click();
  }


let featuresMapa = [];

  function listarServiciosAdmin() {
    $("#loading").show();
    var idp = localStorage.getItem("idprovsalud") || "-999";
    $.ajax({
        type: "GET",
        url: cn + "SeleccionarMisServiciosSolicitados&id=" + idp,
        success: function (result) {

            result = result.split("<");
            result = result[0];
            var x = result.replace(/\\r\\n/g, '');
            var data = JSON.parse(x);
            let servicios = {};
            let resumenTurnos = {
                matutino: 0,
                vespertino: 0,
                nocturno: 0,
                diurno: 0
            };
            let totalTurnos = 0;
            /*
            for (let i = 0; i < data.length; i++) {
                let id = data[i].IdCompra;
                if (!servicios[id]) {
                    servicios[id] = {
                        info: data[i],
                        turnos: []
                    };
                }
                if (data[i].turno) {
                    servicios[id].turnos.push({
                        turno: data[i].turno,
                        asignados: data[i].asignados
                    });
                }
            }*/



                

for (let i = 0; i < data.length; i++) {

    let registro = data[i];
    let id = registro.IdCompra;

    // Crear la compra si todavía no existe
    if (!servicios[id]) {
        servicios[id] = {
            info: { ...registro },
            turnos: []
        };
    }

    // Si encontramos un profesional, actualizar la información
    if (registro.profesionalNombre) {
        servicios[id].info.profesionalNombre = registro.profesionalNombre;
        servicios[id].info.profesionalSalud = registro.profesionalSalud;
    }

    // Si encontramos quién asignó, actualizarlo
    if (registro.asignadoPor) {
        servicios[id].info.asignadoPor = registro.asignadoPor;
    }

    // Agregar turno
    if (registro.turno) {
        servicios[id].turnos.push({
            turno: registro.turno,
            asignados: parseInt(registro.asignados) || 0
        });
    }
}



            var html = "";
            const totales={Pendientes:0,EnProceso:0,Cancelados:0,Completados:0};
            featuresMapa = [];
            function diaUTC(valor){
                const [d,m,a]=String(valor||'').split('/').map(Number);
                return Date.UTC(a,m-1,d);
            }
            let numeroServicio = 0;
            for (const id in servicios) {
                numeroServicio++;
                const {info:item,turnos}=servicios[id];
                const estado=estadoPanel(item.Estatus, item.TieneTurnoIniciado);
                if(estado.grupo)totales[estado.grupo]++;
                if(String(item.lat??'').trim() && String(item.lon??'').trim()){
                    featuresMapa.push({
                        type:'Feature',
                        properties:{iconSize:[36,36],message:String(numeroServicio),estado},
                        geometry:{type:'Point',coordinates:[Number(item.lon),Number(item.lat)]}
                    });
                }
                const est=estado.nombre;
                const dias=(diaUTC(item.FechaFinal)-diaUTC(item.FechaInicial))/86400000+1 || 0;
                let turnosHtml = "";
                if (!turnos || turnos.length === 0) {
                    turnosHtml = `
                        <span onclick="definirTurnos('${id}');" style="cursor:pointer"
                        class="badge bg-label-danger rounded-pill" title="Estado: Sin definir">
                            <i class="ri-close-circle-fill"></i> No se han definido turnos
                        </span>
                    `;
                } else {
                    turnos.forEach(t => {
                        let claseTurno = "bg-label-warning";
                        let est = "Pendiente";
                        let icon = '<i class="ri-alert-fill"></i>';
                        // Si ya está completo
                        if (dias>0 && t.asignados == dias) {
                            claseTurno = "bg-label-success";
                            est = "Asignado";
                            icon = '<i class="ri-information-fill"></i>';
                        }
                        if (resumenTurnos[t.turno] !== undefined) {
                            resumenTurnos[t.turno] += parseInt(t.asignados);
                            totalTurnos += parseInt(t.asignados);
                        }
                        turnosHtml += `
                            <a style="cursor:pointer; font-size:11px;" 
                            class="badge ${claseTurno} rounded-pill "
                            name="${est}|${id}"
                            title="Estado: ${est}"
                            style="font-size:11px!important"
                            onclick="detalleEstatus(this.name)">
                            ${icon} <b>${t.turno} - ${t.asignados}/${dias}</b>
                            </a>
                        `;
                    });
                }
                const claseTexto = "text-"+estado.tono;
                html += `
                    <div class="accordion-item shadow-none border-0 my-0" id="fl-${numeroServicio}">
                    <div class="accordion-header border-0" id="fleetOne">
                        <div role="button" class="accordion-button pe-0 shadow-none collapsed" data-bs-toggle="collapse" data-bs-target="#fleet-${id}" aria-expanded="false" aria-controls="fleet-${id}">
                        <div class="d-flex align-items-center">
                            <div class="avatar-wrapper">
                            <div class="avatar me-4">
                                <span class="avatar-initial rounded-circle bg-label-${estado.tono}">
                                <i class="icon-base ri ri-heart-pulse-line icon-24px"></i></span>
                            </div>
                            </div>
                            <span class="d-flex flex-column fw-normal">
                            <span class="text-heading mb-1" style="font-size:12px"><b>PX-${item.cliente}</b></span>
                            <span class="text-body" style="font-size:12px">${item.Nombre}</span>
                            <small class="badge bg-label-${estado.tono} align-self-start mt-1" style="font-size:10px">${est}</small>
                            </span>
                        </div>
                        </div>
                    </div>
                    <div id="fleet-${id}" class="accordion-collapse collapse" data-bs-parent="#fleet" style="">
                        <div class="accordion-body pt-5 pb-0">
                        <!--<div class="d-flex align-items-center justify-content-between">
                            <h6 class="fw-normal mb-1">Delivery Process</h6>
                            <p class="text-body mb-1">88%</p>
                        </div>
                        <div class="progress bg-label-primary rounded-pill">
                            <div class="progress-bar" role="progressbar" style="width: 88%;" aria-valuenow="88" aria-valuemin="0" aria-valuemax="100"></div>
                        </div>-->
                        <ul class="timeline">
                            <li class="timeline-item ps-6 border-dashed">
                            <span class="timeline-indicator-advanced text-success border-0 shadow-none">
                                <i class="icon-base ri ri-checkbox-circle-line text-success"></i>
                            </span>
                            <div class="timeline-event ps-0 pb-5 pt-0">
                                <div class="timeline-header">
                                <small class="text-success text-uppercase me-0">Solicitado por:</small>
                                </div>
                                <h6 class="my-50" style="font-size:11px">${item.cliente}</h6>
                                <p class="text-body mb-0 small" style="font-size:9px">${item.FechaInicial}</p>
                            </div>
                            </li>
                            <li class="timeline-item ps-6 border-dashed" style="display:none">
                            <span class="timeline-indicator-advanced text-success border-0 shadow-none">
                                <i class="icon-base ri ri-checkbox-circle-line ${claseTexto}"></i>
                            </span>
                            <div class="timeline-event ps-0 pb-5 pt-0">
                                <div class="timeline-header">
                                <small class="${claseTexto} text-uppercase">Asignado por:</small>
                                </div>
                                <!--<h6 class="my-50" style="font-size:11px">COORDINADOR</h6>-->
                                <h6 class="my-50" style="font-size:11px">
                                    ${item.asignadoPor ? item.asignadoPor : 'Sin asignar'}
                                </h6>
                                <p class="text-body mb-0 small" style="font-size:9px">Sep 03, 8:02 AM</p>
                            </div>
                            </li>
                            <li class="timeline-item ps-6 border-transparent">
                            <span class="timeline-indicator-advanced ${claseTexto} border-0 shadow-none">
                                <i class="icon-base ri ri-information-line"></i>
                            </span>
                            <div class="timeline-event ps-0 py-0">
                                <div class="timeline-header">
                                <small class="${claseTexto} text-uppercase">Estatus:</small>
                                </div>
                                <!--<h6 class="my-50" style="font-size:11px">PROFESIONAL</h6>-->
                                <h6 class="my-50" style="font-size:11px">
                                    ${est}
                                </h6>
                                <p class="text-body mb-0 small" style="font-size:9px">${item.FechaFinal}</p>
                            </div>
                            </li>
                        </ul>
                        </div>
                    </div>
                    </div>
                `;
            }
            let pMat = 0, pVesp = 0, pNoc = 0, pDiu = 0;
            if (totalTurnos > 0) {
                pMat = ((resumenTurnos.matutino / totalTurnos) * 100).toFixed(0);
                pVesp = ((resumenTurnos.vespertino / totalTurnos) * 100).toFixed(0);
                pNoc = ((resumenTurnos.nocturno / totalTurnos) * 100).toFixed(0);
                pDiu = ((resumenTurnos.diurno / totalTurnos) * 100).toFixed(0);
            }
            let htmlResumen = `
                <!--<div class="d-none d-lg-flex vehicles-progress-labels mb-5" >
                    <div class="vehicles-progress-label on-the-way-text" style="width: ${pMat}%;">Matutino</div>
                    <div class="vehicles-progress-label unloading-text" style="width: ${pVesp}%;">Vespertino</div>
                    <div class="vehicles-progress-label loading-text" style="width: ${pNoc}%;">Nocturno</div>
                    <div class="vehicles-progress-label waiting-text" style="width: ${pDiu}%;">Diurno</div>
                </div>-->
                <div class="vehicles-overview-progress progress rounded-4 bg-transparent mb-2" style="height: 46px;">
                    <div class="progress-bar small fw-medium text-start rounded-start bg-info  text-heading px-1 px-lg-4" role="progressbar" style="width: ${pMat}%" aria-valuenow="${pMat}" aria-valuemin="0" aria-valuemax="100">${pMat}%</div>
                    <div class="progress-bar small fw-medium text-start bg-warning px-1 px-lg-4" role="progressbar" style="width: ${pVesp}%" aria-valuenow="${pVesp}" aria-valuemin="0" aria-valuemax="100">${pVesp}%</div>
                    <div class="progress-bar small fw-medium text-start text-bg-gray px-1 px-lg-4" role="progressbar" style="width: ${pNoc}%" aria-valuenow="${pNoc}" aria-valuemin="0" aria-valuemax="100">${pNoc}%</div>
                    <div class="progress-bar small fw-medium text-start rounded-end bg-success px-1 px-lg-4" role="progressbar" style="width: ${pDiu}%" aria-valuenow="${pDiu}" aria-valuemin="0" aria-valuemax="100">${pDiu}%</div>
                </div>
                <div class="table-responsive">
                    <table class="table card-table">
                    <tbody class="table-border-bottom-0">
                        <tr>
                        <td class="w-75 ps-0">
                            <div class="d-flex justify-content-start align-items-center">
                            <div class="me-2">
                                <i class="text-heading icon-base ri ri-time-fill icon-24px text-primary"></i>
                            </div>
                            <h6 class="mb-0 fw-normal">Matutino</h6>
                            </div>
                        </td>
                        <td class="text-end pe-0 text-nowrap">
                            <h6 class="mb-0"></h6>
                        </td>
                        <td class="text-end pe-0 ps-6">
                            <span>${pMat}%</span>
                        </td>
                        </tr>
                        <tr>
                        <td class="w-75 ps-0">
                            <div class="d-flex justify-content-start align-items-center">
                            <div class="me-2">
                                <i class="text-heading icon-base ri ri-time-fill icon-24px" style="color:#fdb528!important;" ></i>
                            </div>
                            <h6 class="mb-0 fw-normal">Vespertino</h6>
                            </div>
                        </td>
                        <td class="text-end pe-0 text-nowrap">
                            <h6 class="mb-0"></h6>
                        </td>
                        <td class="text-end pe-0 ps-6">
                            <span>${pVesp}%</span>
                        </td>
                        </tr>
                        <tr>
                        <td class="w-75 ps-0">
                            <div class="d-flex justify-content-start align-items-center">
                            <div class="me-2">
                                <i class="text-heading icon-base ri ri-time-fill icon-24px" style="color:#262b43!important;"></i>
                            </div>
                            <h6 class="mb-0 fw-normal">Nocturno</h6>
                            </div>
                        </td>
                        <td class="text-end pe-0 text-nowrap">
                            <h6 class="mb-0"></h6>
                        </td>
                        <td class="text-end pe-0 ps-6">
                            <span>${pNoc}%</span>
                        </td>
                        </tr>
                        <tr>
                        <td class="w-75 ps-0">
                            <div class="d-flex justify-content-start align-items-center">
                            <div class="me-2">
                                <i class="text-heading icon-base ri ri-time-fill icon-24px " style="color:#72e128!important;"></i>
                            </div>
                            <h6 class="mb-0 fw-normal">Diurno</h6>
                            </div>
                        </td>
                        <td class="text-end pe-0 text-nowrap">
                            <h6 class="mb-0"></h6>
                        </td>
                        <td class="text-end pe-0 ps-6">
                            <span>${pDiu}%</span>
                        </td>
                        </tr>
                    </tbody>
                    </table>
                </div>
                `;
                $("#divResumen").html(htmlResumen);
            if (html == "") {
                html = "<center>No se encontraron resultados</center>";
            }
            cargarMapa(featuresMapa);

            for(const [grupo,n] of Object.entries(totales))document.getElementById("lbl"+grupo).textContent=n;
            $("#fleet").html(html);
            document.querySelectorAll('.accordion-collapse').forEach(el => {
                new bootstrap.Collapse(el, { toggle: false });
            });
            $("#loading").hide();
        }
    });
}





function listarTurnosAsignados(idservicio){
  $("#loading").show();
      $.ajax({
        type: "GET",
        url: cn + "SeleccionarTurnosAsignadosServicio&IdServicio="+idservicio, 
        success: function (result) {
        result = result.split("<");
        result = result[0];
        var x = result.replace(/\\r\\n/g, '');   
        var data = JSON.parse(x)  
        var html = "";  
        var descripcion = "";  
        for (var i = 0; i < data.length; i++) {
             function convertirFecha(fechaStr) {

    const fecha = new Date(fechaStr);

    const meses = [
        "Ene","Feb","Mar","Abr","May","Jun",
        "Jul","Ago","Sep","Oct","Nov","Dic"
    ];

    const dia = fecha.getDate();
    const mes = meses[fecha.getMonth()];
    const año = fecha.getFullYear();

    return `${dia} ${mes} ${año}`;
}
                 let fechaFormateada = convertirFecha(data[i].fecha);
          html = html + `            
                      
    <div class="list-group">
        <div class="list-group-item">
            <div class="row align-items-center">
                
                <div class="col-md-2">
                    <b>${fechaFormateada}</b>
                </div>

                <div class="col-md-2">
                    ${data[i].turno}
                </div>

                <div class="col-md-2">
                    ${data[i].horaini} - ${data[i].horafin}
                </div>

                <div class="col-md-3">
                    ${data[i].Profesional || "Sin asignar"}
                </div>

                <div class="col-md-3 text-end">
                    <button class="btn btn-sm btn-primary"
                        onclick="editarTurno(${data[i].idturnoasignado})">
                        <i class="ri-edit-line me-1"></i>
                    </button>

                    <button class="btn btn-sm btn-danger"
                        onclick="eliminarTurno(${data[i].idturnoasignado})">
                        <i class="ri-delete-bin-line me-1"></i>
                    </button>
                </div>

            </div>
        </div>
    </div>    
          `;
        }
        if(html == ""){html = "<br><br><center>No se encontraron resultados </center>"}
        document.getElementById("divTurnosAsignados").innerHTML =  html ;  
        $("#loading").hide();
        },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
        }
    });
}


async function eliminarTurno(idTurno)
{
    if(!await confirmarAmelia("¿Eliminar este turno?")) return;

   /* $.ajax({
        type: "POST",
        url: cn + "EliminarTurnoAsignado",
        data: { id: idTurno },
        success: function() {
            listarTurnosAsignados(idservicioActual);
        }
    });*/
}

function editarTurno(idTurno)
{
    console.log("Editar turno", idTurno);

    // Aquí puedes abrir un modal de edición
}

function abrirHojaRegistro(idServicio) {

    window.location.href = "hojaclinica.html?idServicio=" + idServicio;

}


/*
function listarRendimiento(){
  var idp = localStorage.getItem("idprovsalud") || "-999";
    const hoy = new Date();
const fechaini = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
const fechafin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);
function format(fecha) {
    return fecha.toISOString().split('T')[0];
}
const FechaIni = format(fechaini);
const FechaFin = format(fechafin);
  $("#loading").show();
      $.ajax({
        type: "GET",
        url: cn + "SeleccionarRendimientoAdmin&id="+idp+"&FechaIni="+FechaIni+"&FechaFin="+FechaFin, 
        success: function (result) {
            var data = JSON.parse(result)[0];
            var pendientes = data.Pendientes.split(',').map(Number);
            var asignados = data.Asignados.split(',').map(Number);
            var dias = data.Dias.split(',');
            var maximo = data.Maximo;
            grafica(asignados, pendientes, dias, maximo);
        $("#loading").hide();
        },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
        }
    });
}
    */

function listarRendimiento(FechaIni = null, FechaFin = null){
    var idp = localStorage.getItem("idprovsalud") || "-999";
    if(!FechaIni || !FechaFin){
        const hoy = new Date();
        const fechaini = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        const fechafin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);
        function format(fecha) {
            return fecha.toISOString().split('T')[0];
        }
        FechaIni = format(fechaini);
        FechaFin = format(fechafin);
        const meses = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
        document.getElementById("btnMesActual").innerText = meses[hoy.getMonth()];
    }
    $.ajax({
        type: "GET",
        url: cn + "SeleccionarRendimientoAdmin&id="+idp+"&FechaIni="+FechaIni+"&FechaFin="+FechaFin, 
        success: function (result) {
            var data = JSON.parse(result)[0];
            var pendientes = data.Pendientes.split(',').map(Number);
            var asignados = data.Asignados.split(',').map(Number);
            var dias = data.Dias.split(',');
            var maximo = data.Maximo;
            grafica(asignados, pendientes, dias, maximo);
            /*
            if(origenScroll == "boton"){
                document.querySelector("#shipmentStatisticsChart").scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }*/
            
        }
    });
}

let chartRendimiento = null;
function grafica(terminados, cancelados, dias, maximo) {
    if (chartRendimiento !== null) {
        chartRendimiento.destroy();
        chartRendimiento = null;
    }
    let e, t;
    t = (isDarkStyle ? (e = config.colors_dark.textMuted, config.colors_dark) : (e = config.colors.textMuted, config.colors)).headingColor;
    var s = {
        donut: {
            series1: config.colors.success,
            series2: "#4fddaa",
            series3: "#8ae8c7",
            series4: "#c4f4e3"
        },
        line: {
            series1: "#666cff",
            series2: "#fdb528",
            series3: "#666cff"
        }
    };

    var a = document.querySelector("#shipmentStatisticsChart");

    var o = {
        series: [
            {
                name: "Asignados",
                type: "column",
                data: terminados
            },
            {
                name: "Pendientes",
                type: "line",
                data: cancelados
            }
        ],
        chart: {
            height: 270,
            type: "line",
            stacked: false,
            parentHeightOffset: 0,
            toolbar: { show: false },
            zoom: { enabled: false }
        },

        markers: {
            size: 4,
            colors: [config.colors.white],
            strokeColors: s.line.series2,
            hover: { size: 6 },
            borderRadius: 4
        },

        stroke: {
            curve: "smooth",
            width: [0, 3],
            lineCap: "round"
        },

        legend: {
            show: true,
            position: "bottom",
            markers: {
                width: 8,
                height: 8,
                offsetX: -3
            },
            height: 40,
            offsetY: 10,
            itemMargin: {
                horizontal: 10,
                vertical: 0
            },
            fontSize: "15px",
            fontFamily: "IBM Plex Sans",
            fontWeight: 400,
            labels: {
                colors: t,
                useSeriesColors: false
            }
        },

        grid: {
            strokeDashArray: 8
        },

        colors: [s.line.series1, s.line.series2],

        fill: {
            opacity: [1, 1]
        },

        plotOptions: {
            bar: {
                columnWidth: "30%",
                borderRadius: 4
            }
        },

        dataLabels: {
            enabled: false
        },

        xaxis: {
            tickAmount: 10,
            categories: dias,
            labels: {
                style: {
                    colors: e,
                    fontSize: "13px",
                    fontFamily: "IBM Plex Sans",
                    fontWeight: 400
                }
            },
            axisBorder: { show: false },
            axisTicks: { show: false }
        },

        yaxis: {
            tickAmount: maximo + 3,
            min: 0,
            max: maximo + 3,
            labels: {
                style: {
                    colors: e,
                    fontSize: "13px",
                    fontFamily: "IBM Plex Sans",
                    fontWeight: 400
                },
                formatter: function (val) {
                    return Math.floor(val);
                }
            }
        },

        responsive: [
            {
                breakpoint: 1400,
                options: {
                    chart: { height: 270 },
                    xaxis: {
                        labels: {
                            style: { fontSize: "10px" }
                        }
                    },
                    legend: {
                        fontSize: "13px",
                        offsetY: 12
                    }
                }
            },
            {
                breakpoint: 1025,
                options: {
                    chart: { height: 415 },
                    plotOptions: {
                        bar: { columnWidth: "50%" }
                    }
                }
            },
            {
                breakpoint: 982,
                options: {
                    plotOptions: {
                        bar: { columnWidth: "30%" }
                    }
                }
            },
            {
                breakpoint: 480,
                options: {
                    chart: { height: 250 },
                    legend: { offsetY: 7 }
                }
            }
        ]
    };

    // 🔥 AQUÍ ESTÁ LA CLAVE (sin romper diseño)
    if (a !== null) {
        chartRendimiento = new ApexCharts(a, o);
        chartRendimiento.render();
    }
}



function seleccionarMes(mes, nombreMes) {

    const hoy = new Date();
    const anio = hoy.getFullYear();

    const fechaini = new Date(anio, mes, 1);
    const fechafin = new Date(anio, mes + 1, 0);

    function format(fecha) {
        return fecha.toISOString().split('T')[0];
    }

    const FechaIni = format(fechaini);
    const FechaFin = format(fechafin);

    // Cambiar texto del botón
    document.getElementById("btnMesActual").innerText = nombreMes;


    // Ejecutar consulta con ese mes
    listarRendimiento(FechaIni, FechaFin);
}