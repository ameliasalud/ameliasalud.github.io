/*
 * Integración de Amelia con el comando AprobarCotizacionBot de REQ.ashx
 *
 * Requisitos de la página:
 *  - jQuery ya cargado.
 *  - La variable global cn apunta a REQ.ashx?Comando=
 *  - Inputs #txtSolicitudId y #txtTelefonoPaciente.
 *  - Tabla #tblServiciosPedido con columnas: servicio, proveedor, precio, fechas.
 *  - Totales #lblSubtotal, #lblDomicilio, #lblIva, #lblTotalPedido.
 *  - Botón con id="btnEnviarCotizacionWhatsApp".
 *
 * Esta versión no lee ni envía JWT desde el navegador.
 * El comando REQ.ashx debe existir en el servidor.
 */

(function () {
    'use strict';

    function obtenerUrlAprobacion() {
        if (typeof cn === 'undefined' || !cn) {
            throw new Error(
                'No se encontró la variable cn. Verifica que cn.js se cargue antes de este archivo.'
            );
        }

        return String(cn) + 'AprobarCotizacionBot';
    }

    function mostrarAviso(tipo, titulo, texto) {
        // Prioriza el sistema de alertas compartido por la aplicación.
        if (typeof window.msgAlert === 'function') {
            return Promise.resolve(window.msgAlert(tipo, titulo, texto));
        }

        // Compatibilidad con páginas que todavía no cargan msgAlert.
        if (window.Swal && typeof window.Swal.fire === 'function') {
            return window.Swal.fire({ icon: tipo, title: titulo, text: texto });
        }

        window.alert(titulo + '\n' + texto);
        return Promise.resolve();
    }

    function leerTexto(selector) {
        const $el = $(selector);
        if (!$el.length) return '';

        const valor = $el.val();
        return String(valor == null || valor === '' ? $el.text() : valor).trim();
    }

    function leerImporte(selector) {
        const texto = leerTexto(selector);
        const limpio = texto.replace(/[$\s,]/g, '');
        const numero = Number(limpio || '0');

        if (!Number.isFinite(numero) || numero < 0) {
            throw new Error('El importe de ' + selector + ' no es válido.');
        }

        return Number(numero.toFixed(2));
    }

    function construirDetallesCotizacion() {
        const tabla = document.querySelector('#tblServiciosPedido');
        if (!tabla) throw new Error('No se encontró #tblServiciosPedido.');

        const filas = Array.from(tabla.querySelectorAll('tbody tr'));
        const detalles = [];

        
filas.forEach(function (fila) {
    const celdas = fila.querySelectorAll('td');
    if (celdas.length < 3) return;

    // La primera celda contiene el ID real del análisis.
    const idAnalisis = Number(
        String(celdas[0].innerText || '').trim()
    );

    // La segunda celda contiene el nombre.
    const nombre = String(celdas[1].innerText || '').trim();

    // La tercera celda contiene el precio.
    const precioTexto = String(celdas[2].innerText || '').trim();
    const precioLimpio = precioTexto.replace(/[$\s,]/g, '');
    const precio = Number(precioLimpio);

    if (!Number.isSafeInteger(idAnalisis) || idAnalisis <= 0) {
        throw new Error(
            'El estudio "' + nombre + '" no tiene un IdAnalisis válido.'
        );
    }

    if (!nombre || !Number.isFinite(precio) || precio < 0) {
        throw new Error(
            'El nombre o precio del estudio "' + nombre + '" no es válido.'
        );
    }

    detalles.push({
        IdAnalisis: idAnalisis,
        NomAnalisis: nombre,
        EstudioSolicitado: nombre,
        Precio: Number(precio.toFixed(2))
    });
});


        if (detalles.length === 0) {
            throw new Error('Agrega al menos un estudio a la cotización.');
        }

        return detalles;
    }

    function extraerMensajeError(error) {
        if (error && error.responseJSON) {
            return error.responseJSON.error ||
                error.responseJSON.mensaje ||
                error.responseJSON.message ||
                'El servidor rechazó la solicitud.';
        }

        const texto = error && error.responseText ? String(error.responseText) : '';
        if (texto) {
            // No mostrar una página HTML de login completa como alerta.
            if (/<html[\s>]/i.test(texto) || /<\!doctype html/i.test(texto)) {
                return 'El servidor devolvió una página HTML en lugar de JSON. Verifica que REQ.ashx tenga publicado el comando AprobarCotizacionBot.';
            }

            try {
                const json = JSON.parse(texto);
                return json.error || json.mensaje || json.message || texto;
            } catch (_) {
                return texto.slice(0, 500);
            }
        }

        return (error && error.message) || 'Error desconocido al enviar la cotización.';
    }

    $(document).on('click', '#btnEnviarCotizacionWhatsApp', async function () {
        const $boton = $(this);
        if ($boton.prop('disabled')) return;

        try {
            const urlAprobacion = obtenerUrlAprobacion();
            const solicitudId = leerTexto('#txtSolicitudId');
            const telefono = leerTexto('#txtTelefonoPacienteBot').replace(/\D/g, '');

            /*if (!solicitudId) {
                throw new Error('Falta el ID de solicitud de WhatsApp (HL-...).');
            }*/
            if (!telefono) {
                throw new Error('Falta el teléfono del paciente.');
            }

            const detalles = construirDetallesCotizacion();
            const cotizacion = {
                detalles: detalles,
                subtotal: leerImporte('#lblSubtotal'),
                domicilio: leerImporte('#lblDomicilio'),
                iva: leerImporte('#lblIva'),
                total: leerImporte('#lblTotalPedido'),
                modo: 'MANUAL',
                noEncontrados: []
            };

            $boton.prop('disabled', true).text('Enviando a WhatsApp…');

            console.log('Enviando aprobación por REQ.ashx:', {
                solicitudId: solicitudId,
                telefono: telefono,
                cantidadDetalles: detalles.length,
                url: urlAprobacion
            });

            // Igual que guardarOrden(): POST simple sin Authorization ni contentType JSON.
            // El handler REQ.ashx debe leer el cuerpo y procesar AprobarCotizacionBot.
            const respuesta = await $.ajax({
                type: 'POST',
                url: urlAprobacion,
                crossDomain: true,
                dataType: 'json',
                data: JSON.stringify({
                    solicitudId: solicitudId,
                    telefono: telefono,
                    cotizacion: cotizacion
                })
            });

            console.log('Respuesta de AprobarCotizacionBot:', respuesta);

            if (!respuesta || respuesta.ok !== true) {
                throw new Error(
                    (respuesta && (respuesta.error || respuesta.mensaje)) ||
                    'El servidor no confirmó que la cotización quedara en cola.'
                );
            }

            await mostrarAviso(
                'success',
                'Cotización aprobada',
                respuesta.mensaje ||
                    'La cotización quedó registrada y está pendiente de envío por WhatsApp.'
            );

        } catch (error) {
            console.error('No se pudo enviar la cotización:', error);
            console.error('Código HTTP:', error && error.status);
            console.error('Estado:', error && error.statusText);
            console.error('Respuesta del servidor:', error && error.responseText);

            await mostrarAviso(
                'error',
                'No se pudo enviar la cotización',
                String(extraerMensajeError(error)).slice(0, 700)
            );

        } finally {
            $boton.prop('disabled', false).text('Aprobar y enviar por WhatsApp');
        }
    });
})();
