const { app, BrowserWindow, ipcMain, dialog, session, Menu, shell, globalShortcut, Tray, clipboard, screen } = require('electron');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

let win, overlay, tray, mode = 'bn';
const VOICE_URL = 'https://omarfn.github.io/banglaomar/voice.html';
const startMinimized = process.argv.includes('--minimized');

function createWindow() {
  win = new BrowserWindow({
    width: 1100, height: 780, minWidth: 760, minHeight: 560,
    title: 'BanglaOmar — বাংলা টাইপিং', show: !startMinimized,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
  win.on('close', (e) => { if (!app.isQuitting) { e.preventDefault(); win.hide(); } });
}
function createOverlay() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  overlay = new BrowserWindow({
    width: 680, height: 210, x: Math.round((width - 680) / 2), y: height - 240,
    frame: false, transparent: true, alwaysOnTop: true, skipTaskbar: true, show: false,
    resizable: false, hasShadow: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  overlay.loadFile('overlay.html');
  overlay.on('blur', () => overlay.hide());
}
function showOverlay(m) {
  if (m) mode = m;
  if (!overlay) createOverlay();
  overlay.show(); overlay.focus();
  overlay.webContents.send('overlay-show', mode);
}
function toggleMode() { mode = mode === 'bn' ? 'en' : 'bn'; showOverlay(mode); }

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => cb(permission === 'media' || permission === 'microphone'));
  createWindow(); createOverlay();
  // Tray
  try {
    tray = new Tray(path.join(__dirname, 'build', 'icon.png'));
    tray.setToolTip('BanglaOmar — F2 বাংলা/English, F8 Voice');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'বাংলা/English Overlay (F2)', click: toggleMode },
      { label: 'English Overlay', click: () => showOverlay('en') },
      { label: '🎤 Voice Typing (F8)', click: () => { showOverlay(mode); shell.openExternal(VOICE_URL); } },
      { label: 'BanglaOmar খুলুন', click: () => { win.show(); win.focus(); } },
      { label: 'Windows চালু হলে শুরু (minimized)', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
        click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked, args: ['--minimized'] }) },
      { type: 'separator' },
      { label: 'বন্ধ করুন', click: () => { app.isQuitting = true; app.quit(); } }
    ]));
    tray.on('click', () => showOverlay(mode));
  } catch (e) { console.error('tray', e); }
  // Global hotkeys, system-wide: F2 = Bangla/English toggle, F8 = voice.
  // Ctrl+Shift+B/V kept as backup if another app already owns F2/F8.
  const voiceHotkey = () => { showOverlay(mode); shell.openExternal(VOICE_URL); };
  const hotkeys = [['F2', toggleMode], ['F8', voiceHotkey],
                   ['Control+Shift+B', toggleMode], ['Control+Shift+V', voiceHotkey]];
  for (const [key, fn] of hotkeys) {
    if (!globalShortcut.register(key, fn)) console.error('hotkey unavailable:', key);
  }
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { /* tray app stays running */ });

ipcMain.handle('overlay-close', () => { if (overlay) overlay.hide(); });
ipcMain.handle('overlay-insert', async (e, text) => {
  if (!text) { if (overlay) overlay.hide(); return false; }
  const old = clipboard.readText();
  clipboard.writeText(text);
  if (overlay) overlay.hide();
  // Wait for focus to return to previous app, then paste
  await new Promise(r => setTimeout(r, 350));
  if (process.platform === 'win32') {
    exec('powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait(\'^v\')"',
      () => setTimeout(() => { if (old) clipboard.writeText(old); }, 600));
  }
  return true;
});
ipcMain.handle('save-file', async (e, text) => {
  const r = await dialog.showSaveDialog(win, { title: 'Save Bangla text', defaultPath: 'banglaomar.txt', filters: [{ name: 'Text', extensions: ['txt'] }] });
  if (r.canceled || !r.filePath) return null;
  fs.writeFileSync(r.filePath, text, 'utf8'); return r.filePath;
});
ipcMain.handle('open-voice', async () => { await shell.openExternal(VOICE_URL); return VOICE_URL; });
ipcMain.handle('open-file', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Open text file', filters: [{ name: 'Text', extensions: ['txt'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths.length) return null;
  return fs.readFileSync(r.filePaths[0], 'utf8');
});
