import { spawnSync } from 'node:child_process'
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'
import type { Store } from './db'
// CurrentUser DPAPI wraps one random data key. No secret appears in command arguments.
function dpapi(input: Buffer, seal: boolean) {
  if (process.platform !== 'win32') throw Error('增强学习需要 Windows 本机加密')
  const script =
    "$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Security;$b=[Convert]::FromBase64String([Console]::In.ReadToEnd());[Console]::Write([Convert]::ToBase64String([Security.Cryptography.ProtectedData]::" +
    (seal ? 'Protect' : 'Unprotect') +
    '($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)))'
  const r = spawnSync(
    process.env.SystemRoot + '\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', script],
    { input: input.toString('base64'), timeout: 4000, windowsHide: true, encoding: 'utf8' },
  )
  if (r.status !== 0 || !r.stdout) throw Error('系统密钥不可用，请切回基础学习')
  return Buffer.from(r.stdout, 'base64')
}
export class Vault {
  private key?: Buffer
  constructor(private store: Store) {}
  open() {
    if (!this.key) {
      const row = this.store.one("SELECT v FROM meta WHERE k='vault2'")
      if (!row) {
        const k = randomBytes(32)
        this.store.run("INSERT OR IGNORE INTO meta VALUES('vault2',?)", dpapi(k, true).toString('base64'))
      }
      this.key = dpapi(
        Buffer.from(String(this.store.one("SELECT v FROM meta WHERE k='vault2'")!.v), 'base64'),
        false,
      )
    }
    return this.key
  }
  seal(s: string, aad: string) {
    if (!s) return ''
    const iv = randomBytes(12),
      c = createCipheriv('aes-256-gcm', this.open(), iv)
    c.setAAD(Buffer.from(aad))
    return Buffer.concat([iv, c.update(s, 'utf8'), c.final(), c.getAuthTag()]).toString('base64')
  }
  read(s: string, aad: string) {
    if (!s) return ''
    const buf = Buffer.from(s, 'base64'),
      c = createDecipheriv('aes-256-gcm', this.open(), buf.subarray(0, 12))
    c.setAAD(Buffer.from(aad))
    c.setAuthTag(buf.subarray(-16))
    return Buffer.concat([c.update(buf.subarray(12, -16)), c.final()]).toString('utf8')
  }
}
