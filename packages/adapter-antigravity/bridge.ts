export type RpcMessage = {
  jsonrpc: '2.0'
  id?: number | string
  method?: string
  params?: any
  result?: any
  error?: { code: number; message: string; data?: any }
}

type Pending = { resolve: (v: any) => void; reject: (e: Error) => void }

export class McpAppBridge {
  private nextId = 1
  private pending = new Map<number, Pending>()
  private connected = false
  private resizeObserver?: ResizeObserver
  private onToolResult?: (result: any) => void
  private onTheme?: (theme: 'light' | 'dark') => void
  hostContext: Record<string, any> = {}

  constructor(
    private appInfo = { name: 'flow-antigravity', version: '2.2.0' },
    handlers: { onToolResult?: (result: any) => void; onTheme?: (theme: 'light' | 'dark') => void } = {},
  ) {
    this.onToolResult = handlers.onToolResult
    this.onTheme = handlers.onTheme
    window.addEventListener('message', this.handleMessage)
  }

  private handleMessage = (ev: MessageEvent) => {
    const msg = ev.data as RpcMessage
    if (!msg || msg.jsonrpc !== '2.0') return
    if (msg.id !== undefined && this.pending.has(Number(msg.id))) {
      const p = this.pending.get(Number(msg.id))!
      this.pending.delete(Number(msg.id))
      if (msg.error) p.reject(new Error(msg.error.message || 'MCP App RPC error'))
      else p.resolve(msg.result)
      return
    }
    if (msg.method === 'ui/notifications/host-context-changed' && msg.params) {
      this.hostContext = { ...this.hostContext, ...msg.params }
      if (msg.params.theme === 'dark' || msg.params.theme === 'light') {
        document.documentElement.dataset.theme = msg.params.theme
        this.onTheme?.(msg.params.theme)
      }
      return
    }
    if (msg.method === 'ui/notifications/tool-result' && msg.params) {
      this.onToolResult?.(msg.params)
      return
    }
    if (msg.method === 'ping' && msg.id !== undefined) {
      this.post({ jsonrpc: '2.0', id: msg.id, result: {} })
    }
  }

  private post(msg: RpcMessage) {
    const target = window.parent
    if (!target || target === window) return
    target.postMessage(msg, '*')
  }

  request(method: string, params?: any, timeoutMs = 15000): Promise<any> {
    if (window.parent === window) return Promise.reject(new Error('standalone_preview'))
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        if (this.pending.delete(id)) reject(new Error('MCP App timeout: ' + method))
      }, timeoutMs)
      this.pending.set(id, {
        resolve: (v) => {
          window.clearTimeout(timer)
          resolve(v)
        },
        reject: (e) => {
          window.clearTimeout(timer)
          reject(e)
        },
      })
      this.post({ jsonrpc: '2.0', id, method, params })
    })
  }

  notify(method: string, params?: any) {
    this.post({ jsonrpc: '2.0', method, params })
  }

  async connect() {
    if (this.connected) return
    if (window.parent === window) return
    const res = await this.request('ui/initialize', {
      appInfo: this.appInfo,
      appCapabilities: {},
      protocolVersion: '2025-11-21',
    })
    this.hostContext = res?.hostContext ?? {}
    if (this.hostContext.theme === 'dark' || this.hostContext.theme === 'light') {
      document.documentElement.dataset.theme = this.hostContext.theme
      this.onTheme?.(this.hostContext.theme)
    }
    this.notify('ui/notifications/initialized', {})
    this.connected = true
    this.startResizeSync()
  }

  private startResizeSync() {
    if (typeof ResizeObserver === 'undefined') return
    let raf = 0,
      lastW = 0,
      lastH = 0
    const send = () => {
      raf = 0
      const w = Math.ceil(window.innerWidth)
      const h = Math.ceil(document.documentElement.scrollHeight)
      if (w !== lastW || h !== lastH) {
        lastW = w
        lastH = h
        this.notify('ui/notifications/size-changed', { width: w, height: h })
      }
    }
    this.resizeObserver = new ResizeObserver(() => {
      if (!raf) raf = window.requestAnimationFrame(send)
    })
    this.resizeObserver.observe(document.documentElement)
    this.resizeObserver.observe(document.body)
  }

  async callTool(name: string, args: Record<string, any> = {}) {
    const res = await this.request('tools/call', { name, arguments: args })
    if (res?.isError) {
      const msg = res?.structuredContent?.error || res?.content?.[0]?.text || 'Tool call failed'
      throw new Error(String(msg))
    }
    if (res?.structuredContent) return res.structuredContent
    const text = res?.content?.[0]?.text
    if (typeof text === 'string') {
      try {
        return JSON.parse(text)
      } catch {}
    }
    return res ?? {}
  }

  async updateModelContext(text: string): Promise<boolean> {
    try {
      await this.request('ui/update-model-context', { content: [{ type: 'text', text }] })
      return true
    } catch {
      return false
    }
  }

  async sendMessage(text: string): Promise<boolean> {
    try {
      await this.request('ui/message', { role: 'user', content: [{ type: 'text', text }] })
      return true
    } catch {
      return false
    }
  }

  dispose() {
    window.removeEventListener('message', this.handleMessage)
    this.resizeObserver?.disconnect()
    this.pending.forEach((p) => p.reject(new Error('disposed')))
    this.pending.clear()
  }
}
