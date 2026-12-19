$(document).ready(function() {
  if(document.getElementById("listaCitas")){
    listarCitasDoctor();
  }

  cboPacientes()
    
});


function listarCitasDoctor(){
    
    $("#loading").show();
    var idu = localStorage.getItem("idu");
  
        $.ajax({
          type: "GET",
          url: cn + "SeleccionarMisCitas&id="+idu, 
           success: function (result) {
console.log(idu);
            result = result.split("<");
              result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = "";    
           for (var i = 0; i < data.length; i++) {

           
            html = html + `

            <tr>
                <td class="text-center">${data[i].idcita}</td>
                <td><a href="#"> ${data[i].paciente}</a></td>
                <td class="text-center"><label class="badge badge-primary-soft">${data[i].razonvisita}</label></td>

                <td class="text-center"> 
                   <label class="badge badge-primary-soft">
                      <i class="fas fa-calendar"></i> ${data[i].fecha}
                   </label>
                    <label class="badge badge-primary-soft">
                      <i class="fa fa-clock"></i> ${data[i].horaini} - ${data[i].horafin}
                   </label>
                </td>
                <td class="text-center">
                                        <label class="badge badge-success-soft">
                   <i class="fas fa-check"></i> ${data[i].estatus}</label>
                </td>
                <td align="center">
                    <a data-rdv_id="14" data-rdv_date="${data[i].fecha}" data-rdv_time_start="${data[i].horaini}" data-rdv_time_end="${data[i].horafin}" data-patient_name="${data[i].paciente}" class="btn btn-outline-success btn-circle btn-sm" data-toggle="modal" data-target="#EDITRDVModal"><i class="fas fa-check"></i></a>
                    <a class="btn btn-outline-danger btn-circle btn-sm" id="${data[i].idcita}" onclick="borrar(this.id)"><i class="fas fa-trash"></i></a>
                </td>
             </tr>

            `;
          //  html = html + '<div class="border border-1 border-300 rounded-2 p-3 ask-analytics-item position-relative mb-3"><div class="d-flex"><span class="d-flex"><img src="img/labs/test-tube.png" width="20px" height="20px" alt="">&nbsp;&nbsp;<h4>'+data[i].NomAnalisis+'</h4></span></div><h5 class="fs--1 text-800">'+data[i].Descripcion+'</h5><div class="d-flex "><button class="btn btn-success btn-sm " type="button">$'+data[i].Precio+'</button><button class="btn btn-info btn-sm me-2" type="button" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="fas fa-eye fs--2" ></span></button></div></div>';
          }

          var initab = `
          <table class="table table-bordered" id="tablaCitas" width="100%" cellspacing="0">
            <thead>
               <tr>
                  <th class="text-center">ID</th>
                  <th>Nombre del paciente</th>
                  <th class="text-center">Razón de la visita</th>
                  <th class="text-center">Fecha y Hora</th>
                  <th class="text-center">Estatus</th>
                  <th class="text-center">Acción</th>
               </tr>
            </thead>
            <tbody>
          `;

          var fintab = '</tbody></table>';

            if(html == ""){html = "<br><br><center>No se encontraron resultados </center>"}
          document.getElementById("listaCitas").innerHTML = initab +html + fintab +'<br><br>';
          $('#tablaCitas').DataTable(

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


  function borrar(id){
    msgQuestion("Mensaje"," ¿Seguro que quiere eliminar esta cita? "+id);
  }



  function cboPacientes(){
    var idu = localStorage.getItem("idu");
    var html = "";
          $.ajax({
              url:cn + "DropPacientes&id="+idu, 
              success: function (result) {    
                var x = result.replace(/\\r\\n/g, '');  
                localStorage.setItem("prod", x);  
                var data = JSON.parse(x)  
                for (var i = 0; i < data.length; i++) {
                  html = html + `<option value="${data[i].idUser}">${data[i].nombre}</option>`; 
                }

                var inid = '<option value="-">Seleccione paciente</option>';
                var find = '</select><input type="hidden" name="_token" >'
                document.getElementById("cboPaciente").innerHTML = inid + html;
                            
              }
          });

  }