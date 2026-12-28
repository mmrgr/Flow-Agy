import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { type Snap, type Action, conflictText } from '../service/state'
import { limits } from '../core/config'
import { patchPreview, type KeywordAtom } from '../core/keywords'
import { Mark, Glyph, Current, burst } from './Art'
import { useDock } from './Dock'
import { type Op } from './Icons'
import { Settings } from './Settings'
import { SuggestionBelt } from './SuggestionBelt'
import { KeywordBank } from './KeywordBank'
import { DraftFooter } from './DraftFooter'

export type Span = { start: number; end: number; draftRev: number }
export type Input = {
  draft: string
  draftRev: number
  occurrences?: unknown[]
  claim?: unknown
  attachmentIds?: string[]
}
export type HostActions = {
  attach?: (text: string) => Promise<boolean>
  send?: (text: string) => Promise<boolean>
  copy?: (text: string) => Promise<boolean>
  attachLabel?: string
  sendLabel?: string
}
export type Props = {
  sessionId: string
  useInput: <T>(fn: (s: Input) => T) => T
  inputActions?: { captureInsertion?: () => Span; insertText?: (t: string, s: Span) => boolean }
  inline?: boolean
  transport?: (body: Partial<Action>) => Promise<any>
  hostActions?: HostActions
  headerExtra?: React.ReactNode
}

const safeUuid = () =>
  globalThis.crypto?.randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })

async function copyFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {}
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

