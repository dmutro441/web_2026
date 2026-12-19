import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'

const host = '127.0.0.1'
const icon = readFileSync('public/orbit.svg', 'utf8')

async function status(url) {
  try {
    const response = await fetch(url + '/orbit.svg', {
      redirect: 'manual', signal: AbortSignal.timeout(2000),
    })
    return response.ok && await response.text() === icon ? 'orbita' : 'busy'
  } catch (error) {
    return error.cause?.code === 'ECONNREFUSED' ? 'free' : 'busy'
  }
}

function open(url) {
  console.log('Orbita - ' + url + '/comments')
  if (!process.env.ORBITA_NO_OPEN) {
    spawn('cmd.exe', ['/d', '/c', 'start', url + '/comments'], { windowsHide: true })
  }
}

async function launch() {
  for (let port = 3000; port < 3010; port++) {
    const url = `http://${host}:${port}`
    const state = await status(url)
    if (state === 'orbita') return open(url)
    if (state === 'busy') continue

    const mode = existsSync('.next/BUILD_ID') ? ['start'] : ['dev', '--webpack']
    const server = spawn(process.execPath, [
      'node_modules/next/dist/bin/next', ...mode, '-H', host, '-p', String(port),
    ], { stdio: 'inherit' })
    server.on('exit', code => { process.exitCode = code ?? 1 })

    // Открываем страницу, когда сервер уже отвечает
    while (server.exitCode === null && !server.signalCode) {
      await wait(400)
      if (await status(url) === 'orbita') return open(url)
    }
    return
  }
  throw new Error('Ports 3000-3009 are busy')
}

await launch()
