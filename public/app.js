// small helpers for the mockup, replace with real client code later
function showModal() {
    document.getElementById('assignModal').style.display = 'block';
}

function hideModal() {
    document.getElementById('assignModal').style.display = 'none';
}

function toggleStaff() {
    // show the password box only for staff
    let isStaff = document.getElementById('typeStaff').checked;
    document.getElementById('staffPassword').style.display = isStaff ? 'flex' : 'none';
}
