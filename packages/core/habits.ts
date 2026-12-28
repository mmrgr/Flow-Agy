import { intentOf } from './focus'
import { dim, parse, uniq, label } from './engine'
import { short, redact, type Frame } from './context'
export type Mode = 'basic' | 'style' | 'deep'
export function observe(f: Frame, text: string, prior = '', mode: Mode = 'basic') {
  if (f.protect) return
  const r = redact(text)
  if (!r || r.length < 2 || r.startsWith('/') || r.startsWith('<') || r.length > 1800) return
  const ids = parse(r).yes
  const next = ids.find((x) => dim(x) === 'action' && r.startsWith(label(x))) || intentOf(r)
  const intent =
    next === 'continue'
      ? f.signal.kind === 'plan'
        ? 'build'
        : 'reason'
      : next === 'stop'
        ? ''
        : next || ids.find((x) => dim(x) === 'action') || ''
  const lead =
    r.match(/^(?:我希望|直接帮我|帮我|先别急着|我想|你先|麻烦|请先|先把|能不能|可以|先|直接|请)/)?.[0] ?? ''
  const style = {
    lead,
    question: /[？?]|能否|能不能|怎么|如何/.test(r),
    brief: r.length < 42,
    compare: /比较|对比|差异/.test(r),
    evidence: /实际|实测|证据|验证|跑一下/.test(r),
    limits: /只用|不要|先不|仅|尽量|别/.test(r),
  }
  const edits =
    prior && prior !== text
      ? {
          shrink: r.length < prior.length,
          dropPlease: prior.startsWith('请') && !r.startsWith('请'),
          addedLimit: style.limits && !/只用|不要|先不|仅|尽量|别/.test(prior),
        }
      : undefined
  const tags = uniq([...f.scene.goal, ...f.scene.known])
    .filter((x) => dim(x) !== 'target')
    .slice(0, 14)
  let fragment = ''
  if (mode === 'deep') fragment = short(r, 220)
  if (mode === 'style') {
    fragment = r.replace(/[\x60“「《].*?[\x60”」》]/g, '【对象】')
    for (const e of [...f.focus, ...f.scene.known.filter((x) => dim(x) === 'target').map(label)].sort(
      (a, b) => b.length - a.length,
    ))
      fragment = fragment.replaceAll(e, '【对象】')
    fragment = short(fragment.replace(/[a-z0-9_./\\-]{2,}/gi, '【对象】'), 110)
  }
  return {
    area: f.signal.area,
    kind: f.signal.kind,
    next,
    task: f.scene.task,
    stage: f.scene.stage,
    outcome: f.scene.outcome,
    tags,
    style,
    intent,
    edits,
    fragment,
    mode,
  }
}
export type Habit = NonNullable<ReturnType<typeof observe>>
export function preferences(rows: Habit[], f: Frame, rejectedIntents: string[] = []) {
  const tags = new Set([...f.scene.goal, ...f.scene.known])
  const ranked = rows
    .flatMap((h, i) => {
      if (!h.intent || h.stage === 'opening') return []
      const subject =
        h.area === f.signal.area &&
        (h.area !== 'general' ||
          (h.stage === 'release' && f.scene.stage === 'release' && h.tags.some((t) => tags.has(t))))
      const task = h.task !== 'other' && h.task === f.scene.task
      const kind = h.kind === f.signal.kind && h.kind !== 'answer'
      const stage = h.stage !== 'unknown' && h.stage === f.scene.stage
      const shared = h.tags.filter((t) => tags.has(t)).length
      if (!subject && !task && !(kind && shared >= 1)) return []
      if (h.area && h.area !== 'general' && f.signal.area !== 'general' && !subject) return []
      const score =
        Number(subject) * 5 +
        Number(task) * 2 +
        Number(kind) * 4 +
        Number(stage) * 1.5 +
        Math.min(shared, 3) +
        1 / (1 + i / 30)
      return score >= 4 ? [{ h, score }] : []
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
  const votes: Record<string, number> = {}
  let weight = 0
  for (const { h, score } of ranked) {
    if (h.intent) votes[h.intent] = (votes[h.intent] ?? 0) + score
    if (h.intent) weight += score
  }
  const styles = ranked.length >= 3 ? ranked : rows.slice(0, 20).map((h) => ({ h }))
  const n = ranked.length,
    common = (p: (h: Habit) => boolean) =>
      styles.length >= 2 && styles.filter((x) => p(x.h)).length >= styles.length * 0.5
  const style = [
    common((h) => h.style.question) && '用自然问句',
    common((h) => h.style.brief) && '一句短句',
    common((h) => h.style.evidence) && '重实际验证',
    common((h) => h.style.limits) && '明确边界',
    common((h) => !!h.edits?.dropPlease) && '不加请字',
    common((h) => h.style.compare) && '喜欢对比',
  ]
    .filter(Boolean)
    .join('、')
  const leads = styles.map((x) => x.h.style.lead).filter(Boolean)
  const lead = leads.find((l) => leads.filter((x) => x === l).length >= Math.max(2, styles.length / 3)) ?? ''
  const tendency = ranked.reduce<Record<string, number>>((counts, { h }) => {
    const intent = h.next || h.intent
    if (intent) counts[intent] = (counts[intent] || 0) + 1
    return counts
  }, {})
  const best = Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0]
  const similarity = (id: string) => (votes[id] ?? 0) / (weight + 6)
  const avoidCounts = rejectedIntents.reduce<Record<string, number>>((acc, id) => {
    if (id) acc[id] = (acc[id] || 0) + 1
    return acc
  }, {})
  const avoid = Object.entries(avoidCounts)
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => label(id))
  return {
    n,
    tendency,
    repeat: ranked.filter((x) => x.h.next === 'continue').length,
    style,
    lead,
    best,
    avoid,
    similarity,
    examples: ranked
      .filter((x) => x.score >= 5 && x.h.fragment)
      .map((x) => x.h)
      .slice(0, 5),
  }
}
export type Preferences = ReturnType<typeof preferences>
