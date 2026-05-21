const { app, BrowserWindow, Tray, Menu, screen, nativeImage, ipcMain } = require('electron');
const path = require('path');

let mainWindow;
let tray;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  
  mainWindow = new BrowserWindow({
    width: 300,
    height: 85,
    x: width - 370,
    y: height - 150,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
  
  // Expose an IPC channel to resize window based on expanded/compact state
  ipcMain.on('resize-window', (event, { width, height }) => {
    const currentBounds = mainWindow.getBounds();
    const display = screen.getDisplayMatching(currentBounds);
    const workArea = display.workArea;

    // Calculate center of current window
    const winCenterX = currentBounds.x + (currentBounds.width / 2);
    const winCenterY = currentBounds.y + (currentBounds.height / 2);

    // Calculate center of the display
    const displayCenterX = workArea.x + (workArea.width / 2);
    const displayCenterY = workArea.y + (workArea.height / 2);

    let newX = currentBounds.x;
    let newY = currentBounds.y;

    // If window is on the right half, keep the right edge fixed
    if (winCenterX > displayCenterX) {
      newX = currentBounds.x - (width - currentBounds.width);
    }

    // If window is on the bottom half, keep the bottom edge fixed
    if (winCenterY > displayCenterY) {
      newY = currentBounds.y - (height - currentBounds.height);
    }

    // Failsafe: Ensure it absolutely stays within the work area
    if (newX < workArea.x) newX = workArea.x;
    if (newY < workArea.y) newY = workArea.y;
    if (newX + width > workArea.x + workArea.width) newX = workArea.x + workArea.width - width;
    if (newY + height > workArea.y + workArea.height) newY = workArea.y + workArea.height - height;

    mainWindow.setBounds({ x: Math.round(newX), y: Math.round(newY), width, height });
  });

  ipcMain.on('close-app', () => {
    app.isQuitting = true;
    app.quit();
  });
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'icon.png'));
  tray = new Tray(icon);
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show Widget', click: () => mainWindow.show() },
    { label: 'Hide Widget', click: () => mainWindow.hide() },
    { type: 'separator' },
    { label: 'Quit', click: () => {
      app.isQuitting = true;
      app.quit();
    }}
  ]);
  tray.setToolTip('CricFloat Widget');
  tray.setContextMenu(contextMenu);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
