$(function(){
    var e=$(".select2");
    e.length&&e.each(function(){
      var e=$(this);
      select2Focus(e),e.wrap('<div class="position-relative"></div>'),e.select2({
        placeholder:"Select an country",dropdownParent:e.parent()
      })
    })
  }),document.addEventListener("DOMContentLoaded",function(e){
    var s=document.querySelector("#multiStepsValidation");
    if(null!==s){
      var r=s.querySelector("#multiStepsForm");
      let e=r.querySelector("#accountDetailsValidation");
      var o=r.querySelector("#personalInfoValidation"),l=r.querySelector("#billingLinksValidation"),m=[].slice.call(r.querySelectorAll(".btn-next")),r=[].slice.call(r.querySelectorAll(".btn-prev")),u=document.querySelector(".multi-steps-exp-date"),d=document.querySelector(".multi-steps-cvv"),c=document.querySelector(".multi-steps-mobile"),p=document.querySelector(".multi-steps-pincode"),g=document.querySelector(".multi-steps-card");
      u&&new Cleave(u,{
        date:!0,delimiter:"/",datePattern:["m","y"]
      }),d&&new Cleave(d,{
        numeral:!0,numeralPositiveOnly:!0
      }),c&&new Cleave(c,{
        phone:!0,phoneRegionCode:"US"
      }),p&&new Cleave(p,{
        delimiter:"",numeral:!0
      }),g&&new Cleave(g,{
        creditCard:!0,onCreditCardTypeChanged:function(e){
          document.querySelector(".card-type").innerHTML=""!=e&&"unknown"!=e?'<img src="'+assetsPath+"img/icons/payments/"+e+'-cc.png" height="18"/>':""
        }
      });
      let t=new Stepper(s,{
        linear:!0
      }),n=FormValidation.formValidation(e,{
        fields:{
            multiStepsFirstName: {
                validators: {
                    notEmpty: {
                        message: "Por favor ingresa tu nombre"
                    },
                    stringLength: {
                        min: 6,
                        max: 30,
                        message: "The name must be between 6 and 30 characters long"
                    },
                    regexp: {
                        regexp: /^[a-zA-Z0-9 ]+$/,
                        message: "The name can only contain letters, numbers, and spaces"
                    }
                }
            },multiStepsEmail:{
            validators:{
              notEmpty:{
                message:"Por favor ingrese la dirección de correo"
              },emailAddress:{
                message:"El valor no es una dirección de correo válida."
              }
            }
          },multiStepsPass:{
            validators:{
              notEmpty:{
                message:"Por favor ingrese la contraseña"
              },
              stringLength: {
                min: 6,  // Mayor a 6 caracteres (mínimo 7)
                message: "La contraseña debe tener al menos 6 caracteres"
              },
              regexp: {
                  regexp: /^(?=.*[A-Z])(?=.*\d).{7,}$/,
                  message: "La contraseña debe contener al menos una mayúscula y un número"
              }
            }
          },multiStepsConfirmPass:{
            validators:{
              notEmpty:{
                message:"Confirma la contraseña"
              },identical:{
                compare:function(){
                  return e.querySelector('[name="multiStepsPass"]').value
                },message:"Las constraseñas no coinciden"
              }
            }
          }
        },plugins:{
          trigger:new FormValidation.plugins.Trigger,bootstrap5:new FormValidation.plugins.Bootstrap5({
            eleValidClass:"",rowSelector:".col-sm-6"
          }),autoFocus:new FormValidation.plugins.AutoFocus,submitButton:new FormValidation.plugins.SubmitButton
        },init:e=>{
          e.on("plugins.message.placed",function(e){
            e.element.parentElement.classList.contains("input-group")&&e.element.parentElement.insertAdjacentElement("afterend",e.messageElement)
          })
        }
      }).on("core.form.valid",function(){
        t.next()
      }),a=FormValidation.formValidation(o,{
        fields:{
          multiStepsFirstName:{
            validators:{
              notEmpty:{
                    message:"Por favor ingrese el nombre"
                },
                stringLength: {
                    min: 3,
                    max: 30,
                    message: "El nombre debe tener entre 3 y 30 caracteres"
                },
                regexp: {
                   // regexp: /^[a-zA-Z0-9 ]+$/,
                   // message: "El nombre sólo puede contener letras, números y espacios"
                   regexp: /^[a-zA-ZÀ-ÿ\s]+$/,
                   message: "Solo se permiten letras y espacios"
                }
            }
          },multiStepsAddress:{
            validators:{
              notEmpty:{
                message:"Please enter your address"
              }
            }
          },multiStepsMobile: { // Agregamos la validación del teléfono
            validators: {
                notEmpty: {
                    message: "Por favor ingresa tu número de teléfono"
                },
                regexp: {
                    //regexp: /^(?:\+52)?(2[2-9]|3[1-5]|4[4-9]|5[5-6]|6[1-6]|7[1-7]|8[1-9]|9[1-9])\d{8}$/,
                    //regexp: /^[1-9]\d{9}$/,
                    message: "Por favor ingresa un número de teléfono válido"
                }
            }
        }
        },plugins:{
          trigger:new FormValidation.plugins.Trigger,bootstrap5:new FormValidation.plugins.Bootstrap5({
            eleValidClass:"",rowSelector:function(e,t){
              switch(e){
                case"multiStepsFirstName":return".col-sm-6";
                case"multiStepsAddress":return".col-md-12";
                case "multiStepsMobile":return ".col-sm-6";
                default:return".row"
              }
            }
          }),autoFocus:new FormValidation.plugins.AutoFocus,submitButton:new FormValidation.plugins.SubmitButton
        }
      }).on("core.form.valid",function(){
        t.next()
      }),i=FormValidation.formValidation(l,{
        fields:{
          multiStepsCard:{
            validators:{
              notEmpty:{
                message:"Please enter card number"
              }
            }
          }
        },plugins:{
          trigger:new FormValidation.plugins.Trigger,bootstrap5:new FormValidation.plugins.Bootstrap5({
            eleValidClass:"",rowSelector:function(e,t){
              return"multiStepsCard"!==e?".col-dm-6":".col-md-12"
            }
          }),autoFocus:new FormValidation.plugins.AutoFocus,submitButton:new FormValidation.plugins.SubmitButton
        },init:e=>{
          e.on("plugins.message.placed",function(e){
            e.element.parentElement.classList.contains("input-group")&&e.element.parentElement.insertAdjacentElement("afterend",e.messageElement)
          })
        }
      }).on("core.form.valid",function(){
        //alert("Submitted..!!")
        registrar();
      });
      m.forEach(e=>{
        e.addEventListener("click",e=>{
          switch(t._currentIndex){
            case 0:n.validate();
            break;
            case 1:a.validate();
            break;
            case 2:i.validate()
          }
        })
      }),r.forEach(e=>{
        e.addEventListener("click",e=>{
          switch(t._currentIndex){
            case 2:case 1:t.previous()
          }
        })
      })
    }
  });
  


