
$(document).ready(function(){
    setInterval(panel, 5000);
    listarPedidos();
});

function panel(){
    var id = localStorage.getItem("idu");
              $.ajax({
                  url:cn + "SeleccionarPanelPoveedor&id="+id, success: function (result) {    
              
                      var x = result.replace(/\\r\\n/g, '');  
                      localStorage.setItem("prod", x);  
                      var data = JSON.parse(x);
                      $("#divProductos").html(data[0].productos);
                      $("#divPedidos").html(data[0].pedidos);
                      $("#divTotalVentas").html("$ "+data[0].total_ventas + " -12%");              
                  }
              });
}

function listarPedidos(){

  var id = localStorage.getItem("idu");
              $.ajax({
                  url:cn + "SeleccionarPedidosPoveedor&id="+id, success: function (result) {    
                  //  console.log(result);  
                      var x = result.replace(/\\r\\n/g, '');  
                      localStorage.setItem("prod", x);  
                      var data = JSON.parse(x);
                      
                      
                      var html = "";
                      var estatus = "";    
                      var claseEstatus = "badge-warning-soft";
                       for (var i = 0; i < data.length; i++) {
            
                       if(data[i].estatus == "c"){
                        claseEstatus = "badge-danger-soft";
                       }
                       if(data[i].estatus == "t"){
                        claseEstatus = "badge-success-soft";
                       }
                       if(data[i].estatus == "r"){
                        claseEstatus = "badge-primary-soft";
                       }
            
                        html = html + `
                           <tr>
                                <td>${data[i].idcompra}</td>
                                <td><a >${data[i].nombre}</a></td>
                                <td class="text-center">${data[i].fechacompra}</td>
                                <td class="text-center"><label class="badge ${claseEstatus}">${data[i].estatus}</label></td>
                                <td class="text-center"><label class="badge badge-success-soft">${data[i].total}</label></td>
                                <td class="text-center">
                                <a href="#!" data-toggle="modal" data-target="#desc_ped
                                " class="btn btn-outline-success btn-circle btn-sm"><i class="fa fa-eye"></i></a>
                                <a href="#" class="btn btn-outline-warning btn-circle btn-sm"><i class="fa fa-pen"></i></a>
                                <a id="${data[i].idcompra}" class="btn btn-outline-danger btn-circle btn-sm" onclick="borrarPedido(this.id)"><i class="fas fa-trash"></i></a>
                                </td>
                            </tr>
                        `;
                      //  html = html + '<div class="border border-1 border-300 rounded-2 p-3 ask-analytics-item position-relative mb-3"><div class="d-flex"><span class="d-flex"><img src="img/labs/test-tube.png" width="20px" height="20px" alt="">&nbsp;&nbsp;<h4>'+data[i].NomAnalisis+'</h4></span></div><h5 class="fs--1 text-800">'+data[i].Descripcion+'</h5><div class="d-flex "><button class="btn btn-success btn-sm " type="button">$'+data[i].Precio+'</button><button class="btn btn-info btn-sm me-2" type="button" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="fas fa-eye fs--2" ></span></button></div></div>';
                    
                      claseEstatus = "badge-warning-soft";
                    }

                    var initab = `
                    <table class="table table-bordered" id="tablaPedidosProveedor" width="100%" cellspacing="0">
                    <thead>
                       <tr>
                       <th>Id de compra</th>
                       <th>Nombre del cliente</th>
                       <th class="text-center">Fecha de compra</th>
                       <th class="text-center">Estatus</th>
                       <th class="text-center">Total</th>
                       <th class="text-center">Acción</th>
                       </tr>
                    </thead>
                    <tbody>
                    `;
          
                    var fintab = '</tbody></table>';
          
                      if(html == ""){html = "<br><br><center>No se encontraron resultados</center>"}
                    document.getElementById("listaPedidosProveedor").innerHTML = initab +html + fintab +'<br><br>';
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



function borrarPedido(id){
  msgQuestion("Mensaje"," ¿Seguro que quiere eliminar este pedido con id:  "+id +"?");
}
