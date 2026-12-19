(()=>{
let map,pin,lib;
window.initSandboxMap=async (focus=false)=>{
 const el=document.getElementById('Mapa');
 if(!el)return;
 const label=document.getElementById('labelMapa');
 if(focus)el.scrollIntoView({block:'center'});
 try{
 if(!lib)lib=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
   s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
 });
 await lib;
 if(!map){
 const lat=document.getElementById('txtLatitud'),lon=document.getElementById('txtLongitud');
 const saved=lat?.value && lon?.value && isFinite(lat.value) && isFinite(lon.value);
 const center=saved?[Number(lon.value),Number(lat.value)]:[-96.1342,19.1738];
 map=new maplibregl.Map({container:el,center,zoom:saved?16:12,style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}},layers:[{id:'base',source:'osm',type:'raster'}]}});
 map.addControl(new maplibregl.NavigationControl());
 pin=new maplibregl.Marker({color:'#0866C6'});
 if(saved)pin.setLngLat(center).addTo(map);
 map.on('click',({lngLat})=>{
   pin.setLngLat(lngLat).addTo(map);
   if(lat)lat.value=lngLat.lat;
   if(lon)lon.value=lngLat.lng;
   if(label)label.textContent='Ubicación marcada. Completa el domicilio en el formulario.';
 });
 if(label)label.textContent='Selecciona en el mapa el punto del domicilio.';
 }
 map.resize();
 }catch(e){if(label)label.textContent='No fue posible cargar el mapa.';}
};
document.addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('Mapa');
 if(el)new ResizeObserver(()=>{if(el.clientWidth && el.clientHeight)window.initSandboxMap();}).observe(el);
});
})();