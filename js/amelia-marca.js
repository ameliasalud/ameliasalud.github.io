// El menú puede conservar un fondo oscuro incluso en el tema claro.
for (const marca of document.querySelectorAll('.amelia-marca')) {
  const menu = marca.closest('#layout-menu');
  function contraste() {
    if (menu) {
      const html = document.documentElement;
      const ajustes = window.templateCustomizer?.settings;
      const tema = ajustes?.theme?.name || document.querySelector('input[name="themeRadios"]:checked')?.value || html.dataset.theme;
      const oscuro = html.classList.contains('dark-style') ||
        (!html.classList.contains('light-style') && (ajustes?.style || html.dataset.style) === 'dark');
      menu.classList.toggle('amelia-nav-oscura', oscuro || tema === 'theme-semi-dark');
      return;
    }
    let fondo = marca.parentElement;
    while (fondo) {
      const rgb = getComputedStyle(fondo).backgroundColor.match(/[0-9.]+/g);
      if (rgb && (rgb.length===3 || Number(rgb[3])>0.5)) {
        marca.classList.toggle('amelia-oscura', .299*rgb[0]+.587*rgb[1]+.114*rgb[2]<155);
        break;
      }
      fondo = fondo.parentElement;
    }
  }
  const observer=new MutationObserver(contraste);
  for(let el=marca.parentElement;el;el=el.parentElement)
    observer.observe(el,{attributes:true,attributeFilter:['class','data-theme','data-style','data-bs-theme','style']});
  document.addEventListener('change',()=>requestAnimationFrame(contraste));
  window.addEventListener('load',contraste);
  document.addEventListener('transitionend',e=>{if(e.propertyName==='background-color')contraste()});
  document.addEventListener('load',e=>{if(e.target.tagName==='LINK')contraste()},true);
  contraste();
}
