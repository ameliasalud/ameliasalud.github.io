var user = localStorage.getItem("email");

$(document).ready(function() {
    alertasMenu();
});



function alertas(){
    $("#loading").show();

    var f1 = '2016-12-16';
    var f2 = '2023-05-05';

    $("#divNotificaciones").html('');
    $.ajax({
        url: cn + "ListaNotisMed&usu="+user+"&FechaIni="+f1+"&FechaFin="+f2, 
        success: function (result) {    
            var x = result.replace(/\\r\\n/g, '');  
            localStorage.setItem("prod", x);  
            var data = JSON.parse(x)  
            $datos = $('#divNotificaciones');
            $tabla = $('<table id="tablacursos" style="font-size:12px" class="table table-borderless fs--1 mb-0"></table>');
            for (var i = 0; i < data.length; i++) { 
                var t = data[i].Tipo;
                if(data[i].Tipo == "p"){t = "Pendiente"}                         
            var $tr = $('<tr class="border-bottom"></tr>');  
            $tr.append('<th class="ps-0 pt-0">'+ data[i].Folio +' <div class="text-400 fw-normal fs--2">'+ data[i].Descripcion +'</div></th><th class="pe-0 text-end pt-0">'+ t +'</th>');
           // $tr.append('<td style="font-size: 10px">'+ data[i].Producto +'</td><td style="text-align: center"><span class="badge badge rounded-pill badge-soft-success">$ '+ data[i].Precio +'</span></td><td style="text-align: center"><span class="badge badge rounded-pill badge-soft-warning">'+ data[i].Cantidad +'</span></td><td style="text-align: center"><span class="badge badge rounded-pill badge-soft-primary">$ '+ data[i].Total +'</span></td>');
                $tabla.append($tr);
            }
            $datos.append($tabla);    

            $("#loading").hide();                  
        }
    });
}


function alertasMenu(){
  
    $("#loading").show();
    var f1 = '2016-12-16';
    var f2 = '2023-05-05';
        $.ajax({
          type: "GET",
          url: cn + "ListaNotisMed&usu="+user+"&FechaIni="+f1+"&FechaFin="+f2, 
           success: function (result) {

            result = result.split("<");
              result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = "";            
          for (var i = 0; i < data.length; i++) {

            var t = data[i].Tipo;
                if(data[i].Tipo == "p"){t = "Pendiente"}   
            html = html +  `
            <div class="list-group-item">
                          <a class="notification notification-flush notification-unread" href="#!">
                            <div class="notification-avatar">
                              <div class="avatar avatar-2xl me-3">
                                <img class="rounded-circle" src="/img/amelia.svg" alt="" />
                              </div>
                            </div>
                            <div class="notification-body">
                              <p class="mb-1"><strong>${data[i].Folio}</strong> ${data[i].Descripcion}"</p>
                              <span class="notification-time"><span class="me-2" role="img" aria-label="Emoji">💬</span>${t}</span>
                            </div>
                          </a>
                        </div>
                        `
            ;
           }
            if(html == ""){html = "<br><br><center>No se encontraron resultados</center>"}
          //document.getElementById("divNotisMenu").innerHTML = html + '<br><br>';
          $("#loading").hide();
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
          }
      });
  }