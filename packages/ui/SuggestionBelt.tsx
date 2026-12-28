import React from 'react'
import type { Snap } from '../service/state'
import { label, dim } from '../core/engine'
import { Glyph, Filigree } from './Art'
import { X, format, type Op } from './Icons'

export function SuggestionBelt({
  s,
  belt,
  why,
  explain,
  run,
  canWrite,
  onDirectInsert,
}: {
  s: Snap
  belt: React.RefObject<HTMLDivElement | null>
  why: string
  explain: (id: string) => void
  run: Op
  canWrite: boolean
  onDirectInsert: (id: string, phrase: string) => void
}) {
  const whyItem = s.full.find((x) => x.id === why)
  return (
    <section className="fl-suggestions" aria-label="下一步建议">
      {!s.full.length && !s.status.startsWith('本轮无需') && (
        <div className="note">
          {s.generating
            ? '正在结合本轮回答生成…'
            : s.quiet
              ? '本轮已收尾，暂不建议继续。'
              : '没有足够依据预测下一句，可选关键词组合。'}
        </div>
      )}
      <div ref={belt} className="fl-belt" data-count={s.full.length}>
        {s.full.map((v, i) => {
          const action = v.ids.find((x) => dim(x) === 'action')!
          const chosen =
            s.edit.draft?.id === v.id &&
            s.edit.draft.text === v.text &&
            v.ids.every((x) => s.edit.selected.includes(x))
          const phrase = v.text ?? format(v.ids, s)
          return (
            <article
              className="fl-card"
              key={v.id}
              data-cid={v.id}
              data-tone={i % 3}
              data-selected-card={chosen}
            >
              <Filigree variant={i % 3} />
              <button
                className="phrase"
                title={phrase + (canWrite ? '（双击直接填入草稿）' : '')}
                aria-label={phrase}
                aria-pressed={chosen}
                onClick={() => run('adopt', v.id)}
                onDoubleClick={() => {
                  if (canWrite) onDirectInsert(v.id, phrase)
                }}
              >
                <span className="fl-title">
                  <span className="fl-symbol">
                    <Glyph name={chosen ? 'check' : action} size={17} />
                  </span>
                  {v.title ?? label(action)}
                </span>
                <span className="fl-sentence">{phrase}</span>
              </button>
              <div className="fl-tools">
                {canWrite && (
                  <button
                    className="icon fl-quick-fill"
                    title="直接填入草稿"
                    aria-label="直接填入草稿"
                    onClick={() => onDirectInsert(v.id, phrase)}
                  >
                    <Glyph name="insert" size={14} />
                  </button>
                )}
                <button
                  className="icon"
                  title="为何推荐"
                  aria-pressed={why === v.id}
                  onClick={() => explain(why === v.id ? '' : v.id)}
                >
                  <X type="why" />
                </button>
                <button className="icon" title="不相关" onClick={() => run('reject', v.id)}>
                  <X />
                </button>
              </div>
            </article>
          )
        })}
      </div>
      {whyItem && (
        <div className="note row">
          <span>
            {whyItem.text ?? format(whyItem.ids, s)}　{whyItem.why}
          </span>
          <button className="icon" title="收起说明" onClick={() => explain('')}>
            <X />
          </button>
        </div>
      )}
    </section>
  )
}
