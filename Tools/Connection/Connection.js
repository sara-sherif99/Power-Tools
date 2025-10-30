const listEl = document.getElementById("connection-list");
const formEl = document.getElementById("new-connection-form");
const addBtn = document.getElementById("add-connection-btn");
const saveBtn = document.getElementById("save-connection-btn");
const cancelBtn = document.getElementById("cancel-btn");
const connectionIdEl = document.getElementById("connectiondid");
const displaynameEl = document.getElementById("displayname");
const urlEl = document.getElementById("url");
const usernameEl = document.getElementById("username");
const passwordEl = document.getElementById("password");

var editedConnectionid;

async function renderConnections() {
    var connections = await window.api.getConnections();

    listEl.innerHTML = "";
    connections.forEach(async (conn) => {
        const div = document.createElement("div");
        div.className = "connection-item";

        var selectedConn = await window.api.getSelectedConnection();
        const isSelected = conn.id === selectedConn?.id;

        if (isSelected) {
            div.classList.add("selected");
        }

        div.innerHTML = `
        <div><span>${conn.displayname}</span><div>
        <div class="actions">
        ${isSelected
                ? ``
                : `<button class="selectBtn" onclick="selectConnection('${conn.id}')">Select</button>`
            }
        <button onclick="editConnection('${conn.id}')">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" 
        stroke="#0078d7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" 
        style="vertical-align: middle;">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
        </button>
        <button onclick="removeConnection('${conn.id}')">
        <svg xmlns="http://www.w3.org/2000/svg" height="18" viewBox="0 0 24 24" width="18" fill="#d9534f">
        <path d="M3 6h18v2H3V6zm2 3h14l-1.5 12.5h-11L5 9zm3-5h8v2H8V4z"/>
        </svg>
        </button>
        <div>
        `;

        listEl.appendChild(div);
    });
}

(async () => {
    renderConnections();
})();

addBtn.addEventListener("click", () => {
    formEl.classList.remove("hidden");
    addBtn.classList.add("hidden");
});

cancelBtn.addEventListener("click", () => {
    formEl.classList.add("hidden");
    addBtn.classList.remove("hidden");
});

saveBtn.addEventListener("click", async () => {
    if (editedConnectionid) {

        await window.api.editConnection(
            {
                id: editedConnectionid.id,
                ...getConnectionFromInputs(),
                ...(editedConnectionid.selectConnection ? { selectConnection: editedConnectionid.selectConnection } : {})
            });
        editedConnectionid = null;
    }
    else {
        const id = Date.now().toString();
        await window.api.addConnection({ id, ...getConnectionFromInputs() });
    }
    renderConnections();
    formEl.classList.add("hidden");
    addBtn.classList.remove("hidden");
    displaynameEl.value = null;
    urlEl.value = null;
    usernameEl.value = null;
    passwordEl.value = null;
});

async function selectConnection(id) {
    var connection = await getConnectionById(id);
    if (connection) {
        await window.api.selectConnection(connection);
        renderConnections();
    }
}

async function editConnection(id) {
    formEl.classList.remove("hidden");
    addBtn.classList.add("hidden");

    var connection = await getConnectionById(id);
    if (connection) {
        document.getElementById("new-connection-form").classList.remove("hidden");
        document.getElementById("displayname").value = connection.displayname;
        document.getElementById("url").value = connection.url;
        document.getElementById("username").value = connection.username;
        document.getElementById("password").value = "**";
    }

    editedConnectionid = connection;
}

async function removeConnection(id) {
    var connection = await getConnectionById(id);
    await window.api.removeConnection(connection);
    if (connection) {
        renderConnections();
    }
}

document.getElementById("back-btn").addEventListener('click', () => {
    window.location.href = '../../index.html';
});

//#region Helper Function
function getConnectionFromInputs() {
    var displayname = displaynameEl.value;
    var url = urlEl.value;
    var username = usernameEl.value;
    var password = passwordEl.value;

    return { displayname, url, username, password };
}

async function getConnectionById(id) {
    var connections = await window.api.getConnections();
    return connections.find(c => c.id === id);
}
//#endregion