

$(document).ready(function () {
    setFechaActual();
    //cboServicios();
    //listarServicios();
    $("#filtroEstatus, #filtroTipo").on("change", function () {
        listarServiciosAdmin();
    });

    listarServiciosAdmin();
});

function listarServiciosAdminR(){
  
  $("#loading").show();
  var idp =  localStorage.getItem("idprovsalud");  

      $.ajax({
        type: "GET",
        url: cn + "SeleccionarMisServiciosSolicitados&id="+idp, 
        success: function (result) {
          alert("Entra");

        result = result.split("<");
        result = result[0];
        var x = result.replace(/\\r\\n/g, '');   
        var data = JSON.parse(x)  
        var html = "";  
        var descripcion = "";  
        for (var i = 0; i < data.length; i++) {
              function convertirFecha(fechaStr) {
                let partes = fechaStr.split('/'); // Divide por '/'
                let dia = parseInt(partes[0]);
                let mes = parseInt(partes[1]) - 1; // Meses en JS van de 0 (Enero) a 11 (Diciembre)
                let año = parseInt(partes[2]);
                return new Date(año, mes, dia);
              }
              let fechaInicial = convertirFecha(data[i].FechaInicial);
              let fechaFinal = convertirFecha(data[i].FechaFinal);
              // Obtén la diferencia en milisegundos
              let diferenciaMs = fechaFinal - fechaInicial;
              let dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24)) + 1;
              let horas = Math.floor((diferenciaMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
              let minutos = Math.floor((diferenciaMs % (1000 * 60 * 60)) / (1000 * 60));
              let segundos = Math.floor((diferenciaMs % (1000 * 60)) / 1000);
              if(data[i].horaini != null || data[i].horafin != null ){
                var horario = data[i].horaini + " - " + data[i].horafin;
              }
              else{
                var horario = "N/A";
              }
              var proceso = 0;
              var est = data[i].Estatus;
              var clase = "";
              var icon = "";
              if(est == "p"){
                est = "Pendiente";
                clase = "bg-label-warning";
                icon = '<i class="ri-alert-fill"></i>';
                descripcion = 'El servicio fue solicitado';
              }
              if(est == "a"){
                est = "Asignado";
                clase = "bg-label-secondary";
                icon = '<i class="ri-information-fill"></i>',
                descripcion = 'El servicio fue asignado'
              }
              if(est == "s"){
                est = "Aceptado";
                clase = "bg-label-info";
                icon = '<i class="ri-information-fill"></i>'
                descripcion = 'El servicio fue aceptado por el profesional'
              }
              if(est == "i"){
                est = "En curso";
                clase = "bg-label-primary";
                icon = '<i class="ri-information-fill"></i>'
                descripcion = 'El servicio fue aceptado por el profesional'
              }
              if(est == "t"){
                est = "Terminado";
                clase = "bg-label-success";
                icon = '<i class="ri-checkbox-circle-fill"></i>';
                descripcion = 'El servicio ha terminado';
                proceso = 100;
              }
              if(est == "c"){
                est = "Cancelado";
                clase = "bg-label-danger";
                icon = '<i class="ri-spam-3-fill"></i>';
                descripcion = 'El servicio fue cancelado por el coordinador'
              }
              let badgesTurnos = "";

              if (data[i].TurnosDefinidos) {

                  let turnos = JSON.parse(data[i].TurnosDefinidos);

                  turnos.forEach(t => {
                      badgesTurnos += `
                          <span class="badge bg-primary me-1"
                              style="cursor:pointer"
                              onclick="asignarProfesional('${data[i].IdCompra}','${t.turno}')">
                              ${t.turno}
                          </span>
                      `;
                  });
              }

          html = html + `            
              <div class="col-xl-4 col-lg-6 col-md-6">
                <div class="card">
                  <div class="card-header pb-4">
                    <div class="d-flex align-items-center">
                      <div class="d-flex align-items-center">
                        <div class="avatar me-4">
                          <img src="img/casacorarojo.png" style="width: 40px; height: 40px;" alt="Avatar" class="rounded-circle">
                        </div>
                        <div class="me-2">
                          
                          <div class="client-info text-body"><span class="fw-medium">PX: </span><span>${data[i].cliente}</span></div>
                        </div>
                      </div>
                      <div class="ms-auto">
                        <div class="dropdown z-2">
                          <button type="button" class="btn dropdown-toggle hide-arrow p-0" data-bs-toggle="dropdown" aria-expanded="false"><i class="ri-more-2-line ri-22px text-muted"></i></button>
                          
                          <ul class="dropdown-menu dropdown-menu-end">
                            <li><a class="dropdown-item waves-effect" href="javascript:void(0);">ID - ${data[i].IdCompra}</a></li>
                            <a class="dropdown-item waves-effect" href="hojaclinica.html">Carta de Servicio</a></li>
                            <a class="dropdown-item waves-effect" href="hojaclinica.html">Concentimiento Informado</a></li>
                            <a class="dropdown-item waves-effect" href="hojaclinica.html">RCP3- Valoracion Inicial</a></li>
                            <a class="dropdown-item waves-effect" name="${data[i].idUser}|${data[i].IdCompra}" onclick="abrirHojaRegistro(this.name)">Hoja de Registro</a></li>
                            <a class="dropdown-item waves-effect" href="#">Asistencias</a></li>
                            <!--<li><a class="dropdown-item waves-effect" href="servicios_solicitados.html">Asignar turnos</a></li>-->
                            <li>
                              <hr class="dropdown-divider">
                            </li>
                            <li>
                            <a class="dropdown-item text-danger waves-effect" onclick="eliminarServicio('${data[i].IdCompra}')" href="javascript:void(0);">Eliminar servicio</a>
                            
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="card-body">
                    <div class="d-flex align-items-center flex-wrap">
                      <div class="bg-lighter px-3 py-2 rounded-3 me-auto mb-4">
                        <p class="mb-1"><span class="text-heading fw-medium">Inicio: </span> <span>${data[i].FechaInicial}</span></p>
                        <p class="mb-1"><span class="text-heading fw-medium">Final: </span> <span>${data[i].FechaFinal}</span></p>
                      </div>


                      
                      <div class="bg-lighter px-3 py-2 rounded-3 text-start mb-4">
                        <p class="mb-1"><span >$${data[i].total}</span> <span class="fw-medium text-heading">/ $${data[i].total}</span></p>
                        <span class="text-body">Servicio / <b>Total</b></span>
                      </div>
                      
                    </div>
                    <h6 class="mb-0" style="font-size: 14px"><a href="javascript:;" class=" text-heading">${data[i].Nombre}</a></h6>
                    <p class="mb-0">${descripcion}</p>
                  </div>
                  <div class="card-body border-top">
                  <div class="d-flex mb-4" style="justify-content: space-evenly"></div>
                    

                    <!-- <div class="d-flex mb-3" style="justify-content:center">
                      <a style="cursor:pointer" class="badge ${clase} rounded-pill"
                        name="${est}|${data[i].IdCompra}"
                        title="Estado: ${est}"
                        onclick="detalleEstatus(this.name)">
                        ${icon} <b>${est}</b>
                      </a>
                    </div>-->

                    <div class="d-flex mb-3 flex-wrap gap-1" style="justify-content:center">
                        ${badgesTurnos}
                    </div>

              
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <!--<small class="text-body">Servicios: 290/${dias}</small>-->
                      <small class="text-body">Cantidad de Servicios: ${dias}</small>
                      <small class="text-body">0% Completado</small>
                    </div>
                    <div class="progress mb-4 rounded rounded" style="height: 8px;">
                      <div class="progress-bar rounded" role="progressbar" style="width: ${proceso}%;" aria-valuenow="${proceso}" aria-valuemin="10" aria-valuemax="100"></div>
                    </div>
                    <div class="d-flex align-items-center">
                      <div class="d-flex align-items-center">
                        <ul class="list-unstyled d-flex align-items-center avatar-group mb-0 z-2">
                          <li data-bs-toggle="tooltip"  data-bs-placement="top" class="avatar avatar-sm pull-up" aria-label="Vinnie Mostowy" data-bs-original-title="Vinnie Mostowy " >
                            <img class="rounded-circle" src="img/avatarp.png" name="${data[i].profesionalSalud}" data-bs-toggle="modal" data-bs-target="#smallModal" alt="Avatar" >
                          </li>
                          <!--<li data-bs-toggle="tooltip" data-popup="tooltip-custom" data-bs-placement="top" class="avatar avatar-sm pull-up" aria-label="Allen Rieske" data-bs-original-title="Allen Rieske">
                            <img class="rounded-circle" src="/img/avatarp.png" alt="Avatar">
                          </li>
                          <li data-bs-toggle="tooltip" data-popup="tooltip-custom" data-bs-placement="top" class="avatar avatar-sm pull-up me-3" aria-label="Julee Rossignol" data-bs-original-title="Julee Rossignol">
                            <img class="rounded-circle" src="/amahdoctor/img/patient-icon.png" alt="Avatar">
                          </li>-->
                          <li><small class="text-muted">Profesionales</small></li>
                        </ul>
                      </div>
                      <div class="ms-auto">
                        
                          <a class="btn btn-primary waves-effect waves-light" 
                          href="#" onclick="definirTurnos('${data[i].IdCompra}');">
                          <i class="ri-time-line ri-24px me-1"></i> Definir Turnos</a>
                    
                        
                      </div>
                    </div>
                  </div>
                </div>
              </div>
          `;
        }

        if(html == ""){html = "<br><br><center>No se encontraron resultados </center>"}
        document.getElementById("listaServicios").innerHTML =  html ;
        
        $("#loading").hide();
        },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
        }
    });
}

