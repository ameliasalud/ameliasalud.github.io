$( document ).ready(function() {
    listarRecetasDoctor();
});


function listarRecetasDoctor(){
    
    $("#loading").show();
    var idu = localStorage.getItem("idu");
  
        $.ajax({
          type: "GET",
          url: cn + "SeleccionarMisPacientes&id="+idu, 
           success: function (result) {

            result = result.split("<");
              result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = "";    
           for (var i = 0; i < data.length; i++) {

           

            html = html + `
               <tr>
                    <td>${data[i].iduser}</td>
                    <td><a href="patient/view/6">${data[i].nombre}</a></td>
                    <td class="text-center">${data[i].edad}</td>
                    <td class="text-center">${data[i].telefono}</td>
                    <td class="text-center"><label class="badge badge-primary-soft">${data[i].tiposangre}</label></td>
                    <td class="text-center"><label class="badge badge-primary-soft">${data[i].estatura}</label></td>
                    <td class="text-center"><label class="badge badge-primary-soft">${data[i].peso}</label></td>
                    <td class="text-center">
                          <a href="#" class="btn btn-outline-primary btn-sm"><i class="fa fa-eye"></i> View</a>
                    </td>
                    <td class="text-center">
                    <a href="#" class="btn btn-outline-success btn-circle btn-sm"><i class="fa fa-eye"></i></a>
                    <a href="#" class="btn btn-outline-warning btn-circle btn-sm"><i class="fa fa-pen"></i></a>
                    <a id="${data[i].iduser}" class="btn btn-outline-danger btn-circle btn-sm" onclick="borrar(this.id)"><i class="fas fa-trash"></i></a>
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
             <th>Nombre del paciente</th>
             <th class="text-center">Edad</th>
             <th class="text-center">Teléfono</th>
             <th class="text-center">Grupo sanguíneo</th>
             <th class="text-center">Estatura</th>
             <th class="text-center">Peso</th>
             <th class="text-center">Recetas</th>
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


  function borrar(id){
    msgQuestion("Mensaje"," ¿Seguro que quiere eliminar este paciente? "+id);
  }