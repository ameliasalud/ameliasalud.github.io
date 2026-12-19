function verProductos() {
  $("#loading").show();
  $("#datosPersona").html('');
  var t = document.getElementById("mySelect").value;
  var r = localStorage.getItem("rol");
    if(document.getElementById("txtBuscaProducto")){
      var nom = document.getElementById("txtBuscaProducto").value;
    }
    else{
      nom = "-1";
    }
    
    $.ajax({
        url:cn + "PMedical&Tipo="+t+ "&Rol="+r+"&Nom="+nom, success: function (result) {    
          ///console.log(result);
            var x = result.replace(/\\r\\n/g, '');  
            localStorage.setItem("prod", x);  
            var data = JSON.parse(x)  
            var html = "";            
            for (var i = 0; i < data.length; i++) {
              var n = data[i].name.substring(0,100);
              var img = data[i].img;      
                
              if(img == "/integracion-no-configurada"){
                  img = "img/mdt.jpg"
                }
                
              var $tr = $('<tr style="border-top: solid 0.5px #d8e2ef; "></tr>');
                //html = html + '<article class="col-6 col-xxl-4 rowx"><div class="card h-100 overflow-hidden"><div class="card-body p-0 d-flex flex-column justify-content-between"><div><div class="hoverbox text-center"><img class="w-100 h-100 fit-cover" src="img/paracetamol.jpg" alt=""></div><div class="p-3"><h5 class="fs-0 mb-2"><a onclick="modal(\''+data[i].name +'|' + data[i].id+'\')" class="text-dark"> '+ n +' </a></h5><h5 class="fs-0"><a>'+ data[i].descr +'</a></h5></div></div><div class="row g-0 mb-3 align-items-end"><div class="col ps-3"><h4 class="fs-1 text-warning d-flex align-items-center"><span>$ ' + data[i].price +'</span></h4></div><div class="col-auto pe-3"><a id=\"'+data[i].id +'|'+ n +'\" style="cursor:pointer" name=\"'+data[i].price+'\" onclick="addcarro(this)" class="btn btn-sm btn-primary d-lg-block mt-lg-2" href="#!"><span class="fas fa-cart-plus"></span></a></div></div></div></article>';              
              html = html + '<article class="col-6 col-xxl-4" ><div class="card h-100 overflow-hidden" style="border: solid 1px;border-color: #dedede;"><div class="card-body p-0 d-flex flex-column justify-content-between"><div><div class="hoverbox text-center"><img class="w-100 h-100 fit-cover" src='+img+' alt=""></div><div class="p-3"><h5 class="fs-0 mb-2"><a onclick="modal(\''+ img +'|'+data[i].name +'|' + data[i].id+'\')" class="text-dark">'+ n +'</a></h5><h4 class="fs-1 text-success d-flex align-items-center"><span>$ ' + data[i].Dosage +'</span></h4></div></div><div class="row g-0 mb-3 align-items-end"><div class="col ps-3"></div><div class="col-auto pe-3" style="width: 100%;padding-left: 1rem;"><a id=\"'+data[i].id +'|'+ n +'\" style="cursor:pointer; width:100%;" name=\"'+data[i].Dosage+'\" onclick="addcarro(this)" class="btn btn-sm btn-primary d-lg-block mt-lg-2" href="#!"><span class="fas fa-cart-plus"></span></a></div></div></div></article>';
            
              }
              if(html == ""){html = "<br><br><center>No se encontraron resultados para: " + nom + "</center>"}

              if(document.getElementById("datosPersona")) {
                document.getElementById("datosPersona").innerHTML = html;  
              }
            
            setTimeout($("#loading").hide(), 1000);  

            $('.col-6').css('height',$('#divContenido').height()-160);

            const imgs=Array.from(document.querySelectorAll('img'));
            imgs.forEach(i => i.addEventListener('error',event => {
                $(i).attr('src','img/imagen.png');
              })
            );

        }
    });
}
      
