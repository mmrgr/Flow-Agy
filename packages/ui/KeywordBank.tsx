import React, { useEffect, useState } from 'react'
import type { Snap } from '../service/state'
import { limits } from '../core/config'
import { kwDimNames, kwDimOrder, type KeywordAtom } from '../core/keywords'
import { X, type Op } from './Icons'

export function KeywordBank({
  s,
  details,
  custom,
  type,
  dirty,
  run,
  ask,
  isManual,
  onPatchManual,
  onInsertEntity,
}: {
  s: Snap
  details: boolean
  custom: string
  type: (v: string) => void
  dirty: boolean
  run: Op
  ask: (v: { text: string; go: () => void } | undefined) => void
  isManual: boolean
  onPatchManual: (atom: KeywordAtom) => void
  onInsertEntity: (insertText: string) => void
}) {
  const l = limits(s.config.display)
  const [showAll, setShowAll] = useState(false)
  const [menu, setMenu] = useState<{ atom: KeywordAtom; x: number; y: number }>()
  useEffect(() => {
    if (!menu) return
    const close = () => setMenu(undefined)
    window.addEventListener('click', close)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [menu])

  const allAtoms = s.atoms ?? []
  const visibleAtoms = showAll || allAtoms.length <= 16 ? allAtoms : allAtoms.slice(0, 16)
  const hiddenCount = Math.max(0, allAtoms.length - visibleAtoms.length)
  const selectedSet = new Set(s.selectedKw ?? [])
  const coSet = new Set(s.coHighlight ?? [])
  const atomById = new Map(allAtoms.map((a) => [a.id, a]))

  const handleClick = (atom: KeywordAtom, e: React.MouseEvent) => {
    if (e.shiftKey && atom.dimension === 'target') {
      e.preventDefault()
      onInsertEntity(atom.insertText)
      return
    }
    if (isManual) {
      onPatchManual(atom)
      return
    }
    void run('select', atom.id)
  }

  return (
    <div className="fl-details" hidden={!details}>
      {s.contextInfo && <div className="flow-context">{s.contextInfo}</div>}
      {!!l.k && (
        <section className="block fl-bank">
          <div className="row">
            <h3 className="title">
              乐高关键词 <small>· {allAtoms.length} 个（右键可钉选/拉黑）</small>
            </h3>
            {allAtoms.length > 16 && (
              <button className="link" onClick={() => setShowAll((v) => !v)}>
                {showAll ? '收起' : '展开全部 (+' + hiddenCount + ')'}
              </button>
            )}
          </div>
          {kwDimOrder.map((dim) => {
            const list = visibleAtoms.filter((x) => x.dimension === dim)
            if (!list.length) return null
            return (
              <div className="group" key={dim}>
                <span className="fl-dim-label" data-dim={dim}>
                  {kwDimNames[dim]}
                </span>
                <div className="wrap">
                  {list.map((atom) => {
                    const active = atom.isMacro
                      ? !!atom.macroChildren?.every((cid) => selectedSet.has(cid))
                      : selectedSet.has(atom.id)
                    const isCo = coSet.has(atom.id)
                    return (
                      <span
                        className={
                          'chip fl-atom' +
                          (active ? ' chosen' : '') +
                          (atom.isPinned ? ' pinned' : '') +
                          (atom.isMacro ? ' fl-macro' : '')
                        }
                        key={atom.id}
                        data-cid={atom.id}
                        data-dim={atom.dimension}
                        data-co={isCo ? 'true' : undefined}
                        onContextMenu={(e) => {
                          if (atom.isMacro || s.temporary) return
                          e.preventDefault()
                          setMenu({ atom, x: e.clientX, y: e.clientY })
                        }}
                      >
                        <button
                          aria-pressed={active}
                          title={
                            atom.why +
                            (atom.dimension === 'target'
                              ? ' · Shift+点击直接插入 ' + atom.insertText
                              : isManual
                                ? ' · 点击追加到当前预览'
                                : ' · 点击拼装/补充')
                          }
                          onClick={(e) => handleClick(atom, e)}
                        >
                          {atom.isPinned && <X type="pin" />}
                          {atom.text}
                        </button>
                        {!atom.isMacro && !s.temporary && (
                          <button
                            className="icon"
                            title={'拉黑「' + atom.text + '」'}
                            aria-label={'拉黑' + atom.text}
                            onClick={() => run('kwBlock', atom.id)}
                          >
                            <X />
                          </button>
                        )}
                      </span>
                    )
                  })}
                </div>
              </div>
            )
          })}
          {!allAtoms.length && <small>本轮暂无可用关键词。</small>}
        </section>
      )}
      {!!s.selectedKw?.length && (
        <section className="block fl-selection">
          <div className="wrap">
            <small>已选积木</small>
            {s.selectedKw.map((id) => {
              const label = atomById.get(id)?.text ?? s.labels[id] ?? id.split(':').at(-1)
              return (
                <span key={id} className="chip chosen">
                  <button
                    data-selected={id}
                    aria-label={'移除' + label}
                    onClick={() => run('remove', id)}
                  >
                    {label}
                  </button>
                  <button className="icon" title={'移除' + label} onClick={() => run('remove', id)}>
                    <X />
                  </button>
                </span>
              )
            })}
          </div>
        </section>
      )}
      {!!s.config.prefs.snippets.length && (
        <div className="wrap">
          <small>项目短语</small>
          {s.config.prefs.snippets.map((x) => (
            <button className="link" key={x} onClick={() => type(custom + x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="group">
        <input
          className="fill"
          aria-label="手写补充"
          placeholder="手写补充，例如：先不要写代码"
          value={custom}
          onChange={(e) => type(e.target.value)}
        />
        <button className="link" onClick={() => run('custom', custom)}>
          {s.edit.custom ? '更新补充' : '加入预览'}
        </button>
      </div>
      {(dirty || custom) && (
        <div className="row">
          {dirty ? (
            <button className="link" onClick={() => type(s.edit.custom)}>
              撤销未加入的补充
            </button>
          ) : (
            <small>已加入自动组合</small>
          )}
          {!!custom && !s.temporary && !s.config.prefs.snippets.includes(custom) && (
            <button
              className="link"
              onClick={() =>
                ask({
                  text: '把这段短语保存在本机当前项目？',
                  go: () =>
                    run('setting', 'prefs.snippets', [...s.config.prefs.snippets, custom], 'project'),
                })
              }
            >
              收藏短语
            </button>
          )}
        </div>
      )}
      {menu && (
        <div
          className="fl-ctx-menu"
          style={{ left: Math.min(menu.x, innerWidth - 150), top: Math.min(menu.y, innerHeight - 90) }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              void run('kwPin', menu.atom.id)
              setMenu(undefined)
            }}
          >
            {menu.atom.isPinned ? '取消钉选' : '📌 钉选常驻'}
          </button>
          <button
            className="danger"
            onClick={() => {
              void run('kwBlock', menu.atom.id)
              setMenu(undefined)
            }}
          >
            🚫 永久拉黑
          </button>
        </div>
      )}
    </div>
  )
}
