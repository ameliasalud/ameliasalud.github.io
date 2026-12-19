

$(document).ready(function () {
  console.log("ready");

  // Obtiene el elemento select por su ID
  
});




/*  
function contarC(){
  var textbox = $("#txtArt"); 
    textbox.keypress(function () {
        if(textbox.val().length >= 4){
          console.log(textbox.val());
        //  cboProductos(textbox.val());
          verMedikit(textbox.val());
        }
    })
}
*/



function contarC() {
  var textbox = $("#txtArt");
  var timeout = null;
  textbox.keyup(function () {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(function () {
      if (textbox.val().length >= 4) {
  
        verMedikit(textbox.val());
      }
    }, 1000); 
  });
}





function listarRecetas(){
    $("#loading").show();
    var idu = localStorage.getItem("idu");
  
        $.ajax({
          type: "GET",
          url: cn + "ListarRecetas&id="+idu, 
           success: function (result) {

            result = result.split("<");
              result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = "";            
          for (var i = 0; i < data.length; i++) {

            html = html + `
            <div class="d-flex mb-3 hover-actions-trigger align-items-center">
                      <div class="file-thumbnail"><img class="img-fluid" src="img/docs.png" alt=""></div>
                      <div class="ms-3 flex-shrink-1 flex-grow-1">
                        <h6 class="mb-1">
                        <a id="${data[i].idreceta}|${data[i].medico}|${data[i].paciente}|${data[i].diagnostico}|${data[i].fecha}|${data[i].emaildoctor}|${data[i].teldoctor}|${data[i].cedula}|${data[i].especialidad}|${data[i].vigencia}|${data[i].nurs}" onclick="detalleReceta(this.id)" data-bs-toggle="modal" data-bs-target="#desc_p" class="stretched-link text-900 fw-semi-bold" href="#!">
                        Receta: ${data[i].idreceta} ${data[i].diagnostico}</a></h6>
                        <div class="fs--1"><span class="fw-semi-bold">Fecha:</span><span class="fw-medium text-600 ms-2">${data[i].fecha}</span></div>
                        <div class="hover-actions end-0 top-50 translate-middle-y"><a class="btn btn-light border-300 btn-sm me-1 text-600" data-bs-toggle="tooltip" data-bs-placement="top" href="imgcloud-download.svg" download="download" aria-label="Download" data-bs-original-title="Download">
                          <img src="img/cloud-download.svg" alt="" width="15"></a>
                          <button class="btn btn-light border-300 btn-sm me-1 text-600 shadow-none" type="button" data-bs-toggle="tooltip" data-bs-placement="top" aria-label="Edit" data-bs-original-title="Edit">
                            <img src="img/edit-alt.svg" alt="" width="15"></button></div>
                      </div>
                    </div>
                    <hr class="text-200">
            `;
          //  html = html + '<div class="border border-1 border-300 rounded-2 p-3 ask-analytics-item position-relative mb-3"><div class="d-flex"><span class="d-flex"><img src="img/labs/test-tube.png" width="20px" height="20px" alt="">&nbsp;&nbsp;<h4>'+data[i].NomAnalisis+'</h4></span></div><h5 class="fs--1 text-800">'+data[i].Descripcion+'</h5><div class="d-flex "><button class="btn btn-success btn-sm " type="button">$'+data[i].Precio+'</button><button class="btn btn-info btn-sm me-2" type="button" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="fas fa-eye fs--2" ></span></button></div></div>';
          }
            if(html == ""){html = "<br><br><center>No se encontraron resultados para: " + nombre + "</center>"}
          document.getElementById("divRecetasExp").innerHTML = html + '<br><br>';
          $("#loading").hide();
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
          }
      });
  }

  function detalleReceta(valor){
  
    var datos = valor.split('|');
    var fecha = datos[4].split('T');
    var vig = datos[9].split('T');

  
    $("#lblMedico").html('Dr. '+datos[1]);
    $("#lblPaciente").html('Pte. '+datos[2]);
    $("#lblDx").html('Dx. '+datos[3]);
    $("#lblFecha").html('Emición: '+fecha[0]);
    $("#lblFoot").html('Email. '+datos[5]+' Tel. '+datos[6]);
    $("#lblCedula").html(datos[7]);
    $("#lblEspecialidad").html(datos[8]);
    $("#lblVigencia").html('Vigencia: '+ vig[0]);

    document.getElementById("imgFirma").src = localStorage.getItem("firma");

    const qrcode = document.getElementById("qrcode");
    qrcode.innerHTML = "";
    const qr = new QRCode(qrcode);
    qr.makeCode(datos[0]);
    prescripciones(datos[0]+"*"+datos[10]);

  }



  function prescripciones(idr){

    idr = idr.split('*');

    var nur = idr[1].split('&');

    $("#divPrescripciones").html('');
          $.ajax({
              url:cn + "ListarPrescripciones&id="+idr[0], 
              success: function (result) {  
                console.log(result)  
                  var x = result.replace(/\\r\\n/g, '');  
                  localStorage.setItem("prod", x);  
                  var data = JSON.parse(x)  
                  $datos = $('#divPrescripciones');
                  $tabla = $('<table id="tbPrescripciones" class="table table-hover table-striped overflow-hidden"><thead data-bs-theme="light"><tr style="background-color: #20BFBA;"><th><h6 class="text-white border-0">Medicamento</h6></th><th><h6 class="text-white border-0">Dosis</h6></th><th><h6 class="text-white border-0">Periodicidad</h6></th><th><h6 class="text-white border-0">Via</h6></th><th><h6 class="text-white border-0 ">Duración</h6></th><th><h6 class="text-white border-0 ">NUR</h6></th></tr></thead></table>');
                  for (var i = 0; i < data.length; i++) {
                    var nurr = nur[i+1];
                    var code = '<div id="'+nurr+'"></div>';
                
                    var dac = data[i].medicamento.split(' ');
                    var cont = dac.length;
                    var $tr = $('<tr></tr>');
                    $tr.append('<td ><p style="font-size: 14px; font-weight: bold;">'+data[i].medicamento+'</p></td><td ><p style="font-size: 14px; font-weight: bold;">'+data[i].prescripcion+' '+dac[cont-1]+' </p></td><td ><p style="font-size: 14px; font-weight: bold;">'+data[i].periodo+' Horas</p></td><td ><p style="font-size: 14px; font-weight: bold;">'+data[i].via+'</p></td><td ><p style="font-size: 14px; font-weight: bold;">'+data[i].duracion+' Días</p></td><td>   <div id="' + nurr + '"></div></td>');
                    $tabla.append($tr);
                    
                  }
                  $datos.append($tabla);   
                  
                    // Luego de agregar la fila a la tabla, generamos el código de barras para cada div
                    for (var i = 0; i < data.length; i++) {
                      var nurr = nur[i + 1];
                      $("#" + nurr).barcode(nurr, "code128");
                    }

              }
          });
  }



  function listarRecetasDoctor(){
    
    $("#loading").show();
    var idu = localStorage.getItem("idu");
  
        $.ajax({
          type: "GET",
          url: cn + "ListarRecetas&id="+idu, 
           success: function (result) {
console.log(result)
            result = result.split("<");
              result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = "";    
          var iconoest = '';
          var color = '';
          var clase = '';
          var disp1 = 'block';
           for (var i = 0; i < data.length; i++) {

            if(data[i].estatus == "pendiente"){
              iconoest = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-info"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
              color = '#2787f5';
              clase = 'text-info';
            }

            if(data[i].estatus == "cancelado"){
              iconoest = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-x-octagon"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>'
              color = '#dc3545';
              clase = 'text-danger';
            }

            if(data[i].estatus == "terminado"){
              iconoest = ' <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-check-circle"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';        
              color = '#28a745';
              clase = 'text-success';
            }

            console.log(data[i].recetapdf);

            if(data[i].recetapdf != null){
              disp1 = 'inline-block';
            }
            else{
              disp1 = 'none';
            }

            html = html + `
           
       


              <tr>
                  <td>${data[i].idreceta}</td>
                  <td><a href="#"> ${data[i].paciente} </a></td>
                  <td> ${data[i].diagnostico}</td>
                  <td class="text-center">${data[i].fecha}</td>
                  <td class="text-center" style="display:none"> 
                     <label class="badge badge-primary-soft">
                        1 Medicamento
                     </label>
                  </td>
                  <td class="text-center">
                     <a id="${data[i].idreceta}|${data[i].medico}|${data[i].paciente}|${data[i].diagnostico}|${data[i].fecha}|${data[i].emaildoctor}|${data[i].teldoctor}|${data[i].cedula}|${data[i].especialidad}|${data[i].vigencia}|${data[i].nurs}" onclick="detalleReceta(this.id)" data-toggle="modal" data-target="#desc_p" class="btn btn-outline-success btn-circle btn-sm"><i class="fa fa-eye"></i></a>
                     
                     <a class="btn btn-outline-danger btn-circle btn-sm" id="${data[i].idreceta}" onclick="eliminarReceta(this.id)"><i class="fas fa-trash"></i></a>
                     <a style="display: ${disp1}; float: " class="btn btn-outline-info btn-circle btn-sm" id="${data[i].recetapdf}" target="_blank" href="/integracion-no-configurada"><i class="fas fa-file"></i></a>
                  </td>
               </tr>



            `;

            
          //  html = html + '<div class="border border-1 border-300 rounded-2 p-3 ask-analytics-item position-relative mb-3"><div class="d-flex"><span class="d-flex"><img src="img/labs/test-tube.png" width="20px" height="20px" alt="">&nbsp;&nbsp;<h4>'+data[i].NomAnalisis+'</h4></span></div><h5 class="fs--1 text-800">'+data[i].Descripcion+'</h5><div class="d-flex "><button class="btn btn-success btn-sm " type="button">$'+data[i].Precio+'</button><button class="btn btn-info btn-sm me-2" type="button" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="fas fa-eye fs--2" ></span></button></div></div>';
          }

          var initab = `
          <table class="table table-bordered" id="tablaRecetas" width="100%" cellspacing="0">
          <thead>
             <tr>
                <th>Folio</th>
                <th>Paciente</th>
                <th>Diagnostico</th>
                <th class="text-center">Creado</th>
                <th style="display:none" class="text-center">Prescripciones</th>
                <th class="text-center">Acción</th>
             </tr>
          </thead>
          <tbody>
          `;

          var fintab = '</tbody></table>';

            if(html == ""){html = "<br><br><center>No se encontraron resultados para: " + nombre + "</center>"}
          document.getElementById("listaReecetasDoc").innerHTML = initab +html + fintab +'<br><br>';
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

  function cboPacientes(){
    var idu = localStorage.getItem("idu");
    var html = "";
    var fotos = "";
          $.ajax({
              url:cn + "DropPacientes&id="+idu, 
              success: function (result) {    
                var x = result.replace(/\\r\\n/g, '');  
                localStorage.setItem("prod", x);  
                var data = JSON.parse(x)  
                for (var i = 0; i < data.length; i++) {
                  html = html + `<option value="${data[i].idUser}">${data[i].nombre} </option> `; 
                  fotos = fotos + `<input type="text" style="display:none" id="${data[i].idUser}" value="${data[i].Foto}" >`;
                }
                var inid = '<option value="-">Seleccione paciente</option>';
                var find = '</select><input type="hidden" name="_token" >'
                document.getElementById("cboPaciente").innerHTML = inid + html + fotos;
                document.getElementById("divFotos").innerHTML = fotos;           
              }
          });
  }





  function cboVia(){

    var html = "";
          $.ajax({
              url:cn + "DropViaAdmin", 
              success: function (result) {    
                var x = result.replace(/\\r\\n/g, '');  
                localStorage.setItem("prod", x);  
                var data = JSON.parse(x)  
                for (var i = 0; i < data.length; i++) {
                  html = html + `<option value="${data[i].idMedikit}">${data[i].via}</option>`; 
                }

                var inid = '<option value="-" disabled selected></option>';
                var find = '</select><input type="hidden" name="_token" >'
                document.getElementById("cboVias").innerHTML = inid + html;
                            
              }
          });

  }

  function cboProductos(filtro){




   // verMedikit(filtro);

    /*
    var idu = localStorage.getItem("idu");
    var html = "";
          $.ajax({
              url:cn + "DropProductos&Filtro="+filtro, 
              success: function (result) {   

              
                var x = result.replace(/\\r\\n/g, '');  
                localStorage.setItem("prod", x);  
                var data = JSON.parse(x)  
           

                verMedikit(filtro);
                            
              }
          });
          */

  }

  function selProd(nom){

    var dato = nom.split('|');
    document.getElementById("txtidProd").value = dato[0];
    document.getElementById("txtArt").value = dato[1];
    
    document.getElementById("divListaMed").style.display = 'none';
    
  }

  function clickBody(){
    document.getElementById("divListaMed").style.display = 'none';
  }


  function verMedikit(filtro){

    var html = "";
    $.ajax({
      type: "GET",
      url: cn + 'CatalogoMedikit&Filtro='+filtro,
      data: '',
      async: false,
      error: function (response) {
          console.log("Error: "+ JSON.stringify(response));
      },
      success: function (response) {  
      
        response = JSON.parse(response);
        console.log(response.hits);

          if(response.hits == 0){
            document.getElementById("divListaMed").style.display = 'none';
          }
          else{
          for (var i = 0; i < response.hits.length; i++) {
            html = html + `<li style="list-style: none; cursor:pointer; padding:10px" id="${response.hits[i].document["EAN"]}" onclick="selProd('${response.hits[i].document["EAN"]}|${response.hits[i].document["Name"]}')"  >
            <span class="fa fa-medkit"></span>&nbsp;
            ${response.hits[i].document["Name"]}
            </li><hr>`;
          }

          var inid = '<option value="-">Seleccione el medicamento</option>';
          var find = '</select><input type="hidden" name="_token" >'
          //document.getElementById("txtMed").innerHTML = inid + html;
          document.getElementById("divListaMed").innerHTML = '<ul class="select2-results__options" ></ul>' + html  + '</ul>'; 
          document.getElementById("divListaMed").style.display = 'block';
          }


      }
  });
  }

  

  function eliminarReceta(idreceta){
    cuteAlert({
      type: "question",
      title: "Mensage de Amelia",
      message: "¿Seguro que quiere eliminar esta receta de forma permanente?",
      confirmText: "Ok",
      cancelText: "Cancelar"
    }).then((e)=>{
    if (e == ("confirm")){
        var idu = localStorage.getItem("idu");
          $.ajax({
              url:cn + "EliminarReceta&IdReceta="+idreceta+"&id="+idu, 
              success: function (result) { 
                console.log(result)   
                listarRecetasDoctor();
                msgToast("success", "Receta eliminada");    
              },
              error: function (jqXmlHttpRequest, textStatus, errorThrown) {
                msgToast("error", "Algo salio mal, intentelo de nuevo");
              }
          });
          

    } else {
      //msgAlert("warning", "Mensaje", "Operación cancelada");
    }
    })
  }