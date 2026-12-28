import React, { useLayoutEffect, useRef } from 'react'
import type { Snap } from '../service/state'
import { Glyph } from './Art'
import type { Op } from './Icons'
import type { Span } from './Panel'

export function DraftFooter({
  s,
  text,
  manual,
  dirty,
  problem,
  reviewed,
  canWrite,
  hasHostAttach = false,
  hasHostSend = false,
  attachLabel = '填入草稿',
  sendLabel = '发送',
  pending,
  changeText,
  review,
  setPending,
  apply,
  run,
  ask,
}: {
  s: Snap
  text: string
  manual: string | null
  dirty: boolean
  problem: boolean
  reviewed: boolean
  canWrite: boolean
  hasHostAttach?: boolean
  hasHostSend?: boolean
  attachLabel?: string
  sendLabel?: string
  pending?: Span
  changeText: (v: string | null) => void
  review: (v: boolean) => void
  setPending: (v: Span | undefined) => void
  apply: (kind: string, overrideText?: string) => void
  run: Op
  ask: (v: { text: string; go: () => void } | undefined) => void
}) {
  const showAttach = canWrite || hasHostAttach
  const showPrimary = showAttach || hasHostSend
  const ta = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = ta.current
    if (!el) return
    if (!text) {
      el.style.height = ''
      return
    }
    el.style.height = '0px'
    el.style.height = Math.min(120, Math.max(30, el.scrollHeight)) + 'px'
  }, [text])
  return (
    <div className="foot">
      <div className="fl-compose">
        <label className="fl-writing">
          <Glyph name="edit" size={17} />
          <textarea
            ref={ta}
            aria-label="预览"
            rows={1}
            value={text}
            onChange={(e) => changeText(e.target.value)}
            placeholder="选择建议，或直接编辑下一条请求…"
          />
        </label>
        <div className="inline fl-edit-tools">
          {manual !== null && (
            <button
              className="link"
              onClick={() => ask({ text: '用自动组合替换手工预览？', go: () => changeText(null) })}
            >
              恢复自动组合
            </button>
          )}
          <button
            className="icon"
            title="撤销选择"
            aria-label="撤销选择"
            disabled={!s.canUndo}
            onClick={() => run('undo')}
          >
            <Glyph name="undo" />
          </button>
          <button
            className={showPrimary ? 'icon' : 'primary'}
            title="复制"
            aria-label="复制"
            disabled={dirty || !text.trim() || (problem && !reviewed)}
            onClick={() => apply('copy')}
          >
            <Glyph name="copy" />
            {!showPrimary && '复制'}
          </button>
          {showAttach && (
            <button
              className={hasHostSend ? '' : 'primary'}
              title={hasHostAttach ? '附加到下一条消息草稿，不会发送' : '仅填入，不会发送'}
              disabled={dirty || !text.trim() || (problem && !reviewed)}
              onClick={() => apply(hasHostAttach ? 'attach' : 'ask')}
            >
              {attachLabel}
              <Glyph name="insert" />
            </button>
          )}
          {hasHostSend && (
            <button
              className="primary"
              title="直接发送到当前对话"
              disabled={dirty || !text.trim() || (problem && !reviewed)}
              onClick={() => apply('send')}
            >
              {sendLabel}
              <Glyph name="insert" />
            </button>
          )}
        </div>
      </div>
      {(!showPrimary || dirty) && (
        <small>{dirty ? '请先加入或撤销补充' : '复制模式 · 点击复制后粘贴发送'}</small>
      )}
      {manual !== null && s.auto && s.auto !== manual && (
        <div className="note">
          组合建议 · 请人工复核
          <br />
          {s.auto}
          <br />
          <button className="link" onClick={() => changeText(manual + (manual ? '\n' : '') + s.auto)}>
            追加合并
          </button>
        </div>
      )}
      {problem && !reviewed && (
        <div className="alert">
          动作与文字限制可能冲突，原文已保留。
          <button onClick={() => review(true)}>已复核，保留原文</button>
        </div>
      )}
      {pending && (
        <div className="note">
          <b>输入框已有草稿</b>
          <div className="wrap">
            {['插入', '追加', '替换', '取消'].map((v, i) => (
              <button
                key={v}
                onClick={() => (i === 3 ? setPending(undefined) : apply(['insert', 'append', 'replace'][i]))}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
