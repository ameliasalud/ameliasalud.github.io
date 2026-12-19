function domicilioElejido(){
    $("#loading").show();

      var filtro = localStorage.getItem("idu");
        $.ajax({
          type: "GET",
          url: cn + "DomicilioElegido&id="+filtro, 
           success: function (result) {
            result = result.split("<");
              result = result[0];
          var x = result.replace(/\\r\\n/g, '');   
          var data = JSON.parse(x)  
          var html = ""; 
          var activo = "";           
          for (var i = 0; i < data.length; i++) {
           
            if(data[i].activo == true){
                activo = 'checked="checked"';
            }
            else{
                activo = "";
            }

            html = html + '<b>CP '+ data[i].codigopostal+'</b><br>'+ data[i].calle+' '+data[i].nexterior+', '+data[i].municipio+', '+data[i].estado+' '+data[i].indicaciones+' - <b>'+data[i].telefono+'</b>';
            // html = html + '<div class="col-sm-6 col-md-4"><div class="card overflow-hidden" style="min-width:12rem"><div class="bg-holder bg-card" style="background-image:url(assets/img/corner-3.png)"></div><div class="card-body position-relative"><center><h6>'+data[i].NomAnalisis+'</span></h6></center><div class="display-4 fs-4 mb-2 fw-normal font-sans-serif" data-countup="{&quot;endValue&quot;:58.386,&quot;decimalPlaces&quot;:2,&quot;suffix&quot;:&quot;k&quot;}">'+data[i].Descripcion+'</div><table style="width:100%"><tr><td style="text-align:left"><a href="#" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="badge badge-soft-info rounded-pill">indicaciones<span class="fas fa-angle-right ms-1" data-fa-transform="down-1"></span></span></a></td><td style="text-align:right"><a href="#" id=\"'+data[i].IdAnalisis +'|'+ data[i].NomAnalisis +'\" style="cursor:pointer" name=\"'+data[i].Precio+'\" onclick="addcarro(this)"><span class="badge badge-soft-success rounded-pill">$ '+data[i].Precio+'<span class="fas fa-angle-right ms-1" data-fa-transform="down-1"></span></span></a></td></tr></table></div></div></div>';
            activo="";
          }
            if(html == ""){html = "<br><br><center>No se encontraron resultados</center>"}

            var n = localStorage.getItem("nombre");
            var ap = localStorage.getItem("Apellido");

          document.getElementById("instrucciones").innerHTML = "Entregar a "+ n + ' ' + ap;
          document.getElementById("domicilio").innerHTML = html;

          var dirRep = document.getElementById("domicilio").innerHTML;
          dirRep = dirRep.replace(/<b>/g, '');
          dirRep = dirRep.replace(/<\/b>/g, '');
          dirRep = dirRep.replace('<br>', ', ')

          localStorage.setItem("instrucciones", "Entregar a "+ n + ' ' + ap);  
          localStorage.setItem("address", document.getElementById("domicilio").innerHTML);
          
          //setTimeout(CotizarServicio, 5000);
       
          $("#loading").hide();
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
          }
      });
      
  }

  function confirmarEnvio(){
    var sw = document.getElementById("swConfirmaEnvio");
    var check = sw.checked;

    if(check){
      CotizarServicio();
    }
    else{

      shoppingCart.removeItemFromCartAll("20991");
      displayCart();  
      document.getElementById("20991|Costo de envio").innerHTML = "$ 0";
    }
  }



