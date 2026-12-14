

function loadPatientPage() {
    const user = JSON.parse(sessionStorage.getItem('user'));

    console.log(user);

    $('#welcome_msg').html('Hi, ' + user.name);

    $('#waitTime').html(formatMinutes(user.visit.approximate_time));

    $('#visitStatus').html(user.visit.status);

    $("#arrival").html(new Date(user.visit.arrival_time).toLocaleTimeString());

    $('#position').html(user.visit.position);

    $('#room').html(user.visit.room_id || "not assigned yet");

    $('#doctor').html(user.visit.doctor_name || 'not assigned yet');

    $('#lastUpdated').html('Updated ' + new Date().toLocaleTimeString());

}

function loadWelcomeMsg(name) {
    $('#welcome_msg').html('alskjdlkasjd');
}

function formatMinutes(minutes) {
    let hours = Math.floor(minutes / 60);
    minutes -= hours * 60;
    return (hours ? hours + " hour(s) " : '') + minutes + " min";
}