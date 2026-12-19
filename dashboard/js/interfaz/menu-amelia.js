if (!window.menuAmeliaIniciado) {
window.menuAmeliaIniciado=true;
var _Payer='', _Organization='', _PurchaserPlan='', _SourceSystem='', API_KEY_DOCTOR='', API_KEY_PACIENTE='', API_KEY_PRESCRIPCION='';
function mostrarMenusPorRol() {

         

    var idrol = localStorage.getItem("rol");
    if (!idrol) return;
    const roles = idrol.split(",").map(x=>x.trim());
    if (roles.includes("Doctor") || roles.includes("1")) {
        if(document.getElementById("menu_citas")) document.getElementById("menu_citas").style.display = "block";
        if(document.getElementById("menu_recetas")) document.getElementById("menu_recetas").style.display = "block";
    }
 
    if (roles.includes("admin") || roles.includes("0")) {

        document.querySelectorAll("[id^='menu_']").forEach(el => {
            el.style.display = "block";
        });        
    }

    if (roles.includes("Proveedor")) {
   
        if(localStorage.getItem("idprovsalud") == "29"){
         if(document.getElementById("menu_labs")) document.getElementById("menu_labs").style.display = "block"
        }   
    }

}

function leerToken() {
    return document.cookie
        .split('; ')
        .find(row => row.startsWith('token='))
        ?.split('=')[1] || "";
}

document.addEventListener("DOMContentLoaded", function () {
     fetch("menu.html?v=2")
      .then(response => response.text())
      .then(html => {
        const menu = document.getElementById("dynamic-menu");
            if (!menu) return;
            menu.innerHTML = html;
            mostrarMenusPorRol();
      })
      .catch(error => console.error("Error cargando el menú:", error));
});

if(document.getElementById("lblNameUser")){
    document.getElementById("lblNameUser").textContent = localStorage.getItem("nombre") +" "+localStorage.getItem("Apellido");
}

function servicios(){
  var idps =  localStorage.getItem("idprovsalud");    

     if(idps != ""){
        location.href="Servicios.html"; 
     }
     else{
      
        cuteAlert({
           type: "question",
           title: "Aún no tienes permisos de proveedor",
           message: "¿Quieres iniciar el registro de tu empresa para ofrecer tus servicios y productos?",
           confirmText: "Si",
           cancelText: "Cancelar"
        }).then((e)=>{
        if (e == ("confirm")){
           location.href="addempresa.html"
        } else {
           console.log("cancelado");
        }
        })

     }
}


function serviciosSolicitadosMenu(){
  var idps =  localStorage.getItem("idprovsalud");    

     if(idps != ""){
        location.href="panelservicios.html"; 
     }
     else{
      
        cuteAlert({
           type: "question",
           title: "Aún no tienes permisos de proveedor",
           message: "¿Quieres iniciar el registro de tu empresa para ofrecer tus servicios y productos?",
           confirmText: "Si",
           cancelText: "Cancelar"
        }).then((e)=>{
        if (e == ("confirm")){
           location.href="addempresa.html"
        } else {
           console.log("cancelado");
        }
        })

     }
}

function listaPacientesMenu(){
  var idps =  localStorage.getItem("idprovsalud");    

     if(idps != ""){
        location.href="PacientesAdmin.html"; 
     }
     else{
      
        cuteAlert({
           type: "question",
           title: "Aún no tienes permisos de proveedor",
           message: "¿Quieres iniciar el registro de tu empresa para ofrecer tus servicios y productos?",
           confirmText: "Si",
           cancelText: "Cancelar"
        }).then((e)=>{
        if (e == ("confirm")){
           location.href="addempresa.html"
        } else {
           console.log("cancelado");
        }
        })

     }
}

function addPacienteMenu(){
  var idps =  localStorage.getItem("idprovsalud");    

     if(idps != ""){
        limpiarPaciente();
     }
     else{
      
        cuteAlert({
           type: "question",
           title: "Aún no tienes permisos de proveedor",
           message: "¿Quieres iniciar el registro de tu empresa para ofrecer tus servicios y productos?",
           confirmText: "Si",
           cancelText: "Cancelar"
        }).then((e)=>{
        if (e == ("confirm")){
           location.href="addempresa.html"
        } else {
           console.log("cancelado");
        }
        })

     }
}

function listaProfesionalesMenu(){
  var idps =  localStorage.getItem("idprovsalud");    

     if(idps != ""){
        location.href="profesionales.html"; 
     }
     else{
      
        cuteAlert({
           type: "question",
           title: "Aún no tienes permisos de proveedor",
           message: "¿Quieres iniciar el registro de tu empresa para ofrecer tus servicios y productos?",
           confirmText: "Si",
           cancelText: "Cancelar"
        }).then((e)=>{
        if (e == ("confirm")){
           location.href="addempresa.html"
        } else {
           console.log("cancelado");
        }
        })

     }
}


function addProfesionalesMenu(){
  var idps =  localStorage.getItem("idprovsalud");    

     if(idps != ""){
        limpiarProfesional();
     }
     else{
      
        cuteAlert({
           type: "question",
           title: "Aún no tienes permisos de proveedor",
           message: "¿Quieres iniciar el registro de tu empresa para ofrecer tus servicios y productos?",
           confirmText: "Si",
           cancelText: "Cancelar"
        }).then((e)=>{
        if (e == ("confirm")){
           location.href="addempresa.html"
        } else {
           console.log("cancelado");
        }
        })

     }
}


function obtenerToken() {
    let match = document.cookie.match(/(^| )token=([^;]+)/);
    
    return match ? match[2] : null;
}

var fotoUsuario = localStorage.getItem("fotoav");

if (fotoUsuario) {
    
    document.querySelectorAll(".img-usuario").forEach(function(img) {
        img.src = window.imagenAPI(fotoUsuario);
    });
}

function limpiarPaciente() {
    localStorage.removeItem("idPaciente");
    window.location.href = "addPaciente.html";
}

function limpiarProfesional() {
    localStorage.removeItem("idProfesional");
    window.location.href = "addProfesional.html";
}
}
