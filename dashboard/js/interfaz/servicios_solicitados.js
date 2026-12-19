$( document ).ready(function() {

  //listarServiciosAdmin();
 listarServicios();
});


function listarServicios(){
    
    $("#loading").show();
    var idp =  localStorage.getItem("idprovsalud");  
        $.ajax({
          type: "GET",
          url: cn + "SeleccionarMisServiciosSolicitados&id="+idp, 
           success: function (result) {
          result = result.split("<");
          result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = "";    
           for (var i = 0; i < data.length; i++) {


                var est = data[i].Estatus;
                var clase = "";
                var icon = "";
                if(est == "p"){
                  est = "Pendiente";
                  clase = "btn-outline-warning";
                  icon = "fa-exclamation-triangle"
                }
                if(est == "a"){
                  est = "Asignado";
                  clase = "btn-outline-secondary";
                  icon = "fa-heartbeat"
                }
                if(est == "i"){
                  est = "En curso";
                  clase = "btn-outline-primary";
                  icon = 'fa-heartbeat'
                }
                if(est == "s"){
                  est = "Aceptado";
                  clase = "btn-outline-info";
                  icon = "fa-heart"
                }
                if(est == "t"){
                  est = "Terminado";
                  clase = "btn-outline-success";
                  icon = "fa-check"
                }
                if(est == "c"){
                  est = "Cancelado";
                  clase = "btn-outline-danger";
                  icon = "fa-trash"
                }
           

            html = html + `
               <tr>
                    <td>${data[i].IdCompra}</td>
                    <td><a href="patient/view/6">${data[i].Nombre}</a></td>
                    <td class="text-center">${data[i].Email}</td>
             
                    <td class="text-center"><label class="badge badge-primary-soft">$ ${data[i].total}</label></td>
                    <td class="text-center"><label class="badge badge-primary-soft"> ${data[i].FechaCompra}</label></td>
                    <td class="text-center"><label class="badge badge-primary-soft"> ${data[i].FechaCompra}</label></td>
                    <td class="text-center">
                          <a href="#" class="btn ${clase} btn-sm" name="${est}|${data[i].IdCompra}" onclick="detalleEstatus(this.name)"><i class="fa ${icon}"></i> ${est}</a>
                    </td>
                    <td class="text-center">
                    <a href="#" class="btn btn-outline-success btn-circle btn-sm"><i class="fa fa-eye"></i></a>
                    <a href="#" class="btn btn-outline-warning btn-circle btn-sm"><i class="fa fa-pen"></i></a>
                    <a id="${data[i].id}" class="btn btn-outline-danger btn-circle btn-sm" onclick="borrar(this.id)"><i class="fas fa-trash"></i></a>
                    </td>
                </tr>
            `;
          //  html = html + '<div class="border border-1 border-300 rounded-2 p-3 ask-analytics-item position-relative mb-3"><div class="d-flex"><span class="d-flex"><img src="img/labs/test-tube.png" width="20px" height="20px" alt="">&nbsp;&nbsp;<h4>'+data[i].NomAnalisis+'</h4></span></div><h5 class="fs--1 text-800">'+data[i].Descripcion+'</h5><div class="d-flex "><button class="btn btn-success btn-sm " type="button">$'+data[i].Precio+'</button><button class="btn btn-info btn-sm me-2" type="button" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="fas fa-eye fs--2" ></span></button></div></div>';
          }

          var initab = `
          <table class="table table-bordered" id="tablaRecetas" width="100%" cellspacing="0">
          <thead>
             <tr>
             <th>ID</th>
             <th>Nombre del servicio</th>
             <th class="text-center">Usuario</th>
             <th class="text-center">Precio</th>
             <th class="text-center">Fecha Inicial</th>
             <th class="text-center">Fecha Final</th>
             <th class="text-center">Estatus</th>
             <th class="text-center">Acción</th>
             </tr>
          </thead>
          <tbody>
          `;

          var fintab = '</tbody></table>';

            if(html == ""){html = "<br><br><center>No se encontraron resultados </center>"}
          document.getElementById("listaPacientes").innerHTML = initab +html + fintab +'<br><br>';
          $('#tablaRecetas').DataTable(

            {
              language: {
                  "decimal": "",
                  "emptyTable": "No hay información",
                  "info": "Mostrando _START_ a _END_ de _TOTAL_ Entradas",
                  "infoEmpty": "Mostrando 0 to 0 of 0 Entradas",
                  "infoFiltered": "(Filtrado de _MAX_ total entradas)",
                  "infoPostFix": "",
                  "thousands": ",",
                  "lengthMenu": "Mostrar _MENU_ Entradas",
                  "loadingRecords": "Cargando...",
                  "processing": "Procesando...",
                  "search": "Buscar:",
                  "zeroRecords": "No se encontraron resultados",
                  "paginate": {
                      "first": "Primero",
                      "last": "Ultimo",
                      "next": "Siguiente",
                      "previous": "Anterior"
                  }
              },
            }

          );


          $("#loading").hide();
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
          }
      });
  }




  function listarServiciosAdmin(){
    
    $("#loading").show();
    var idp =  localStorage.getItem("idprovsalud");  

  
  
        $.ajax({
          type: "GET",
          url: cn + "SeleccionarMisServiciosSolicitados&id="+idp, 
           success: function (result) {

      

          result = result.split("<");
          result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = "";    
           for (var i = 0; i < data.length; i++) {


                var est = data[i].Estatus;
                var clase = "";
                var icon = "";
                if(est == "p"){
                  est = "Pendiente";
                  clase = "bg-label-warning";
                  icon = '<i class="ri-alert-fill"></i>'
                }
                if(est == "a"){
                  est = "Asignado";
                  clase = "bg-label-secondary";
                  icon = '<i class="ri-information-fill"></i>'
                }
                if(est == "i"){
                  est = "En curso";
                  clase = "bg-label-primary";
                  icon = '<i class="ri-information-fill"></i>'
                }
                if(est == "s"){
                  est = "Aceptado";
                  clase = "bg-label-info";
                  icon = '<i class="ri-information-fill"></i>'
                }
                if(est == "t"){
                  est = "Terminado";
                  clase = "bg-label-success";
                  icon = '<i class="ri-checkbox-circle-fill"></i>'
                }
                if(est == "c"){
                  est = "Cancelado";
                  clase = "bg-label-danger";
                  icon = '<i class="ri-spam-3-fill"></i>'
                }
           

            html = html + `
             
                <div class="col-xl-4 col-lg-6 col-md-6">
  <div class="card">
    <div class="card-header pb-4">
      <div class="d-flex align-items-center">
        <div class="d-flex align-items-center">
          <div class="avatar me-4">
            <img src="https://demos.pixinvent.com/materialize-html-admin-template/assets/img/icons/brands/social-label.png" alt="Avatar" class="rounded-circle">
          </div>
          <div class="me-2">
            <h5 class="mb-0"><a href="javascript:;" class="stretched-link text-heading">${data[i].Nombre}</a></h5>
            <div class="client-info text-body"><span class="fw-medium">Paciente: </span><span>${data[i].Email}</span></div>
          </div>
        </div>
        <div class="ms-auto">
          <div class="dropdown z-2">
            <button type="button" class="btn dropdown-toggle hide-arrow p-0" data-bs-toggle="dropdown" aria-expanded="false"><i class="ri-more-2-line ri-22px text-muted"></i></button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><a class="dropdown-item waves-effect" href="javascript:void(0);">Rename project - ${data[i].IdCompra}</a></li>
              <li><a class="dropdown-item waves-effect" href="javascript:void(0);">View details - ${data[i].id}</a></li>
              <li><a class="dropdown-item waves-effect" href="javascript:void(0);">Add to favorites</a></li>
              <li>
                <hr class="dropdown-divider">
              </li>
              <li><a class="dropdown-item text-danger waves-effect" href="javascript:void(0);">Leave Project</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    <div class="card-body">
      <div class="d-flex align-items-center flex-wrap">
        <div class="bg-lighter px-3 py-2 rounded-3 me-auto mb-4">
          <p class="mb-1"><span class="fw-medium text-heading">$500</span> <span>/ $${data[i].total}</span></p>
          <span class="text-body">Pagado / Total</span>
        </div>
        <div class="text-start mb-4">
          <p class="mb-1"><span class="text-heading fw-medium">Fecha Inicial: </span> <span>${data[i].FechaCompra}</span></p>
          <p class="mb-1"><span class="text-heading fw-medium">Fecha Final: </span> <span>${data[i].FechaCompra}</span></p>
        </div>
      </div>
      <p class="mb-0">El servicio fue cancelado por el paciente, 
        ya que se recupero y dejo de necesitar el servicio.</p>
    </div>
    <div class="card-body border-top">
      <div class="d-flex align-items-center mb-4">
        <p class="mb-1"><span class="text-heading fw-medium">Horas: </span> <span>380/2044</span></p>
        <span class="badge ${clase} ms-auto rounded-pill"> ${icon} <b> ${est}</b></span>
      </div>
      <div class="d-flex justify-content-between align-items-center mb-2">
        <small class="text-body">Servicios: 290/344</small>
        <small class="text-body">95% Completado</small>
      </div>
      <div class="progress mb-4 rounded rounded" style="height: 8px;">
        <div class="progress-bar rounded" role="progressbar" style="width: 95%;" aria-valuenow="95" aria-valuemin="0" aria-valuemax="100"></div>
      </div>
      <div class="d-flex align-items-center">
        <div class="d-flex align-items-center">
          <ul class="list-unstyled d-flex align-items-center avatar-group mb-0 z-2">
            <li data-bs-toggle="tooltip"  data-bs-placement="top" class="avatar avatar-sm pull-up" aria-label="Vinnie Mostowy" data-bs-original-title="Vinnie Mostowy " >
              <img class="rounded-circle" src="https://demos.pixinvent.com/materialize-html-admin-template/assets/img/avatars/5.png" alt="Avatar">
            </li>
            <li data-bs-toggle="tooltip" data-popup="tooltip-custom" data-bs-placement="top" class="avatar avatar-sm pull-up" aria-label="Allen Rieske" data-bs-original-title="Allen Rieske">
              <img class="rounded-circle" src="https://demos.pixinvent.com/materialize-html-admin-template/assets/img/avatars/12.png" alt="Avatar">
            </li>
            <li data-bs-toggle="tooltip" data-popup="tooltip-custom" data-bs-placement="top" class="avatar avatar-sm pull-up me-3" aria-label="Julee Rossignol" data-bs-original-title="Julee Rossignol">
              <img class="rounded-circle" src="https://demos.pixinvent.com/materialize-html-admin-template/assets/img/avatars/6.png" alt="Avatar">
            </li>
            <li><small class="text-muted">1 Profesional</small></li>
          </ul>
        </div>
        <div class="ms-auto">
          <a href="javascript:void(0);" class="text-muted d-flex align-items-center"><i class="ri-wechat-line ri-24px me-1"></i>15</a>
        </div>
      </div>
    </div>
  </div>
</div>

            `;
          //  html = html + '<div class="border border-1 border-300 rounded-2 p-3 ask-analytics-item position-relative mb-3"><div class="d-flex"><span class="d-flex"><img src="img/labs/test-tube.png" width="20px" height="20px" alt="">&nbsp;&nbsp;<h4>'+data[i].NomAnalisis+'</h4></span></div><h5 class="fs--1 text-800">'+data[i].Descripcion+'</h5><div class="d-flex "><button class="btn btn-success btn-sm " type="button">$'+data[i].Precio+'</button><button class="btn btn-info btn-sm me-2" type="button" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="fas fa-eye fs--2" ></span></button></div></div>';
          }

    

 

          if(html == ""){html = "<br><br><center>No se encontraron resultados </center>"}
          document.getElementById("listaServicios").innerHTML =  html ;
         


          $("#loading").hide();
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
          }
      });
  }


  function borrar(id){
      msgQuestion("Mensaje"," ¿Seguro que quiere eliminar este servicio? "+id);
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
      $('#modalEstatus').modal('show'); // abrir
         // $('#logoutModal').modal('hide'); // cerrar 
    }

  }

  function verProf(valor){

    localStorage.setItem("idserxasig", valor);
    setTimeout(function(){location.href="profesionalesdesalud.html"} , 100); 

  }