function modal(val){
  var cad = val.split('|'); 
  document.getElementById("divpro").innerHTML = cad[1];        
  $("#divpro2").attr("src", cad[0]);
  document.getElementById("btnMod").click();
}

function ini(){
  window.location.href = "dashboard.html";
}

function tipoCompra(valor){
  console.log(valor);
}

var shoppingCart = function () {
  cart = [];
  // Constructor
  function Item(MedicationCode, name, Dosage, InitialFillQuantity, InitialFillDuration, SourceSystemIdentifier, via, Frequency, MedicationAdministrationContext, PatientInstructions, RefillsAllowed, RefillsQuantity, DispenseInterval, Substitute, Diagnosis, Autorization ) {
    this.MedicationCode = MedicationCode;
    this.name = name;
    this.Dosage = Dosage;
    this.InitialFillQuantity = parseInt(InitialFillQuantity);
    this.InitialFillDuration = InitialFillDuration;
    this.SourceSystemIdentifier = SourceSystemIdentifier;
    this.via = via;
    this.Frequency = Frequency;
    this.MedicationAdministrationContext = MedicationAdministrationContext;
    this.PatientInstructions = PatientInstructions;
    this.RefillsAllowed = RefillsAllowed;
    this.RefillsQuantity = RefillsQuantity;
    this.DispenseInterval = DispenseInterval;
    this.Substitute = Substitute;
    this.Diagnosis = Diagnosis;
    this.Autorization = Autorization;
  }
  function saveCart() {
    sessionStorage.setItem('shoppingCart', JSON.stringify(cart));
  }
  function loadCart() {
    cart = JSON.parse(sessionStorage.getItem('shoppingCart'));
  }
  if (sessionStorage.getItem("shoppingCart") != null) {
    loadCart();
  }
  var obj = {};
  obj.addItemToCart = function (MedicationCode, name, Dosage, InitialFillQuantity, InitialFillDuration, SourceSystemIdentifier, via, Frequency, MedicationAdministrationContext, PatientInstructions, RefillsAllowed, RefillsQuantity, DispenseInterval, Substitute, Diagnosis, Autorization) {
    
    for (var item in cart) {
      if (cart[item].name == name) {
        cart[item].count++;
        saveCart();
        return;
      }
    }
    var item = new Item(MedicationCode, name, Dosage, InitialFillQuantity, InitialFillDuration, SourceSystemIdentifier, via, Frequency, MedicationAdministrationContext, PatientInstructions, RefillsAllowed, RefillsQuantity, DispenseInterval, Substitute, Diagnosis, Autorization);
    cart.push(item);
    saveCart();
  };
  obj.setCountForItem = function (name, InitialFillQuantity) {
    for (var i in cart) {
      if (cart[i].name == name) {
        cart[i].InitialFillQuantity = InitialFillQuantity;
        break;
      }
    }
  };
  obj.removeItemFromCart = function (name) {
    for (var item in cart) {
      if (cart[item].name == name) {
        cart[item].InitialFillQuantity--;
        if (cart[item].InitialFillQuantity === 0) {
          cart.splice(item, 1);
        }
        break;
      }
    }
    saveCart();
  };
  obj.removeItemFromCartAll = function (name) {
    for (var item in cart) {
      if (cart[item].name == name) {
        cart.splice(item, 1);
        break;
      }
    }
    saveCart();
  };
  obj.clearCart = function () {
    cart = [];
    saveCart();
  };
  obj.totalCount = function () {
    var totalCount = 0;
    for (var item in cart) {
      totalCount += cart[item].InitialFillQuantity;
    }
    return totalCount;
  };
  obj.totalCart = function () {
    var totalCart = 0;
    for (var item in cart) {
      totalCart += cart[item].Dosage * cart[item].InitialFillQuantity;
    }
    return Number(totalCart.toFixed(2));
  };
  obj.listCart = function () {
    var cartCopy = [];
    for (i in cart) {
      item = cart[i];
      itemCopy = {};
      for (p in item) {
        itemCopy[p] = item[p];
      }
      itemCopy.total = Number(item.Dosage * item.InitialFillQuantity).toFixed(2);
      cartCopy.push(itemCopy);
    }
    return cartCopy;
  };
  return obj;
}();

