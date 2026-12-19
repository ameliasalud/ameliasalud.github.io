$( document ).ready(function() {
  empresa();
});

  function empresa(){
    $("#loading").show();
    var idp =  localStorage.getItem("idprovsalud");  
    console.log(idp);
        $.ajax({
          type: "GET",
          url: cn + "SeleccionarDatosSucursal&id="+idp, 
          success: function (result) {

          result = result.split("<");
          result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          
          for (var i = 0; i < data.length; i++) {
                var nombre = data[i].Nombre;
                document.getElementById("lblNomSucursal").innerHTML =  nombre ;
                localStorage.setItem("nombreProveedorLegal", nombre);
                document.getElementById("imgSucursal").src = window.imagenAPI(data[i].Logo);
                localStorage.setItem("imgProveedor", window.imagenAPI(data[i].Logo));
                console.log("link= "+ localStorage.getItem("imgProveedor") )
          }
          infoSucursal();
         
          $("#loading").hide();
          },
            error: function (jqXmlHttpRequest, textStatus, errorThrown) {
          }
      });
  }



  function infoSucursal(){
  var idprov = localStorage.getItem("idprovsalud");
  if(idprov){
      $.ajax({
      type: "GET",
      url: cn + "SeleccionarSucursal&IdProveedor=" + idprov,
      success: function (result) {
   
       var datos =  JSON.parse(result);
       
          //$('#txtCp').val(datos[0].codigopostal);
          //$('#txtCalle').val(datos[0].calle);
          //$('#txtExterior').val(datos[0].nexterior);
          //$('#txtMunicipio').val(datos[0].municipio);
          $('#lblEstadoSucursal').html(datos[0].estado);
          //$('#txtPais').val(datos[0].pais);
          //$('#txtColonia').val(datos[0].colonia);
          //$('#txtIndicaciones').val(datos[0].indicaciones);
          //$('#txtLatitud').val(datos[0].lat);
          //$('#txtLongitud').val(datos[0].lon);

         
      },
      error: function (jqXmlHttpRequest, textStatus, errorThrown) {   
      }
      });
  }
  
}
