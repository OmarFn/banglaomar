const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('banglaOmar', {
  saveFile: (t) => ipcRenderer.invoke('save-file', t),
  openFile: () => ipcRenderer.invoke('open-file'),
  openVoice: () => ipcRenderer.invoke('open-voice'),
  overlayClose: () => ipcRenderer.invoke('overlay-close'),
  overlayInsert: (t) => ipcRenderer.invoke('overlay-insert', t),
  onOverlayShow: (cb) => ipcRenderer.on('overlay-show', (e, m) => cb(m))
});
