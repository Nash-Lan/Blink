const { app, BrowserWindow, dialog, Menu, net, protocol, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { origin, isAppUrl, resolveContent } = require('./content.cjs');

protocol.registerSchemesAsPrivileged([
  { scheme: 'blink', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

app.setName('Blink');
if (!app.isPackaged) {
  const testProfile = process.argv.find((argument) => argument.startsWith('--blink-test-profile='));
  if (testProfile) app.setPath('userData', testProfile.slice('--blink-test-profile='.length));
}

let mainWindow;
const hasLock = app.requestSingleInstanceLock();
if (!hasLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow?.isMinimized()) mainWindow.restore();
    mainWindow?.show();
    mainWindow?.focus();
  });

  app.whenReady().then(async () => {
    app.setAppUserModelId('com.nashlan.blink');
    Menu.setApplicationMenu(null);
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    const root = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(app.getAppPath(), '..', 'dist');
    protocol.handle('blink', async (request) => {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
      const file = await resolveContent(root, request.url);
      if (!file) return new Response('Not found', { status: 404 });
      const response = await net.fetch(pathToFileURL(file).href);
      const headers = new Headers(response.headers);
      headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' http://127.0.0.1:* http://localhost:* https:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-src 'none'");
      return new Response(response.body, { status: response.status, headers });
    });

    mainWindow = new BrowserWindow({
      title: 'Blink',
      width: 1180,
      height: 820,
      minWidth: 760,
      minHeight: 600,
      backgroundColor: '#F5F5F7',
      icon: app.isPackaged ? path.join(process.resourcesPath, 'icon.png') : path.join(app.getAppPath(), '..', 'assets', 'icon.png'),
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        backgroundThrottling: false,
      },
    });
    mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    mainWindow.webContents.on('will-navigate', (event, url) => {
      if (!isAppUrl(url)) event.preventDefault();
    });
    mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());
    mainWindow.once('ready-to-show', () => mainWindow.show());
    await mainWindow.loadURL(`${origin}/`);
  }).catch((error) => {
    dialog.showErrorBox('Blink could not start', error.message);
    app.quit();
  });
}

app.on('window-all-closed', () => app.quit());
