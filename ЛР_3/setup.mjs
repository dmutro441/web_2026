import { randomBytes } from 'node:crypto'
import { existsSync, writeFileSync } from 'node:fs'

if (!process.env.AUTH_SECRET && !existsSync('.env.local')) {
  const secret = randomBytes(32).toString('base64url')
  writeFileSync('.env.local', 'AUTH_SECRET=' + secret + '\n', { flag: 'wx', mode: 0o600 })
}