function definirTurnos(data) {
    var idPedido = data.split('|')[0];
    var idServicio = data.split('|')[1];
    jQuery.noConflict();
    var modal = new bootstrap.Modal(document.getElementById('modalTurnos'));
    modal.show();
    document.getElementById("txtIdPedido").value = idPedido.toUpperCase();
    document.getElementById("txtIdServicioTurnos").value = idServicio;
    // resetear primero
    document.querySelectorAll("#divTurnos .card").forEach(card => {
        card.querySelector(".turno-check").checked = false;
    });
    $.ajax({
        type: "GET",
        url: cn + "SeleccionarTurnosDefinidosServicioAdmin&idServicio=" + idServicio + "&Pedido=" + idPedido,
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
  //alert(document.getElementById("txtIdPedido").value + " - " + document.getElementById("txtIdServicioTurnos").value);
    /*if (turnos.length === 0) {
        alert("Selecciona al menos un turno");
        return;
    }*/
    $.ajax({
        type: "post",
        url: cn + "GuardarTurnosServicioDinamicoAdmin",
        //crossDomain: true,
        /*headers: {
            "Authorization": "Bearer " + obtenerToken()
        },*/
        data: {
            idCompra: document.getElementById("txtIdPedido").value,
            idServicio: document.getElementById("txtIdServicioTurnos").value,
            turnos: JSON.
            stringify(turnos)},
        success: function (result) {
            console.log(result);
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
      message: "¿Seguro que quiere eliminar este servicio? <br><b>"+id.toUpperCase()+"</b>",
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
  localStorage.setItem("tipoturno", valor[2]);



  document.getElementById("selectTipoTurnos").value = valor[2];
  if(valor[0] == "Pendiente"){
    document.getElementById("divDetalleServ").innerHTML = `
          <center>
          <h6>Servicio pendiente es necesario asignar un colaborador </h4>
          <table>
                <tr>
                
                  <td> <a href="#" class="btn btn-outline-primary btn-sm" name="${valor[1]}|${valor[3]}|${valor[4]}" onclick="AbrirProgramacionTurnos(this.name)" data-bs-toggle="modal" data-bs-target="#modalProgramacionTurnosA"><i class="fa fa-heartbeat"></i> Asignar Turnos</a></td>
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
                document.getElementById('modalProgramacionTurnosA')
            );
            
            modal.show();
            AbrirProgramacionTurnos(valor[5] +"|"+ valor[3] +"|"+ valor[4]);
  }
}

function verProf(valor){
  localStorage.setItem("idserxasig", valor);
  setTimeout(function(){location.href="profesionales.html"} , 100); 
}


  function def(){
    document.getElementById("themeRadiostheme-default").click();
  }

  /*
  function listarServiciosAdmin() {
    $("#loading").show();
    var idp = localStorage.getItem("idprovsalud");
    $.ajax({
        type: "GET",
        url: cn + "SeleccionarMisServiciosSolicitados&id=" + idp,
        success: function (result) {
          console.log("Los servicio: " + result);
            result = result.split("<");
            result = result[0];
            var x = result.replace(/\\r\\n/g, '');
            var data = JSON.parse(x);
            let servicios = {};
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
            }
            var html = "";
            let turnosHtml = "";
            for (let id in servicios) {
                let item = servicios[id].info;
                let turnos = servicios[id].turnos;
                function convertirFecha(fechaStr) {
                    let partes = fechaStr.split('/');
                    let dia = parseInt(partes[0]);
                    let mes = parseInt(partes[1]) - 1;
                    let año = parseInt(partes[2]);
                    return new Date(año, mes, dia);
                }
                let fechaInicial = convertirFecha(item.FechaInicial);
                let fechaFinal = convertirFecha(item.FechaFinal);
                let diferenciaMs = fechaFinal - fechaInicial;
                let dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24)) + 1;
                let descripcion = "";
                let proceso = 0;
                let est = item.Estatus;
                let clase = "";
                let icon = "";
                if (est == "p") {
                    est = "Pendiente";
                    clase = "bg-label-warning";
                    icon = '<i class="ri-alert-fill"></i>';
                    descripcion = 'El servicio fue solicitado';
                }
                if (est == "a") {
                    est = "Asignado";
                    clase = "bg-label-secondary";
                    icon = '<i class="ri-information-fill"></i>';
                    descripcion = 'El servicio fue asignado';
                }
              if (est == "t") {
                est = "Terminado";
                clase = "bg-label-success";
                icon = '<i class="ri-checkbox-circle-fill"></i>';
                descripcion = 'Servicio Finalizado';
                proceso = 100;
                turnosHtml = "";
                turnos.forEach(t => {
                turnosHtml = `
                                      <span name="${est}|${id}|${t.turno}" onclick="detalleEstatus(this.name)" style="cursor:pointer"
                                      class="badge bg-label-success rounded-pill" title="Estado: Sin definir">
                                          <i class="ri-checkbox-circle-fill"></i> Servicio Finalizado
                                      </span>
                                  `;
                                });
            }
              else{            
                turnosHtml = "";
                                if (!turnos || turnos.length === 0) {
                                    turnosHtml = `
                                        <span onclick="definirTurnos('${id}');" style="cursor:pointer"
                                        class="badge bg-label-danger rounded-pill" title="Estado: Finalizado">
                                            <i class="ri-close-circle-fill"></i> No se han definido turnos
                                        </span>
                                    `;
                
                                } else {
                                    turnos.forEach(t => {
                                        let claseTurno = "bg-label-warning";
                                        let est = "Pendiente";
                                        let icon = '<i class="ri-alert-fill"></i>';
                                        if (t.asignados == dias) {
                                            claseTurno = "bg-label-info";
                                            est = "Asignado";
                                            icon = '<i class="ri-information-fill"></i>';
                                        }
                                        turnosHtml += `
                                            <a style="cursor:pointer; font-size:11px;" 
                                              class="badge ${claseTurno} rounded-pill "
                                              name="${est}|${id}|${t.turno}|${item.FechaInicial}|${item.FechaFinal}|${item.IdCompra}"
                                              title="Estado: ${est}"
                                              style="font-size:11px!important"
                                              onclick="detalleEstatus(this.name)">
                                              ${icon} <b>${t.turno} - ${t.asignados}/${dias}</b>
                                            </a>
                                        `;
                                    });
                                }
              }
            const fechaIniPorcentaje = new Date(item.FechaInicial);
            const fechaFinPorcentaje = new Date(item.FechaFinal);
            const hoy = new Date();
            const totalDias =
                Math.floor((fechaFinal - fechaInicial) / 86400000) + 1;
            var diasTranscurridos =
                Math.floor((hoy - fechaInicial) / 86400000) + 1;
            let porcentaje =
                (diasTranscurridos / totalDias) * 100;
                if(diasTranscurridos >= totalDias){
                diasTranscurridos = totalDias;
                }
                porcentaje = Math.max(0, Math.min(100, porcentaje));
                proceso = porcentaje.toFixed(0);
                html += `
                <div class="col-xl-4 col-lg-6 col-md-6">
                    <div class="card">
                        <div class="card-header pb-4">
                            <div class="d-flex align-items-center">
                                <div class="avatar me-4">
                                    <img src="img/casacorarojo.png" style="width:40px;height:40px;" class="rounded-circle">
                                </div>
                                <div>
                                    <div class="client-info text-body">
                                        <span class="fw-medium">PX: </span>${item.cliente}
                                    </div>
                                </div>
                                <div class="ms-auto">
                                    <div class="dropdown">
                                        <button class="btn dropdown-toggle hide-arrow p-0" data-bs-toggle="dropdown">
                                            <i class="ri-more-2-line ri-22px text-muted"></i>
                                        </button>
                                        <ul class="dropdown-menu dropdown-menu-end">
                                            <li class="dropdown-item">ID - ${item.IdCompra}</li>
                                            <li><a class="dropdown-item waves-effect" name="${item.iduser}|${item.IdCompra}|${item.FechaInicial}" onclick="abrirCartaServicio(this.name)">Carta de Servicio</a></li>
                                            <li><a class="dropdown-item waves-effect" name="${item.iduser}|${item.IdCompra}|${item.FechaInicial}" onclick="abrirConsentimiento(this.name)">Concentimiento Informado</a></li>
                                            <li><a class="dropdown-item waves-effect" name="${item.iduser}|${item.IdCompra}|${item.FechaInicial}" onclick="abrirRCP3(this.name)">RCP3</a></li>
                                            <li><a class="dropdown-item waves-effect" name="${item.iduser}|${item.IdCompra}" onclick="abrirValoracion(this.name)">Valoracion</a></li>
                                            <li><a class="dropdown-item waves-effect" name="${item.iduser}|${item.IdCompra}|${item.FechaInicial}" onclick="abrirIdentificacion(this.name)">Identificacion</a></li>
                                            <li><a class="dropdown-item waves-effect" name="${item.iduser}|${item.IdCompra}" onclick="abrirHojaRegistro(this.name)">Hoja de Registro</a></li>
                                            <li><a class="dropdown-item waves-effect" name="${item.iduser}|${item.IdCompra}|${item.FechaInicial}|${item.FechaFinal}|${item.Nombre}" onclick="abrirAsistencias(this.name)">Asistencias</a></li>
                                            <li>
                                                <hr class="dropdown-divider">
                                            </li>
                                            <li>
                                                <a class="dropdown-item text-danger" onclick="eliminarServicio('${item.IdCompra}')">
                                                    Eliminar servicio
                                                </a>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body" style="padding-bottom: 0px;">
                            <div class="d-flex align-items-center flex-wrap">
                                <div class="bg-lighter px-3 py-2 rounded-3 me-auto mb-4">
                                    <p class="mb-1"><b>Inicio:</b> ${item.FechaInicial}</p>
                                    <p class="mb-1"><b>Final:</b> ${item.FechaFinal}</p>
                                </div>
                          <div class="bg-lighter px-3 py-2 rounded-3 me-auto mb-4" style="display:none" >
                          <a class="btn btn-primary waves-effect waves-light" 
                          href="#" name="${item.IdCompra}|${item.FechaInicial}|${item.FechaFinal}|${item.cliente}|${item.iduser}|${item.telefonocliente}|${item.emailcliente}" onclick="ajustesDeServicio(this.name)">
                          <i class="ri-settings-3-line ri-24px "></i></a>
                          </div>
                                <div class="bg-lighter px-3 py-2 rounded-3 text-start mb-4">
                                    <p class="mb-1">$${item.total}</p>
                                    <span>Servicio</span>
                                </div>
                            </div>
                            <h6 style="font-size:14px">${item.Nombre}</h6>
                            <!--<p>${descripcion}</p>-->
                        </div>
                        <div class="card-body border-top">
                            <div class="d-flex mb-3 flex-wrap gap-1 justify-content-center">
                                ${turnosHtml}
                            </div>
                            <div class="d-flex justify-content-between">
                                <small>Cantidad de Servicios: ${diasTranscurridos} de ${dias}</small>
                                <small>${proceso}% Completado</small>
                            </div>
                            <div class="progress mb-4" style="height:8px;">
                                <div class="progress-bar" style="width:${proceso}%"></div>
                            </div>
                            <div class="d-flex align-items-center">
                                <ul class="list-unstyled d-flex align-items-center avatar-group mb-0 z-2">
                          <li data-bs-toggle="tooltip"  data-bs-placement="top" class="avatar avatar-sm pull-up" aria-label="Vinnie Mostowy" data-bs-original-title="Vinnie Mostowy " >
                            <img class="rounded-circle" src="img/avatarp.png" name="${proceso}" data-bs-toggle="modal" data-bs-target="#smallModal" alt="Avatar" >
                          </li>
                          <!--<li data-bs-toggle="tooltip" data-popup="tooltip-custom" data-bs-placement="top" class="avatar avatar-sm pull-up" aria-label="Allen Rieske" data-bs-original-title="Allen Rieske">
                            <img class="rounded-circle" src="/img/avatarp.png" alt="Avatar">
                          </li>
                          <li data-bs-toggle="tooltip" data-popup="tooltip-custom" data-bs-placement="top" class="avatar avatar-sm pull-up me-3" aria-label="Julee Rossignol" data-bs-original-title="Julee Rossignol">
                            <img class="rounded-circle" src="/amahdoctor/img/patient-icon.png" alt="Avatar">
                          </li>-->
                          <li><small class="text-muted">Profesionales</small></li>
                        </ul>
                                 <div class="ms-auto">
                          <a class="btn btn-primary waves-effect waves-light" 
                          href="#" onclick="definirTurnos('${item.IdCompra}');">
                          <i class="ri-time-line ri-24px me-1"></i> Definir Turnos</a>
                      </div>
                            </div>
                        </div>
                    </div>
                </div>
                `;
            }
            if (html == "") {
                html = "<center>No se encontraron resultados</center>";
            }
            document.getElementById("listaServicios").innerHTML = html;
            $("#loading").hide();
        }
    });
}
*/


//Bloque !


function obtenerHoraReserva(fechaCompra) {
    if (!fechaCompra) {
        return "Hora no disponible";
    }

    const fecha = String(fechaCompra).trim();

    // Formato: dd/MM/yyyy HH:mm:ss
    let coincidencia = fecha.match(
        /^\d{1,2}\/\d{1,2}\/\d{4}\s+(\d{1,2}):(\d{2})/
    );

    if (coincidencia) {
        return `${coincidencia[1].padStart(2, "0")}:${coincidencia[2]}`;
    }

    // Formato ISO: yyyy-MM-ddTHH:mm:ss
    coincidencia = fecha.match(
        /[T ](\d{1,2}):(\d{2})(?::\d{2})?/
    );

    if (coincidencia) {
        return `${coincidencia[1].padStart(2, "0")}:${coincidencia[2]}`;
    }

    return "Hora no disponible";
}

function listarServiciosAdmin() {



    $("#loading").show();



    const idp = localStorage.getItem("idprovsalud");



    const filtroEstatus =

        document.getElementById("filtroEstatus")?.value || "todos";



    const filtroTipo =

        document.getElementById("filtroTipo")?.value || "todos";



    $.ajax({

        type: "GET",

        url: cn + "SeleccionarMisServiciosSolicitadosAdmin&id=" +

            encodeURIComponent(idp || "") +

            "&Estatus=" + encodeURIComponent(filtroEstatus) +

            "&Tipo=" + encodeURIComponent(filtroTipo),



        success: function (result) {



            try {



                console.log("Los servicios:", result);



                result = result.split("<")[0];



                const x = result.replace(/[\r\n]/g, "");

                const data = JSON.parse(x);



                // ==========================================

                // FUNCIONES AUXILIARES

                // ==========================================



                function convertirFecha(fechaStr) {



                    if (!fechaStr) return new Date(NaN);



                    const partes = String(fechaStr).split("/");



                    if (partes.length === 3) {



                        return new Date(

                            parseInt(partes[2], 10),

                            parseInt(partes[1], 10) - 1,

                            parseInt(partes[0], 10)

                        );

                    }



                    return new Date(fechaStr);

                }



                function escaparHTML(valor) {



                    return String(valor ?? "").replace(

                        /[&<>"']/g,

                        caracter => ({

                            "&": "&amp;",

                            "<": "&lt;",

                            ">": "&gt;",

                            '"': "&quot;",

                            "'": "&#39;"

                        })[caracter]

                    );

                }



                function obtenerImporte(valor) {



                    if (valor === null || valor === undefined) return 0;



                    const numero = parseFloat(

                        String(valor).replace(/[$,\s]/g, "")

                    );



                    return Number.isFinite(numero) ? numero : 0;

                }



                // ==========================================

                // AGRUPAR POR COMPRA Y SERVICIO

                // ==========================================



                const pedidos = {};



                data.forEach(item => {



                    const idPedido = item.IdCompra;



                    if (!pedidos[idPedido]) {



                        pedidos[idPedido] = {

                            info: item,

                            servicios: {}

                        };

                    }



                    const idServicio = item.IdPedido;



                    if (!pedidos[idPedido].servicios[idServicio]) {



                        pedidos[idPedido].servicios[idServicio] = {

                            info: item,

                            turnos: []

                        };

                    }



                    const turnoItem = item.turno || item.Turno || item.turnos;

                    if (turnoItem) {
                        pedidos[idPedido]
                            .servicios[idServicio]
                            .turnos.push({
                                turno: turnoItem,
                                asignados: item.asignados ?? item.Asignados ?? 0
                            });
                    }



                });



                // Estilos exclusivos de las tarjetas de laboratorio.
                if (!document.getElementById("estilosTarjetasLaboratorio")) {
                    const estilosLab = document.createElement("style");
                    estilosLab.id = "estilosTarjetasLaboratorio";
                    estilosLab.textContent = `
                        .lab-card {
                            height: auto;
                            max-height: none;
                            overflow: visible;
                            display: flex;
                            flex-direction: column;
                        }
                        .lab-card .card-header {
                            flex: 0 0 auto;
                        }
                        .lab-card .card-body {
                            flex: 1 1 auto;
                            min-height: 0;
                            overflow: hidden;
                            padding: 0 !important;
                            display: flex;
                            flex-direction: column;
                        }
                        .lab-card:has(.lab-studies-collapse.show) {
                            height: 390px;
                            max-height: 390px;
                            overflow: hidden;
                        }
                        .lab-card .lab-studies-accordion {
                            width: 100%;
                            flex: 0 0 auto;
                        }
                        .lab-card .lab-studies-accordion > .accordion-item {
                            width: 100%;
                            border-radius: 0;
                        }
                        .lab-card .lab-studies-accordion .accordion-button {
                            padding-left: 1.5rem;
                            padding-right: 1.5rem;
                        }
                        .lab-card .lab-studies-collapse.show {
                            max-height: 135px;
                            overflow-y: auto;
                            overflow-x: hidden;
                            overscroll-behavior: contain;
                            scrollbar-gutter: stable;
                        }
                        .lab-card .lab-studies-collapse.show > .accordion-body {
                            max-height: none;
                            overflow: visible;
                        }
                        .lab-card .accordion-estudio-individual {
                            margin-bottom: 8px;
                        }
                    `;
                    document.head.appendChild(estilosLab);
                }

                let html = "";



                // ==========================================

                // RECORRER PEDIDOS

                // ==========================================



                Object.keys(pedidos).forEach(id => {



                    const pedido = pedidos[id];

                    const item = pedido.info;



                    let est = item.Estatus;

                    let descripcion = "";

                    let proceso = 0;



                    if (est === "p") {



                        est = "Pendiente";

                        descripcion = "El servicio fue solicitado";



                    } else if (est === "a") {



                        est = "Asignado";

                        descripcion = "El servicio fue asignado";



                    } else if (est === "t") {



                        est = "Terminado";

                        descripcion = "Servicio finalizado";

                        proceso = 100;

                    }



                    // Detectar si la compra corresponde a laboratorio.

                    const esPedidoLaboratorio =

                        String(item.categoria || "")

                            .trim()

                            .toLowerCase() === "lab";



                    let serviciosHtml = "";

                    let estudiosHtml = "";

                    let contadorServicio = 0;



                    let totalLaboratorio = 0;



                    // Datos generales de laboratorio.

                    const fechaInicialLaboratorio =

                        item.FechaInicial || "";



                    const horaLaboratorio =

                        item.HoraReserva || "Hora no disponible";



                    // ==========================================

                    // RECORRER SERVICIOS DEL PEDIDO

                    // ==========================================



                    Object.keys(pedido.servicios).forEach(idServicio => {



                        contadorServicio++;



                        const servicio = pedido.servicios[idServicio];

                        const info = servicio.info;



                        const esLaboratorio =

                            String(info.categoria || "")

                                .trim()

                                .toLowerCase() === "lab";



                        // ======================================

                        // CALCULAR DÍAS DEL SERVICIO

                        // ======================================



                        let totalDiasServicio = 0;



                        if (

                            String(info.TipoSeleccion || "")

                                .toLowerCase() === "libre"

                        ) {



                            totalDiasServicio = String(info.Fechas || "")

                                .split(",")

                                .filter(f => f.trim() !== "")

                                .length;



                        } else {



                            const fechaIni =

                                convertirFecha(info.FechaInicial);



                            const fechaFin =

                                convertirFecha(info.FechaFinal);



                            if (

                                !isNaN(fechaIni.getTime()) &&

                                !isNaN(fechaFin.getTime())

                            ) {



                                totalDiasServicio =

                                    Math.floor(

                                        (fechaFin - fechaIni) / 86400000

                                    ) + 1;

                            }

                        }



                        totalDiasServicio = Math.max(

                            0,

                            totalDiasServicio

                        );



                        // ======================================

                        // CALCULAR AVANCE

                        // ======================================



                        const fechaIniServicio =

                            convertirFecha(info.FechaInicial);



                        const hoy = new Date();



                        let diasTranscurridos = 0;



                        if (!isNaN(fechaIniServicio.getTime())) {



                            diasTranscurridos =

                                Math.floor(

                                    (hoy - fechaIniServicio) / 86400000

                                ) + 1;

                        }



                        diasTranscurridos = Math.max(

                            0,

                            Math.min(

                                totalDiasServicio,

                                diasTranscurridos

                            )

                        );



                        let porcentajeServicio = 0;



                        if (totalDiasServicio > 0) {



                            porcentajeServicio =

                                (diasTranscurridos / totalDiasServicio) * 100;

                        }



                        if (est === "Terminado") {



                            porcentajeServicio = 100;

                            diasTranscurridos = totalDiasServicio;

                        }



                        porcentajeServicio = Math.round(

                            Math.max(0, Math.min(100, porcentajeServicio))

                        );



                        // ======================================

                        // GENERAR BADGES DE TURNOS

                        // PARA LABORATORIO Y ENFERMERÍA

                        // ======================================



                        let turnosHtml = "";

                        // Primero comprobar si el estudio tiene turno definido.
                        // Esto también aplica cuando el pedido ya está terminado:
                        // el badge individual debe seguir visible.
                        if (!servicio.turnos || servicio.turnos.length === 0) {
                            turnosHtml = `
                                <span
                                    onclick="definirTurnos('${escaparHTML(id)}|${escaparHTML(info.Producto)}')"
                                    style="cursor:pointer"
                                    class="badge bg-label-danger rounded-pill">
                                    <i class="ri-close-circle-fill"></i>
                                    No se han definido turnos
                                </span>
                            `;
                        } else if (est === "Terminado") {
                            servicio.turnos.forEach(t => {
                                turnosHtml += `
                                    <span
                                        style="cursor:pointer"
                                        class="badge bg-label-success rounded-pill"
                                        name="${escaparHTML(est)}|${escaparHTML(id)}|${escaparHTML(t.turno)}"
                                        onclick="detalleEstatus(this.name)">
                                        <i class="ri-checkbox-circle-fill"></i>
                                        ${escaparHTML(t.turno)}
                                    </span>
                                `;
                            });
                        } else {
                            servicio.turnos.forEach(t => {
                                let claseTurno = "bg-label-warning";
                                let estadoTurno = "Pendiente";
                                let iconTurno = '<i class="ri-alert-fill"></i>';

                                if (
                                    Number(t.asignados) === totalDiasServicio &&
                                    totalDiasServicio > 0
                                ) {
                                    claseTurno = "bg-label-info";
                                    estadoTurno = "Asignado";
                                    iconTurno = '<i class="ri-information-fill"></i>';
                                }

                                turnosHtml += `
                                    <a
                                        style="cursor:pointer;font-size:11px"
                                        class="badge ${claseTurno} rounded-pill"
                                        name="${estadoTurno}|${escaparHTML(id)}|${escaparHTML(t.turno)}|${escaparHTML(info.FechaInicial)}|${escaparHTML(info.FechaFinal)}|${escaparHTML(id)}"
                                        onclick="detalleEstatus(this.name)">
                                        ${iconTurno}
                                        <b>${escaparHTML(t.turno)} - ${escaparHTML(t.asignados)}/${totalDiasServicio}</b>
                                    </a>
                                `;
                            });
                        }

                        // ======================================

                        // ICONO DEL SERVICIO

                        // ======================================



                        const iconoServicio = esLaboratorio

                            ? '<i class="ri-test-tube-line me-2"></i>'

                            : '<i class="ri-nurse-line me-2"></i>';



                        // ======================================

                        // LABORATORIO

                        // ESTUDIO INDIVIDUAL DESPLEGABLE

                        // ======================================



                        if (esLaboratorio) {



                            totalLaboratorio += obtenerImporte(

                                info.TotalServicio

                            );



                            estudiosHtml += `



                                <div class="accordion-item mb-2 accordion-estudio-individual">



                                    <h2 class="accordion-header">



                                        <button

                                            class="accordion-button collapsed"

                                            type="button"

                                            data-bs-toggle="collapse"

                                            data-bs-target="#estudioLab${escaparHTML(id)}${contadorServicio}">



                                            ${iconoServicio}



                                            <b>${escaparHTML(info.Nombre)}</b>



                                        </button>



                                    </h2>



                                    <div

                                        id="estudioLab${escaparHTML(id)}${contadorServicio}"

                                        class="accordion-collapse collapse">



                                        <div class="accordion-body">



                                            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">



                                                <ul class="list-unstyled d-flex align-items-center avatar-group mb-0">



                                                    <li class="avatar avatar-sm pull-up">



                                                        <img

                                                            class="rounded-circle"

                                                            src="img/avatarp.png"

                                                            alt="Profesionales">



                                                    </li>



                                                    <li>

                                                        <small class="text-muted">

                                                            Profesionales

                                                        </small>

                                                    </li>



                                                </ul>



                                                <div class="d-flex flex-wrap gap-1">



                                                    ${turnosHtml}



                                                </div>



                                            </div>



                                        </div>



                                    </div>



                                </div>



                            `;



                        } else {



                            // ==================================

                            // ENFERMERÍA

                            // CONSERVAR PRESENTACIÓN ACTUAL

                            // ==================================



                            const bloqueInferior = `



                                <div class="ms-auto">



                                    <a

                                        class="btn btn-primary waves-effect waves-light"

                                        href="#"

                                        onclick="definirTurnos('${escaparHTML(id)}|${escaparHTML(info.Producto)}'); return false;">



                                        <i class="ri-time-line ri-24px me-1"></i>

                                        Definir Turnos



                                    </a>



                                </div>



                            `;



                            serviciosHtml += `



                                <div

                                    class="accordion mb-1"

                                    id="accordionServicio${escaparHTML(id)}${contadorServicio}">



                                    <div class="accordion-item">



                                        <h2 class="accordion-header">



                                            <button

                                                class="accordion-button ${contadorServicio === 1 ? "" : "collapsed"}"

                                                type="button"

                                                data-bs-toggle="collapse"

                                                data-bs-target="#collapseServicio${escaparHTML(id)}${contadorServicio}">



                                                ${iconoServicio}

                                                <b>${escaparHTML(info.Nombre)}</b>



                                            </button>



                                        </h2>



                                        <div

                                            id="collapseServicio${escaparHTML(id)}${contadorServicio}"

                                            class="accordion-collapse collapse ${contadorServicio === 1 ? "show" : ""}">



                                            <div class="accordion-body">



                                                <div class="d-flex align-items-center flex-wrap mb-3"

                                                    style="justify-content:space-between;">



                                                    <div class="bg-lighter px-3 py-2 rounded-3 me-2 mb-2">



                                                        <p class="mb-1">

                                                            <b>Inicio:</b>

                                                            ${escaparHTML(info.FechaInicial)}

                                                        </p>



                                                        <p class="mb-1">

                                                            <b>Final:</b>

                                                            ${escaparHTML(info.FechaFinal)}

                                                        </p>



                                                    </div>



                                                    <div class="bg-lighter px-3 py-2 rounded-3 me-2 mb-2">



                                                        <p class="mb-1">

                                                            $${escaparHTML(info.TotalServicio)}

                                                        </p>



                                                        <span>Servicio</span>



                                                    </div>



                                                </div>



                                                <div class="d-flex flex-wrap gap-1 mb-4"

                                                    style="justify-content:space-between;">



                                                    ${turnosHtml}



                                                </div>



                                                <div class="d-flex justify-content-between mb-2">



                                                    <small>

                                                        Cantidad de Servicios:

                                                        ${diasTranscurridos} de ${totalDiasServicio}

                                                    </small>



                                                    <small>

                                                        ${porcentajeServicio}% Completado

                                                    </small>



                                                </div>



                                                <div class="progress mb-4" style="height:8px;">



                                                    <div

                                                        class="progress-bar"

                                                        style="width:${porcentajeServicio}%">

                                                    </div>



                                                </div>



                                                <div class="d-flex align-items-center">



                                                    <ul class="list-unstyled d-flex align-items-center avatar-group mb-0">



                                                        <li class="avatar avatar-sm pull-up">



                                                            <img

                                                                class="rounded-circle"

                                                                src="img/avatarp.png"

                                                                alt="Profesionales">



                                                        </li>



                                                        <li>

                                                            <small class="text-muted">

                                                                Profesionales

                                                            </small>

                                                        </li>



                                                    </ul>



                                                    ${bloqueInferior}



                                                </div>



                                            </div>



                                        </div>



                                    </div>



                                </div>



                            `;

                        }



                    });



                    // ==========================================

                    // CONSTRUIR VISTA GENERAL DE LABORATORIO

                    // ==========================================



                    if (esPedidoLaboratorio) {



                        // Reunir turnos de todos los estudios.

                        const todosLosTurnos = [];



                        let hayEstudioSinTurno = false;



                        Object.keys(pedido.servicios).forEach(idServicio => {



                            const servicio = pedido.servicios[idServicio];



                            if (

                                !servicio.turnos ||

                                servicio.turnos.length === 0

                            ) {



                                hayEstudioSinTurno = true;



                            } else {



                                servicio.turnos.forEach(t => {



                                    if (!todosLosTurnos.includes(t.turno)) {

                                        todosLosTurnos.push(t.turno);

                                    }



                                });

                            }

                        });



                        let badgeGeneral = "";



                        if (est === "Terminado") {



                            badgeGeneral = `

                                <span class="badge bg-label-success rounded-pill">

                                    <i class="ri-checkbox-circle-fill"></i>

                                    Terminado

                                </span>

                            `;



                        } else if (hayEstudioSinTurno) {



                            badgeGeneral = `

                                <span class="badge bg-label-danger rounded-pill">

                                    <i class="ri-close-circle-fill"></i>

                                    No se han definido turnos

                                </span>

                            `;



                        } else {



                            todosLosTurnos.forEach(turno => {



                                badgeGeneral += `

                                    <span class="badge bg-label-success rounded-pill">

                                        <i class="ri-checkbox-circle-fill"></i>

                                        ${escaparHTML(turno)}

                                    </span>

                                `;

                            });

                        }



                        const totalFormateado =

                            totalLaboratorio.toLocaleString("es-MX", {

                                minimumFractionDigits: 2,

                                maximumFractionDigits: 2

                            });



                        serviciosHtml = `



                            <!-- DETALLE GENERAL DEL LABORATORIO -->



                            <div class="lab-summary p-3 pb-2">



                                <div class="d-flex align-items-center justify-content-between gap-2 mb-3">



                                    <!-- FECHA Y HORA -->



                                    <div class="bg-lighter px-3 py-2 rounded-3 me-auto">



                                        <p class="mb-1">

                                            <b>Hora:</b>

                                            ${escaparHTML(horaLaboratorio)}

                                        </p>



                                        <p class="mb-0">

                                            <b>Fecha:</b>

                                            ${escaparHTML(fechaInicialLaboratorio)}

                                        </p>



                                    </div>



                                    <!-- COSTO -->



                                    <div class="bg-lighter px-3 py-2 rounded-3 text-center">



                                        <p class="mb-1">

                                            $${totalFormateado}

                                        </p>



                                        <span>Servicio</span>



                                    </div>



                                </div>



                                <!-- PROFESIONALES Y BADGE GENERAL -->



                                <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">



                                    <ul class="list-unstyled d-flex align-items-center avatar-group mb-0">



                                        <li class="avatar avatar-sm pull-up">



                                            <img

                                                class="rounded-circle"

                                                src="img/avatarp.png"

                                                alt="Profesionales">



                                        </li>



                                        <li>

                                            <small class="text-muted">

                                                Profesionales

                                            </small>

                                        </li>



                                    </ul>



                                    <div class="d-flex flex-wrap gap-1">



                                        ${badgeGeneral}



                                    </div>



                                </div>



                            </div>



                            <!-- ACORDEÓN GENERAL DE ESTUDIOS -->



                            <div class="accordion lab-studies-accordion w-100">



                                <div class="accordion-item">



                                    <h2 class="accordion-header">



                                        <button

                                            class="accordion-button collapsed"

                                            type="button"

                                            data-bs-toggle="collapse"

                                            data-bs-target="#estudiosSolicitados${escaparHTML(id)}">



                                            <b>Estudios Solicitados</b>



                                        </button>



                                    </h2>



                                    <div

                                        id="estudiosSolicitados${escaparHTML(id)}"

                                        class="accordion-collapse collapse lab-studies-collapse">



                                        <div class="accordion-body px-3 pt-2 pb-3">



                                            <div class="accordion">



                                                ${estudiosHtml}



                                            </div>



                                        </div>



                                    </div>



                                </div>



                            </div>



                        `;

                    }



                    // ==========================================

                    // TARJETA PRINCIPAL DEL PACIENTE

                    // ==========================================



                    html += `



                        <div class="col-xl-4 col-lg-6 col-md-6">



                            <div class="card ${esPedidoLaboratorio ? "lab-card" : ""}" style="${esPedidoLaboratorio ? "" : "height:390px;overflow:auto;"}">



                                <div class="card-header pb-1">



                                    <div class="d-flex align-items-center">



                                        <div class="avatar me-4">



                                            <img

                                                src="img/casacorarojo.png"

                                                style="width:40px;height:40px;"

                                                class="rounded-circle"

                                                alt="Paciente">



                                        </div>



                                        <div>



                                            <div class="client-info text-body">



                                                <span class="fw-medium">PX:</span>

                                                ${escaparHTML(item.cliente)}



                                            </div>



                                        </div>



                                        <div class="ms-auto d-flex align-items-center gap-2">

                                            <button
                                                type="button"
                                                class="btn btn-primary btn-sm"
                                                title="Ajustes del servicio"
                                                aria-label="Ajustes del servicio"
                                                data-id="${escaparHTML(item.IdCompra)}"
                                                data-inicio="${escaparHTML(item.FechaInicial)}"
                                                data-fin="${escaparHTML(item.FechaFinal)}"
                                                data-paciente="${escaparHTML(item.cliente)}"
                                                data-idcliente="${escaparHTML(item.iduser)}"
                                                data-telefono="${escaparHTML(item.telefonocliente)}"
                                                data-email="${escaparHTML(item.emailcliente)}"
                                                data-fechas="${escaparHTML(item.Fechas || "")}"
                                                onclick="ajustesDeServicio(this)">
                                                <i class="ri-settings-3-line ri-20px"></i>
                                            </button>

                                            <div class="dropdown">



                                                <button
                                                    class="btn dropdown-toggle hide-arrow p-0"
                                                    data-bs-toggle="dropdown">
                                                    <i class="ri-more-2-line ri-22px text-muted"></i>
                                                </button>

                                                <ul class="dropdown-menu dropdown-menu-end">

                                                    <li class="dropdown-item d-flex align-items-center justify-content-between gap-3">
                                                        <span>ID - ${escaparHTML(item.IdCompra)}</span>
                                                        <a class="text-danger"
                                                        style="cursor:pointer"
                                                        title="Eliminar pedido"
                                                        onclick="eliminarServicio('${escaparHTML(item.IdCompra)}')">
                                                            <i class="ri-delete-bin-line"></i>
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirCartaServicio(this.name)">
                                                            Carta de Servicio
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirConsentimiento(this.name)">
                                                            Consentimiento Informado
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirRCP3(this.name)">
                                                            RCP3
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}"
                                                            onclick="abrirValoracion(this.name)">
                                                            Valoración
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirIdentificacion(this.name)">
                                                            Identificación
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}"
                                                            onclick="abrirHojaRegistro(this.name)">
                                                            Hoja de Registro
                                                        </a>
                                                    </li>

                                                    <li style="display:none">
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}"
                                                            onclick="abrirHojaRegistroRango(this.name)">
                                                            Historial
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}|${escaparHTML(item.FechaFinal)}|${escaparHTML(item.Nombre)}"
                                                            onclick="abrirAsistencias(this.name)">
                                                            Asistencias
                                                        </a>
                                                    </li>

                                                </ul>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                                <div class="card-body ${esPedidoLaboratorio ? "p-0" : ""}">
                                    ${serviciosHtml}
                                </div>

                            </div>

                        </div>
                    `;
                });



                // ==========================================

                // MOSTRAR RESULTADOS

                // ==========================================



                if (html === "") {



                    html = "<center>No se encontraron resultados</center>";

                }



                document.getElementById("listaServicios").innerHTML = html;



            } catch (error) {



                console.error("Error al procesar los servicios:", error);



                document.getElementById("listaServicios").innerHTML =

                    "<div class='alert alert-danger'>No se pudieron procesar los servicios. Revisa la consola para ver el error.</div>";



            } finally {



                $("#loading").hide();

            }

        },



        error: function (xhr, textStatus, errorThrown) {



            $("#loading").hide();

            console.error(

                "Error al cargar servicios:",

                textStatus,

                errorThrown,

                xhr.responseText

            );


            document.getElementById("listaServicios").innerHTML =

                "<div class='alert alert-danger'>No se pudieron cargar los servicios.</div>";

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

function eliminarTurno(idTurno)
{
    if(!confirm("¿Eliminar este turno?")) return;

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

function abrirValoracion(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    window.location.href = "valoracion.html?idServicio=" + idServicio[0];
}

function abrirHojaRegistro(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    window.location.href = "hojaclinica.html?idServicio=" + idServicio[0];
}

function abrirHojaRegistroRango(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    window.location.href = "hojaclinica_rango.html?idServicio=" + idServicio[0];
}

function abrirCartaServicio(idServicio) {
    idServicio = idServicio.split('|');

    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "cartadeservicio.html?idServicio=" + idServicio[0];
}

function abrirConsentimiento(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "consentimiento.html?idServicio=" + idServicio[0];
}

function abrirRCP3(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "rcp3.html?idServicio=" + idServicio[0];
}

function abrirIdentificacion(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "documento.html?idServicio=" + idServicio[0];
}

function abrirAsistencias(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    localStorage.setItem("fechaFinServicio", idServicio[3]);
    localStorage.setItem("descripcionServicio", idServicio[4]);
    window.location.href = "listaasistencias.html?idServicio=" + idServicio[0];
}

function setFechaActual() {
    const hoy = new Date();
    const meses = [
        "Enero","Febrero","Marzo","Abril","Mayo","Junio",
        "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
    ];
    const mes = meses[hoy.getMonth()];
    const anio = hoy.getFullYear();
    document.getElementById("lblFechaActual").innerText = mes + " " + anio;
}

let calendarioCompleto = [];

function AbrirProgramacionTurnos(data) {
  
var idservicio = data.split('|')[0];
var fechainicio = data.split('|')[1];
var fechafin = data.split('|')[2];
document.getElementById('txtFechaInicioModal').value = fechainicio;
document.getElementById('txtFechaFinModal').value = fechafin;
  $("#loading").show();
 //document.getElementById('lblIdServicioModal').innerHTML = idservicio;
 document.getElementById('lblIdServicioModal').innerHTML = idservicio.toUpperCase();
  $.ajax({
      type: "GET",
      url: cn + "SeleccionarCalendarioTrunosPorAsignar&Ids=" + idservicio,
      success: function (result) { 

        console.log("AQUI ESTA LA INFO= "+result);
     
          result = result.split("<")[0];
          result = result.replace(/\\r\\n/g, '');
          let data = JSON.parse(result);
          calendarioCompleto = data;
          
          pintarCalendario();
          $("#loading").hide();
      },
      error: function () {
          $("#loading").hide();
      }
  });
}

function cardVacio() {
    return `
    <div >
        <div class="p-2 border border-secondary rounded shadow-sm bg-light"
             style="opacity:.45; min-height:90px;">

            <div class="d-flex justify-content-between align-items-start mb-1">
                <span class="fw-bold small text-muted">
                    --
                </span>

                <span class="text-muted small">
                    --
                </span>
            </div>

            <div class="d-flex justify-content-center align-items-center mb-2">
                <button
                    type="button"
                    class="btn btn-sm btn-secondary"
                    style="padding:2px 6px;font-size:11px;"
                    disabled>
                    Sin turnos
                </button>
            </div>

            <div class="d-flex align-items-center">
                <img src="img/avatarp.png"
                     class="rounded-circle border"
                     width="25"
                     height="25"
                     style="opacity:.4">

                <div class="ms-1 text-muted small">
                    No disponible
                </div>
            </div>

        </div>
    </div>`;
}


function pintarCalendario() {

    let tipoSeleccionado =
        document.getElementById("selectTipoTurnos").value;

    let dataFiltrada = calendarioCompleto;

    // ==========================================
    // FILTRAR POR TIPO DE TURNO
    // ==========================================

    if (tipoSeleccionado != "0") {

        dataFiltrada = calendarioCompleto.filter(x =>
            (x.turno || "").toLowerCase() ===
            tipoSeleccionado.toLowerCase()
        );
    }

    if (dataFiltrada.length === 0) {

        document.getElementById("divDias").innerHTML = "";
        document.getElementById("divCardsTurnos").innerHTML = "";

        return;
    }

    // ==========================================
    // UTILIDADES
    // ==========================================

    function escaparHTML(valor) {

        return String(valor ?? "").replace(
            /[&<>"']/g,
            caracter => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[caracter]
        );
    }

    function obtenerFechaLocal(fecha) {

        if (!fecha) return null;

        const fechaTexto = String(fecha).substring(0, 10);
        const partes = fechaTexto.split("-");

        if (partes.length !== 3) return null;

        const fechaLocal = new Date(
            Number(partes[0]),
            Number(partes[1]) - 1,
            Number(partes[2])
        );

        if (isNaN(fechaLocal.getTime())) return null;

        return fechaLocal;
    }

    function obtenerISO(fecha) {

        const anio = fecha.getFullYear();

        const mes = String(
            fecha.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            fecha.getDate()
        ).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }

    function obtenerColumna(fecha) {

        // Lunes = 0 ... Domingo = 6
        return (fecha.getDay() + 6) % 7;
    }

    // ==========================================
    // ORDENAR REGISTROS POR FECHA
    // ==========================================

    dataFiltrada = dataFiltrada
        .filter(item => obtenerFechaLocal(item.fecha) !== null)
        .sort((a, b) => {

            return obtenerFechaLocal(a.fecha) -
                   obtenerFechaLocal(b.fecha);

        });

    if (dataFiltrada.length === 0) {

        document.getElementById("divDias").innerHTML = "";
        document.getElementById("divCardsTurnos").innerHTML = "";

        return;
    }

    // ==========================================
    // HORARIOS
    // ==========================================

    document.getElementById("txtHoraInicioModal").value =
        dataFiltrada[0].horaini || "";

    document.getElementById("txtHoraFinModal").value =
        dataFiltrada[0].horafin || "";

    // ==========================================
    // ENCABEZADOS
    // ==========================================

    const diasSemana = [
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado",
        "Domingo"
    ];

    let htmlDias = "";

    diasSemana.forEach((dia, index) => {

        htmlDias += `

            <div class="celda-calendario">

                <div class="p-2 border border-primary rounded shadow-sm h-100 bg-label-primary">

                    <div class="d-flex justify-content-between align-items-start">

                        <span class="fw-bold small text-dark">
                            ${dia}
                        </span>

                        <input
                            type="checkbox"
                            class="form-check-input m-0 chk-dia"
                            data-columna="${index}">

                    </div>

                </div>

            </div>

        `;
    });

    document.getElementById("divDias").innerHTML = htmlDias;

    // ==========================================
    // MATRIZ DE TARJETAS POR FECHA
    // ==========================================

    let tarjetasPorFecha = {};

    dataFiltrada.forEach(item => {

        const fecha = obtenerFechaLocal(item.fecha);

        const fechaISO = obtenerISO(fecha);

        const columna = obtenerColumna(fecha);

        let claseBorder = "";
        let claseFondo = "";
        let claseBoton = "";
        let textoBoton = "";
        let check = "";
        let disabled = "";
        let display = "block";
        let cargando = "";

        // ======================================
        // ESTATUS
        // ======================================

        switch ((item.estatus || "").toLowerCase()) {

            case "cancelado":

                claseBorder = "border-danger";
                claseFondo = "bg-label-dangerT";
                claseBoton = "btn-danger text-white";
                textoBoton = "Cancelado";
                disabled = "disabled";

                break;

            case "vencido":

                claseBorder = "border-danger";
                claseFondo = "bg-label-dangerT";
                claseBoton = "btn-danger text-white";
                textoBoton = "Vencido";
                disabled = "disabled";

                break;

            case "finalizado":

                claseBorder = "border-success";
                claseFondo = "bg-label-successT";
                claseBoton = "btn-success text-dark";
                textoBoton = "Finalizado";
                check = "checked";
                disabled = "disabled";

                break;

            case "asignado":
            case "aceptado":

                claseBorder = "border-primary";
                claseFondo = "bg-label-primaryT";
                claseBoton = "btn-info text-dark";
                textoBoton = "Asignado";
                check = "checked";

                break;

            case "iniciado":

                claseBorder = "border-primary";
                claseFondo = "bg-label-info";
                claseBoton = "btn-primary text-white";
                textoBoton = "Iniciado";
                check = "checked";
                display = "none";

                cargando =
                    "<span class='position-relative flex-shrink-0' style='width:35px'><img class='position-absolute top-50 start-50 translate-middle' src='dashboard/js/img/cargando.gif' width='35' alt=''></span>";

                break;

            case "incompleto":

                claseBorder = "border-success";
                claseFondo = "bg-label-white";
                claseBoton = "btn-warning text-dark";
                textoBoton = "Incompleto";
                check = "checked";
                display = "none";

                break;

            default:

                claseBorder = "border-warning";
                claseFondo = "bg-label-warningT";
                claseBoton = "btn-warning text-dark";
                textoBoton = "Pendiente";

                break;
        }

        // ======================================
        // FECHA VISIBLE
        // Se calcula desde la fecha real
        // ======================================

        const fechaCorta = fecha.toLocaleDateString("es-MX", {
            day: "2-digit",
            month: "short"
        });

        // ======================================
        // CREAR TARJETA
        // ======================================

        let card = `

            <div>

                <div class="p-2 ${claseBorder} rounded shadow-sm ${claseFondo}">

                    <div class="d-flex justify-content-between align-items-start mb-1">

                        <span class="fw-bold small text-dark">
                            ${escaparHTML(item.turno)}
                        </span>

                        <span
                            class="text-dark xsmall fw-semibold"
                            style="font-size:0.72rem;">

                            ${fechaCorta}

                        </span>

                    </div>

                    <div class="d-flex justify-content-between align-items-center mb-2">

                        <button
                            type="button"
                            class="btn btn-sm ${claseBoton}"
                            style="padding:2px 6px;font-size:11px;">

                            <b>${textoBoton}</b>

                        </button>

                        <input
                            type="checkbox"
                            class="form-check-input m-0 chk-turno"
                            data-columna="${columna}"
                            data-id="${escaparHTML(item.idturnoasignado)}"
                            data-estatus="${escaparHTML((item.estatus || "").toLowerCase())}"
                            ${check}
                            ${disabled}
                            style="display:${display}">

                        ${cargando}

                    </div>

                    <div class="d-flex align-items-center">

                        <img
                            src="img/avatarp.png"
                            class="rounded-circle border"
                            width="25"
                            height="25">

                        <div
                            class="fw-bold text-truncate text-primary nombre-profesional ms-1"
                            style="cursor:pointer;max-width:100px;"
                            data-bs-toggle="popover"
                            data-bs-trigger="click"
                            data-bs-placement="top"
                            data-bs-content="${escaparHTML(item.profesional)}">

                            ${escaparHTML(item.profesional)}

                        </div>

                    </div>

                </div>

            </div>

        `;

        // ======================================
        // AGREGAR A LA FECHA CORRESPONDIENTE
        // ======================================

        if (!tarjetasPorFecha[fechaISO]) {

            tarjetasPorFecha[fechaISO] = [];
        }

        tarjetasPorFecha[fechaISO].push(card);

    });

    // ==========================================
    // OBTENER PRIMERA Y ÚLTIMA FECHA
    // ==========================================

    let primeraFecha = obtenerFechaLocal(
        dataFiltrada[0].fecha
    );

    let ultimaFecha = obtenerFechaLocal(
        dataFiltrada[dataFiltrada.length - 1].fecha
    );

    // ==========================================
    // COMENZAR DESDE EL LUNES DE ESA SEMANA
    // ==========================================

    let fechaActual = new Date(primeraFecha);

    let diaSemana = fechaActual.getDay();

    if (diaSemana === 0) {

        fechaActual.setDate(
            fechaActual.getDate() - 6
        );

    } else {

        fechaActual.setDate(
            fechaActual.getDate() - (diaSemana - 1)
        );
    }

    // ==========================================
    // GENERAR CALENDARIO
    // UNA CELDA POR FECHA
    // ==========================================

    let celdas = [];

    while (fechaActual <= ultimaFecha) {

        const fechaISO = obtenerISO(fechaActual);

        const columna = obtenerColumna(fechaActual);

        // ======================================
        // SI EXISTEN VARIOS TURNOS EN EL DÍA
        // TODOS SE MUESTRAN EN LA MISMA CELDA
        // ======================================

        if (tarjetasPorFecha[fechaISO]) {

            const tarjetas = tarjetasPorFecha[fechaISO];

            celdas.push(`

                <div class="d-flex flex-column gap-2">

                    ${tarjetas.join("")}

                </div>

            `);

        } else {

            // Día sin turnos
            celdas.push(cardVacio());
        }

        // ======================================
        // SIGUIENTE DÍA
        // ======================================

        fechaActual.setDate(
            fechaActual.getDate() + 1
        );

    }

    // ==========================================
    // COMPLETAR ÚLTIMA SEMANA
    // ==========================================

    while (celdas.length % 7 !== 0) {

        celdas.push(cardVacio());
    }

    // ==========================================
    // CONSTRUIR HTML DEL CALENDARIO
    // ==========================================

    let htmlTurnos = "";

    for (let i = 0; i < celdas.length; i++) {

        htmlTurnos += `

            <div class="celda-calendario">

                ${celdas[i]}

            </div>

        `;
    }

    document.getElementById("divCardsTurnos").innerHTML =
        htmlTurnos;

    // ==========================================
    // SELECCIONAR TODA LA COLUMNA
    // ==========================================

    document.querySelectorAll(".chk-dia").forEach(chk => {

        chk.addEventListener("change", function () {

            let columna = this.dataset.columna;

            document
                .querySelectorAll(
                    `.chk-turno[data-columna="${columna}"]:not(:disabled)`
                )
                .forEach(turno => {

                    if (turno.style.display !== "none") {

                        turno.checked = this.checked;
                    }

                });

        });

    });

    // ==========================================
    // POPOVERS
    // ==========================================

    document
        .querySelectorAll('[data-bs-toggle="popover"]')
        .forEach(el => {

            const pop = new bootstrap.Popover(el);

            el.addEventListener("shown.bs.popover", function () {

                setTimeout(() => {

                    pop.hide();

                }, 2500);

            });

        });

    // ==========================================
    // ACTUALIZAR SERVICIOS
    // ==========================================

    cboServicios();

}



document
.getElementById("btnSeleccionarTodos")
.addEventListener("click", function () {

    const checks = document.querySelectorAll(
        '.chk-turno[data-estatus="pendiente"]'
    );

    const todosSeleccionados =
        [...checks].every(chk => chk.checked);

    checks.forEach(chk => {

        if (!chk.disabled) {
            chk.checked = !todosSeleccionados;
        }

    });

    this.textContent =
        todosSeleccionados
            ? "Marcar Todos"
            : "Desmarcar Todos";
});

/*document.getElementById("selectTipoTurnos")
.addEventListener("change", function(){
    pintarCalendario();
});*/

jQuery("#selectTipoTurnos").on("select2:select", function (e) {
  pintarCalendario();
});


function asignarTurnosMarcados(idServicio, idsTurnos, idProfesional, turno, confirmar=false){
  if(!idProfesional || idProfesional==="-")idProfesional=0;
  const boton=document.getElementById("btnAsignarMarcados");
  if(boton)boton.disabled=true;
  $.ajax({
      type: "POST",
      url: cn + "AsignarTurnosMarcadosAdmin",
      data: {
          idServicio: idServicio, 
          idProfesional: idProfesional,
          turnosMarcados: JSON.stringify(idsTurnos), confirmarLiberacion:confirmar?"1":"0",
          turno: turno
      },
      success: function(result){

          if(result.trim()!=="OK"){alert("No se confirmó la asignación.");return;}
          msgAlert("success", "Mensaje", "Turnos Asignados");
          var fechaini = document.getElementById("txtFechaInicioModal").value;
          var fechafin = document.getElementById("txtFechaFinModal").value;
          AbrirProgramacionTurnos(idServicio +"|"+ fechaini +"|"+ fechafin);
          cboServicios();

      },
      complete:function(){if(boton)boton.disabled=false;},
      error:function(xhr){
        if(xhr.status===412 && !confirmar){
          if(window.confirm("Se liberarán turnos asignados que quedaron sin marcar. ¿Continuar?")){
            setTimeout(()=>asignarTurnosMarcados(idServicio,idsTurnos,idProfesional,turno,true),0);
          }
          return;
        }
        alert(({400:"Revisa el profesional y los turnos marcados.",401:"Inicia sesión de nuevo.",403:"Verifica el proveedor, profesional y estado del servicio.",409:"Hay un cruce de horario o no quedan turnos disponibles. No se aplicaron cambios."})[xhr.status]||"No se confirmó la asignación. HTTP "+xhr.status);
      }
  });

}

let fpRenovacion = null;

function obtenerFechasPasadas(fechas) {

  let hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  return fechas.filter(fecha => {

      let f = new Date(fecha);

      return f < hoy;

  });

}

function convertirFecha(fecha) {
  let partes = fecha.split('/');
  return partes[2] + '-' + partes[1] + '-' + partes[0];
}

function generarFechas(inicio, fin) {
  let fechas = [];
  let actual = new Date(inicio);
  let fechaFinal = new Date(fin);
  while (actual <= fechaFinal) {
      fechas.push(
          actual.toISOString().split('T')[0]
      );
      actual.setDate(actual.getDate() + 1);
  }
  return fechas;
}

function ajustesDeServicio(data) {

    // Admite tanto el nuevo botón (elemento HTML) como el formato
    // de texto separado por | utilizado por versiones anteriores.
    let datos;

    if (data && typeof data === "object" && data.dataset) {
        datos = [
            data.dataset.id || "",
            data.dataset.inicio || "",
            data.dataset.fin || "",
            data.dataset.paciente || "",
            data.dataset.idcliente || "",
            data.dataset.telefono || "",
            data.dataset.email || "",
            data.dataset.fechas || ""
        ];
    } else {
        datos = String(data || "").split("|");
    }

    const [
        idPedido,
        fechaInicioOriginal,
        fechaFinOriginal,
        paciente,
        idCliente,
        telefono,
        email
    ] = datos;

    const fechasOriginales = datos[7] || "";

    const elemento = id => document.getElementById(id);
    const modalElemento = elemento("modalAjustesServicios");

    if (!modalElemento) {
        console.error("No se encontró el modal #modalAjustesServicios.");
        return;
    }

    elemento("txtIdPedidoAjustes").value = String(idPedido || "").toUpperCase();
    elemento("lblPacienteAjustes").innerText = String(paciente || "").toUpperCase();
    elemento("lblIdPacienteAjustes").innerText = "ID de cliente: " + (idCliente || "");
    elemento("lblTelefonoClienteAjustes").innerText = telefono || "";
    elemento("lblEmailClienteAjustes").innerText = email || "";

    // Acepta fechas dd/MM/yyyy o yyyy-MM-dd.
    const normalizarFecha = fecha => {
        if (!fecha) return "";
        const valor = String(fecha).trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor;
        const partes = valor.split("/");
        if (partes.length === 3) {
            return `${partes[2]}-${partes[1].padStart(2, "0")}-${partes[0].padStart(2, "0")}`;
        }
        return valor;
    };

    const fechaInicio = normalizarFecha(fechaInicioOriginal);
    const fechaFin = normalizarFecha(fechaFinOriginal);

    if (!fechaInicio || !fechaFin) {
        console.error("No se recibieron las fechas del servicio para abrir sus ajustes.");
        return;
    }

    const fechasServicio = generarFechas(fechaInicio, fechaFin);

    // Si el servicio no trae Fechas, se muestran todas las fechas del periodo.
    const arregloFechasLibres = fechasOriginales
        ? fechasOriginales.split(",").map(f => normalizarFecha(f.trim())).filter(Boolean)
        : fechasServicio.slice();

    const fechasBloqueadas = obtenerFechasPasadas(arregloFechasLibres);

    bootstrap.Modal.getOrCreateInstance(modalElemento).show();

    setTimeout(function () {
        const inputMulti = document.querySelector("#flatpickr-multi");
        const inputRango = document.querySelector("#flatpickr-range");
        const campoFechasLibres = elemento("fechasLibres");
        const campoFechasRango = elemento("fechasRango");

        if (!inputMulti || !inputRango || !campoFechasLibres || !campoFechasRango) {
            console.error("Faltan elementos del calendario de ajustes en el HTML.");
            return;
        }

        if (inputMulti._flatpickr) inputMulti._flatpickr.destroy();
        if (inputRango._flatpickr) inputRango._flatpickr.destroy();

        flatpickr("#flatpickr-multi", {
            inline: true,
            locale: "es",
            mode: "multiple",
            dateFormat: "Y-m-d",
            defaultDate: arregloFechasLibres,
            disable: fechasBloqueadas,
            onChange: function (selectedDates, dateStr) {
                campoFechasLibres.value = dateStr;
            }
        });

        flatpickr("#flatpickr-range", {
            inline: true,
            locale: "es",
            mode: "range",
            dateFormat: "Y-m-d",
            defaultDate: [fechaInicio, fechaFin],
            onChange: function (selectedDates, dateStr) {
                campoFechasRango.value = dateStr;
            }
        });

        campoFechasLibres.value = arregloFechasLibres.join(",");
        campoFechasRango.value = fechaInicio + " to " + fechaFin;
    }, 300);
}
