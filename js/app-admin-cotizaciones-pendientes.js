/* app-admin-cotizaciones-pendientes.js

   Listado y detalle legible de cotizaciones del chatbot Amelia. */

(function () {

    "use strict";

    const API_URL = window.ameliaEndpoint;
    const COMANDO_LISTAR = "SeleccionarCotizacionesPendientesBot";
    let cotizacionesCache = [];
    let tablaDT = null;
    let cotizacionActual = null;


    // Usa los avisos personalizados del sitio. El aviso nativo queda únicamente
    // como respaldo si msgAlert no está cargado en la página.
    function mostrarMensaje(tipo, titulo, mensaje) {
        if (typeof window.msgAlert === "function") {
            return Promise.resolve(window.msgAlert(tipo, titulo, mensaje));
        }
        window.alert(String(titulo || "Mensaje") + "\n\n" + String(mensaje || ""));
        return Promise.resolve();
    }

    // Confirmación estilizada con cuteAlert. Devuelve true solamente al confirmar.
    async function confirmarConCuteAlert(titulo, mensaje, confirmText = "Sí", cancelText = "Cancelar") {
        if (typeof window.cuteAlert === "function") {
            try {
                const resultado = await window.cuteAlert({
                    type: "question",
                    title: titulo,
                    message: mensaje,
                    confirmText: confirmText,
                    cancelText: cancelText
                });
                return resultado === "confirm";
            } catch (error) {
                console.warn("cuteAlert no pudo mostrarse; se usará la confirmación de respaldo.", error);
            }
        }
        return await confirmarAmelia(String(titulo || "Confirmar") + "\n\n" + String(mensaje || ""));
    }

    document.addEventListener("DOMContentLoaded", function () {

        cargarCotizacionesPendientes();

        const actualizar = document.getElementById("btnActualizarCotizaciones");
        if (actualizar) actualizar.addEventListener("click", cargarCotizacionesPendientes);

        const buscar = document.getElementById("buscarCotizacion");

        if (buscar) buscar.addEventListener("input", function () {
            if (tablaDT) tablaDT.search(this.value || "").draw();
        });

        const filtro = document.getElementById("filtroEstado");

        if (filtro) filtro.addEventListener("change", aplicarFiltroEstado);

        document.addEventListener("click", function (event) {

            const detalle = event.target.closest(".btn-detalle-cotizacion");

            if (detalle) {
                mostrarDetalleCotizacion(detalle.dataset.id);
                return;
            }

            const eliminarEstudio = event.target.closest(".btn-eliminar-estudio");
            if (eliminarEstudio) {
                eliminarEstudioCotizacion(eliminarEstudio.dataset.id, Number(eliminarEstudio.dataset.index));
                return;
            }
            const agregarEstudio = event.target.closest("#btnAgregarEstudioCotizacion");
            if (agregarEstudio) {
                agregarEstudioCotizacion();
                return;
            }

            const editar = event.target.closest(".btn-editar-cotizacion");
            if (editar) abrirSolicitudParaEditar(editar.dataset.id);

        });



        const aprobarEnvio = document.getElementById("btnCopiarCotizacion");

        if (aprobarEnvio) aprobarEnvio.addEventListener("click", autorizarEnvioCotizacion);

    });



    async function cargarCotizacionesPendientes() {

        const tabla = document.getElementById("tablaCotizacionesPendientes");

        const carga = document.getElementById("cargandoCotizaciones");

        const mensaje = document.getElementById("mensajeCotizaciones");

        if (carga) carga.style.display = "";

        if (mensaje) mensaje.style.display = "none";



        try {

            const response = await window.ameliaFetch(API_URL + "?Comando=" + encodeURIComponent(COMANDO_LISTAR), {

                method: "GET", headers: { Accept: "application/json" }

            });

            if (!response.ok) throw new Error("Error HTTP " + response.status);

            const data = await response.json();

            if (data && data.error) throw new Error(data.mensaje || "Error del servidor");



            cotizacionesCache = Array.isArray(data) ? data :

                (Array.isArray(data.data) ? data.data :

                (Array.isArray(data.datos) ? data.datos :

                (Array.isArray(data.resultado) ? data.resultado : [])));

            renderizarTabla(cotizacionesCache);

            if (mensaje) mensaje.style.display = "none";

        } catch (error) {

            console.error("Error al cargar cotizaciones:", error);

            if (mensaje) {

                mensaje.textContent = "No se pudieron cargar las cotizaciones: " + error.message;

                mensaje.style.display = "";

            }

            if (tabla && tabla.tBodies[0]) {

                tabla.tBodies[0].innerHTML = '<tr><td colspan="6" class="text-center">No fue posible cargar la información.</td></tr>';

            }

        } finally {

            if (carga) carga.style.display = "none";

        }

    }



    function renderizarTabla(lista) {

        const tabla = document.getElementById("tablaCotizacionesPendientes");

        if (!tabla) return console.error("No se encontró #tablaCotizacionesPendientes");

        const tbody = tabla.tBodies[0] || tabla.createTBody();



        if (window.jQuery && jQuery.fn && jQuery.fn.DataTable && jQuery.fn.DataTable.isDataTable(tabla)) {

            jQuery(tabla).DataTable().destroy();

            tablaDT = null;

        }



        if (!lista.length) {

            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay cotizaciones para mostrar.</td></tr>';

            return;

        }



        tbody.innerHTML = lista.map(function (item, index) {

            const id = get(item, "IdCola", "idCola") ?? index;

            const solicitud = get(item, "SolicitudId", "solicitudId");

            const telefono = get(item, "Telefono", "telefono");

            const cotizacion = get(item, "CotizacionJson", "cotizacionJson");

            const fecha = get(item, "FechaCreacionUtc", "fechaCreacionUtc");

            const estado = get(item, "Estado", "estado");



            const estaEnviada = String(estado ?? "")

                .trim()

                .toUpperCase() === "ENVIADA";



            const atributoBloqueado = estaEnviada

                ? 'disabled title="Esta cotización ya fue enviada"'

                : '';





            const tieneCotizacion = !!parseCotizacion(cotizacion);

            const claseCotizacion = tieneCotizacion ? "bg-label-primary" : "bg-label-danger";

            const tituloCotizacion = tieneCotizacion ? "Ver cotización" : "Solicitud sin cotización";

            return `<tr data-estado="${esc(estado ?? "")}">

                <td>${esc(solicitud ?? "")}</td>

                <td>${esc(telefono ?? "")}</td>

                <td class="text-center">

                    <button type="button" class="badge rounded-pill ${claseCotizacion} border-0 btn-detalle-cotizacion"

                        data-id="${esc(id)}" title="${tituloCotizacion}" style="cursor:pointer;">Ver</button>

                </td>

                <td>${esc(fechaLocal(fecha))}</td>

                <td>${etiquetaEstado(estado)}</td>

                <td>

    <div class="d-inline-block text-nowrap">



        <!-- Botón editar -->

        <button

            type="button"

            class="btn btn-sm btn-icon btn-text-secondary waves-effect waves-light rounded-pill me-1 btn-editar-cotizacion"

            data-id="${esc(id)}"

            title="${estaEnviada ? 'Esta cotización ya fue enviada' : 'Editar solicitud'}"

            aria-label="Crear Cotizacion"

            ${atributoBloqueado}>

            <i class="ri-edit-box-line ri-20px"></i>

        </button>



        <!-- Menú de acciones -->

        <button

            type="button"

            class="btn btn-sm btn-icon btn-text-secondary waves-effect waves-light rounded-pill dropdown-toggle hide-arrow"

            data-bs-toggle="dropdown"

            aria-expanded="false"

            aria-label="Más acciones"

            ${atributoBloqueado}>

            <i class="ri-more-2-line ri-20px"></i>

        </button>



        <div class="dropdown-menu dropdown-menu-end m-0">



            <button

                type="button"

                class="dropdown-item text-info btn-detalle-cotizacion ${estaEnviada ? 'disabled' : ''}"

                data-id="${esc(id)}"

                ${estaEnviada ? 'disabled aria-disabled="true"' : ''}>

                Ver cotización

            </button>



            <button

                type="button"

                class="dropdown-item btn-editar-cotizacion ${estaEnviada ? 'disabled' : ''}"

                data-id="${esc(id)}"

                ${estaEnviada ? 'disabled aria-disabled="true"' : ''}>

                Crear Cotización

            </button>



        </div>

    </div>

</td>

            </tr>`;

        }).join("");



        if (window.jQuery && jQuery.fn && jQuery.fn.DataTable) {

            tablaDT = jQuery(tabla).DataTable({

                pageLength: 10, order: [], autoWidth: false,

                language: {

                    emptyTable: "No hay cotizaciones para mostrar", info: "Mostrando _START_ a _END_ de _TOTAL_ cotizaciones",

                    infoEmpty: "Mostrando 0 cotizaciones", infoFiltered: "(filtrado de _MAX_ cotizaciones)",

                    lengthMenu: "Mostrar _MENU_ registros", loadingRecords: "Cargando...", processing: "Procesando...",

                    search: "Buscar:", zeroRecords: "No se encontraron coincidencias",

                    paginate: { first: "Primero", last: "Último", next: "Siguiente", previous: "Anterior" }

                },

                // La búsqueda propia de la página se usa arriba; ocultamos la duplicada de DataTables.

                dom: "<'row'<'col-sm-12'tr>><'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>"

            });

            aplicarFiltroEstado();

        }

    }



    function aplicarFiltroEstado() {

        if (!tablaDT) return;

        const filtro = document.getElementById("filtroEstado");

        const seleccionado = filtro ? filtro.value : "";

        // Limpia filtro previo de estado y agrega el actual sin interferir con la búsqueda.

        jQuery.fn.dataTable.ext.search = jQuery.fn.dataTable.ext.search.filter(function (fn) {

            return !fn._filtroEstadoCotizaciones;

        });

        if (seleccionado) {

            const filtroEstado = function (settings, data, dataIndex) {

                if (settings.nTable.id !== "tablaCotizacionesPendientes") return true;

                const fila = settings.aoData[dataIndex] && settings.aoData[dataIndex].nTr;

                const estado = fila ? (fila.getAttribute("data-estado") || "") : "";

                const e = estado.toUpperCase();

                if (seleccionado === "ERROR") return e.includes("ERROR") || e.includes("FALL");

                return e === seleccionado.toUpperCase();

            };

            filtroEstado._filtroEstadoCotizaciones = true;

            jQuery.fn.dataTable.ext.search.push(filtroEstado);

        }

        tablaDT.draw();

    }



    function parseCotizacion(valor) {

        if (valor == null || valor === "") return null;

        if (typeof valor === "object") return valor;

        try { return JSON.parse(valor); } catch (_) { return null; }

    }



    function resumen(valor) {

        const obj = parseCotizacion(valor);

        if (!obj) return "Sin cotización";

        const detalles = obtenerDetalles(obj);

        if (detalles.length) return detalles.length + " estudio(s) · " + moneda(obj.total ?? obj.subtotal ?? 0);

        return "Cotización disponible";

    }



    function obtenerDetalles(obj) {

        if (!obj || typeof obj !== "object") return [];

        const detalles = obj.detalles ?? obj.Detalles ?? obj.estudios ?? obj.Estudios ?? obj.productos ?? obj.Productos;

        return Array.isArray(detalles) ? detalles : [];

    }





function mostrarDetalleCotizacion(id) {

    const item = buscar(id);

    if (!item) return;



    cotizacionActual = item;
    configurarPanelAgregarEstudio(item);

    const raw = get(item, "CotizacionJson", "cotizacionJson");

    const obj = parseCotizacion(raw);



    const contenedor = document.getElementById("detalleCotizacionFormato");

    const textarea = document.getElementById("mensajeCotizacionCopiar");

    const subtitulo = document.getElementById("detalleSubtitulo");

    const botonCopiar = document.getElementById("btnCopiarCotizacion");



    const solicitud = get(item, "SolicitudId", "solicitudId");

    const telefono = get(item, "Telefono", "telefono");



    if (subtitulo) {
        subtitulo.innerHTML =
            "Solicitud: <b>" + (solicitud || "—") +"</b>"+
            " · Teléfono: <b>" + (telefono || "—") + "</b>";
    }



    if (!obj) {

        if (contenedor) {

            contenedor.innerHTML =

                '<div class="alert alert-warning mb-0">' +

                'Esta solicitud todavía no tiene una cotización generada.' +

                '</div>';

        }



        if (textarea) textarea.value = "";

        if (botonCopiar) botonCopiar.disabled = true;



    } else {

        const detalles = obtenerDetalles(obj);



        const subtotal = detalles.reduce((acumulado, detalle) => {

            const precio = Number(

                detalle.Precio ?? detalle.precio ?? 0

            );



            return acumulado + (Number.isFinite(precio) ? precio : 0);

        }, 0);



        // Domicilio de $200 si el subtotal es menor a $1,000.

        const domicilio = subtotal < 1000 ? 200 : 0;



        // Actualizar los importes que utilizan las funciones de presentación.

        obj.subtotal = subtotal;

        obj.domicilio = domicilio;



        // Mantener el IVA existente, si lo hay.

        const iva = Number(obj.iva ?? obj.IVA ?? 0) || 0;

        obj.iva = iva;



        obj.total = subtotal + domicilio + iva;



        if (contenedor) {

            contenedor.innerHTML = crearVistaCotizacion(obj);

        }



        if (textarea) {

            textarea.value = crearMensajeWhatsApp(obj);

        }



        if (botonCopiar) {

            botonCopiar.disabled = detalles.length === 0;

        }

    }



    const modal = document.getElementById("modalDetalleCotizacion");



    if (!modal) {
        return mostrarMensaje("info", "Detalle de cotización", textarea ? textarea.value : "No se encontró el modal.");
    }



    if (window.bootstrap && window.bootstrap.Modal) {

        window.bootstrap.Modal.getOrCreateInstance(modal).show();

    } else if (

        window.jQuery &&

        typeof jQuery(modal).modal === "function"

    ) {

        jQuery(modal).modal("show");

    } else {

        modal.style.display = "block";

        modal.classList.add("show");

    }

}





    let catalogoEstudiosCotizacion = [];
    let catalogoEstudiosCargando = false;

    function configurarPanelAgregarEstudio(item) {
        const panel = document.getElementById("panelAgregarEstudio");
        const select = document.getElementById("cboAgregarEstudioCotizacion");
        const boton = document.getElementById("btnAgregarEstudioCotizacion");
        if (!panel || !select || !boton) return;

        const estado = String(get(item, "Estado", "estado") || "").trim().toUpperCase();
        const permiteEditar = estado !== "ENVIADA" && estado !== "PROCESANDO";
        panel.style.display = permiteEditar ? "" : "none";
        if (!permiteEditar) return;

        const idu = window.localStorage.getItem("idu");
        if (!idu) {
            select.innerHTML = '<option value="">No se encontró el usuario (idu) en la sesión</option>';
            return;
        }
        if (catalogoEstudiosCotizacion.length) {
            pintarCatalogoEstudios(select);
            return;
        }
        if (catalogoEstudiosCargando) return;
        catalogoEstudiosCargando = true;
        select.innerHTML = '<option value="">Cargando catálogo...</option>';
        boton.disabled = true;

        window.jQuery.ajax({
            type: "GET",
            url: API_URL + "?Comando=DropServiciosAdmin&id=" + encodeURIComponent(idu),
            crossDomain: true,
            dataType: "text"
        }).done(function (result) {
            try {
                let texto = String(result || "").replace(/\\r\\n/g, "").trim();
                let data = JSON.parse(texto);
                if (!Array.isArray(data)) throw new Error("El catálogo no devolvió una lista.");
                catalogoEstudiosCotizacion = data.map(function (x) {
                    return {
                        id: String(x.idproducto ?? x.IdProducto ?? x.id ?? ""),
                        precio: Number(String(x.venta ?? x.Venta ?? x.precio ?? x.Precio ?? 0).replace(/,/g, "")),
                        proveedorId: x.ProveedorId ?? x.proveedorId ?? null,
                        proveedor: x.Proveedor ?? x.proveedor ?? "",
                        nombre: String(x.nombre ?? x.Nombre ?? x.descripcion ?? x.Descripcion ?? "").trim()
                    };
                }).filter(x => x.id && x.nombre && Number.isFinite(x.precio));
                pintarCatalogoEstudios(select);
                if (window.jQuery && window.jQuery.fn && window.jQuery.fn.select2) {
                    if (window.jQuery(select).hasClass("select2-hidden-accessible")) window.jQuery(select).select2("destroy");
                    window.jQuery(select).select2({ placeholder: "Selecciona un estudio", allowClear: true, width: "100%", dropdownParent: window.jQuery("#modalDetalleCotizacion") });
                }
            } catch (e) {
                console.error("No se pudo interpretar el catálogo de estudios:", e, result);
                select.innerHTML = '<option value="">No se pudo leer el catálogo</option>';
            }
        }).fail(function (xhr) {
            console.error("Error al consultar DropServiciosAdmin:", xhr.status, xhr.responseText);
            select.innerHTML = '<option value="">No se pudo cargar el catálogo</option>';
        }).always(function () {
            catalogoEstudiosCargando = false;
            boton.disabled = false;
        });
    }

    function pintarCatalogoEstudios(select) {
        select.innerHTML = '<option value="">Selecciona un estudio</option>' + catalogoEstudiosCotizacion.map(function (x) {
            return '<option value="' + esc(x.id) + '">' + esc(x.nombre) + ' — ' + esc(moneda(x.precio)) + ' MXN</option>';
        }).join("");
    }

    async function agregarEstudioCotizacion() {
        const item = cotizacionActual;
        const select = document.getElementById("cboAgregarEstudioCotizacion");
        const boton = document.getElementById("btnAgregarEstudioCotizacion");
        if (!item || !select || !boton) return;

        const estado = String(get(item, "Estado", "estado") || "").trim().toUpperCase();
        if (estado === "ENVIADA" || estado === "PROCESANDO") {
            await mostrarMensaje("warning", "Acción no disponible", "Esta cotización ya fue enviada o está siendo procesada y no se puede modificar.");
            return;
        }
        const elegido = catalogoEstudiosCotizacion.find(x => x.id === String(select.value));
        if (!elegido) {
            await mostrarMensaje("warning", "Falta seleccionar un estudio", "Selecciona un estudio del catálogo.");
            return;
        }
        const cotizacion = parseCotizacion(get(item, "CotizacionJson", "cotizacionJson"));
        const detalles = obtenerDetalles(cotizacion);
        const duplicado = detalles.some(d => {
            const id = String(d.IdAnalisis ?? d.idAnalisis ?? d.IdProducto ?? d.idProducto ?? d.id ?? d.name ?? "");
            const nombre = String(d.EstudioSolicitado ?? d.estudioSolicitado ?? d.NomAnalisis ?? d.nomAnalisis ?? d.nombre ?? d.Nombre ?? "").trim().toLowerCase();
            return id === elegido.id || nombre === elegido.nombre.toLowerCase();
        });
        if (duplicado) {
            await mostrarMensaje("warning", "Estudio duplicado", "Ese estudio ya está incluido en la cotización.");
            return;
        }
        const confirmarAgregar = await confirmarConCuteAlert(
            "¿Agregar estudio a la cotización?",
            '¿Deseas agregar "' + elegido.nombre + '" por ' + moneda(elegido.precio) +
                ' MXN? Se guardará y se recalcularán los importes.',
            "Sí, agregar",
            "Cancelar"
        );
        if (!confirmarAgregar) return;

        boton.disabled = true;
        const textoOriginal = boton.innerHTML;
        boton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Agregando...';
        try {
            const data = await window.jQuery.ajax({
                type: "POST",
                url: API_URL + "?Comando=AgregarEstudioCotizacionBot",
                crossDomain: true,
                dataType: "json",
                data: JSON.stringify({
                    idCola: String(get(item, "IdCola", "idCola") || ""),
                    solicitudId: String(get(item, "SolicitudId", "solicitudId") || ""),
                    telefono: String(get(item, "Telefono", "telefono") || ""),
                    estudio: { id: elegido.id, nombre: elegido.nombre, precio: elegido.precio, proveedorId: elegido.proveedorId, proveedor: elegido.proveedor }
                })
            });
            if (!data || data.ok !== true) throw new Error((data && (data.error || data.mensaje)) || "El servidor no confirmó el agregado.");
            item.CotizacionJson = data.cotizacionJson;
            item.cotizacionJson = data.cotizacionJson;
            if (data.estado) { item.Estado = data.estado; item.estado = data.estado; }
            await cargarCotizacionesPendientes();
            mostrarDetalleCotizacion(String(get(item, "IdCola", "idCola")));
            await mostrarMensaje("success", "Estudio agregado", data.mensaje || "Estudio agregado y cotización actualizada.");
            select.value = "";
            if (window.jQuery && window.jQuery.fn && window.jQuery.fn.select2) window.jQuery(select).val("").trigger("change");
        } catch (error) {
            console.error("Error al agregar estudio:", error, error && error.responseText);
            let mensaje = error && error.responseText ? String(error.responseText).slice(0, 700) : (error && error.message ? error.message : String(error));
            try { const json = JSON.parse(mensaje); if (json.error || json.mensaje) mensaje = json.error || json.mensaje; } catch (_) {}
            await mostrarMensaje("error", "No se pudo agregar el estudio", mensaje);
        } finally {
            boton.disabled = false;
            boton.innerHTML = textoOriginal;
        }
    }

    function crearVistaCotizacion(obj) {

        const detalles = obtenerDetalles(obj);
        if (!detalles.length) return '<div class="alert alert-warning mb-0">No hay estudios dentro de esta cotización.</div>';

        const estado = String(get(cotizacionActual, "Estado", "estado") || "").trim().toUpperCase();
        const permiteEditar = estado !== "ENVIADA" && estado !== "PROCESANDO";

        let html = '<div class="mb-3"><h6 class="mb-1">📋 Desglose de tu cotización</h6><p class="text-muted mb-0">Revisa los estudios y los importes antes de enviar el mensaje.</p></div>';

        html += detalles.map(function (detalle, index) {
            const nombre = detalle.EstudioSolicitado ?? detalle.estudioSolicitado ?? detalle.NomAnalisis ?? detalle.nomAnalisis ?? detalle.nombre ?? detalle.Nombre ?? "Estudio sin nombre";
            const precio = detalle.Precio ?? detalle.precio ?? detalle.Total ?? detalle.total ?? 0;
            const botonEliminar = permiteEditar
                ? '<button type="button" class="btn btn-sm btn-outline-danger btn-eliminar-estudio ms-3 flex-shrink-0" data-id="' + esc(get(cotizacionActual, "IdCola", "idCola")) + '" data-index="' + index + '" title="Eliminar estudio" aria-label="Eliminar ' + esc(nombre) + '"><i class="ri-delete-bin-line"></i> Eliminar</button>'
                : '';
            return '<div class="cotizacion-estudio align-items-center"><div class="cotizacion-estudio-nombre flex-grow-1">' + (index + 1) + '. ' + esc(nombre) + '</div><div class="cotizacion-precio">' + esc(moneda(precio)) + ' MXN</div>' + botonEliminar + '</div>';
        }).join("");

        if (!permiteEditar) {
            html += '<div class="alert alert-info mt-3 mb-0">Esta cotización ya fue enviada o está siendo procesada y no se puede modificar.</div>';
        }

        html += '<div class="cotizacion-resumen">';
        html += filaImporte("Subtotal", obj.subtotal ?? obj.Subtotal);
        html += filaImporte("Domicilio", obj.domicilio ?? obj.Domicilio ?? 0);
        if (tieneImporte(obj.iva ?? obj.IVA)) html += filaImporte("IVA", obj.iva ?? obj.IVA);
        if (tieneImporte(obj.total ?? obj.Total)) html += '<div class="d-flex justify-content-between cotizacion-total"><span>TOTAL</span><span>' + esc(moneda(obj.total ?? obj.Total)) + ' MXN</span></div>';
        html += '</div>';

        const noEncontrados = obj.noEncontrados ?? obj.NoEncontrados;
        if (Array.isArray(noEncontrados) && noEncontrados.length) {
            html += '<div class="cotizacion-no-disponible mt-3"><strong>Estudios por revisar:</strong><ul class="mb-0 mt-2">' + noEncontrados.map(x => '<li>' + esc(typeof x === "string" ? x : JSON.stringify(x)) + '</li>').join("") + '</ul></div>';
        }
        return html;
    }


    async function eliminarEstudioCotizacion(id, indice) {
        const item = buscar(id);
        if (!item) {
            await mostrarMensaje("warning", "Cotización no encontrada", "No se encontró la cotización seleccionada.");
            return;
        }

        const estado = String(get(item, "Estado", "estado") || "").trim().toUpperCase();
        if (estado === "ENVIADA" || estado === "PROCESANDO") {
            await mostrarMensaje("warning", "Acción no disponible", "Esta cotización ya fue enviada o está siendo procesada y no se puede modificar.");
            return;
        }

        const cotizacion = parseCotizacion(get(item, "CotizacionJson", "cotizacionJson"));
        const detalles = obtenerDetalles(cotizacion);
        if (!Number.isInteger(indice) || indice < 0 || indice >= detalles.length) {
            await mostrarMensaje("warning", "Estudio no encontrado", "No se encontró el estudio que deseas eliminar. Actualiza la cotización e inténtalo de nuevo.");
            return;
        }

        const detalle = detalles[indice];
        const nombre = detalle.EstudioSolicitado ?? detalle.estudioSolicitado ?? detalle.NomAnalisis ?? detalle.nomAnalisis ?? detalle.nombre ?? detalle.Nombre ?? "este estudio";
        const confirmarEliminar = await confirmarConCuteAlert(
            "¿Eliminar estudio?",
            '¿Deseas eliminar <br><b>"' + nombre + '"</b></br> de esta cotización? La cotización se actualizará y se recalcularán los importes.',
            "Sí, eliminar",
            "Cancelar"
        );
        if (!confirmarEliminar) return;

        document.querySelectorAll(".btn-eliminar-estudio").forEach(b => { b.disabled = true; });

        try {
            if (!window.jQuery || typeof window.jQuery.ajax !== "function") {
                throw new Error("No está cargado jQuery, necesario para realizar la petición.");
            }

            const data = await window.jQuery.ajax({
                type: "POST",
                url: API_URL + "?Comando=EliminarEstudioCotizacionBot",
                crossDomain: true,
                dataType: "json",
                data: JSON.stringify({
                    idCola: String(id),
                    solicitudId: String(get(item, "SolicitudId", "solicitudId") || ""),
                    telefono: String(get(item, "Telefono", "telefono") || ""),
                    indice: indice
                })
            });

            if (!data || data.ok !== true) {
                throw new Error((data && (data.error || data.mensaje)) || "El servidor no confirmó la eliminación.");
            }

            item.CotizacionJson = data.cotizacionJson;
            item.cotizacionJson = data.cotizacionJson;
            if (data.estado) {
                item.Estado = data.estado;
                item.estado = data.estado;
            }

            await mostrarMensaje("success", "Estudio eliminado", data.mensaje || "Estudio eliminado y cotización actualizada.");
            await cargarCotizacionesPendientes();
            mostrarDetalleCotizacion(id);

        } catch (error) {
            console.error("Error al eliminar estudio:", error);
            console.error("Código HTTP:", error && error.status);
            console.error("Respuesta:", error && error.responseText);
            let mensaje = error && error.responseText ? String(error.responseText).slice(0, 700) : (error && error.message ? error.message : String(error));
            try {
                const json = JSON.parse(mensaje);
                if (json.error || json.mensaje) mensaje = json.error || json.mensaje;
            } catch (_) {}
            await mostrarMensaje("error", "No se pudo eliminar el estudio", mensaje);
        }
    }


    function filaImporte(etiqueta, importe) {

        if (importe == null || importe === "") return "";

        return '<div class="d-flex justify-content-between mb-1"><span>' + esc(etiqueta) + ':</span><span>' + esc(moneda(importe)) + ' MXN</span></div>';

    }



    function tieneImporte(valor) { return valor !== undefined && valor !== null && valor !== ""; }









function crearMensajeWhatsApp(obj) {

    const detalles = obtenerDetalles(obj);



    const formatoPrecio = (valor) => "$" + moneda(valor);



    // Calcular subtotal a partir de los estudios

    const subtotal = detalles.reduce(function (acumulado, detalle) {

        const precio = Number(

            detalle.Precio ??

            detalle.precio ??

            detalle.Total ??

            detalle.total ??

            0

        );



        return acumulado + (

            Number.isFinite(precio) ? precio : 0

        );

    }, 0);



    // Calcular IVA del 16%

    const iva = Math.round(

        (subtotal * 0.16 + Number.EPSILON) * 100

    ) / 100;



    // Domicilio: $200 si el subtotal es menor a $1,000

    const domicilio = subtotal < 1000 ? 200 : 0;



    // Total con IVA y domicilio

    const total = Math.round(

        (subtotal + iva + domicilio + Number.EPSILON) * 100

    ) / 100;



    // Actualizar la cotización para que los valores coincidan

    obj.subtotal = subtotal;

    obj.iva = iva;

    obj.domicilio = domicilio;

    obj.total = total;



    const lineas = [

        "📋 *DESGLOSE DE TU COTIZACIÓN*",

        ""

    ];



    // Agregar estudios y precios

    detalles.forEach(function (detalle, index) {

        const nombre =

            detalle.EstudioSolicitado ??

            detalle.estudioSolicitado ??

            detalle.NomAnalisis ??

            detalle.nomAnalisis ??

            detalle.nombre ??

            detalle.Nombre ??

            "Estudio sin nombre";



        const precio =

            detalle.Precio ??

            detalle.precio ??

            detalle.Total ??

            detalle.total ??

            0;



        lineas.push(

            (index + 1) + ". *" +

            limpiarParaWhatsApp(nombre) +

            "*: " + formatoPrecio(precio) + " MXN"

        );

    });



    lineas.push("");



    lineas.push(

        "💵 *Subtotal:* " + formatoPrecio(subtotal) + " MXN"

    );



    lineas.push(

        "🏠 *Domicilio:* " + formatoPrecio(domicilio) + " MXN"

    );



    lineas.push(

        "🧾 *IVA (16%):* " + formatoPrecio(iva) + " MXN"

    );



    lineas.push(

        "💰 *TOTAL:* " + formatoPrecio(total) + " MXN"

    );



    lineas.push(

        "",

        "¿Qué deseas hacer? *Responde con número*",

        "",

        "1️⃣ *AGENDAR CITA*",

        "2️⃣ *AGREGAR MÁS ESTUDIOS*",

        "3️⃣ *CANCELAR*"

    );



    return lineas.join("\n");

}









    async function autorizarEnvioCotizacion() {
        const boton = document.getElementById("btnCopiarCotizacion");

        if (!cotizacionActual) {
            await mostrarMensaje("warning", "Selecciona una cotización", "Selecciona una cotización primero.");
            return;
        }

        const solicitudId = get(cotizacionActual, "SolicitudId", "solicitudId");
        const telefono = get(cotizacionActual, "Telefono", "telefono");
        const cotizacion = parseCotizacion(get(cotizacionActual, "CotizacionJson", "cotizacionJson"));

        if (!solicitudId || !telefono || !cotizacion || obtenerDetalles(cotizacion).length === 0) {
            await mostrarMensaje("warning", "Cotización no válida", "No se encontró una cotización guardada válida para autorizar.");
            return;
        }

        const confirmar = await confirmarConCuteAlert(
            "Confirmar envío de cotización",
            "¿Autorizar el envío de esta cotización por WhatsApp?\n\n" +
                "Solicitud: " + solicitudId + "\nTeléfono: " + telefono +
                "\n\nEl bot la enviará automáticamente.",
            "Sí, enviar",
            "Cancelar"
        );
        if (!confirmar) return;

        const textoOriginal = boton ? boton.innerHTML : "";
        if (boton) {
            boton.disabled = true;
            boton.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Autorizando...';
        }

        try {
            if (!window.jQuery || typeof window.jQuery.ajax !== "function") {
                throw new Error("No está cargado jQuery, necesario para realizar la petición.");
            }

            // Mismo patrón que el botón funcional de la interfaz de servicios:
            // POST con JSON como texto, sin declarar Content-Type application/json.
            const data = await window.jQuery.ajax({
                type: "POST",
                url: API_URL + "?Comando=AutorizarEnvioCotizacionBot",
                crossDomain: true,
                dataType: "json",
                data: JSON.stringify({
                    solicitudId: String(solicitudId),
                    telefono: String(telefono)
                })
            });

            console.log("Respuesta de AutorizarEnvioCotizacionBot:", data);

            if (!data || data.ok !== true) {
                throw new Error(
                    (data && (data.error || data.mensaje)) ||
                    "El servidor no confirmó la autorización."
                );
            }

            await mostrarMensaje("success", "Cotización autorizada", data.mensaje || "Cotización autorizada para envío.");
            cerrarModalDetalle();
            await cargarCotizacionesPendientes();

        } catch (error) {
            console.error("Error al autorizar el envío de la cotización:", error);
            console.error("Código HTTP:", error && error.status);
            console.error("Estado:", error && error.statusText);
            console.error("Respuesta del servidor:", error && error.responseText);

            const detalle = error && error.responseText
                ? String(error.responseText).slice(0, 700)
                : (error && error.message ? error.message : String(error));

            await mostrarMensaje("error", "No se pudo autorizar el envío", detalle);
        } finally {
            if (boton) {
                boton.disabled = false;
                boton.innerHTML = textoOriginal;
            }
        }
    }

    function cerrarModalDetalle() {

        const modal = document.getElementById("modalDetalleCotizacion");

        if (!modal) return;

        if (window.bootstrap && window.bootstrap.Modal) {

            const instancia = window.bootstrap.Modal.getInstance(modal);

            if (instancia) instancia.hide();

        } else if (window.jQuery && typeof jQuery(modal).modal === "function") {

            jQuery(modal).modal("hide");

        } else {

            modal.classList.remove("show");

            modal.style.display = "none";

        }

    }



    function abrirSolicitudParaEditar(id) {

        const item = buscar(id);

        if (!item) return;

        const solicitud = get(item, "SolicitudId", "solicitudId");

        const telefono = get(item, "Telefono", "telefono");

        const jid = get(item, "JidWhatsapp", "JidWhatsApp", "jidWhatsapp", "jidWhatsApp");

        const cotizacion = get(item, "CotizacionJson", "cotizacionJson");

        guardar("SolicitudId", solicitud); guardar("solicitudId", solicitud);

        guardar("TelefonoCotizacion", telefono); guardar("telefonoCotizacion", telefono);

        guardar("JidWhatsappCotizacion", jid); guardar("CotizacionJsonPendiente", cotizacion);

        const params = new URLSearchParams();

        if (solicitud != null) params.set("solicitud", solicitud);

        if (telefono != null) params.set("telefono", telefono);

        window.location.href = "addServicioSolicitado.html" + (params.toString() ? "?" + params.toString() : "");

    }



    function buscar(id) {

        return cotizacionesCache.find((item, index) => String(get(item, "IdCola", "idCola") ?? index) === String(id));

    }

    function get(obj) {

        for (let i = 1; i < arguments.length; i++) if (obj && Object.prototype.hasOwnProperty.call(obj, arguments[i])) return obj[arguments[i]];

        return null;

    }

    function fechaLocal(fecha) {

        if (!fecha) return "";

        const d = new Date(fecha);

        return Number.isNaN(d.getTime()) ? String(fecha) : d.toLocaleString("es-MX", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });

    }

    function moneda(valor) {

        const numero = Number(valor);

        if (!Number.isFinite(numero)) return String(valor ?? "0.00");

        return numero.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    }

    function etiquetaEstado(estado) {

        const texto = estado == null || estado === "" ? "Sin estado" : String(estado);

        const e = texto.toLowerCase();

        let clase = "bg-label-secondary";

        if (e.includes("esperando") || e.includes("pend")) clase = "bg-label-warning";

        else if (e.includes("envi")) clase = "bg-label-success";

        else if (e.includes("error") || e.includes("fall")) clase = "bg-label-danger";

        else if (e.includes("proces")) clase = "bg-label-info";

        return `<span class="badge rounded-pill ${clase}">${esc(texto)}</span>`;

    }

    function limpiarParaWhatsApp(valor) { return String(valor ?? "").replace(/\*/g, "").trim(); }

    function esc(valor) {

        return String(valor == null ? "" : valor).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

    }

    function guardar(clave, valor) {

        try { if (valor == null) sessionStorage.removeItem(clave); else sessionStorage.setItem(clave, String(valor)); }

        catch (error) { console.warn("No se pudo guardar en sessionStorage:", error); }

    }

})();
