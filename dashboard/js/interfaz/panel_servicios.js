

$(document).ready(function () {
    setFechaActual();
    //cboServicios();
    //listarServicios();
    $("#filtroEstatus, #filtroTipo").on("change", function () {
        listarServiciosAdmin();
    });

    listarServiciosAdmin();
});

function eliminarServicio(id){
  cuteAlert({
      type: "question",
      title: "Mensaje",
      message: "¿Seguro que quiere eliminar este servicio? <br><b>"+id.toUpperCase()+"</b>",
      confirmText: "Ok",
      cancelText: "Cancelar"
  }).then((e)=>{
  if (e == ("confirm")){
      $.ajax({
          type: "GET",
          url: cn + "EliminarServicioAdmin&Ids=" + id,
          success: function (result) {
            
            listarServiciosAdmin();
            msgAlert("success", "Mensaje", "Servicio eliminado");
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {   
          }
      });  
  } else {
    console.log("cancelado");
  }
  }) 
}


function verProf(valor){
  localStorage.setItem("idserxasig", valor);
  setTimeout(function(){location.href="profesionales.html"} , 100); 
}


  function def(){
    document.getElementById("themeRadiostheme-default").click();
  }

function obtenerHoraReserva(fechaCompra) {
    if (!fechaCompra) {
        return "Hora no disponible";
    }

    const fecha = String(fechaCompra).trim();

    // Formato: dd/MM/yyyy HH:mm:ss
    let coincidencia = fecha.match(
        /^\d{1,2}\/\d{1,2}\/\d{4}\s+(\d{1,2}):(\d{2})/
    );

    if (coincidencia) {
        return `${coincidencia[1].padStart(2, "0")}:${coincidencia[2]}`;
    }

    // Formato ISO: yyyy-MM-ddTHH:mm:ss
    coincidencia = fecha.match(
        /[T ](\d{1,2}):(\d{2})(?::\d{2})?/
    );

    if (coincidencia) {
        return `${coincidencia[1].padStart(2, "0")}:${coincidencia[2]}`;
    }

    return "Hora no disponible";
}

function listarServiciosAdmin() {



    $("#loading").show();



    const idp = localStorage.getItem("idprovsalud");



    const filtroEstatus =

        document.getElementById("filtroEstatus")?.value || "todos";



    const filtroTipo =

        document.getElementById("filtroTipo")?.value || "todos";



    $.ajax({

        type: "GET",

        url: cn + "SeleccionarMisServiciosSolicitadosAdmin&id=" +

            encodeURIComponent(idp || "") +

            "&Estatus=" + encodeURIComponent(filtroEstatus) +

            "&Tipo=" + encodeURIComponent(filtroTipo),



        success: function (result) {



            try {



                console.log("Los servicios:", result);



                result = result.split("<")[0];



                const x = result.replace(/[\r\n]/g, "");

                const data = JSON.parse(x);



                // ==========================================

                // FUNCIONES AUXILIARES

                // ==========================================



                function convertirFecha(fechaStr) {



                    if (!fechaStr) return new Date(NaN);



                    const partes = String(fechaStr).split("/");



                    if (partes.length === 3) {



                        return new Date(

                            parseInt(partes[2], 10),

                            parseInt(partes[1], 10) - 1,

                            parseInt(partes[0], 10)

                        );

                    }



                    return new Date(fechaStr);

                }



                function escaparHTML(valor) {



                    return String(valor ?? "").replace(

                        /[&<>"']/g,

                        caracter => ({

                            "&": "&amp;",

                            "<": "&lt;",

                            ">": "&gt;",

                            '"': "&quot;",

                            "'": "&#39;"

                        })[caracter]

                    );

                }



                function obtenerImporte(valor) {



                    if (valor === null || valor === undefined) return 0;



                    const numero = parseFloat(

                        String(valor).replace(/[$,\s]/g, "")

                    );



                    return Number.isFinite(numero) ? numero : 0;

                }



                // ==========================================

                // AGRUPAR POR COMPRA Y SERVICIO

                // ==========================================



                const pedidos = {};



                data.forEach(item => {



                    const idPedido = item.IdCompra;



                    if (!pedidos[idPedido]) {



                        pedidos[idPedido] = {

                            info: item,

                            servicios: {}

                        };

                    }



                    const idServicio = item.IdPedido;



                    if (!pedidos[idPedido].servicios[idServicio]) {



                        pedidos[idPedido].servicios[idServicio] = {

                            info: item,

                            turnos: []

                        };

                    }



                    const turnoItem = item.turno || item.Turno || item.turnos;

                    if (turnoItem) {
                        pedidos[idPedido]
                            .servicios[idServicio]
                            .turnos.push({
                                turno: turnoItem,
                                asignados: item.asignados ?? item.Asignados ?? 0
                            });
                    }



                });



                // Estilos exclusivos de las tarjetas de laboratorio.
                if (!document.getElementById("estilosTarjetasLaboratorio")) {
                    const estilosLab = document.createElement("style");
                    estilosLab.id = "estilosTarjetasLaboratorio";
                    estilosLab.textContent = `
                        .lab-card {
                            height: auto;
                            max-height: none;
                            overflow: visible;
                            display: flex;
                            flex-direction: column;
                        }
                        .lab-card .card-header {
                            flex: 0 0 auto;
                        }
                        .lab-card .card-body {
                            flex: 1 1 auto;
                            min-height: 0;
                            overflow: hidden;
                            padding: 0 !important;
                            display: flex;
                            flex-direction: column;
                        }
                        .lab-card:has(.lab-studies-collapse.show) {
                            height: 390px;
                            max-height: 390px;
                            overflow: hidden;
                        }
                        .lab-card .lab-studies-accordion {
                            width: 100%;
                            flex: 0 0 auto;
                        }
                        .lab-card .lab-studies-accordion > .accordion-item {
                            width: 100%;
                            border-radius: 0;
                        }
                        .lab-card .lab-studies-accordion .accordion-button {
                            padding-left: 1.5rem;
                            padding-right: 1.5rem;
                        }
                        .lab-card .lab-studies-collapse.show {
                            max-height: 135px;
                            overflow-y: auto;
                            overflow-x: hidden;
                            overscroll-behavior: contain;
                            scrollbar-gutter: stable;
                        }
                        .lab-card .lab-studies-collapse.show > .accordion-body {
                            max-height: none;
                            overflow: visible;
                        }
                        .lab-card .accordion-estudio-individual {
                            margin-bottom: 8px;
                        }
                    `;
                    document.head.appendChild(estilosLab);
                }

                let html = "";



                // ==========================================

                // RECORRER PEDIDOS

                // ==========================================



                Object.keys(pedidos).forEach(id => {



                    const pedido = pedidos[id];

                    const item = pedido.info;



                    let est = item.Estatus;

                    let descripcion = "";

                    let proceso = 0;



                    if (est === "p") {



                        est = "Pendiente";

                        descripcion = "El servicio fue solicitado";



                    } else if (est === "a") {



                        est = "Asignado";

                        descripcion = "El servicio fue asignado";



                    } else if (est === "t") {



                        est = "Terminado";

                        descripcion = "Servicio finalizado";

                        proceso = 100;

                    }



                    // Detectar si la compra corresponde a laboratorio.

                    const esPedidoLaboratorio =

                        String(item.categoria || "")

                            .trim()

                            .toLowerCase() === "lab";



                    let serviciosHtml = "";

                    let estudiosHtml = "";

                    let contadorServicio = 0;



                    let totalLaboratorio = 0;



                    // Datos generales de laboratorio.

                    const fechaInicialLaboratorio =

                        item.FechaInicial || "";



                    const horaLaboratorio =

                        item.HoraReserva || "Hora no disponible";



                    // ==========================================

                    // RECORRER SERVICIOS DEL PEDIDO

                    // ==========================================



                    Object.keys(pedido.servicios).forEach(idServicio => {



                        contadorServicio++;



                        const servicio = pedido.servicios[idServicio];

                        const info = servicio.info;



                        const esLaboratorio =

                            String(info.categoria || "")

                                .trim()

                                .toLowerCase() === "lab";



                        // ======================================

                        // CALCULAR DÍAS DEL SERVICIO

                        // ======================================



                        let totalDiasServicio = 0;



                        if (

                            String(info.TipoSeleccion || "")

                                .toLowerCase() === "libre"

                        ) {



                            totalDiasServicio = String(info.Fechas || "")

                                .split(",")

                                .filter(f => f.trim() !== "")

                                .length;



                        } else {



                            const fechaIni =

                                convertirFecha(info.FechaInicial);



                            const fechaFin =

                                convertirFecha(info.FechaFinal);



                            if (

                                !isNaN(fechaIni.getTime()) &&

                                !isNaN(fechaFin.getTime())

                            ) {



                                totalDiasServicio =

                                    Math.floor(

                                        (fechaFin - fechaIni) / 86400000

                                    ) + 1;

                            }

                        }



                        totalDiasServicio = Math.max(

                            0,

                            totalDiasServicio

                        );



                        // ======================================

                        // CALCULAR AVANCE

                        // ======================================



                        const fechaIniServicio =

                            convertirFecha(info.FechaInicial);



                        const hoy = new Date();



                        let diasTranscurridos = 0;



                        if (!isNaN(fechaIniServicio.getTime())) {



                            diasTranscurridos =

                                Math.floor(

                                    (hoy - fechaIniServicio) / 86400000

                                ) + 1;

                        }



                        diasTranscurridos = Math.max(

                            0,

                            Math.min(

                                totalDiasServicio,

                                diasTranscurridos

                            )

                        );



                        let porcentajeServicio = 0;



                        if (totalDiasServicio > 0) {



                            porcentajeServicio =

                                (diasTranscurridos / totalDiasServicio) * 100;

                        }



                        if (est === "Terminado") {



                            porcentajeServicio = 100;

                            diasTranscurridos = totalDiasServicio;

                        }



                        porcentajeServicio = Math.round(

                            Math.max(0, Math.min(100, porcentajeServicio))

                        );



                        // ======================================

                        // GENERAR BADGES DE TURNOS

                        // PARA LABORATORIO Y ENFERMERÍA

                        // ======================================



                        const botonCalendario = `<button type="button" class="btn btn-primary"
                            data-pedido="${escaparHTML(id)}" data-producto="${escaparHTML(info.Producto)}"
                            onclick="abrirCalendarioDia(this.dataset.pedido,this.dataset.producto)">
                            <i class="ri-calendar-line me-1"></i> Calendario</button>`;
                        const turnosHtml = servicio.turnos.filter(t=>Number(t.asignados)>0).map(t=>{
                            const tono=est==='Terminado'?'success':Number(t.asignados)===totalDiasServicio?'info':'warning';
                            return `<span class="badge bg-label-${tono} rounded-pill">${escaparHTML(t.turno)} · ${Number(t.asignados)}/${totalDiasServicio}</span>`;
                        }).join('') || '<span class="badge bg-label-warning rounded-pill">Sin asignaciones</span>';

                        // ICONO DEL SERVICIO

                        // ======================================



                        const iconoServicio = esLaboratorio

                            ? '<i class="ri-test-tube-line me-2"></i>'

                            : '<i class="ri-nurse-line me-2"></i>';



                        // ======================================

                        // LABORATORIO

                        // ESTUDIO INDIVIDUAL DESPLEGABLE

                        // ======================================



                        if (esLaboratorio) {



                            totalLaboratorio += obtenerImporte(

                                info.TotalServicio

                            );



                            estudiosHtml += `



                                <div class="accordion-item mb-2 accordion-estudio-individual">



                                    <h2 class="accordion-header">



                                        <button

                                            class="accordion-button collapsed"

                                            type="button"

                                            data-bs-toggle="collapse"

                                            data-bs-target="#estudioLab${escaparHTML(id)}${contadorServicio}">



                                            ${iconoServicio}



                                            <b>${escaparHTML(nombreProgramado(info))}</b>



                                        </button>



                                    </h2>



                                    <div

                                        id="estudioLab${escaparHTML(id)}${contadorServicio}"

                                        class="accordion-collapse collapse">



                                        <div class="accordion-body">



                                            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">



                                                <ul class="list-unstyled d-flex align-items-center avatar-group mb-0">



                                                    <li class="avatar avatar-sm pull-up">



                                                        <img

                                                            class="rounded-circle"

                                                            src="img/avatarp.png"

                                                            alt="Profesionales">



                                                    </li>



                                                    <li>

                                                        <small class="text-muted">

                                                            Profesionales

                                                        </small>

                                                    </li>



                                                </ul>



                                                <div class="d-flex flex-wrap gap-1">



                                                    ${turnosHtml} ${botonCalendario}



                                                </div>



                                            </div>



                                        </div>



                                    </div>



                                </div>



                            `;



                        } else {



                            // ==================================

                            // ENFERMERÍA

                            // CONSERVAR PRESENTACIÓN ACTUAL

                            // ==================================



                            const bloqueInferior = `<div class="ms-auto">${botonCalendario}</div>`;

                            serviciosHtml += `



                                <div

                                    class="accordion mb-1"

                                    id="accordionServicio${escaparHTML(id)}${contadorServicio}">



                                    <div class="accordion-item">



                                        <h2 class="accordion-header">



                                            <button

                                                class="accordion-button ${contadorServicio === 1 ? "" : "collapsed"}"

                                                type="button"

                                                data-bs-toggle="collapse"

                                                data-bs-target="#collapseServicio${escaparHTML(id)}${contadorServicio}">



                                                ${iconoServicio}

                                                <b>${escaparHTML(nombreProgramado(info))}</b>



                                            </button>



                                        </h2>



                                        <div

                                            id="collapseServicio${escaparHTML(id)}${contadorServicio}"

                                            class="accordion-collapse collapse ${contadorServicio === 1 ? "show" : ""}">



                                            <div class="accordion-body">



                                                <div class="d-flex align-items-center flex-wrap mb-3"

                                                    style="justify-content:space-between;">



                                                    <div class="bg-lighter px-3 py-2 rounded-3 me-2 mb-2">



                                                        <p class="mb-1">

                                                            <b>Inicio:</b>

                                                            ${escaparHTML(info.FechaInicial)}

                                                        </p>



                                                        <p class="mb-1">

                                                            <b>Final:</b>

                                                            ${escaparHTML(info.FechaFinal)}

                                                        </p>



                                                    </div>



                                                    <div class="bg-lighter px-3 py-2 rounded-3 me-2 mb-2">



                                                        <p class="mb-1">

                                                            $${escaparHTML(info.TotalServicio)}

                                                        </p>



                                                        <span>Servicio</span>



                                                    </div>



                                                </div>



                                                <div class="d-flex flex-wrap gap-1 mb-4"

                                                    style="justify-content:space-between;">



                                                    ${turnosHtml}



                                                </div>



                                                <div class="d-flex justify-content-between mb-2">



                                                    <small>

                                                        Cantidad de Servicios:

                                                        ${diasTranscurridos} de ${totalDiasServicio}

                                                    </small>



                                                    <small>

                                                        ${porcentajeServicio}% Completado

                                                    </small>



                                                </div>



                                                <div class="progress mb-4" style="height:8px;">



                                                    <div

                                                        class="progress-bar"

                                                        style="width:${porcentajeServicio}%">

                                                    </div>



                                                </div>



                                                <div class="d-flex align-items-center">



                                                    <ul class="list-unstyled d-flex align-items-center avatar-group mb-0">



                                                        <li class="avatar avatar-sm pull-up">



                                                            <img

                                                                class="rounded-circle"

                                                                src="img/avatarp.png"

                                                                alt="Profesionales">



                                                        </li>



                                                        <li>

                                                            <small class="text-muted">

                                                                Profesionales

                                                            </small>

                                                        </li>



                                                    </ul>



                                                    ${bloqueInferior}



                                                </div>



                                            </div>



                                        </div>



                                    </div>



                                </div>



                            `;

                        }



                    });



                    // ==========================================

                    // CONSTRUIR VISTA GENERAL DE LABORATORIO

                    // ==========================================



                    if (esPedidoLaboratorio) {



                        // Reunir turnos de todos los estudios.

                        const todosLosTurnos = [];



                        let hayEstudioSinTurno = false;



                        Object.keys(pedido.servicios).forEach(idServicio => {



                            const servicio = pedido.servicios[idServicio];



                            if (

                                !servicio.turnos ||

                                !servicio.turnos.some(t=>Number(t.asignados)>0)

                            ) {



                                hayEstudioSinTurno = true;



                            } else {



                                servicio.turnos.forEach(t => {



                                    if (Number(t.asignados)>0 && !todosLosTurnos.includes(t.turno)) {

                                        todosLosTurnos.push(t.turno);

                                    }



                                });

                            }

                        });



                        let badgeGeneral = "";



                        if (est === "Terminado") {



                            badgeGeneral = `

                                <span class="badge bg-label-success rounded-pill">

                                    <i class="ri-checkbox-circle-fill"></i>

                                    Terminado

                                </span>

                            `;



                        } else if (hayEstudioSinTurno) {



                            badgeGeneral = `

                                <span class="badge bg-label-danger rounded-pill">

                                    <i class="ri-close-circle-fill"></i>

                                    Sin asignaciones

                                </span>

                            `;



                        } else {



                            todosLosTurnos.forEach(turno => {



                                badgeGeneral += `

                                    <span class="badge bg-label-success rounded-pill">

                                        <i class="ri-checkbox-circle-fill"></i>

                                        ${escaparHTML(turno)}

                                    </span>

                                `;

                            });

                        }



                        const totalFormateado =

                            totalLaboratorio.toLocaleString("es-MX", {

                                minimumFractionDigits: 2,

                                maximumFractionDigits: 2

                            });



                        serviciosHtml = `



                            <!-- DETALLE GENERAL DEL LABORATORIO -->



                            <div class="lab-summary p-3 pb-2">



                                <div class="d-flex align-items-center justify-content-between gap-2 mb-3">



                                    <!-- FECHA Y HORA -->



                                    <div class="bg-lighter px-3 py-2 rounded-3 me-auto">



                                        <p class="mb-1">

                                            <b>Hora:</b>

                                            ${escaparHTML(horaLaboratorio)}

                                        </p>



                                        <p class="mb-0">

                                            <b>Fecha:</b>

                                            ${escaparHTML(fechaInicialLaboratorio)}

                                        </p>



                                    </div>



                                    <!-- COSTO -->



                                    <div class="bg-lighter px-3 py-2 rounded-3 text-center">



                                        <p class="mb-1">

                                            $${totalFormateado}

                                        </p>



                                        <span>Servicio</span>



                                    </div>



                                </div>



                                <!-- PROFESIONALES Y BADGE GENERAL -->



                                <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">



                                    <ul class="list-unstyled d-flex align-items-center avatar-group mb-0">



                                        <li class="avatar avatar-sm pull-up">



                                            <img

                                                class="rounded-circle"

                                                src="img/avatarp.png"

                                                alt="Profesionales">



                                        </li>



                                        <li>

                                            <small class="text-muted">

                                                Profesionales

                                            </small>

                                        </li>



                                    </ul>



                                    <div class="d-flex flex-wrap gap-1">



                                        ${badgeGeneral}



                                    </div>



                                </div>



                            </div>



                            <!-- ACORDEÓN GENERAL DE ESTUDIOS -->



                            <div class="accordion lab-studies-accordion w-100">



                                <div class="accordion-item">



                                    <h2 class="accordion-header">



                                        <button

                                            class="accordion-button collapsed"

                                            type="button"

                                            data-bs-toggle="collapse"

                                            data-bs-target="#estudiosSolicitados${escaparHTML(id)}">



                                            <b>Estudios Solicitados</b>



                                        </button>



                                    </h2>



                                    <div

                                        id="estudiosSolicitados${escaparHTML(id)}"

                                        class="accordion-collapse collapse lab-studies-collapse">



                                        <div class="accordion-body px-3 pt-2 pb-3">



                                            <div class="accordion">



                                                ${estudiosHtml}



                                            </div>



                                        </div>



                                    </div>



                                </div>



                            </div>



                        `;

                    }



                    // ==========================================

                    // TARJETA PRINCIPAL DEL PACIENTE

                    // ==========================================



                    html += `



                        <div class="col-xl-4 col-lg-6 col-md-6">



                            <div class="card ${esPedidoLaboratorio ? "lab-card" : ""}" style="${esPedidoLaboratorio ? "" : "height:390px;overflow:auto;"}">



                                <div class="card-header pb-1">



                                    <div class="d-flex align-items-center">



                                        <div class="avatar me-4">



                                            <img

                                                src="img/casacorarojo.png"

                                                style="width:40px;height:40px;"

                                                class="rounded-circle"

                                                alt="Paciente">



                                        </div>



                                        <div>



                                            <div class="client-info text-body">



                                                <span class="fw-medium">PX:</span>

                                                ${escaparHTML(item.cliente)}



                                            </div>



                                        </div>



                                        <div class="ms-auto d-flex align-items-center gap-2">

                                            <button
                                                type="button"
                                                class="btn btn-primary btn-sm"
                                                title="Ajustes del servicio"
                                                aria-label="Ajustes del servicio"
                                                data-id="${escaparHTML(item.IdCompra)}"
                                                data-inicio="${escaparHTML(item.FechaInicial)}"
                                                data-fin="${escaparHTML(item.FechaFinal)}"
                                                data-paciente="${escaparHTML(item.cliente)}"
                                                data-idcliente="${escaparHTML(item.iduser)}"
                                                data-telefono="${escaparHTML(item.telefonocliente)}"
                                                data-email="${escaparHTML(item.emailcliente)}"
                                                data-fechas="${escaparHTML(item.Fechas || "")}"
                                                onclick="ajustesDeServicio(this)">
                                                <i class="ri-settings-3-line ri-20px"></i>
                                            </button>

                                            <div class="dropdown">



                                                <button
                                                    class="btn dropdown-toggle hide-arrow p-0"
                                                    data-bs-toggle="dropdown">
                                                    <i class="ri-more-2-line ri-22px text-muted"></i>
                                                </button>

                                                <ul class="dropdown-menu dropdown-menu-end">

                                                    <li class="dropdown-item d-flex align-items-center justify-content-between gap-3">
                                                        <span>ID - ${escaparHTML(item.IdCompra)}</span>
                                                        <a class="text-danger"
                                                        style="cursor:pointer"
                                                        title="Eliminar pedido"
                                                        onclick="eliminarServicio('${escaparHTML(item.IdCompra)}')">
                                                            <i class="ri-delete-bin-line"></i>
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirCartaServicio(this.name)">
                                                            Carta de Servicio
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirConsentimiento(this.name)">
                                                            Consentimiento Informado
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirRCP3(this.name)">
                                                            RCP3
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}"
                                                            onclick="abrirValoracion(this.name)">
                                                            Valoración
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}"
                                                            onclick="abrirIdentificacion(this.name)">
                                                            Identificación
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}"
                                                            onclick="abrirHojaRegistro(this.name)">
                                                            Hoja de Registro
                                                        </a>
                                                    </li>

                                                    <li style="display:none">
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}"
                                                            onclick="abrirHojaRegistroRango(this.name)">
                                                            Historial
                                                        </a>
                                                    </li>

                                                    <li>
                                                        <a
                                                            class="dropdown-item waves-effect"
                                                            name="${escaparHTML(item.iduser)}|${escaparHTML(item.IdCompra)}|${escaparHTML(item.FechaInicial)}|${escaparHTML(item.FechaFinal)}|${escaparHTML(item.Nombre)}"
                                                            onclick="abrirAsistencias(this.name)">
                                                            Asistencias
                                                        </a>
                                                    </li>

                                                </ul>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                                <div class="card-body ${esPedidoLaboratorio ? "p-0" : ""}">
                                    ${serviciosHtml}
                                </div>

                            </div>

                        </div>
                    `;
                });



                // ==========================================

                // MOSTRAR RESULTADOS

                // ==========================================



                if (html === "") {



                    html = "<center>No se encontraron resultados</center>";

                }



                document.getElementById("listaServicios").innerHTML = html;



            } catch (error) {



                console.error("Error al procesar los servicios:", error);



                document.getElementById("listaServicios").innerHTML =

                    "<div class='alert alert-danger'>No se pudieron procesar los servicios. Revisa la consola para ver el error.</div>";



            } finally {



                $("#loading").hide();

            }

        },



        error: function (xhr, textStatus, errorThrown) {



            $("#loading").hide();

            console.error(

                "Error al cargar servicios:",

                textStatus,

                errorThrown,

                xhr.responseText

            );


            document.getElementById("listaServicios").innerHTML =

                "<div class='alert alert-danger'>No se pudieron cargar los servicios.</div>";

        }

    });

}

function abrirValoracion(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    window.location.href = "valoracion.html?idServicio=" + idServicio[0];
}

function abrirHojaRegistro(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    window.location.href = "hojaclinica.html?idServicio=" + idServicio[0];
}

function abrirHojaRegistroRango(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    window.location.href = "hojaclinica_rango.html?idServicio=" + idServicio[0];
}

function abrirCartaServicio(idServicio) {
    idServicio = idServicio.split('|');

    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "cartadeservicio.html?idServicio=" + idServicio[0];
}

function abrirConsentimiento(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "consentimiento.html?idServicio=" + idServicio[0];
}

function abrirRCP3(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "rcp3.html?idServicio=" + idServicio[0];
}

function abrirIdentificacion(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    window.location.href = "documento.html?idServicio=" + idServicio[0];
}

function abrirAsistencias(idServicio) {
    idServicio = idServicio.split('|');
    localStorage.setItem("idServicioHoja", idServicio[1]);
    localStorage.setItem("fechaInicioServicio", idServicio[2]);
    localStorage.setItem("fechaFinServicio", idServicio[3]);
    localStorage.setItem("descripcionServicio", idServicio[4]);
    window.location.href = "listaasistencias.html?idServicio=" + idServicio[0];
}

function setFechaActual() {
    const hoy = new Date();
    const meses = [
        "Enero","Febrero","Marzo","Abril","Mayo","Junio",
        "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
    ];
    const mes = meses[hoy.getMonth()];
    const anio = hoy.getFullYear();
    document.getElementById("lblFechaActual").innerText = mes + " " + anio;
}

let fpRenovacion = null;

function obtenerFechasPasadas(fechas) {

  let hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  return fechas.filter(fecha => {

      let f = new Date(fecha);

      return f < hoy;

  });

}

function convertirFecha(fecha) {
  let partes = fecha.split('/');
  return partes[2] + '-' + partes[1] + '-' + partes[0];
}

function generarFechas(inicio, fin) {
  let fechas = [];
  let actual = new Date(inicio);
  let fechaFinal = new Date(fin);
  while (actual <= fechaFinal) {
      fechas.push(
          actual.toISOString().split('T')[0]
      );
      actual.setDate(actual.getDate() + 1);
  }
  return fechas;
}

function ajustesDeServicio(data) {
    const id = data?.dataset?.id || String(data || '').split('|')[0];
    if (id) location.href = 'addServicioSolicitado.html?modo=editar&id=' + encodeURIComponent(id);
}

function nombreProgramado(info) {
    const dias = new Set(String(info.Fechas || '').match(/\d{4}-\d{2}-\d{2}/g)).size;
    return dias ? String(info.Nombre || '').replace(/\d+\s+d[ií]as?\s*$/i, dias + (dias === 1 ? ' día' : ' días')) : info.Nombre;
}
