

$(document).ready(function() {
    document.getElementById("divProx").innerHTML = `
    <div class="modal fade" id="prox" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true" style="display: none;">
    <div class="modal-dialog modal-dialog-centered" role="document">
      <div class="modal-content position-relative">
        <div class="position-absolute top-0 end-0 mt-2 me-2 z-index-1">
          <button class="btn-close btn btn-sm btn-circle d-flex flex-center transition-base" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body p-0">
          <div class="rounded-top-lg py-3 ps-4 pe-6 bg-light">
            <h5 class="mb-1" id="modalExampleDemoLabel">Mensaje </h5>
          </div>
          <div class="p-4 pb-0" style="padding: 0.5rem !important">
          <div class="card">
            <div class="card-body p-0">
            <!--AQUI VAN TODOS LOS ARTICULOS DEL CARRITO-->
            <div class="alert alert-info border-2 d-flex align-items-center" role="alert">
              <div class="bg-info me-3 icon-item"><span class="fas fa-info-circle text-white fs-3"></span></div>
              <p class="mb-0 flex-1">Proximamente en Amelia!</p>
            </div>
            <!-- <div id="divtot">Total: $<span class="total-cart">0</span></div> -->
             <center>
               <div id="msgBien" style="display: none"><h5><input type="" id="alerta" style="border:none; width:100%; text-align: center;" readonly></h5>
                 <div class="sa">
                   <div style="display:none" id="icosu">
                    <img src="img/bien.gif" width="50" alt="">
                   </div>
                   <div style="display:none" id="icoer">
                    <img src="img/error.gif" width="50" alt="">
                   </div>
                 </div>
               </div>
             </center>
            </div>
          </div>
          </div>
        </div>
        <div class="modal-footer">
        </div>
      </div>
    </div>
  </div>
  `;
});

