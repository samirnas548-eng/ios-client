const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

function getDataFilePath() {
  return path.join(app.getPath('userData'), 'desktop-data.json');
}

function readSavedData() {
  const filePath = getDataFilePath();
  try {
    if (!fs.existsSync(filePath)) return {};
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return {};
  }
}

function writeSavedData(data) {
  const filePath = getDataFilePath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function createWindow() {
  const saved = readSavedData();
  const bounds = saved.windowBounds || { width: 1280, height: 720 };

  const win = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Strip X-Frame-Options and CSP headers so embedded pages can load inside windows
  win.webContents.session.webRequest.onHeadersReceived(
    { urls: ['*://*/*'] },
    (details, callback) => {
      const headers = details.responseHeaders || {};
      for (const key of Object.keys(headers)) {
        const lower = key.toLowerCase();
        if (lower === 'x-frame-options' || lower === 'content-security-policy') {
          delete headers[key];
        }
      }
      callback({ cancel: false, responseHeaders: headers });
    }
  );

  const saveBounds = () => {
    if (win.isDestroyed()) return;
    const current = readSavedData();
    current.windowBounds = win.getBounds();
    writeSavedData(current);
  };

  win.on('resize', saveBounds);
  win.on('move', saveBounds);

  win.loadFile('index.html');
}

ipcMain.handle('desktop-data:load', () => readSavedData());

ipcMain.handle('desktop-data:save', (_event, partialData) => {
  const current = readSavedData();
  const merged = { ...current, ...(partialData || {}) };
  writeSavedData(merged);
  return merged;
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
