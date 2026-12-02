const { app, BrowserWindow, Menu, shell } = require('electron')
const path = require('path')

const isDevFlag = process.argv.includes('--dev')
const isSmokeTest = process.argv.includes('--smoke-test')
const DEV_SERVER_URL =
  process.env.VITE_DEV_SERVER_URL || (isDevFlag ? 'http://localhost:5173' : '')

// Prevent multiple instances of the desktop app
const gotTheLock = app.requestSingleInstanceLock()

/** @type {BrowserWindow | null} */
let mainWindow = null

function getAppIconPath() {
  if (app.isPackaged) {
    return path.join(__dirname, '../dist/Emblem_of_Sri_Lanka.ico')
  }
  return path.join(__dirname, '../public/Emblem_of_Sri_Lanka.ico')
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    title: 'Homagama Pradeshiya Sabha Staff Portal',
    icon: getAppIconPath(),
    backgroundColor: '#f9fafb',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  // Remove the default application menu bar for a clean desktop look
  Menu.setApplicationMenu(null)

  mainWindow.once('ready-to-show', () => {
    if (!isSmokeTest) {
      mainWindow?.show()
    }
  })

  if (isSmokeTest) {
    mainWindow.webContents.on('did-fail-load', (_event, code, desc) => {
      console.error(`SMOKE_TEST_FAIL: did-fail-load ${code} ${desc}`)
      app.exit(1)
    })
    mainWindow.webContents.once('did-finish-load', async () => {
      try {
        await new Promise((r) => setTimeout(r, 800))
        const result = await mainWindow.webContents.executeJavaScript(`({
          url: window.location.href,
          isElectron: Boolean(window.electronAPI && window.electronAPI.isElectron),
          rootHtmlLength: document.getElementById('root') ? document.getElementById('root').innerHTML.length : 0,
          title: document.title
        })`)
        console.log('SMOKE_TEST_RESULT:', JSON.stringify(result))
        if (!result.isElectron || result.rootHtmlLength === 0) {
          app.exit(1)
          return
        }
        app.exit(0)
      } catch (err) {
        console.error('SMOKE_TEST_ERROR:', err)
        app.exit(1)
      }
    })
  }

  // Open external links in the system browser instead of a new Electron window
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const isLocalDev = DEV_SERVER_URL && url.startsWith(DEV_SERVER_URL)
    if (!isLocalDev && (url.startsWith('https://') || url.startsWith('http://'))) {
      shell.openExternal(url)
    }
    return { action: 'deny' }
  })

  if (DEV_SERVER_URL) {
    mainWindow.loadURL(DEV_SERVER_URL)
    if (process.env.OPEN_DEVTOOLS === 'true') {
      mainWindow.webContents.openDevTools()
    }
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    createMainWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow()
      }
    })
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
