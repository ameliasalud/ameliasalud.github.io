jQuery.ajaxPrefilter(function(options){
 const u = new URL(options.url, location.href);
 if (u.origin === 'https://apiameliasandbox.somee.com') {
   options.xhrFields = {...options.xhrFields, withCredentials:true};
   options.cache=false;
 }
});
jQuery(document).ajaxError(function(_,xhr,settings){
 if(xhr.status===401 && settings.url.startsWith(window.root)){
   localStorage.removeItem('sesion');
   location.replace('/index.html');
 }
});
