


function AgregarProfesional() {
    var nom = document.getElementById("txtNombre").value.trim();
    var ap = document.getElementById("txtApellidoP").value.trim();
    var am = document.getElementById("txtApellidoM").value.trim();
    var email = document.getElementById("txtEmail").value.trim();
    var tel = document.getElementById("txtTelefono").value.trim();
    var fechan = document.getElementById("txtFechaNacimiento").value.trim();
    var genero = document.getElementById("txtGenero").value.trim();
    var esp = document.getElementById("txtEspecialidad").value.trim();
    var turno = document.getElementById("txtTipoTurno").value.trim();

    if(nom === '' || ap === '' || am === '' || email === '' || tel === '' || fechan === '' || genero === '' || esp === '' || turno === '') {
        msgAlert("info", "Mensaje", "Agregue los datos solicitados");
        return;
    }
    // Aquí puedes agregar la lógica para guardar la información si todos los campos están completos
   // guardarOrden(art, cartArray[0].SourceSystemIdentifier, paciente[0], user, diag, paciente[1], fvig);
}

$( document ).ready(function() {
  
});

document.addEventListener("DOMContentLoaded", () => {
    listarProfesionales();
});

function validarImagen(url, callback) {
    const img = new Image();
    img.onload = function () {
        callback(true);
    };
    img.onerror = function () {
        callback(false);
    };
    img.src = url;
}


async function listarProfesionales() {
    $("#loading").show();
      var idp = localStorage.getItem("idprovsalud");
    const filtro = document.getElementById("txtFiltro").value;
    const estatus = "";

    try {
        const response = await window.ameliaFetch(`${cn}SeleccionarProfesionalesAdmin&Filtro=${filtro}&Estatus=${estatus}&IdProveedor=${idp}`);
        let result = await response.text();

        result = result.split("<")[0].replace(/\\r\\n/g, '');
        const data = JSON.parse(result);
        let html = "";

        

        data.forEach(profesional => {

            let img = profesional.Foto;

            let urlImg = "img/avatarp.png"; // imagen por defecto

            if (img && img.trim() !== "" && img !== "img/avatarp.png") {
                urlImg = window.imagenAPI(img);
            }

            html += `
            <div class="col-xl-3 col-lg-4 col-md-4">
              <div class="card shadow-sm overflow-hidden">

                <div class="position-relative">
                  <div style="
                    background-image: url('img/${profesional.imagencategoria}');
                    background-size: cover;
                    background-position: center;
                    height: 150px;
                  ">
                  </div>

                  <img src="${urlImg}"
                    class="rounded-circle border border-3 border-white position-absolute start-50 translate-middle"
                    style="width: 150px; height: 150px"
                    onerror="this.onerror=null; this.src='img/avatarp.png';">
                </div>

                <br><br>

                <div class="card-body text-center mt-5">

                  <div class="dropdown btn-pinned position-absolute end-0 mt-n2 me-2">
                    <button type="button" class="btn dropdown-toggle hide-arrow p-2" data-bs-toggle="dropdown">
                      <i class="ri ri-more-2-line icon-22px text-body-secondary"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                      <li><a class="dropdown-item" href="#">Share connection</a></li>
                      <li><a class="dropdown-item" href="#">Block connection</a></li>
                      <li><hr class="dropdown-divider"></li>
                      <li><a class="dropdown-item text-danger" href="#">Delete</a></li>
                    </ul>
                  </div>

                  <h6 class="mb-0 card-title">${profesional.Nombre}</h6>
                  <h6 class="mb-0 card-title">${profesional.ApellidoP} ${profesional.ApellidoM}</h6>

                  <div class="d-flex align-items-center justify-content-center my-3 gap-2">
                    <span class="badge bg-label-secondary rounded-pill">
                      <span class="fa fa-mobile"></span> ${profesional.Telefono}
                    </span>
                  </div>

                  <div class="Stars" style="--rating: ${profesional.Estrellas};"></div>

                  <div class="d-flex align-items-center justify-content-center">
                    <a href="#" id="${profesional.idUser}" onclick="asignarServ(this.id)" class="btn btn-outline-primary d-flex align-items-center me-3">
                      <i class="ri ri-calendar-line icon-16px me-2"></i>Asignar
                    </a>
                    <a href=#" name="${profesional.idUser}" onclick="verPerfilProfesional(this.name)" class="btn btn-outline-secondary btn-icon">
                      <i class="ri ri-eye-line icon-22px"></i>
                    </a>
                  </div>

                </div>
              </div>
            </div>
            `;
        });

        if (html === "") {
            html = "<br><br><center>No se encontraron resultados</center>";
        }

        document.getElementById("listaProfesionales").innerHTML = html + '<br><br>';

    } catch (error) {
        console.error('Error al listar profesionales:', error);
        document.getElementById("listaProfesionales").innerHTML = "<br><br><center>Error al cargar los datos</center><br><br>";
    } finally {
        $("#loading").hide();
    }
}

function verPerfilProfesional(idprofesional){
  localStorage.setItem("idProfesional", idprofesional);
  window.location.href = "perfilProfesional.html"; // Cambia por la ruta de tu archivo HTML
}


  function borrar(id){
    msgQuestion("Mensaje"," ¿Seguro que quiere eliminar este servicio? "+id);
  }

  function asignarServ(idprof){
    var ids = localStorage.getItem("idserxasig");
    var tipoturno = localStorage.getItem("tipoturno");
    if(ids != null){
        cuteAlert({
            type: "question",
            title: "Solicitud",
            message: "¿Desea asignar el servicio con id: <b>" +ids+ "</b> para este colaborador?",
            confirmText: "Enviar",
            cancelText: "Cancelar"
        }).then((e)=>{
        if (e == ("confirm")){
            $.ajax({
                type: "GET",
                url: cn + "AsignarServicio&Ids=" + ids + "&Idprof=" + idprof + "&Turno=" + tipoturno,
                success: function (result) {
                  console.log(result);
                    localStorage.removeItem("idserxasig");
                  msgAlert("success", "Mensaje", "Servicio asignado");
                  setTimeout(function() {
                  window.location.href = "panelservicios.html"; // Cambia por la ruta de tu archivo HTML
                }, 2000); // 2000 milisegundos = 2 segundos
    
                },
                error: function (jqXmlHttpRequest, textStatus, errorThrown) {   
                }
            });
        } else {
          console.log("cancelado");
        }
        })


    }
    else{
        msgAlert("info", "Mensaje", "No hay ningn servicio seleccionado para asignar. Dirigete a la sección de servicios y has click en el boton de estatus en el servicio que este pendiente");
    }


    


  }

  //


// esta funcion es en la que envio el id de paciente para su edicion
function verPerfilProfesional(idprofesional){
    localStorage.setItem("idProfesional", idprofesional);
    window.location.href = "addProfesional.html";
}