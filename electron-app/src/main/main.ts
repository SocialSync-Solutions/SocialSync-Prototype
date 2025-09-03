import { app, BrowserWindow, ipcMain, Menu, shell } from 'electron';
import path from 'path';
import Store from 'electron-store';

const store = new Store();

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;

const isDevelopment = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');

function createSplashWindow(): void {
  splashWindow = new BrowserWindow({
    width: 400,
    height: 300,
    frame: false,
    alwaysOnTop: true,
    transparent: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  if (isDevelopment) {
    splashWindow.loadURL('http://localhost:5173/splash.html');
  } else {
    splashWindow.loadFile(path.join(__dirname, '../renderer/splash.html'));
  }
}

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    show: false,
    backgroundColor: '#71B89A',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true // Always enable web security for safety
    }
  });

  if (isDevelopment) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    if (splashWindow) {
      setTimeout(() => {
        splashWindow?.close();
        splashWindow = null;
        mainWindow?.show();
      }, 1500);
    } else {
      mainWindow?.show();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  setupApplicationMenu();
}

function setupApplicationMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'SocialSync',
      submenu: [
        {
          label: 'About SocialSync',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('navigate', '/about');
            }
          }
        },
        { type: 'separator' },
        { role: 'services', submenu: [] },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'close' },
        { role: 'zoom' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Documentation',
          click: async () => {
            await shell.openExternal('https://github.com/ali-zargari/SocialSync');
          }
        },
        {
          label: 'Report Issue',
          click: async () => {
            await shell.openExternal('https://github.com/ali-zargari/SocialSync/issues');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// IPC Handlers for communication with renderer
ipcMain.handle('store-get', async (_, key: string) => {
  return store.get(key);
});

ipcMain.handle('store-set', async (_, key: string, value: any) => {
  store.set(key, value);
});

ipcMain.handle('store-delete', async (_, key: string) => {
  store.delete(key);
});

ipcMain.handle('store-clear', async () => {
  store.clear();
});

// Camera permission handler
ipcMain.handle('request-camera-permission', async () => {
  if (process.platform === 'darwin') {
    const { systemPreferences } = require('electron');
    const status = systemPreferences.getMediaAccessStatus('camera');
    
    if (status === 'not-determined') {
      const granted = await systemPreferences.askForMediaAccess('camera');
      return granted;
    }
    
    return status === 'granted';
  }
  
  return true;
});

// Backend API proxy to avoid CORS issues
ipcMain.handle('api-request', async (_, options: {
  url: string;
  method: string;
  data?: any;
  headers?: Record<string, string>;
}) => {
  const { net } = require('electron');
  
  return new Promise((resolve, reject) => {
    const request = net.request({
      method: options.method,
      url: `http://127.0.0.1:8081${options.url}`,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    let responseData = '';

    request.on('response', (response: Electron.IncomingMessage) => {
      response.on('data', (chunk: Buffer) => {
        responseData += chunk.toString();
      });

      response.on('end', () => {
        try {
          const data = JSON.parse(responseData);
          resolve({
            status: response.statusCode,
            data
          });
        } catch (error) {
          resolve({
            status: response.statusCode,
            data: responseData
          });
        }
      });
    });

    request.on('error', (error: Error) => {
      reject(error);
    });

    if (options.data) {
      request.write(JSON.stringify(options.data));
    }

    request.end();
  });
});

// App event handlers
app.whenReady().then(() => {
  createSplashWindow();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent new window creation
app.on('web-contents-created', (_, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
});