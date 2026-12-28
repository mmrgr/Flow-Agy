import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import style from '../ui/flow.css'
import { Panel } from '../ui/Panel'
import { McpAppBridge } from './bridge'

const styleEl = document.createElement('style')
styleEl.textContent = style
document.head.appendChild(styleEl)

const dummyUseInput = <T,>(fn: (s: { draft: string; draftRev: number }) => T): T =>
  fn({ draft: '', draftRev: -1 })

function App() {
  const [sessionId, setSessionId] = useState<string>('default')
  const [connected, setConnected] = useState(false)
  const [bridgeErr, setBridgeErr] = useState('')

  const bridge = useMemo(
    () =>
      new McpAppBridge(
        { name: 'flow-antigravity', version: '2.2.0' },
        {
          onToolResult: (result) => {
            const sc = result?.structuredContent
            if (typeof sc?.activeSessionId === 'string' && sc.activeSessionId)
              setSessionId(sc.activeSessionId)
          },
        },
      ),
    [],
  )

  useEffect(() => {
    let alive = true
    bridge
      .connect()
      .then(() => {
        if (!alive) return
        setConnected(true)
        return bridge.callTool('flow_state', { session: 'default' })
      })
      .then((res) => {
        if (alive && typeof res?.activeSessionId === 'string' && res.activeSessionId)
          setSessionId(res.activeSessionId)
      })
      .catch((err) => {
        if (!alive) return
        if (err?.message === 'standalone_preview') setConnected(true)
        else setBridgeErr(String(err?.message || err))
      })
    return () => {
      alive = false
      bridge.dispose()
    }
  }, [bridge])

  const transport = async (body: Record<string, any>) => {
    const customBridge = (window as any).__FLOW_BRIDGE__
    if (customBridge?.callTool) {
      const name = body.op === 'state' ? 'flow_state' : 'flow_action'
      return await customBridge.callTool(name, body)
    }
    if (body.op === 'state') {
      const res = await bridge.callTool('flow_state', {
        session: body.session || sessionId,
        scope: body.scope,
        prediction: body.prediction,
        revision: body.revision,
      })
      if (typeof res?.activeSessionId === 'string' && res.activeSessionId && res.activeSessionId !== sessionId)
        setSessionId(res.activeSessionId)
      return res
    }
    return await bridge.callTool('flow_action', { action: body })
  }

  const hostActions = {
    attach: (text: string) => {
      const customBridge = (window as any).__FLOW_BRIDGE__
      return customBridge?.updateModelContext ? customBridge.updateModelContext(text) : bridge.updateModelContext(text)
    },
    send: (text: string) => {
      const customBridge = (window as any).__FLOW_BRIDGE__
      return customBridge?.sendMessage ? customBridge.sendMessage(text) : bridge.sendMessage(text)
    },
    attachLabel: '附加草稿',
    sendLabel: '发送',
  }

  if (bridgeErr) {
    return (
      <div className="fl fl-inline">
        <div className="alert">{bridgeErr}</div>
      </div>
    )
  }

  if (!connected) {
    return (
      <div className="fl fl-inline">
        <div className="blank">正在连接 Antigravity Flow…</div>
      </div>
    )
  }

  return <Panel key={sessionId} sessionId={sessionId} useInput={dummyUseInput} inline transport={transport} hostActions={hostActions} />
}

const rootEl = document.getElementById('root')!
createRoot(rootEl).render(<App />)
