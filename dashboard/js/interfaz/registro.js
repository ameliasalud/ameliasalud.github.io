

function registrar() {   
    var email = document.getElementById("multiStepsEmail").value;
    var pwd = document.getElementById("multiStepsPass").value;
    var nom =  document.getElementById("txtNombre").value;
    var ap = document.getElementById("txtP").value;
    var am = document.getElementById("txtM").value;
    var telefono = document.getElementById("multiStepsMobile").value;

    var rol = 0;

    let selectedRadio = document.querySelector('input[name="customRadioIcon"]:checked');
    if(selectedRadio.id == "basicOption"){
         rol = 39;
    }
    if(selectedRadio.id == "standardOption"){
         rol = 38;
    }
    if(selectedRadio.id == "enterpriseOption"){
         rol = 38;
    }

  
    $.ajax({
        type: "POST", url:cn+"AgregarUsuario",
        data:{Email:email,Pwd:pwd,Nom:nom,Ap:ap,Am:am,Rol:rol,tel:telefono},
        success: function (result) {  
	        console.log("Resultado: "+result);
            
            msgAlert("success", "Mensaje", "Registro agregado ya puedes iniciar sesión");
            setTimeout('irLogin()', 3000);
        },
        error: function (jqXmlHttpRequest, textStatus, errorThrown) {
        }
    });
}   

function registrarDomicilio(){
    $.ajax({
        type: "GET",
        url: cn + "AgregarDomicilio&CP=" + codigopostal 
        + "&Estado="+estado+"&Municipio="+municipio+"&Colonia="+colonia+"&Calle="+calle+"&ExteriorN="+nexterior+"&InteriorN="+ninterior+"&Calle1="+calle1+"&Calle2="
        +calle2+"&Indicaciones="+indicaciones,
        success: function (result) {  
	        console.log("Resultado: "+result);
         // setTimeout('login()', 2000);
        },
        error: function (jqXmlHttpRequest, textStatus, errorThrown) {
            
        }
    });

}

function irLogin(){
    window.location.href = "index.html";
}

function verificarx(){

    var email = document.getElementById("txtCorreo").value;

    var nom =  document.getElementById("txtNombre").value;
    var ap = document.getElementById("txtP").value;
    var am = document.getElementById("txtM").value;
    var rol = document.getElementById("txtRol").value;

    



 if(rol == "37"){ rol = "Paciente";}
 if(rol == "38"){ rol = "Proveedor";}
 if(rol == "39"){ rol = "Doctor";}
 if(rol == "40"){ rol = "Enfermero";}

    var telefono = document.getElementById("txtTel1").value;

    document.getElementById("lblNombreP").innerHTML = nom + " " + ap + " " + am;
    document.getElementById("lblEmailP").innerHTML = email;
    document.getElementById("lblEolP").innerHTML = rol;
    document.getElementById("lblCelularP").innerHTML = telefono;

    if(telefono != ""){
        document.getElementById("btnLogin").style.display = 'none';
    }

    
  

}


function anterior(){
    document.getElementById("btnLogin").style.display = 'block';
}

