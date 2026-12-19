// Lector for Windows, run the Multiflow way: one window around the app's own files on
// this PC. A tiny server inside this process serves the built app on 127.0.0.1 only,
// so nothing opens in a browser and nothing needs the internet. Closing the window
// keeps Lector in the tray; the tray menu has Update, Start with Windows and Quit.
//
// From the project folder (Lector.vbs) it serves ../dist; the installed version
// serves the copy in app/ and updates itself from GitHub Releases.
const { app, BrowserWindow, Tray, Menu, shell, nativeImage, session, dialog } = require('electron');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.LECTOR_PORT) || 5318; // fixed, so saved progress stays with the same address
const BASE = `http://127.0.0.1:${PORT}/`;
const ROOT = path.join(__dirname, '..'); // the project folder when run from source
const ICON = path.join(__dirname, fs.existsSync(path.join(__dirname, 'icon.ico')) ? 'icon.ico' : 'icon.png');
const SOURCE = !app.isPackaged;
const WEB = () => (SOURCE && fs.existsSync(path.join(ROOT, 'dist', 'index.html')) ? path.join(ROOT, 'dist') : path.join(__dirname, 'app'));

let win = null, tray = null, server = null, quitting = false, updating = false;

// ---------- local server: static files, this PC only ----------
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8', '.cmd': 'application/octet-stream'
};
function startServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      // refuse other sites that try to reach this port through the browser (DNS rebinding)
      if (req.headers.host !== `127.0.0.1:${PORT}` && req.headers.host !== `localhost:${PORT}`) { res.writeHead(403); return res.end(); }
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
      const root = WEB();
      let rel;
      try { rel = decodeURIComponent(new URL(req.url, BASE).pathname); } catch { res.writeHead(400); return res.end(); }
      let file = path.normalize(path.join(root, rel));
      if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
      if (rel.endsWith('/')) file = path.join(file, 'index.html');
      if (path.basename(file) === 'sw.js') { res.writeHead(404); return res.end(); } // no service worker on this copy
      fs.stat(file, (err, st) => {
        if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, {
          'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
          'Content-Length': st.size,
          // hashed assets never change; the page itself is always re-read so updates show at once
          'Cache-Control': /[\\/]assets[\\/]/.test(file) ? 'max-age=31536000, immutable' : 'no-cache',
          'X-Content-Type-Options': 'nosniff'
        });
        if (req.method === 'HEAD') return res.end();
        fs.createReadStream(file).pipe(res);
      });
    });
    server.once('error', reject);
    server.listen(PORT, '127.0.0.1', resolve);
  });
}

// ---------- window ----------
const inside = (u) => u.startsWith(BASE);
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 380, minHeight: 560, show: false, title: 'Lector',
    backgroundColor: '#0b0b0c', icon: ICON, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true }
  });
  win.removeMenu();
  win.once('ready-to-show', () => { if (!process.argv.includes('--hidden')) win.show(); });
  // outside links (YouTube, docs…) open in the normal browser, everything else stays here
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!inside(url)) { e.preventDefault(); if (/^https?:\/\//i.test(url)) shell.openExternal(url); } });
  win.on('close', (e) => { if (!quitting) { e.preventDefault(); win.hide(); } });
  win.loadURL(BASE);
}
function show() { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); }

// ---------- update (from the project folder): git pull, install, build ----------
function run(cmd, cwd) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, { cwd, shell: true, windowsHide: true });
    let out = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('error', reject);
    p.on('exit', (code) => (code === 0 ? resolve(out) : reject(new Error(out.trim().split('\n').slice(-6).join('\n') || 'exit ' + code))));
  });
}
async function update() {
  if (updating) return;
  if (!SOURCE) { autoUpdate(true); return; }
  updating = true; makeTray();
  try {
    const before = (await run('git rev-parse HEAD', ROOT)).trim();
    await run('git pull --ff-only', ROOT);
    const after = (await run('git rev-parse HEAD', ROOT)).trim();
    const built = fs.existsSync(path.join(ROOT, 'dist', 'index.html'));
    if (before !== after || !built) {
      await run('npm install --no-audit --no-fund', ROOT);
      await run('npm run build', ROOT);
      if (win) win.reload();
      tray.displayBalloon?.({ title: 'Lector', content: 'Updated to the newest version.', iconType: 'info' });
    } else {
      tray.displayBalloon?.({ title: 'Lector', content: 'Already up to date.', iconType: 'info' });
    }
  } catch (e) {
    dialog.showMessageBox({ type: 'warning', title: 'Lector', message: 'Could not update Lector.', detail: String(e.message || e) });
  } finally { updating = false; makeTray(); }
}

function autoUpdate(manual) {
  if (SOURCE) return;
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.checkForUpdatesAndNotify().catch(() => {}); // downloads in the background, installs on quit
  } catch { if (manual) dialog.showMessageBox({ message: 'Updates are not available in this copy.' }); }
}

// ---------- tray ----------
function makeTray() {
  if (!tray) {
    tray = new Tray(nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 }));
    tray.setToolTip('Lector');
    tray.on('click', show);
  }
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Lector', click: show },
    { label: 'Reload', click: () => win && win.reload() },
    { label: updating ? 'Updating…' : 'Update', enabled: !updating, click: update },
    { type: 'separator' },
    { label: 'Start with Windows', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin, click: (m) => app.setLoginItemSettings({ openAtLogin: m.checked, args: SOURCE ? [path.join(__dirname), '--hidden'] : ['--hidden'] }) },
    { label: 'Quit', click: () => { quitting = true; app.quit(); } }
  ]));
}

// ---------- start ----------
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => show());
  app.setAppUserModelId('Lector');
  app.whenReady().then(async () => {
    // only what Lector uses: notifications, clipboard and fullscreen
    session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(['notifications', 'clipboard-sanitized-write', 'fullscreen'].includes(perm)));
    try { await startServer(); }
    catch (e) {
      dialog.showErrorBox('Lector', `Port ${PORT} is busy (${e.code || e.message}). Close the program that uses it, or set LECTOR_PORT.`);
      app.quit(); return;
    }
    if (!fs.existsSync(path.join(WEB(), 'index.html'))) {
      dialog.showErrorBox('Lector', 'The app is not built yet. Run "Setup Lector.cmd" in the Lector folder once.');
      app.quit(); return;
    }
    createWindow();
    makeTray();
    autoUpdate(false);
  });
  app.on('before-quit', () => { quitting = true; if (server) server.close(); });
  app.on('window-all-closed', (e) => e.preventDefault());
}
