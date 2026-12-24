// دژبان — لانچر دسکتاپ ویندوز
// Dezhban Windows desktop launcher: serves the self-contained build over a
// loopback-only HTTP server and displays it in an Electron window.
// The game itself is dist/dezhban.html (single-file esbuild bundle).
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'dist');
const ENTRY = '/dezhban.html';
const SMOKE = process.env.DZH_SMOKE === '1';
const APP_VERSION = require('./package.json').version;

if (SMOKE) {
  // CI-only flags (GPU-less container); players' real machines never get these.
  // NOTE: exactly this set is proven to boot the game — do not add more switches here.
  app.commandLine.appendSwitch('no-sandbox');
  app.commandLine.appendSwitch('use-gl', 'swiftshader'); // software WebGL
  app.commandLine.appendSwitch('enable-unsafe-swiftshader');
  app.commandLine.appendSwitch('disable-gpu');
}

let win = null;
let baseUrl = '';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.wasm': 'application/wasm',
};

function startServer() {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      try {
        const u = new URL(req.url, 'http://127.0.0.1');
        let p = decodeURIComponent(u.pathname);
        if (p === '/') p = ENTRY;
        const file = path.normalize(path.join(ROOT, p));
        if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
          res.writeHead(403); res.end('forbidden'); return;
        }
        fs.readFile(file, (err, data) => {
          if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 — not found: ' + p);
            return;
          }
          const ext = path.extname(file).toLowerCase();
          res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
          res.end(data);
        });
      } catch (e) {
        res.writeHead(500); res.end(String(e && e.message || e));
      }
    });
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => resolve(srv.address().port));
  });
}

function createWindow(port) {
  baseUrl = 'http://127.0.0.1:' + port;
  const icoPath = path.join(__dirname, 'build', 'icon.ico');
  win = new BrowserWindow({
    width: 1440,
    height: 860,
    minWidth: 1024,
    minHeight: 600,
    backgroundColor: '#0b0e14',
    title: 'Dezhban — دژبان',
    icon: fs.existsSync(icoPath) ? icoPath : undefined, // falls back to the exe's embedded icon
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });

  // keep the player inside the local game; any external target opens in the system browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(baseUrl)) return { action: 'allow' };
    shell.openExternal(url); return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (ev, url) => {
    if (!url.startsWith(baseUrl)) { ev.preventDefault(); shell.openExternal(url); }
  });

  let consoleErrors = 0;
  win.webContents.on('console-message', (...args) => {
    // Electron legacy: (event, level, message, line, sourceId) — newer: (details)
    const d = args.find(x => x && typeof x === 'object' && 'message' in x);
    const level = d ? d.level : args[1];
    const msg = d ? d.message : args[2];
    if (msg && (msg.includes('Electron Security Warning') || msg.includes('GL Driver Message'))) return; // dev/CI noise
    const isError = d ? String(level) === 'error' : Number(level) === 3;
    if (msg) console.log('[page] ' + msg);
    if (isError) consoleErrors++;
  });
  win.webContents.on('render-process-gone', (_ev, details) => {
    console.error('RENDER_GONE ' + details.reason);
    if (SMOKE) app.exit(3);
  });
  win.webContents.on('did-finish-load', () => {
    win.show();
    console.log('DZH_LOADED v' + APP_VERSION + ' title=' + win.webContents.getTitle());
    if (SMOKE) {
      // give the world time to stream, then report; any page console error fails the gate
      setTimeout(() => {
        const ok = consoleErrors === 0;
        console.log(ok ? 'SMOKE_OK console_errors=0' : 'SMOKE_FAIL console_errors=' + consoleErrors);
        app.exit(ok ? 0 : 3);
      }, 6000);
    }
  });

  win.loadURL(baseUrl + ENTRY);
}

function buildMenu() {
  const template = [
    {
      label: 'بازی',
      submenu: [
        { label: 'بارگذاری مجدد', accelerator: 'CmdOrCtrl+R', click: () => win && win.loadURL(baseUrl + ENTRY) },
        { label: 'دنیای آرادا (قاره)', accelerator: 'CmdOrCtrl+Shift+A', click: () => win && win.loadURL(baseUrl + ENTRY + '?world=arda') },
        { label: 'ابزار توسعه', accelerator: 'F12', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'خروج', accelerator: 'CmdOrCtrl+Q', role: 'quit' },
      ],
    },
    {
      label: 'نما',
      submenu: [
        { label: 'تمام‌صفحه', accelerator: 'F11', role: 'togglefullscreen' },
        { label: 'بزرگ‌نمایی بیشتر', role: 'zoomIn' },
        { label: 'بزرگ‌نمایی کمتر', role: 'zoomOut' },
        { label: 'بازنشانی بزرگ‌نمایی', role: 'resetZoom' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(async () => {
    try {
      const port = await startServer();
      buildMenu();
      createWindow(port);
    } catch (e) {
      dialog.showErrorBox('Dezhban — دژبان', 'خطا در راه‌اندازی سرور محلی:\n' + (e && e.message || e));
      app.exit(1);
    }
  });
  if (SMOKE) setTimeout(() => { console.error('SMOKE_TIMEOUT'); app.exit(2); }, 30000);
  app.on('window-all-closed', () => app.quit());
}
