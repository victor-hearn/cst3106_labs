let user = {
    name: '',
    gender: '',
    identifier: '',
    staff: false,
    visit: {
        wait: '',
        status: '',
        arrival: '',
        room: 0,
        dr: ''
    }
};

// small helpers for the mockup, replace with real client code later
function showModal() {
    document.getElementById('assignModal').style.display = 'block';
}

function hideModal() {
    document.getElementById('assignModal').style.display = 'none';
}

function toggleStaff() {
    // show the password box only for staff
    let isStaff = $('#typeStaff').is(':checked');
    document.getElementById('staffPassword').style.display = isStaff ? 'flex' : 'none';
}

async function signIn() {
    let name = $('#name').val().trim();
    let identifier = $('#identifier').val().trim();
    let password = $('#password').val().trim();

    if (name && identifier && ($('#typeStaff').is(':checked') ? password : true)) {
        payload = {
            name: name,
            identifier: identifier,
            password: password,
            type: $('#typeStaff').is(':checked') ? 'STAFF' : 'PATIENT'
        }
        let response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });
        let data = await response.json();
        
        

        if (!response.ok) {
            errorBox.textContent = data.error; // 400 or 401 message from the server
            return;
        }

        sessionStorage.setItem('user', JSON.stringify(data));
        window.location.href = data.user_type === 'STAFF' ? 'admin.html' : 'patient.html';
    }
}

function formatMinutes(minutes) {
    let hours = Math.floor(minutes / 60);
    minutes -= hours * 60;
    return hours + "h " + minutes + "m";
}