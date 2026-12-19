function verMenu(id){ // ESTA FUNCION ES PARA MOSTRAR EL MENU DE ACUERDO AL USUARIO LOGEADO 
    $("#divPrescripciones").html('');
          $.ajax({
              url:cn + "ListarPrescripciones&id="+idr, 
              success: function (result) {    
                  var x = result.replace(/\\r\\n/g, '');  
                  localStorage.setItem("prod", x);  
                  var data = JSON.parse(x)  
                  $datos = $('#divPrescripciones');
                  $tabla = $('<table id="tbPrescripciones" class="table table-hover table-striped overflow-hidden"><thead data-bs-theme="light"><tr style="background-color: #20BFBA;"><th><h6 class="text-white border-0">Medicamento</h6></th><th><h6 class="text-white border-0">Prescripción</h6></th><th><h6 class="text-white border-0 ">Duración</h6></th></tr></thead></table>');
                  for (var i = 0; i < data.length; i++) {
                      var $tr = $('<tr></tr>');
                          $tr.append('<td ><p style="font-size: 14px; font-weight: bold;">'+data[i].medicamento+'</p></td><td ><p style="font-size: 14px; font-weight: bold;">'+data[i].prescripcion+'</p></td><td ><p style="font-size: 14px; font-weight: bold;">'+data[i].duracion+'</p></td>');
                      $tabla.append($tr);
                  }
                  $datos.append($tabla);                      
              }
          });
  }
