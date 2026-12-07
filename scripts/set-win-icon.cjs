const path = require('node:path')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')

function findRcedit(dir) {
  if (!fs.existsSync(dir)) return null
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isFile() && entry.name.toLowerCase() === 'rcedit-x64.exe') {
      return full
    }
    if (entry.isDirectory()) {
      const found = findRcedit(full)
      if (found) return found
    }
  }
  return null
}

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return

  const exePath = path.join(
    context.appOutDir,
    `${context.packager.appInfo.productFilename}.exe`
  )
  const iconPath = path.resolve(process.cwd(), 'public', 'icon.ico')

  if (!fs.existsSync(exePath) || !fs.existsSync(iconPath)) {
    console.warn('[afterPack] Executable or public/icon.ico not found, skipping icon embed.')
    return
  }

  const cacheDir = path.join(
    process.env.LOCALAPPDATA || '',
    'electron-builder',
    'Cache',
    'winCodeSign'
  )
  const rceditPath = findRcedit(cacheDir)

  if (!rceditPath) {
    console.warn('[afterPack] rcedit-x64.exe not found in electron-builder cache.')
    return
  }

  console.log(`[afterPack] Embedding app logo icon into ${exePath}...`)
  execFileSync(rceditPath, [exePath, '--set-icon', iconPath], { stdio: 'inherit' })
}
