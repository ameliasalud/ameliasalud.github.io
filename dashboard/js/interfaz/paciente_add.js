function agregarPaciente(){    


    $.ajax({
        type: "GET",
        url: cn + "AgregarPaciente&CP=" + codigopostal 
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