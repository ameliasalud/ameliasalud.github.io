function verDomicilios(){
    $("#loading").show();

      var filtro = localStorage.getItem("idu");
        $.ajax({
          type: "GET",
          url: cn + "SeleccionarDomicilios&id="+filtro, 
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
``
            html = html + '<div class="col-md-6 mb-3 mb-md-0"><div class="form-check mb-0 custom-radio radio-select"><input class="form-check-input" id="address-'+data[i].iddomicilio+'" onclick="selectDestino(this.id)" type="radio" name="clientName" '+activo+' ><label class="form-check-label mb-0 fw-bold d-block" for="address-'+data[i].iddomicilio+'">CP '+data[i].codigopostal+'<span class="radio-select-content"><span> '+data[i].calle+' '+data[i].nexterior+', '+data[i].municipio+', '+data[i].estado+' <br> '+data[i].indicaciones+' - <b>'+data[i].telefono+'</b></span></span></label><div style="float: right;"><a id="'+data[i].iddomicilio+'" onclick="eliminarDomicilio(this.id)" class="fs--1 text-danger">Eliminar</a>&nbsp;&nbsp;&nbsp;<a class="fs--1 text-info" >Editar</a></div></div></div>';
          
            // html = html + '<div class="col-sm-6 col-md-4"><div class="card overflow-hidden" style="min-width:12rem"><div class="bg-holder bg-card" style="background-image:url(assets/img/corner-3.png)"></div><div class="card-body position-relative"><center><h6>'+data[i].NomAnalisis+'</span></h6></center><div class="display-4 fs-4 mb-2 fw-normal font-sans-serif" data-countup="{&quot;endValue&quot;:58.386,&quot;decimalPlaces&quot;:2,&quot;suffix&quot;:&quot;k&quot;}">'+data[i].Descripcion+'</div><table style="width:100%"><tr><td style="text-align:left"><a href="#" name=\"'+data[i].Instrucciones+'\" onclick="instrucciones(this.name)"><span class="badge badge-soft-info rounded-pill">indicaciones<span class="fas fa-angle-right ms-1" data-fa-transform="down-1"></span></span></a></td><td style="text-align:right"><a href="#" id=\"'+data[i].IdAnalisis +'|'+ data[i].NomAnalisis +'\" style="cursor:pointer" name=\"'+data[i].Precio+'\" onclick="addcarro(this)"><span class="badge badge-soft-success rounded-pill">$ '+data[i].Precio+'<span class="fas fa-angle-right ms-1" data-fa-transform="down-1"></span></span></a></td></tr></table></div></div></div>';
            activo="";
        }
            if(html == ""){html = "<br><br><center>No se encontraron resultados</center>"}
          document.getElementById("divDomicilios").innerHTML = html + '<br><br>';

       

          $("#loading").hide();
          },
          error: function (jqXmlHttpRequest, textStatus, errorThrown) {
          }
      });
      
  }

      function selectDestino(valor){
        valor = valor.split('-');
       
        var filtro = localStorage.getItem("idu");

        $.ajax({
            type: "GET",
            crossDomain: true,   
            url: cn + "ElegirDomicilios&id="+filtro+"&iddomicilio="+valor[1],
            success: function (result) {
              //console.log(result);
                result = result.split("<");
                result = result[0];
                var x = result.replace(/\\r\\n/g, '');   
                var data = JSON.parse(x) 
                localStorage.setItem("cp", data[0].codigopostal);
                localStorage.setItem("lat", data[0].lat);
                localStorage.setItem("lon", data[0].lon);
                ToastSuccess("Domicilio actualizado, ahora tus pedido llegaran al CP."+data[0].codigopostal);
            },
            error: function (jqXmlHttpRequest, textStatus, errorThrown) {
            }
        });

      }


      function eliminarDomicilio(iddomicilio){ 
        var idu = localStorage.getItem("idu");

        Swal.fire({
          title: 'Mensaje',
          text: "¿Esta seguro que desea eliminar este domicilio?",
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Si',
          cancelButtonText: 'Cancelar'
        }).then((result) => {
          if (result.isConfirmed) {
            
            $.ajax({
              type: "GET",
              url: cn + "EliminarDomicilio&iddomicilio=" + iddomicilio + "&id=" + idu,
              success: function (result) {  
                  
                  verDomicilios()
              },
              error: function (jqXmlHttpRequest, textStatus, errorThrown) {
                  
              }
            });
          
          }
        })




        
    }