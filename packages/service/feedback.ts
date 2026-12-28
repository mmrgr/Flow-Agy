import { type Session } from './state'
import { dim, uniq, parse } from '../core/engine'
import { confirmed, editDistance, localTime, version, type Sample } from '../core/learn'
import { dims, limits } from '../core/config'
export const normalize = (t: string) =>
  t
    .trim()
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
export function settle(s: Session, text: string, at: number): Sample | undefined {
  const r = s.round,
    c = s.config,
    d = c.display
  if (!r || !r.active || !c.learning.enabled || s.temp || !limits(d).on || at - r.at > 1800000 || at < r.at)
    return
  const ids = confirmed(text)
  if (!ids.length) return
  const exact = r.applied !== '' && normalize(r.applied) === normalize(text)
  const selected = uniq([...r.edit.selected, ...r.appliedIds])
  const pos: Sample['pos'] = {},
    neg: Sample['neg'] = {},
    pairs: Sample['pairs'] = {}
  const parsed = parse(text).yes
  for (const id of ids) pos[id] = exact && r.appliedIds.includes(id) ? 1 : selected.includes(id) ? 0.8 : 0.7
  for (const id of uniq([...r.edit.excluded, ...r.edit.replaced])) {
    if (
      parsed.includes(id) ||
      r.edit.selected.includes(id) ||
      !r.shown.has(id) ||
      !r.snapshots.get(0)?.has(id)
    )
      continue
    if (
      ['action', 'target'].includes(dim(id)) &&
      parsed.some((x) => dim(x) === dim(id)) &&
      !ids.some((x) => dim(x) === dim(id))
    )
      continue
    neg[id] = r.edit.excluded.includes(id) ? 0.8 : 0.6
  }
  for (const a of ids)
    for (const b of Object.keys(neg)) {
      const d = dim(a)
      if (d !== dim(b) || (pairs[d]?.length ?? 0) >= 4) continue
      const frozen = r.snapshots.get(r.evidence.get(b) ?? 0),
        p = frozen?.get(a),
        n = frozen?.get(b)
      if (!p || !n || p.rev !== n.rev) continue
      ;(pairs[d] ??= []).push({
        pos: a,
        neg: b,
        confidence: Math.min(pos[a], neg[b]),
        delta: p.x.map((v, i) => v - n.x[i]),
      })
    }
  const initial = r.snapshots.get(0)
  return {
    scene: r.scene,
    at,
    pos,
    neg,
    pairs,
    source: exact ? 'direct' : selected.some((x) => ids.includes(x)) ? 'edited' : 'typed',
    version,
    time: localTime(at),
    n: d.fullCount,
    k: d.keywordTotal,
    miss: ids.filter((x) => !initial?.has(x)),
    low: ids.filter((x) => initial?.has(x) && !r.initialShown.has(x)),
    edited: !!r.applied && !exact && r.appliedIds.every((x) => ids.includes(x)),
    distance: r.applied ? editDistance(r.applied, text) : null,
    kept: ids.filter((x) => r.clicked.includes(x)),
    added: uniq(
      r.clicked.filter((x) => r.shown.has(x) && !r.scene.goal.some((y) => dim(y) === dim(x))).map(dim),
    ),
    interactive: r.clickedOnce,
    shown: [...r.shown],
    pre: r.firstKeys,
    post: r.clickKeys,
    clicks: uniq(r.clicked),
    top: r.initialFull.slice(0, 3),
    mode: d.mode,
    order: d.order,
    limits: Object.fromEntries(dims.map((x) => [x, limits(d).cap(x)])),
  }
}
