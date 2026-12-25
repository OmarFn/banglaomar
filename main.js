const { app, BrowserWindow, ipcMain, dialog, session, Menu } = require('electron');
const fs = require('fs');
const path = require('path');

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1100, height: 780, minWidth: 760, minHeight: 560,
    title: 'BanglaOmar — বাংলা টাইপিং',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
}

app.whenReady().then(() => {
  // Allow microphone for voice typing
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    cb(permission === 'media' || permission === 'microphone');
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('save-file', async (e, text) => {
  const r = await dialog.showSaveDialog(win, {
    title: 'Save Bangla text',
    defaultPath: 'banglaomar.txt',
    filters: [{ name: 'Text', extensions: ['txt'] }]
  });
  if (r.canceled || !r.filePath) return null;
  fs.writeFileSync(r.filePath, text, 'utf8');
  return r.filePath;
});
ipcMain.handle('open-file', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Open text file',
    filters: [{ name: 'Text', extensions: ['txt'] }],
    properties: ['openFile']
  });
  if (r.canceled || !r.filePaths.length) return null;
  return fs.readFileSync(r.filePaths[0], 'utf8');
});
