
function generateQr(){
    const qrcode = document.getElementById("qrcode");
    qrcode.innerHTML = "";
    const qr = new QRCode(qrcode);
    qr.makeCode("901216");
}