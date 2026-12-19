// A $( document ).ready() block.
$( document ).ready(function() {

var n = localStorage.getItem("nombre");
var email= localStorage.getItem("email");
var ap = localStorage.getItem("Apellido");
var tel = localStorage.getItem("telefono"); 
var ns = localStorage.getItem("nss");   
var cur = localStorage.getItem("curp"); 


document.getElementById("lblNombre").innerHTML = n +' '+ ap;
document.getElementById("lblCorreo").innerHTML = email;
document.getElementById("lblTel").innerHTML = tel;

});