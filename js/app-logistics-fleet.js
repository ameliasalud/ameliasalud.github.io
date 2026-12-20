function cargarMapa1(features) {

    navigator.geolocation.getCurrentPosition(function(posicion){

        let lat = posicion.coords.latitude;
        let lng = posicion.coords.longitude;

        

        let o = {
            type: "FeatureCollection",
            features: features // 🔥 dinámico
        };

        let a = new maplibregl.Map({
            container: "map",
            style: "mapbox://styles/mapbox/light-v9",
            center: [lng, lat],
            zoom: 10
        });

        a.addControl(new maplibregl.NavigationControl(), "top-right");

        for (let s of o.features) {

            var e = document.createElement("div"),
                i = s.properties.iconSize[0],
                l = s.properties.iconSize[1];

            e.className = "marker";

            e.insertAdjacentHTML(
                "afterbegin",
                '<img src="img/menu/2.png" width="40" class="rounded-3" id="carFleet-' +
                s.properties.message + '">'
            );

            e.style.width = i + "px";
            e.style.height = l + "px";
            e.style.cursor = "pointer";

            new maplibregl.Marker(e)
                .setLngLat(s.geometry.coordinates)
                .addTo(a);

            // 🔥 conexión con tu accordion
            let t = document.getElementById("fl-" + s.properties.message),
                r = document.getElementById("carFleet-" + s.properties.message);

            if (t) {
                t.addEventListener("click", function () {
                    var activo = document.querySelector(".marker-focus");

                    if (Helpers._hasClass("active", t)) {
                        a.flyTo({
                            center: s.geometry.coordinates,
                            zoom: 16
                        });

                        activo && Helpers._removeClass("marker-focus", activo);
                        Helpers._addClass("marker-focus", r);
                    } else {
                        Helpers._removeClass("marker-focus", r);
                    }
                });
            }
        }

        // marcar primero por default
        if (o.features.length > 0) {
            let first = document.getElementById("carFleet-" + o.features[0].properties.message);
            if (first) Helpers._addClass("marker-focus", first);
        }

        let scroll = $(".logistics-fleet-sidebar-body");
        if (scroll.length) {
            new PerfectScrollbar(scroll[0], { wheelPropagation: false, suppressScrollX: true });
        }

    });
}


document.querySelectorAll('[data-theme]').forEach(btn => {
    btn.addEventListener('click', function () {

        // ⏳ pequeño delay para que primero cambie el tema del sistema
        setTimeout(() => {

            // 🔥 aquí detectas el modo actual
            isDarkStyle = document.documentElement.classList.contains('dark-style');

            //cambiarTemaMapa();

        }, 200);

    });
});

let mapa = null; // 🔥 global para reutilizar

// Vista clara del panel. Conserva calles y colonias al acercarse.
async function estiloClaroAmelia() {
    const response = await fetch('https://tiles.openfreemap.org/styles/positron', {
        signal: AbortSignal.timeout(6000)
    });
    if (!response.ok) throw new Error('Estilo no disponible');
    const style = await response.json();
    delete style.terrain;
    style.layers = style.layers.filter(layer => !['hillshade','fill-extrusion'].includes(layer.type));
    for (const layer of style.layers) {
        const id = layer.id;
        const paint = layer.paint ||= {};
        const minimum = zoom => { layer.minzoom = Math.max(layer.minzoom || 0, zoom); };
        if (id === 'background') paint['background-color'] = '#f3f3f2';
        if (id === 'water') paint['fill-color'] = '#cbd2d4';
        if (id === 'boundary_2') paint['line-opacity'] = 0.56;
        if (/^(park|landcover|landuse|boundary_3|label_state|highway|railway|road_|waterway)/.test(id)) minimum(7);
        if (/^label_(town|other|village)/.test(id)) minimum(8);
        if (id === 'label_city') {
            layer.layout['text-padding'] = ['step',['zoom'],32,5,14,7,3];
        }
        if (/^label_/.test(id)) {
            paint['text-color'] = '#737779';
            layer.layout['text-field'] = ['coalesce',['get','name:es'],['get','name_es'],['get','name'],['get','name_en']];
        }
    }
    return style;
}

