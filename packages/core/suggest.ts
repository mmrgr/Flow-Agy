import { words, label, dim, conflict, uniq, compose, type Edit, type Item, type pool } from './engine'
import type { Frame } from './context'
import { local } from './continuation'
import type { Preferences } from './habits'
import { permitted, type Draft } from './generation'
import type { Config } from './config'
type Pool = ReturnType<typeof pool>
function grams(s: string) {
  const t = s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  return new Set(Array.from(t.slice(1), (_, i) => t.slice(i, i + 2)))
}
function overlap(a: Set<string>, b: Set<string>) {
  let n = 0
  for (const g of a) if (b.has(g)) n++
  return (2 * n) / Math.max(1, a.size + b.size)
}
export function enrich(
  base: Pool,
  f: Frame,
  p: Preferences,
  gen: Draft[],
  e: Edit,
  c: Config,
  labels: Record<string, string>,
) {
  const all = new Map(base.all.map((v) => [v.id, v]))
  const register = (text: string, d: string) => {
    const standard = base.all.find((v) => label(v.id).toLowerCase() === text.toLowerCase() && dim(v.id) === d)
    if (standard) return standard.id
    const exists = Object.keys(labels).find((x) => labels[x] === text && dim(x) === d)
    const id = exists ?? 'ctx.' + d + '.' + Object.keys(labels).length
    labels[id] = text
    if (!e.excluded.includes(id) && !all.has(id)) {
      const x = {
        id,
        ids: [id],
        score: 0.88,
        x: [1, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
        from: ['当前对话'],
        why: '当前会话提及',
        before: 0,
      }
      all.set(id, x)
      base.all.push(x)
      if (!e.selected.includes(id) && !e.pins.some((k) => conflict(k, id))) base.candidates.push(x)
    }
    return id
  }
  const known = (text: string) =>
    Object.values(words).find((w) => w.label.toLowerCase() === text.toLowerCase())
  const dynamic = uniq([f.topic, ...gen.flatMap((x) => x.keys), ...f.focus])
    .filter(Boolean)
    .slice(0, 19)
  for (const term of dynamic) {
    const w = known(term)
    if (!w)
      register(
        term,
        term === f.topic || (f.focus.includes(term) && /^[A-Za-z]/.test(term)) ? 'target' : 'focus',
      )
  }
  const term = (id: string) => labels[id] ?? label(id)
  const pinned = e.pins,
    last = f.turns.at(-1)!,
    ref = grams(last.user + f.pending + f.topic)
  const ideas: { d: Draft; source: string; id: string }[] = []
  gen.forEach((d, i) => ideas.push({ d, source: '模型生成', id: 'g' + i }))
  p.examples.forEach((h, i) => {
    if (
      !h.intent ||
      !f.topic ||
      (!h.fragment.includes('【对象】') && !(h.mode === 'deep' && h.fragment.includes(f.topic))) ||
      h.fragment.split('【对象】').length > 3
    )
      return
    const text = h.fragment.replaceAll('【对象】', f.topic)
    ideas.push({
      d: { text, intent: h.intent, title: label(h.intent), keys: [] },
      source: '历史匹配',
      id: 'h' + i,
    })
  })
  local(f, p).forEach((d, i) => ideas.push({ d, source: '本地预测', id: 'l' + i }))
  const options: Item[] = []
  for (const { d, source, id } of ideas) {
    const act = all.get(d.intent)
    if (
      !act ||
      !permitted(f, d) ||
      e.rejected.includes(id) ||
      e.excluded.some((k) => d.text.includes(term(k))) ||
      c.prefs.disabled.some((k) => d.text.includes(label(k)))
    )
      continue
    const isGen = id.startsWith('g')
    const matched = base.all
      .filter((x) => dim(x.id) !== 'action' && d.text.toLowerCase().includes(term(x.id).toLowerCase()))
      .map((x) => x.id)
    let ids = uniq([
      d.intent,
      ...matched.filter((x) => dim(x) === 'target').slice(0, 1),
      ...matched.filter((x) => dim(x) !== 'target').slice(0, 4),
    ])
    if (isGen) {
      // Never drop a model candidate just because a dictionary substring inside its prose conflicts.
      const safe: string[] = [d.intent]
      for (const tag of ids.slice(1)) {
        if (!pinned.some((p) => conflict(p, tag)) && !safe.some((s) => conflict(s, tag))) safe.push(tag)
      }
      ids = safe
    } else if (
      pinned.some((x) => ids.some((y) => conflict(x, y))) ||
      ids.some((x) => ids.some((y) => conflict(x, y)))
    )
      continue
    const extra = uniq([...pinned, ...f.locks]).filter((x) => !ids.includes(x) && all.has(x))
    const text = amend(d.text, extra, labels, c.prefs.language)
    const style =
      (p.style.includes('问句') && text.includes('？') ? 0.04 : 0) +
      (p.style.includes('短句') && text.length < 42 ? 0.03 : 0)
    const affinity = p.similarity(d.intent)
    const coverage = overlap(grams(text), ref)
    const cond = e.selected.filter((x) => ids.includes(x)).length
    const relevance =
      (d.intent === 'test' && (/未测试|未验证/.test(f.pending) || f.scene.stage === 'implement') ? 0.3 : 0) +
      (d.intent === 'debug' && f.scene.outcome === 'failed' ? 0.3 : 0) +
      (d.intent === 'test' &&
      f.signal.solved &&
      !/验证|测试/.test(last.answer) &&
      /修复|修好/.test(last.answer)
        ? 0.2
        : 0) +
      (d.intent === 'docs' && f.signal.solved && /已交付|已发布/.test(last.answer) ? 0.2 : 0) +
      (d.title === '对比选项' || d.title === '接着做' ? 0.22 : 0)
    const score =
      relevance +
      (id === 'g0' ? 1.2 : 0) +
      (f.signal.area === 'extract' && d.title === '梳理原理' ? 0.25 : 0) +
      (source === '模型生成' ? 2.6 : source === '历史匹配' ? 0.82 : 0.7) -
      Number(id.slice(1)) * (source === '模型生成' ? 0.15 : 0.04) +
      act.score * 0.28 +
      coverage * 0.36 +
      affinity * 0.6 +
      style +
      cond * 0.13
    const why = [
      source,
      f.pending ? '承接未决事项' : f.topic ? '当前主题：' + f.topic : '承接最近回答',
      p.n && affinity ? '参考 ' + p.n + ' 条相似输入' : '',
      p.style,
    ]
      .filter(Boolean)
      .join(' · ')
    options.push({
      ...act,
      id,
      ids: uniq([...ids, ...extra]),
      score,
      why,
      text,
      title: d.title,
      from: [source],
    })
  }
  // Different action tags can still produce three near-identical questions.
  const phrasing = (text: string) =>
    /建议|推荐|哪[个几]|差别|区别|优劣/.test(text)
      ? 'choice'
      : /验证|测试|实测|再试|查一下|检查/.test(text)
        ? 'check'
        : /[？?]|怎么|为什么/.test(text)
          ? 'ask'
          : /改|优化|调整|增加/.test(text)
            ? 'edit'
            : 'do'
  const chosen: Item[] = []
  while (options.length) {
    const ranked = options
      .map((x) => ({
        x,
        value:
          x.score -
          Math.max(
            0,
            ...chosen.map(
              (y) =>
                overlap(grams(x.text!), grams(y.text!)) * 0.55 +
                (y.ids[0] === x.ids[0] ? 0.75 : 0) +
                (phrasing(x.text!) === phrasing(y.text!) ? 0.19 : 0),
            ),
          ),
      }))
      .sort((a, b) => b.value - a.value)
    const next = ranked[0].x
    options.splice(options.indexOf(next), 1)
    if (
      !chosen.some(
        (y) =>
          overlap(grams(y.text!), grams(next.text!)) >
          (next.id.startsWith('g') && y.id.startsWith('g') ? 0.85 : 0.72),
      )
    )
      chosen.push(next)
  }
  // Do not dilute an accepted model answer with generic offline variants.
  const direct = chosen.filter((x) => x.id.startsWith('g'))
  base.full = direct.length ? direct : chosen
  for (const x of base.candidates) {
    const m = base.full.findIndex((v) => v.ids.includes(x.id))
    if (m >= 0) x.score += 0.18 / (1 + m)
    if (dim(x.id) === 'action') x.score += p.similarity(x.id) * 0.55
  }
  return base
}
function amend(t: string, ids: string[], labels: Record<string, string>, language: string) {
  const extra = ids.filter((x) => !t.includes(labels[x] ?? label(x)))
  const details = extra.filter((x) => dim(x) !== 'constraints').map((x) => labels[x] ?? label(x))
  const limits = extra.filter((x) => dim(x) === 'constraints').map(label)
  if (details.length) t += ' 也请考虑' + details.join('、') + '。'
  if (limits.length) t += ' ' + limits.join('，') + '。'
  if (language === 'en' && !t.includes('英文回答')) t += ' 请用英文回答。'
  return t
}
export function preview(e: Edit, labels: Record<string, string>, language: string, full: Item[]) {
  const match = e.draft
  if (match?.text && match.ids.every((x) => e.selected.includes(x)))
    return (
      amend(
        match.text,
        e.selected.filter((x) => !match.ids.includes(x)),
        labels,
        language,
      ) + e.custom
    )
  const specific = e.selected.filter((x) => x.startsWith('ctx.'))
  const fitting = full.find(
    (v) =>
      v.text &&
      specific.length &&
      specific.every((x) => v.ids.includes(x)) &&
      e.selected.every((x) => !v.ids.some((y) => conflict(x, y))),
  )
  if (fitting && (!match || !match.ids.some((x) => !e.selected.includes(x) && fitting.ids.includes(x))))
    return (
      amend(
        fitting.text!,
        e.selected.filter((x) => !fitting.ids.includes(x)),
        labels,
        language,
      ) + e.custom
    )
  if (specific.length && e.selected.some((x) => dim(x) === 'action')) {
    const verb = e.selected.find((x) => dim(x) === 'action')!
    const about = specific.map((x) => labels[x]).join('、')
    const natural: Record<string, string> = {
      reason: '把' + about + '再展开讲讲，最关键的前提是什么？',
      test: '怎么验证' + about + '实际达到了预期？',
      debug: '先定位' + about + '出问题的原因，再给我修复思路。',
      compare: '围绕' + about + '比较一下两种做法的实际差别。',
      plan: '把' + about + '拆成可以逐步验证的几步。',
      build: '直接把' + about + '做出来，完成后让我看看实际效果。',
    }
    if (natural[verb])
      return (
        amend(
          natural[verb],
          e.selected.filter((x) => !specific.includes(x) && x !== verb),
          labels,
          language,
        ) + e.custom
      )
  }
  const known = e.selected.filter((x) => !specific.includes(x))
  const main = compose(known, '', language)
  return amend(main, specific, labels, language).replace(/^ 也请考虑/, '围绕') + e.custom
}
