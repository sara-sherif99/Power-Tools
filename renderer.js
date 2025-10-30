(async () => {
    var connectBtn = document.getElementById('Connect');
    if (await window.api.getSelectedConnection()){
        connectBtn.classList.add("selected");
        connectBtn.innerText = "Connected";
    }
    else{
        connectBtn.classList.remove("selected");
        connectBtn.innerText = "Connect";
    }
})();

document.getElementById('Connect').addEventListener('click', () => {
    window.location.href = 'Tools/Connection/Connection.html';
});
document.getElementById('ExecuteFetchXML').addEventListener('click', () => {
    window.location.href = 'Tools/ExecuteFetchXML/ExecuteFetchXML.html';
});