export function Panel({
  sessionId,
  useInput,
  inputActions,
  inline = false,
  transport,
  hostActions,
  headerExtra,
}: Props) {
  const draft = useInput((x) => x.draft),
    rev = useInput((x) => x.draftRev),
    rich = useInput((x) => !!(x.claim || x.occurrences?.length || x.attachmentIds?.length))
  const [s, render] = useState<Snap>(),
    [open, show] = useState(inline),
    [expanded, setExpanded] = useState(false),
    [settings, config] = useState(false),
    [notice, msg] = useState(''),
    [manual, write] = useState<string | null>(null),
    [why, explain] = useState(''),
    [confirmation, ask] = useState<{ text: string; go: () => void }>(),
    [pending, setPending] = useState<Span>(),
    [custom, type] = useState(''),
    [reviewed, review] = useState(false)
  const ref = useRef<Snap | undefined>(undefined),
    busy = useRef(0),
    chain = useRef(Promise.resolve()),
    alive = useRef(true),
    openRef = useRef(inline),
    pointerInside = useRef(false),
    autoRestored = useRef(false),
    wakeRef = useRef<(() => void) | null>(null),
    revealTimer = useRef(0),
    touched = useRef(''),
    rewriteBase = useRef<string | null>(null),
    trigger = useRef<HTMLButtonElement>(null),
    belt = useRef<HTMLDivElement>(null),
    box = useRef<HTMLDivElement>(null),
    seen = useRef(new Set<string>()),
    composeIME = useRef(false),
    timer = useRef(0)
  openRef.current = inline || open
  useDock(sessionId, inline ? false : open, box, trigger)

  function toast(text: string) {
    msg(text)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => msg(''), 4000)
  }

  function update(v: Snap) {
    if (!alive.current) return
    const prior = ref.current
    if (
      !inline &&
      v.quiet &&
      (!prior?.quiet || prior?.prediction !== v.prediction) &&
      !v.edit.draft &&
      !v.status.startsWith('本轮已恢复')
    )
      show(false)
    if (v.scope !== prior?.scope || prior?.prediction !== v.prediction) {
      write(null)
      explain('')
      ask(undefined)
      setPending(undefined)
      type(v.edit.custom)
      setExpanded(false)
      if (belt.current) belt.current.scrollLeft = 0
      review(false)
      seen.current.clear()
      if (!inline && v.prediction && v.config.display.expanded && !v.quiet) show(true)
    }
    ref.current = v
    if (busy.current <= 1) render(v)
  }

  async function request(body: Partial<Action>) {
    if (transport) {
      const v = await transport({ ...body, session: sessionId })
      if (v?.failure) throw Error(v.failure)
      return v
    }
    const response = await fetch('/api/flow', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Flow': '1' },
      body: JSON.stringify({ ...body, session: sessionId }),
    })
    const v = await response.json()
    if (v.failure) throw Error(v.failure)
    return v
  }

  const run: Op = (op, id, value, level, unlock = false) => {
    const source = ref.current
    const moveFocus = op === 'select' && document.activeElement?.closest('.fl .chip')
    busy.current++
    const result = chain.current
      .then(async () => {
        const v = ref.current
        if (!alive.current || !v || source?.scope !== v.scope || source.prediction !== v.prediction)
          return false
        try {
          const res = await request({
            scope: v.scope,
            prediction: v.prediction,
            revision: v.revision,
            event: safeUuid(),
            op,
            id,
            value,
            level,
            unlock,
          })
          if (!alive.current) return false
          if (op === 'undo' && res.edit) type(res.edit.custom)
          if (res.download) {
            const url = URL.createObjectURL(
              new Blob([JSON.stringify(res.download, null, 2)], { type: 'application/json' }),
            )
            const a = document.createElement('a')
            a.href = url
            a.download = 'Flow-统计.json'
            a.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
          }
          if (op !== 'validate' && op !== 'impression' && op !== 'apply') {
            review(false)
            setPending(undefined)
          }
          if (op === 'clear') toast('已更新学习记录')
          if (op === 'setting' && res.temporary) toast('临时模式：仅本次会话有效')
          if (res.scope) update(res)
          if (moveFocus && id)
            requestAnimationFrame(() => {
              const el = box.current?.querySelector<HTMLButtonElement>('[data-selected="' + id + '"]')
              if (el && document.activeElement === document.body) el.focus({ preventScroll: true })
            })
          return true
        } catch (err) {
          const text = (err as Error).message
          if (/冲突|替换确认/.test(text)) ask({ text, go: () => run(op, id, value, level, true) })
          else toast(text)
          return false
        }
      })
      .finally(() => {
        if (!--busy.current && alive.current && ref.current) render(ref.current)
      })
    chain.current = result.then(
      () => {},
      () => {},
    )
    return result
  }

  useEffect(() => {
    alive.current = true
    autoRestored.current = false
    let stop = false,
      handle = 0
    const nextDelay = () => (openRef.current || ref.current?.generating ? 350 : 1800)
    async function read() {
      if (stop) return
      const v = ref.current
      if (!busy.current && !document.hidden)
        try {
          const res = await request({
            op: 'state',
            scope: v?.scope,
            prediction: v?.prediction,
            revision: v?.revision,
          })
          if (res.scope && !stop && !busy.current && ref.current === v) update(res)
        } catch {
          if (!stop && !v) msg('Flow 暂不可用，请检查宿主插件是否已启用。')
        }
      if (!stop) handle = window.setTimeout(read, nextDelay())
    }
    const wake = () => {
      if (stop || document.hidden) return
      clearTimeout(handle)
      void read()
    }
    wakeRef.current = wake
    const onVis = () => {
      if (!document.hidden) wake()
    }
    window.addEventListener('focus', wake)
    document.addEventListener('visibilitychange', onVis)
    void read()
    return () => {
      alive.current = false
      stop = true
      wakeRef.current = null
      clearTimeout(handle)
      clearTimeout(timer.current)
      clearTimeout(revealTimer.current)
      window.removeEventListener('focus', wake)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [sessionId])

  useEffect(() => {
    if (open) wakeRef.current?.()
  }, [open])

  const l = s && limits(s.config.display)

  // Silently restore the latest completed turn once per session when opening an existing chat.
  useEffect(() => {
    if (!open || !s || s.prediction || s.temporary || !l?.on || settings || autoRestored.current || busy.current)
      return
    autoRestored.current = true
    const v = ref.current
    if (!v) return
    void request({
      op: 'restoreTurn',
      scope: v.scope,
      prediction: v.prediction,
      revision: v.revision,
      event: safeUuid(),
    })
      .then((res) => {
        if (alive.current && res.scope && ref.current === v) update(res)
      })
      .catch(() => {})
  }, [open, s?.prediction, s?.temporary, settings, l?.on])

  useEffect(() => {
    if (!box.current || settings || !open || !s?.prediction || s.temporary || s.paused) return
    const times = new Map<Element, number>(),
      batch = new Set<string>()
    let flush = 0
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target,
            id = (el as HTMLElement).dataset.cid!,
            key = s.revision + ':' + id
          clearTimeout(times.get(el))
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5 && !seen.current.has(key))
            times.set(
              el,
              window.setTimeout(() => {
                if (document.hidden || !el.isConnected || ref.current?.revision !== s.revision) return
                seen.current.add(key)
                batch.add(id)
                clearTimeout(flush)
                flush = window.setTimeout(() => {
                  if (batch.size && ref.current?.revision === s.revision) run('impression', '', [...batch])
                  batch.clear()
                }, 15)
              }, 300),
            )
        }
      },
      { threshold: 0.5 },
    )
    box.current.querySelectorAll('[data-cid]').forEach((x) => observer.observe(x))
    return () => {
      observer.disconnect()
      times.forEach(clearTimeout)
      clearTimeout(flush)
    }
  }, [s?.revision, s?.prediction, open, settings, expanded])

  useEffect(() => {
    if (
      !s?.eligible ||
      !open ||
      settings ||
      draft ||
      rich ||
      manual !== null ||
      custom ||
      !s.prediction ||
      document.hidden
    )
      return
    const id = s.prediction
    const t = window.setTimeout(() => {
      if (
        alive.current &&
        !busy.current &&
        !document.hidden &&
        !composeIME.current &&
        touched.current !== id &&
        ref.current?.prediction === id
      ) {
        touched.current = id
        void run('generate', 'auto')
      }
    }, 250)
    return () => window.clearTimeout(t)
  }, [s?.prediction, s?.eligible, open, settings, draft, manual, custom, rich])

  const scheduleReveal = (delay = 350) => {
    window.clearTimeout(revealTimer.current)
    const v = ref.current
    if (
      !v?.late ||
      !openRef.current ||
      settings ||
      draft ||
      rich ||
      manual !== null ||
      custom ||
      v.edit.draft ||
      v.canUndo ||
      expanded
    )
      return
    const id = v.prediction
    revealTimer.current = window.setTimeout(() => {
      const panel = box.current
      if (
        !panel ||
        document.hidden ||
        composeIME.current ||
        pointerInside.current ||
        panel.contains(document.activeElement)
      )
        return
      if (busy.current || panel.matches(':hover')) {
        scheduleReveal(250)
        return
      }
      if (ref.current?.prediction === id && ref.current.late) void run('reveal')
    }, delay)
  }

  useEffect(() => {
    scheduleReveal(350)
    return () => window.clearTimeout(revealTimer.current)
  }, [s?.prediction, s?.late, open, settings, draft, rich, manual, custom, expanded])

  const abort = () => {
    const v = ref.current
    if (v?.generating)
      void request({ op: 'cancel', scope: v.scope, prediction: v.prediction })
        .then((res) => {
          if (alive.current && res.scope && ref.current === v) update(res)
        })
        .catch(() => {})
  }

  useEffect(() => {
    if (s?.generating && (draft || rich || !open || (manual !== null && manual !== rewriteBase.current)))
      abort()
  }, [draft, rich, open, manual, s?.generating])

  useEffect(() => {
    const hidden = () => {
      if (document.hidden) abort()
    }
    document.addEventListener('visibilitychange', hidden)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      abort()
    }
  }, [sessionId])

  const dirty = custom !== (s?.edit.custom ?? '')
  const canWrite = !!(inputActions?.captureInsertion && inputActions.insertText) && !rich
  const hasHostAttach = !!hostActions?.attach
  const hasHostSend = !!hostActions?.send
  const text = manual ?? s?.auto ?? '',
    edit = s?.edit,
    problem = !!edit && conflictText(edit.selected, text)

  function changeText(v: string | null) {
    write(v)
    review(false)
    setPending(undefined)
  }

  async function apply(kind: string, overrideText?: string) {
    const payload = overrideText ?? text
    if (!payload.trim() || (!overrideText && (dirty || (problem && !reviewed))) || busy.current || composeIME.current)
      return
    const snapshot = ref.current
    if (!(await run('validate')) || !alive.current || snapshot !== ref.current) return
    if (kind === 'copy') {
      const ok = hostActions?.copy ? await hostActions.copy(payload) : await copyFallback(payload)
      if (ok) {
        await run('apply', '', payload)
        toast('已复制，尚未发送')
      } else {
        toast('复制失败，请手动复制预览')
      }
      return
    }
    if (kind === 'attach' && hostActions?.attach) {
      const ok = await hostActions.attach(payload)
      if (ok) {
        await run('apply', '', payload)
        toast('已附加到草稿，发送由你决定')
      } else {
        toast('附加失败，请改为复制')
      }
      return
    }
    if (kind === 'send' && hostActions?.send) {
      const ok = await hostActions.send(payload)
      if (ok) {
        await run('apply', '', payload)
        toast('已发送')
      } else {
        toast('发送失败，请改为复制')
      }
      return
    }
    const span = inputActions?.captureInsertion?.()
    if (!span || !canWrite) return
    if (span.draftRev !== rev || (pending && pending.draftRev !== rev)) {
      setPending(undefined)
      toast('草稿已变化，请重新确认')
      return
    }
    if (draft && kind === 'ask') {
      if (overrideText) write(overrideText)
      setPending(span)
      return
    }
    const target =
      kind === 'insert'
        ? pending!
        : kind === 'append'
          ? { start: draft.length, end: draft.length, draftRev: rev }
          : { start: 0, end: draft.length, draftRev: rev }
    const value = kind === 'append' ? '\n' + payload : payload
    if (!inputActions?.insertText?.(value, target)) {
      toast('草稿已变化，未写入')
      setPending(undefined)
      return
    }
    setPending(undefined)
    await run('apply', '', draft.slice(0, target.start) + value + draft.slice(target.end))
    toast('已填入草稿，发送由你决定')
    show(false)
  }

  async function directInsert(id: string, phrase: string) {
    if (!canWrite || !phrase.trim() || composeIME.current) return
    await run('adopt', id)
    if (!alive.current) return
    const span = inputActions?.captureInsertion?.()
    if (!span || span.draftRev !== rev) {
      toast('草稿已变化，请重新确认')
      return
    }
    if (draft) {
      write(phrase)
      setPending(span)
      return
    }
    if (!inputActions?.insertText?.(phrase, span)) {
      toast('草稿已变化，未写入')
      return
    }
    await run('apply', '', draft.slice(0, span.start) + phrase + draft.slice(span.end))
    toast('已填入草稿，发送由你决定')
    show(false)
  }

  function close() {
    show(false)
    config(false)
    explain('')
    setPending(undefined)
    ask(undefined)
  }

  const ready = !!(s?.prediction && l?.on && s.status !== '本轮不预测')
  const details = expanded || !l?.n || !s?.full.length

  function page(direction: number) {
    const row = belt.current
    if (!row) return
    const dx = (row.firstElementChild?.getBoundingClientRect().width ?? 0) + 10
    row.scrollBy({
      left: direction * dx,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  const panelNode = (
    <div
      className={inline ? 'fl fl-inline' : 'fl'}
      data-expanded={details}
      data-settings={settings}
      data-composer-overlay=""
      onClickCapture={burst}
      onPointerEnter={() => {
        pointerInside.current = true
      }}
      onPointerLeave={() => {
        pointerInside.current = false
        scheduleReveal(200)
      }}
      onBlur={() => {
        scheduleReveal(200)
      }}
      onPointerMove={(e) => {
        const card = (e.target as Element).closest<HTMLElement>('.fl-card')
        if (!card) return
        const rect = card.getBoundingClientRect()
        card.style.setProperty('--px', e.clientX - rect.left + 'px')
        card.style.setProperty('--py', e.clientY - rect.top + 'px')
      }}
      role={inline ? 'region' : 'dialog'}
      aria-label="Flow 下一步"
      ref={box}
      onCompositionStart={() => (composeIME.current = true)}
      onCompositionEnd={() => (composeIME.current = false)}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || composeIME.current) return
        e.stopPropagation()
        if (!inline && e.key === 'Escape') close()
        if (
          e.key === 'Tab' &&
          !e.shiftKey &&
          !settings &&
          s?.config.display.shortcuts &&
          s.full.length &&
          (e.target as HTMLElement).classList.contains('phrase')
        ) {
          e.preventDefault()
          run('adopt', s.full[0].id)
        }
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="head">
        <Current />
        <div className="inline branding">
          <span className="brand inline">
            <Mark />
            Flow
          </span>
          <span className="fl-status" data-paused={s?.paused || s?.temporary}>
            {s?.temporary
              ? '临时模式'
              : s?.paused
                ? '学习已暂停'
                : s?.generating
                  ? '生成中…'
                  : s?.generated
                    ? s.modelLabel || '当前模型'
                    : '本地建议'}
          </span>
        </div>
        <div className="inline fl-controls">
          {headerExtra}
          {!settings && ready && s && (
            <>
              {s.late && (
                <button className="fl-rewrite" onClick={() => run('reveal')}>
                  查看新建议
                </button>
              )}
              {!s.late && !s.temporary && !!l?.n && !s.contextInfo.endsWith('仅本地') && (
                <button
                  className="fl-rewrite"
                  title="将当前对话原文摘要与预览发给当前会话模型生成候选，不覆盖手写内容"
                  disabled={!s.generating && s.budget.used >= s.config.prediction.daily}
                  onClick={() => {
                    if (s.generating) {
                      abort()
                      return
                    }
                    rewriteBase.current = manual
                    void run('generate', 'manual', text)
                  }}
                >
                  {s.generating
                    ? '取消生成'
                    : text
                      ? '智能改写'
                      : s.generated
                        ? '换个方向'
                        : '智能生成'}
                </button>
              )}
              {s.full.length > 1 && (
                <div className="inline fl-nav" data-count={s.full.length}>
                  <button className="icon" aria-label="上一条建议" onClick={() => page(-1)}>
                    <Glyph name="prev" />
                  </button>
                  <button className="icon" aria-label="下一条建议" onClick={() => page(1)}>
                    <Glyph name="next" />
                  </button>
                </div>
              )}
              {!!l?.n && s.full.length > 0 && (
                <button
                  className="fl-toggle"
                  aria-expanded={details}
                  onClick={() => setExpanded((v) => !v)}
                >
                  <Glyph name="layers" />
                  {details ? '收起组合' : l?.k ? '组合关键词' : '编辑组合'}
                  <span title={s.selectedKw?.length ? '已选词数' : '可选词数'}>
                    {s.selectedKw?.length
                      ? '已选 ' + s.selectedKw.length
                      : s.atoms?.length ?? s.keys.length}
                  </span>
                  <Glyph name={details ? 'down' : 'up'} size={14} />
                </button>
              )}
            </>
          )}
          <button
            className={settings ? 'active inline' : 'icon'}
            aria-label={settings ? '返回建议' : '设置'}
            title={settings ? '返回建议' : '设置'}
            onClick={() => config(!settings)}
          >
            {settings ? (
              <>
                <Glyph name="prev" />
                返回建议
              </>
            ) : (
              <Glyph name="sliders" size={18} />
            )}
          </button>
          {!inline && (
            <button className="icon" aria-label="关闭" title="关闭 · Esc" onClick={close}>
              <Glyph name="close" size={19} />
            </button>
          )}
        </div>
      </div>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {s?.error && <div className="alert">{s.error}</div>}
      <div className="scroll">
        {!s ? (
          <div className="blank">正在连接宿主…</div>
        ) : settings ? (
          <Settings s={s} run={run} />
        ) : s.status === '本轮不预测' ? (
          <div className="blank">本轮留空，避免涉及私人话题或提前透露答案。</div>
        ) : !s.prediction || !l?.on ? (
          <div className="blank">
            {l?.on ? '等待下一轮回答完成' : '建议已关闭，请在设置中调整模式或数量。'}
            {s && !s.temporary && l?.on && (
              <>
                <button className="link" onClick={() => run('restoreTurn')}>
                  读取本轮回答
                </button>
                {!!l.n &&
                  s.config.prediction.provider !== 'rules' &&
                  s.budget.used < s.config.prediction.daily && (
                    <button
                      className="link"
                      title="读取本轮并交给当前会话模型生成建议"
                      onClick={async () => {
                        if ((await run('restoreTurn')) && !ref.current?.contextInfo.endsWith('仅本地'))
                          await run('generate', 'manual', '')
                      }}
                    >
                      读取并智能生成
                    </button>
                  )}
              </>
            )}
          </div>
        ) : (
          <>
            {s.status &&
              !s.generating &&
              s.status !== s.modelLabel &&
              s.status !== '本轮已恢复' && <div className="note">{s.status}</div>}
            {!!l?.n && (
              <SuggestionBelt
                s={s}
                belt={belt}
                why={why}
                explain={explain}
                run={run}
                canWrite={canWrite || hasHostAttach}
                onDirectInsert={(id, phrase) =>
                  void (hasHostAttach ? apply('attach', phrase) : directInsert(id, phrase))
                }
              />
            )}
            <KeywordBank
              s={s}
              details={details}
              custom={custom}
              type={type}
              dirty={dirty}
              run={run}
              ask={ask}
              isManual={manual !== null}
              onPatchManual={(atom: KeywordAtom) => {
                const next = patchPreview(manual ?? text, [atom], s.config.prefs.language)
                changeText(next)
              }}
              onInsertEntity={(insertText: string) => {
                const cur = manual ?? text
                const sep = cur && !/[\s，。；：(（]$/.test(cur) ? ' ' : ''
                changeText(cur + sep + insertText)
              }}
            />
          </>
        )}
      </div>
      {confirmation && (
        <div className="alert">
          {confirmation.text}
          <div className="inline">
            <button onClick={() => ask(undefined)}>保留原项</button>
            <button
              onClick={() => {
                confirmation.go()
                ask(undefined)
              }}
            >
              {confirmation.text.startsWith('把这段')
                ? '确认收藏'
                : confirmation.text.startsWith('用自动')
                  ? '确认恢复'
                  : '解锁并替换'}
            </button>
          </div>
        </div>
      )}
      {!settings && l?.on && !!s?.prediction && (
        <DraftFooter
          s={s}
          text={text}
          manual={manual}
          dirty={dirty}
          problem={problem}
          reviewed={reviewed}
          canWrite={canWrite}
          hasHostAttach={hasHostAttach}
          hasHostSend={hasHostSend}
          attachLabel={hostActions?.attachLabel}
          sendLabel={hostActions?.sendLabel}
          pending={pending}
          changeText={changeText}
          review={review}
          setPending={setPending}
          apply={(kind, overrideText) => void apply(kind, overrideText)}
          run={run}
          ask={ask}
        />
      )}
    </div>
  )

  if (inline) return panelNode

  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="fl-trigger"
        data-ready={!!s?.prediction}
        aria-label="Flow"
        aria-expanded={open}
        onClick={() => (open ? close() : show(true))}
      >
        <Mark />
        Flow
      </button>
      {open && createPortal(panelNode, document.body)}
    </>
  )
}