$('.add-to-cart').click(function (event) {
  event.preventDefault();
  var name = $(this).data('name');
  var Dosage = Number($(this).data('id'));
  shoppingCart.addItemToCart(name, Dosage, 1);
  displayCart();
});
function comprovartotal(){
  var totalCart = 0;
  for (var item in cart) {
  totalCart += cart[item].Dosage * cart[item].InitialFillQuantity;
  }
  return Number(totalCart.toFixed(2));
}

function addcarro(event){ //Aqui se agrega el producto al modal




  var nom = document.getElementById("txtArt").value;
  var idd= document.getElementById("txtidProd").value;

  if(idd == ""){
    $.ajax({
      url:cn + "InsertarProductoReceta&Nom="+idd, 
      success: function (result) {   
      
        var x = result.replace(/\\r\\n/g, '');  
        localStorage.setItem("prod", x);  
        var data = JSON.parse(x)  


        nom = combo[0];
        idd = data[0].idp


        var nombre = nom;
  var pres = document.getElementById("txtPres").value;
  var dur = document.getElementById("txtDur").value;
  var canti = document.getElementById("txtCant").value;
  var idp = idd;
  if (nombre == "" || pres == "" || dur == "" || idp == "-") {
    msgAlert("info", "Mensaje", "Agregue los datos solicitados XXXXX");
    return;
  }
 // alert(event.id);
  var vertot = comprovartotal(); //obtengo el total de la compra
  var idreceta = "";
  if(vertot == 0){ // si el total es mayor a 0 mantengo el mismo id de compra
    localStorage.setItem('idcompra', uuidv4());
  }
  idreceta = localStorage.getItem('idcompra');

  var name = nombre;
  var Dosage = pres;
  var MedicationCode = idp;
  var InitialFillDuration = dur;
  var SourceSystemIdentifier = idreceta;
  var cant = canti;

  for (var item in cart) {
    if (cart[item].name == name) {
    alert("Ya se agrego este medicamento");
      return;
    }
  }

  shoppingCart.addItemToCart(MedicationCode, name, Dosage, cant, InitialFillDuration, SourceSystemIdentifier);
  displayCart();
  console.log("Agregado al carrito");
  document.getElementById("txtPres").value = "";
  document.getElementById("txtDur").value = "";
  document.getElementById("txtArt").value = "";
    
      },
      error: function (jqXmlHttpRequest, textStatus, errorThrown) {
        console.log(jqXmlHttpRequest);
      }
  });

  }
  else{
    var nombre = nom;
  var pres = document.getElementById("txtPres").value;
  var dur = document.getElementById("txtDur").value;
  var canti = document.getElementById("txtCant").value;
  var idp = idd;


  var combo = document.getElementById("cboVias");
var vi = combo.options[combo.selectedIndex].text;
var codvi = combo.options[combo.selectedIndex].value;

  var per = document.getElementById("txtPeriodo").value;
  var indica = document.getElementById("txtIndicacion").value;
  var refall = document.getElementById("txtRefillsAllowed").value;
  var refqua = document.getElementById("txtRefillsQuantity").value;
  var disp = document.getElementById("txtDispenseInterval").value;
  var subst = document.getElementById("txtSubstitute").checked;
  var diag = document.getElementById("txtDiag").value;

  if (nombre == "" || pres == "" || dur == "" || idp == "-") {
    msgAlert("info", "Mensaje", "Agregue los datos solicitados");
    return;
  }
 // alert(event.id);
  var vertot = comprovartotal(); //obtengo el total de la compra
  var idreceta = "";
  if(vertot == 0){ // si el total es mayor a 0 mantengo el mismo id de compra
    localStorage.setItem('idcompra', uuidv4());
  }
  idreceta = localStorage.getItem('idcompra');

  var name = nombre;
  var Dosage = parseInt(pres);
  var MedicationCode = idp;
  var InitialFillDuration = dur;
  var SourceSystemIdentifier = idreceta;
  var cant = canti;
  var via = vi;
  var Frequency = parseInt(per);
  var MedicationAdministrationContext = codvi;
  var PatientInstructions = indica;
  var RefillsAllowed = parseInt(refall);
  var RefillsQuantity = parseInt(refqua);
  var DispenseInterval = parseInt(disp);
  var Substitute = subst.toString();
  var Diagnosis = diag;
  var Autorization = "";

  for (var item in cart) {
    if (cart[item].name == name) {
    alert("Ya se agrego este medicamento");
      return;
    }
  }

  shoppingCart.addItemToCart(MedicationCode, name, Dosage, cant, InitialFillDuration, SourceSystemIdentifier, via, Frequency, MedicationAdministrationContext, PatientInstructions, RefillsAllowed, RefillsQuantity, DispenseInterval, Substitute, Diagnosis, Autorization);
  displayCart();
  console.log("Agregado al carrito");
  document.getElementById("txtPres").value = "";
  document.getElementById("txtDur").value = "";
  document.getElementById("txtArt").value = "";
  }


  
  
}

