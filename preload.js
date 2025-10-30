const { contextBridge , ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('versions', {
  node: () => process.versions.node,
  chrome: () => process.versions.chrome,
  electron: () => process.versions.electron,
  // send: (channel, data) => ipcRenderer.send(channel, data),
  // invoke: (channel, data) => ipcRenderer.invoke(channel, data),
  // receive: (channel, func) => ipcRenderer.on(channel, (event, ...args) => func(...args))
})

contextBridge.exposeInMainWorld('api', {
  //Connection
  getConnections: () => ipcRenderer.invoke("get-connections"),
  getSelectedConnection: () => ipcRenderer.invoke("get-selected-connection"),
  addConnection: (connection) => ipcRenderer.invoke("add-connection", connection),
  selectConnection: (connection) => ipcRenderer.invoke("select-connection", connection),
  editConnection: (connection) => ipcRenderer.invoke("edit-connection", connection),
  removeConnection: (connection) => ipcRenderer.invoke("remove-connection", connection),
  executeFetchXML: (fetch) => ipcRenderer.invoke('executeFetchXML', [fetch]),
  exportToExcel: (data) =>  ipcRenderer.invoke('export-to-excel', data)
});