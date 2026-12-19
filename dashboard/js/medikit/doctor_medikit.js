
//Metodo para agregar Doctores
/*
function addDoctorMedikit(nombre, apellidos, nacimiento, genero, tel, cel, email, cedula, idamah, especialidad, pais, estado, ciudad, direccion, cp, institucion, rfc) {
    const apiUrl = 'https://api-doctors-1jqz1q.5sc6y6-2.usa-e2.cloudhub.io/api/doctors.';
    const headers = new Headers();
    headers.append('API-KEY', "576a06a3bc5445a4bc49d229d29c9cd2");
    headers.append('Content-Type', 'application/json');
    const body = JSON.stringify({
        "Payer": "0018c000029jpBgAAI", // Reemplaza "some_value_for_Payer" con el valor que corresponda
        "PurchaserPlan": "0SbE200000000b7KAA", // Reemplaza "some_value_for_PurchaserPlan" con el valor que corresponda
        "FirstName": nombre,
        "LastName": apellidos,
        "Birthdate": nacimiento,
        "Gender": genero,
        "Phone": tel,
        "Mobile": cel,
        "Email": email,
        "ProfessionalLicense": cedula,
        "SourceSystemIdentifier": idamah,
        "SpecialtyId": especialidad,
        "Country": pais,
        "State": estado,
        "City": ciudad,
        "Address": direccion,
        "Zipcode": cp,
        "Institution": institucion,
        "TaxId": rfc
    });
    const init = {
        method: 'POST',
        body,
        headers,
        mode: 'cors'
       
    };
    const url = apiUrl;
    fetch(url, init)
    .then((response) => {
        if (!response.ok) {
            throw new Error('Error en la solicitud: ' + response.statusText);
        }
        return response.json();
    })
    .then((data) => {
        console.log('Respuesta del servidor:', data);
    })
    .catch((error) => {
        console.error('Error:', error);
    });
}

*/

function addDoctorMedikit(nombre, apellidos, nacimiento, genero, tel, cel, email, cedula, idamah, especialidad, pais, estado, ciudad, direccion, cp, institucion, rfc) {

    const apiUrl = 'https://api-doctors-1jqz1q.5sc6y6-2.usa-e2.cloudhub.io/api/doctors';

    const headers = {
        'API-KEY': "576a06a3bc5445a4bc49d229d29c9cd2",
        'Content-Type': 'application/json',
        'Origin': '/',  // Agregar el Origin aquí
        'Referer': '/'
    };

    const body = JSON.stringify({
        "Payer": "0018c000029jpBgAAI",
        "PurchaserPlan": "0SbE200000000b7KAA",
        "FirstName": nombre,
        "LastName": apellidos,
        "Birthdate": nacimiento,
        "Gender": genero,
        "Phone": tel,
        "Mobile": cel,
        "Email": email,
        "ProfessionalLicense": cedula,
        "SourceSystemIdentifier": idamah,
        "SpecialtyId": especialidad,
        "Country": pais,
        "State": estado,
        "City": ciudad,
        "Address": direccion,
        "Zipcode": cp,
        "Institution": institucion,
        "TaxId": rfc
    });

    $.ajax({
        url: apiUrl,
        type: 'POST',
        headers: headers,
        data: body,
        success: function(data) {
            console.log('Respuesta del servidor:', data);
        },
        error: function(xhr, status, error) {
            console.error('Error:', error);
        }
    });  
}


//Metodo para actualizar Doctores 