$('.clear-cart').click(function () {
  shoppingCart.clearCart();
  displayCart();
});

function limpiarMed(){
  shoppingCart.clearCart();
  displayCart();
}

function uuidv4() {
  return 'xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
  var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
  return v.toString(16);
  });
}

function displayCart() {
  var cartArray = shoppingCart.listCart();
  console.log(cartArray);
  var output = "";
  //console.log(cartArray);
  var iniTab = `
    <table class="table table-bordered" id="dataTable" width="100%" cellspacing="0">
    <thead>
      <tr>
        <th>ID</th>
        <th>Medicamento</th>
        <th class="text-center">Dosis</th>
        <th class="text-center">Periodicidad</th>
        <th class="text-center">Via</th>
        <th class="text-center">Duración</th>
        <th class="text-center"><i class="fa fa-times-circle"></i></th>
      </tr>
    </thead>
    <tbody>
  `;
  for (var i in cartArray) {
  output += "<tr>" +
  `
    <tr>
    <td>${cartArray[i].MedicationCode}</td>
    <td><a href="patient/view/6">${cartArray[i].name}</a></td>
    <td class="text-center">${cartArray[i].Dosage}</td>
    <td class="text-center">${cartArray[i].Frequency}</td>
    <td class="text-center">${cartArray[i].via}</td>
    <td class="text-center">${cartArray[i].InitialFillDuration}</td>
    <td class="text-center">
      <a href="#" class=" btn btn-outline-danger btn-circle btn-sm" onclick="eliminarMed(this.id)" id="${cartArray[i].name}"><i class="fas fa-trash"></i></a>
    </td>
    </tr>
  `
  +
  "</tr>";
  }
  var finTab = `
  </tbody>
  </table>
  `;
  $('.show-cart').html(iniTab+output+finTab);
  $('.total-cart').html("$ " + shoppingCart.totalCart());
  $('.total-count').html(shoppingCart.totalCount());
  $("#Finaltotal").text("$"+shoppingCart.totalCart());
}



function guardarOrden(JsonArticulos, idreceta, paciente, doctor, diagnostico, idmpaciente, fvig){    
  JsonArticulos = '{' + '\"Articulos\":' + '\"' + JsonArticulos + '\"}';
  //localStorage.setItem("Descripcion", JsonArticulos);
  console.log(JsonArticulos);

  var idmdoctor = localStorage.getItem("idmedikit");



  $.ajax({
      type: "post",
      url: cn + "InsertRecetaMedica&IdReceta=" + idreceta + "&IdPaciente=" + paciente + "&IdMedico=" + doctor + "&Diagnostico="+ diagnostico + "&IdmDoctor=" + idmdoctor + "&IdmPaciente=" + idmpaciente + "&Vigencia=" + fvig,
      crossDomain: true,
      data: JsonArticulos,  
      dataType : 'json',  
      headers: {},        
      success: function (data) {  
        console.log(data);
        msgAlert("success", "Mensaje", "Receta agregada");
        limpiarMed();   
        document.getElementById("txtDiag").value = '';                             
      },
      error: function (jqXmlHttpRequest, textStatus, errorThrown) {  
          console.log(textStatus);
      },
  });
}

