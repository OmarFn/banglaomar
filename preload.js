const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('banglaOmar', {
  saveFile: (text) => ipcRenderer.invoke('save-file', text),
  openFile: () => ipcRenderer.invoke('open-file')
});