let cargaMapa = 0;
function cargarMapa(features) {
    if(document.readyState==='loading' || !window.maplibregl && document.readyState!=='complete'){
        window.addEventListener('load',()=>cargarMapa(features),{once:true});
        return;
    }
    const aviso=document.getElementById('avisoMapa');
    function informar(texto){aviso.hidden=!texto;aviso.textContent=texto;}
    if(!window.maplibregl)return informar('Mapa no disponible. Revisa la conexión.');
    if(maplibregl.supported && !maplibregl.supported())return informar('Para ver el mapa activa WebGL en el navegador.');
    features=(features||[]).filter(f=>{
        const c=f?.geometry?.coordinates;
        return c && Number.isFinite(c[0]) && Number.isFinite(c[1]) && Math.abs(c[0])<=180 && Math.abs(c[1])<=90;
    });
    const carga = ++cargaMapa;
    const claro = /^panelprincipalr?\.html$/i.test(location.pathname.split('/').pop())
        && !document.documentElement.classList.contains('dark-style');
    const estilo = claro ? estiloClaroAmelia().catch(() => null) : null;
    const respaldo=()=>iniciar({coords:{longitude:-99.13,latitude:19.43}});
    if(navigator.geolocation)navigator.geolocation.getCurrentPosition(iniciar,respaldo,{timeout:6000});
    else respaldo();
    async function iniciar(posicion){
        const {latitude:lat,longitude:lng}=posicion.coords;
        informar('');
        try{
        

        let o = {
            type: "FeatureCollection",
            features: features
        };

        // 🔥 detectar tema
        let estiloMapa = {version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}},layers:[{id:'base',type:'raster',source:'osm',paint:{'raster-saturation':-0.75,'raster-brightness-max':document.documentElement.classList.contains('dark-style')?0.52:1}}]};
        const baseOriginal = estiloMapa;
        estiloMapa = (await estilo) || baseOriginal;
        if (carga !== cargaMapa) return;
        if (mapa) {
            mapa.remove();
            document.getElementById("map").innerHTML = "";
        }

        // 🔥 crear mapa
        mapa = new maplibregl.Map({
            container: "map",
            style: estiloMapa,
            center: [lng, lat],
            zoom: 3.7
        });
        // 🔥 velocidad de zoom
      
        mapa.scrollZoom.setWheelZoomRate(1 / 290);
mapa.scrollZoom.setZoomRate(0.5);

        mapa.addControl(new maplibregl.NavigationControl(), "top-right");

        // 🔥 función para pintar markers
        function agregarMarkers() {

            for (let s of o.features) {

                var e = document.createElement("div"),
                    i = s.properties.iconSize[0],
                    l = s.properties.iconSize[1];

                e.className = "marker";

                const pin=document.createElement('img');
                pin.src='img/menu/2.png';
                pin.width=36;
                pin.id='carFleet-'+s.properties.message;
                const estado=s.properties.estado;
                pin.alt=e.title=estado?.nombre || 'Servicio';
                if(estado?.colorPin)pin.style.filter='url(#pin-'+estado.colorPin+') drop-shadow(0 1px 2px #172b4566)';
                e.appendChild(pin);
                e.style.width = i + "px";
                e.style.height = l + "px";
                e.style.cursor = "pointer";

                new maplibregl.Marker({element:e,anchor:"bottom"})
                    .setLngLat(s.geometry.coordinates)
                    .addTo(mapa);

                let t = document.getElementById("fl-" + s.properties.message),
                    r = document.getElementById("carFleet-" + s.properties.message);

                if (t) {
                    t.addEventListener("click", function () {
                        var activo = document.querySelector(".marker-focus");

                        if (Helpers._hasClass("active", t)) {
                            mapa.flyTo({
                                center: s.geometry.coordinates,
                                zoom: 16
                            });

                            activo && Helpers._removeClass("marker-focus", activo);
                            Helpers._addClass("marker-focus", r);
                        } else {
                            Helpers._removeClass("marker-focus", r);
                        }
                    });
                }
            }

            // 🔥 marcar primero
            if (o.features.length > 0) {
                let first = document.getElementById("carFleet-" + o.features[0].properties.message);
                if (first) Helpers._addClass("marker-focus", first);
            }
        }

        // 🔥 pintar markers al cargar estilo
        const actual = mapa;
        let respaldoActivo = estiloMapa === baseOriginal;
        let inicioCompleto = false;
        actual.on('error',e=>{
            if (actual !== mapa) return;
            if (!respaldoActivo && !inicioCompleto && (!e.sourceId || e.sourceId === 'openmaptiles')) {
                respaldoActivo = true;
                actual.setStyle(baseOriginal, {diff:false});
                return;
            }
            if(e.error?.status===401 || e.error?.status===403)informar('OpenStreetMap rechazó el acceso. Revisa tu conexión.');
            else if(!mapa.isStyleLoaded())informar('No se pudo cargar el mapa. Revisa la conexión a OpenStreetMap.');
        });
        actual.once('load',()=>{inicioCompleto=true;informar('');agregarMarkers();});

        // 🔥 scrollbar
        let scroll = $(".logistics-fleet-sidebar-body");
        if (scroll.length) {
            new PerfectScrollbar(scroll[0], {
                wheelPropagation: false,
                suppressScrollX: true
            });
        }

        }catch(error){informar('No se pudo iniciar OpenStreetMap. Revisa WebGL y la configuración del mapa.');}
    }
}