function realizarPago(){
  if(localStorage.getItem("lat") || localStorage.getItem("lon")){
    var cartArray = shoppingCart.listCart();
    if(cartArray[0] != undefined){
      var atencion = "";
      var data = shoppingCart.listCart()  
      var html = "";            
        for (var i = 0; i < data.length; i++) {
          console.log(data[i].SourceSystemIdentifier);
          if(data[i].SourceSystemIdentifier == "Atencion"){
              atencion = "1";
            }
        }
          if(atencion == "1"){
            window.location.href = "reservar_atencion.html";
          }
          else{
            window.location.href = "pago.html";
          }
    }
    else{
    ToastInfo("Agregue articulos al carrito");
    }
  }
  else{
    ToastInfo("Agregue un domicilio");
    if(localStorage.getItem("rol") == "Doctor"){
      setTimeout(function(){location.href="direcciones_doctor.html"} , 1000); 
    }
    if(localStorage.getItem("rol") == "Paciente"){
      setTimeout(function(){location.href="direcciones.html"} , 1000); 
    }
  }
}

//AQUI SE ORDENA LA COMPRA DESPUES DE VALIDAR EL PAGO
function ordenarcompra(){
  var cartArray = shoppingCart.listCart();
  var paciente = document.getElementById("cboPaciente").value;
  var diag = document.getElementById("txtDiag").value;
  var fvig = document.getElementById("txtVigencia").value;
  if(cartArray[0] != undefined && paciente != '-'){
    var vertot = comprovartotal();
    var user = localStorage.getItem("idu");

    paciente = paciente.split('|');

    
 
    //user = window.atob(user);
    var art = JSON.stringify(cartArray).replace(/"/g, "'");
    //localStorage.setItem("Descripcion", art);

    guardarOrden(art, cartArray[0].SourceSystemIdentifier, paciente[0], user, diag, paciente[1], fvig);
  }
  else{
    msgAlert("info", "Mensaje", "Agregue medicamentos a la receta y seleccione un paciente");
  }
}

function eliminarMed(name){
  shoppingCart.removeItemFromCartAll(name);
  displayCart();
}

// Delete item button
$('.show-cart').on("click", ".delete-item", function (event) {
var name = $(this).data('name');
shoppingCart.removeItemFromCartAll(name);
displayCart();
});

// -1
$('.show-cart').on("click", ".minus-item", function (event) {
var name = $(this).data('name');
shoppingCart.removeItemFromCart(name);
displayCart();
});
// +1
$('.show-cart').on("click", ".plus-item", function (event) {
var name = $(this).data('name');
shoppingCart.addItemToCart("", name, "", "");
displayCart();
});
// Item count input
$('.show-cart').on("change", ".item-count", function (event) {
var name = $(this).data('name');
var count = Number($(this).val());
shoppingCart.setCountForItem(name, count);
displayCart();
});
displayCart();




function verImagen(){
  var valor = document.getElementById("cboPaciente").value;
   var iduser = valor.split('|')[0];
   infoUsuario(iduser);
  var imagen = document.getElementById(valor).value;
  
 document.getElementById("imgUserR").src = window.imagenAPI(imagen);

  const imgs=Array.from(document.querySelectorAll('img'));
    imgs.forEach(i => i.addEventListener('error',event => {
      document.getElementById("imgUserR").src = "/img/users/patient-icon.png";
    })
  );

 }

   function infoUsuario(user){
    $.ajax({
    type: "GET",
    url: cn + "Infouserapp&User=" + user,
    success: function (result) {
      console.log(result);
    },
    error: function (jqXmlHttpRequest, textStatus, errorThrown) {   
    }
    });
  }
 