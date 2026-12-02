const { spawn } = require('child_process')
const path = require('path')

const electronBinary = require('electron')
const appRoot = path.resolve(__dirname, '..')
const args = [appRoot, ...process.argv.slice(2)]

const env = { ...process.env }
// Prevent Electron-based IDEs (VS Code, Antigravity) from forcing Node mode
delete env.ELECTRON_RUN_AS_NODE

const child = spawn(electronBinary, args, {
  stdio: 'inherit',
  env,
})

child.on('close', (code, signal) => {
  if (code === null) {
    console.error(`Electron exited with signal ${signal}`)
    process.exit(1)
  }
  process.exit(code)
})
