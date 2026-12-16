// Lector desktop. The window shows the live web version from GitHub Pages, so every
// update to the app appears on the next launch with nothing to download. Without
// internet it falls back to the copy bundled in app/. The program itself (this
// window) updates from GitHub Releases through electron-updater.
const { app, BrowserWindow, shell, Menu, net } = require('electron');
const path = require('path');

const ONLINE = 'https://tomas217chriastel-cyber.github.io/Lector/';
const LOCAL = path.join(__dirname, 'app', 'index.html');

const online = () => new Promise((res) => {
  if (!net.isOnline()) return res(false);
  const req = net.request({ url: ONLINE, method: 'HEAD' });
  const timer = setTimeout(() => { req.abort(); res(false); }, 4000);
  req.on('response', (r) => { clearTimeout(timer); res(r.statusCode < 400); });
  req.on('error', () => { clearTimeout(timer); res(false); });
  req.end();
});

async function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 380, minHeight: 600,
    backgroundColor: '#0b0b0c', title: 'Lector', show: false,
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  win.once('ready-to-show', () => win.show());
  const inApp = (url) => url.startsWith(ONLINE) || url.startsWith('file:');
  // Outside links (YouTube…) open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!inApp(url)) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('did-fail-load', (_e, code, _d, url, main) => { if (main && code !== -3 && url.startsWith(ONLINE)) win.loadFile(LOCAL); });
  if (await online()) win.loadURL(ONLINE); else win.loadFile(LOCAL);
}

function autoUpdate() {
  if (!app.isPackaged) return;
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.checkForUpdatesAndNotify().catch(() => {}); // downloads in the background, installs on quit
  } catch { /* updater not available */ }
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => {
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
    createWindow();
    autoUpdate();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
