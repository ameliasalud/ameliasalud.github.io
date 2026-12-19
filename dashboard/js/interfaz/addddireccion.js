$( document ).ready(function() {

    GetGeoDataUser();
});


 //const funcionInit = () => {
    function GetGeoDataUser() {
        if (!"geolocation" in navigator) {
            return alert("Tu navegador no soporta el acceso a la ubicación. Intenta con otro");
        }
        
        const $latitud = document.querySelector("#latitud"),
            $longitud = document.querySelector("#longitud"),
            $enlace = document.querySelector("#enlace");
    
        const onUbicacionConcedida = ubicacion => {
            console.log("Tengo la ubicación: ", ubicacion);
            const coordenadas = ubicacion.coords;
            var lat = coordenadas.latitude;
            var long = coordenadas.longitude;

            
    
        }
        const onErrorDeUbicacion = err => {
            $latitud.innerText = "Error obteniendo ubicación: " + err.message;
            $longitud.innerText = "Error obteniendo ubicación: " + err.message;
            console.log("Error obteniendo ubicación: ", err);
        }
        
        const opcionesDeSolicitud = {
            enableHighAccuracy: true, // Alta precisión
            maximumAge: 0, // No queremos caché
            timeout: 5000 // Esperar solo 5 segundos
        };
    
        const geolocationID = navigator.geolocation.getCurrentPosition(onUbicacionConcedida, onErrorDeUbicacion, opcionesDeSolicitud);
        navigator.geolocation.clearWatch(geolocationID);
    };
          


    function registrarDomicilio(){

          var codigopostal = $('#txtCp').val();
          var calle = $('#txtCalle').val();
          var nexterior = $('#txtExterior').val();
          var municipio = $('#txtMunicipio').val();
          var estado = $('#txtEst').val();
          $('#txtPais').val();
          var calle1 = "";
          var calle2 = "";
          var colonia = $('#txtColonia').val();
          var ninterior = 0;
          var indicaciones  = $('#txtIndicaciones').val();
          var idu = localStorage.getItem("idu");
          var lat = $('#txtLatitud').val();
          var lon = $('#txtLongitud').val();
          var teld = "";
          if(nexterior = "SN"){nexterior = 0;}
        
        $.ajax({
            type: "GET",
            url: cn + "AgregarDomicilio&CP=" + codigopostal 
            + "&Estado="+estado+"&Municipio="+municipio+"&Colonia="+colonia+"&Calle="+calle+"&ExteriorN="+nexterior+"&InteriorN="+ninterior+"&Calle1="+calle1+"&Calle2="
            +calle2+"&Indicaciones="+indicaciones+"&id="+idu+"&Latitud="+lat+"&Longitud="+lon+"&TelD="+teld,
            success: function (result) {  
                ToastSuccess("Domicilio agregado");
                    $('#txtCp').val('');
                    $('#txtCalle').val('');
                    $('#txtExterior').val('');
                    $('#txtMunicipio').val('');
                    $('#txtEst').val('');
                    $('#txtPais').val('');
                    $('#txtColonia').val('');
                    $('#txtIndicaciones').val('');
                    $('#txtLatitud').val('');
                    $('#txtLongitud').val('');
              setTimeout(domGuardado, 1000);
            },
            error: function (jqXmlHttpRequest, textStatus, errorThrown) {
                
            }
        });
    
    }
 
    function domGuardado(){
        location.href="direcciones.html"
    }
    