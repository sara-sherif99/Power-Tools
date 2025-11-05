const { app, BrowserWindow, ipcMain } = require('electron');
const { spawn } = require('child_process');
const path = require('node:path');
const XLSX = require('xlsx');
const os = require('os');
const { loadConnections, saveConnections, getSelectedConnection } = require("./Tools/Connection/HandleConnections");

const createWindow = () => {
    const win = new BrowserWindow({
        webPreferences: {
            preload: path.join(__dirname, 'preload.js')
        }
    })
    win.maximize();
    win.loadFile('index.html')
}

app.whenReady().then(() => {
    createWindow()
})

function runConsoleApp(argsArray) {
    return new Promise((resolve, reject) => {
        const exePath = path.join(__dirname, 'PowerToolsConsoleApp\\bin\\Debug', 'PowerToolsConsoleApp.exe');
        const child = spawn(exePath, argsArray, { windowsHide: true });

        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (chunk) => stdout += chunk.toString());
        child.stderr.on('data', (chunk) => stderr += chunk.toString());

        child.on('error', err => reject(err));
        child.on('close', (code) => {
            try {
                resolve(stdout);
            } catch (parseErr) {
                reject(new Error('Invalid JSON from child: ' + parseErr.message + ' | raw: ' + stdout));
            }
        });
    });
}

async function testSelectedConnection(connection) {
    const result = await runConsoleApp([JSON.stringify(connection), "TryToConnect"]);
    return JSON.parse(result);
}

//#region Connection
let connections = loadConnections();

ipcMain.handle("get-connections", () => connections);

ipcMain.handle("get-selected-connection", () => {
    return getSelectedConnection(connections);
});

ipcMain.handle("add-connection", (event, conn) => {
    connections.push(conn);
    saveConnections(connections);
});

ipcMain.handle("select-connection", async (event, conn) => {
    var testConnectionResult = await testSelectedConnection(conn);
    if (testConnectionResult.success) {
        const index = connections.findIndex(c => c.id === conn.id);
        if (index !== -1) {
            const prevSelected = getSelectedConnection(connections);
            if (prevSelected) {
                delete prevSelected.selectConnection;
                connections[connections.findIndex(c => c.id === prevSelected.id)] = prevSelected;
            }
            connections[index] = { ...conn, selectConnection: true };
            saveConnections(connections);
        }
        return testConnectionResult;
    } else {
        return testConnectionResult;
    }
});

ipcMain.handle("edit-connection", (event, conn) => {
    const index = connections.findIndex(c => c.id === conn.id);
    if (index !== -1) {
        connections[index] = conn;
        saveConnections(connections);
    }
});

ipcMain.handle("remove-connection", (event, conn) => {
    connections = connections.filter(c => c.id !== conn.id);
    saveConnections(connections);
});
//#endregion

//#region ExecuteFetchXML
ipcMain.handle('executeFetchXML', async (event, [fetch]) => {
    try {
        var connection = getSelectedConnection(connections);
        if (connection) {
            const result = await runConsoleApp([JSON.stringify(connection), "ExecuteFetchXML", fetch]);
            return { success: true, result };
        }
        else {
            throw ("Select a Connection first.")
        }

    } catch (err) {
        console.error('Error running console app:', err);
        return { success: false, message: err };
    }
});
ipcMain.handle('export-to-excel', async (event, data) => {
    try {
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');

        const downloadsPath = path.join(os.homedir(), 'Downloads');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fileName = `Results_${timestamp}.xlsx`;
        const filePath = path.join(downloadsPath, fileName);

        XLSX.writeFile(workbook, filePath);
        return filePath;
    } catch (err) {
        console.error('Error exporting file:', err);
        return null;
    }
});
//#endregion