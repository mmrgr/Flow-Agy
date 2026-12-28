import dict from './dictionary.json'
import { type Config, limits } from './config'
export const words: Record<string, (typeof dict.words)[number]> = Object.fromEntries(
  dict.words.map((w) => [w.id, w]),
)
export const W = [0.22, 0.12, 0.1, 0.22, 0.1, 0.09, 0.03, 0.12]
export const uniq = <T>(a: T[]) => [...new Set(a)]
export const dim = (id: string) => words[id]?.dim ?? (id.startsWith('ctx.') ? id.split('.')[1] : 'custom')
export const label = (id: string) => words[id]?.label ?? id
const single = (id: string) => ['action', 'target'].includes(dim(id))
export function conflict(a: string, b: string) {
  return (
    a !== b &&
    ((single(a) && dim(a) === dim(b)) || words[a]?.excludes.includes(b) || words[b]?.excludes.includes(a))
  )
}
const norm = (s: string) => s.toLowerCase()
export function parse(s: string) {
  const hits: { id: string; pos: number; end: number; neg: boolean }[] = []
  const t = norm(s.slice(0, 24000))
  for (const w of dict.words)
    for (const alias of w.aliases) {
      const a = norm(alias)
      let i = -1
      while ((i = t.indexOf(a, i + 1)) >= 0) {
        if (/^[a-z]/.test(a) && (/[a-z0-9]/.test(t[i - 1] || '') || /[a-z0-9]/.test(t[i + a.length] || '')))
          continue
        const before = t.slice(Math.max(0, i - 12), i).trimEnd()
        hits.push({
          id: w.id,
          pos: i,
          end: i + a.length,
          neg:
            w.negative.some((p) => before.endsWith(p)) ||
            /(?:不|别|禁止|无需)(?:要|再|去|直接|继续|进行|先|尝试|使用|采用|做|去做){1,4}$/.test(before),
        })
        if (hits.length > 1500) break
      }
    }
  hits.sort((a, b) => a.pos - b.pos || b.end - a.end)
  let end = 0
  const yes: string[] = [],
    no: string[] = []
  for (const h of hits) {
    if (h.pos < end) continue
    end = h.end
    ;(h.neg ? no : yes).push(h.id)
  }
  if (/只讨论|仅讨论/.test(t)) yes.push('reason')
  if (yes.includes('nocode')) no.push('build')
  if (yes.includes('readonly')) no.push('build', 'fix')
  return { yes: uniq(yes.filter((x) => !no.includes(x))), no: uniq(no) }
}
export type Scene = {
  task: string
  stage: string
  outcome: string
  previous: string
  goal: string[]
  known: string[]
  denied: string[]
  rule: keyof typeof dict.transitions
}
export function classify(user: string, answer: string, previous = 'unknown', lastTarget = ''): Scene {
  const u = parse(user),
    a = parse(answer)
  const task = (s: string) =>
    /报错|错误|排查|修复|debug|故障/i.test(s)
      ? 'debug'
      : /架构|设计|方案|论证|讨论|比较/.test(s)
        ? 'design'
        : /评审|审查|review/i.test(s)
          ? 'review'
          : /文档|说明书|readme/i.test(s)
            ? 'docs'
            : /实现|编程|代码|开发|编码/.test(s)
              ? 'coding'
              : 'other'
  const fixed = /已(?:经)?修复|修复完成|问题已解决/.test(answer)
  const failed =
    !fixed &&
    /失败|报错|未解决|尚未修复|无法运行|error\b/i.test(answer) &&
    !/没有报错|无报错|0 个失败/.test(answer)
  const done = /已(?:经)?(?:实现|写入|完成开发|修改|添加|生成代码)|代码已|实现完成|补丁已/.test(answer)
  const outcome = failed
    ? 'failed'
    : /未测试|未验证|部分完成|尚未/.test(answer)
      ? 'partial'
      : fixed || done || /通过|成功|已完成/.test(answer)
        ? 'success'
        : 'unknown'
  const stage = fixed
    ? 'verify'
    : done && (!/测试通过|验证通过/.test(answer) || outcome === 'partial')
      ? 'implement'
      : /已发布|已交付|已上线|已打包|测试通过/.test(answer)
        ? 'release'
        : /回归|测试结果|验证完成|已验证/.test(answer)
          ? 'verify'
          : /实施计划|执行计划|步骤如下|计划已|已确定方案/.test(answer)
            ? 'plan'
            : /架构|方案|讨论|比较|探索|设计/.test(user + answer)
              ? 'explore'
              : 'unknown'
  const known = uniq([...u.yes, ...a.yes, ...(lastTarget ? [lastTarget] : [])]).filter(
    (x) => !u.no.includes(x),
  )
  return {
    task: failed ? 'debug' : task(user) === 'other' ? task(answer) : task(user),
    stage,
    outcome,
    previous: u.yes.find((x) => dim(x) === 'action') || previous,
    goal: u.yes,
    known,
    denied: u.no,
    rule: failed ? 'failed' : fixed ? 'fixed' : stage,
  }
}
export function compose(ids: string[], custom = '', language = 'zh') {
  const part = (d: string) =>
    ids
      .filter((x) => dim(x) === d)
      .map((x) => words[x]?.fragment ?? x)
      .join('、')
  const a = part('action'),
    t = part('target'),
    p = ids.filter((x) => dim(x) === 'platform').map(label)
  const lead = a
    ? (t ? '请针对' + (/^[A-Za-z]/.test(t) ? ' ' : '') + t + '，' : '请') + a
    : t
      ? '请围绕' + t + '继续说明'
      : ''
  const chunks = [
    lead,
    part('focus') && '重点关注' + part('focus'),
    part('method') && '采用' + part('method'),
    p.length ? '以 ' + p[0] + ' 为主' + (p.length > 1 ? '，兼容 ' + p.slice(1).join('、') : '') : '',
    part('deliverable') && '请给出' + part('deliverable'),
    part('constraints'),
    language === 'en' ? '请用英文回答' : '',
  ].filter(Boolean)
  return chunks.join('；') + (chunks.length ? '。' : '') + custom
}
export type Ranker = {
  features: (id: string, selected: string[]) => number[]
  weight: (d: string) => number[]
  sources: (id: string) => string[]
  history: string[][]
  reason: (id: string) => string
}
export const cold: Ranker = {
  features: () => [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
  weight: () => W,
  sources: () => [],
  history: [],
  reason: () => '',
}
export type Item = {
  id: string
  ids: string[]
  score: number
  text?: string
  title?: string
  x: number[]
  from: string[]
  why: string
  before: number
  position?: number
}
export type Edit = {
  draft?: { id: string; text: string; ids: string[] }
  selected: string[]
  pins: string[]
  excluded: string[]
  replaced: string[]
  rejected: string[]
  custom: string
}
export const empty = (): Edit => ({
  selected: [],
  pins: [],
  excluded: [],
  replaced: [],
  rejected: [],
  custom: '',
})
function stable(ids: string[]) {
  return 'v' + dict.version + ':' + [...ids].sort().join('+')
}
function jac(a: string[], b: string[]) {
  return a.filter((x) => b.includes(x)).length / (new Set([...a, ...b]).size || 1)
}
export function dot(a: number[], b: number[]) {
  return a.reduce((s, n, i) => s + n * b[i], 0)
}
export const compare = (a: Item, b: Item) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
const matchReason = {
  explore: '方案探索',
  plan: '计划已确定',
  implement: '完成实现后验证',
  verify: '验证阶段',
  release: '交付收尾',
  unknown: '通用下一步',
  failed: '失败后排查',
  fixed: '修复后回归',
}
export function pool(scene: Scene, c: Config, e: Edit, r: Ranker = cold) {
  const transition: string[] = dict.transitions[scene.rule]
  const hard = uniq([...scene.goal.filter((x) => dim(x) === 'constraints'), ...c.prefs.defaults]).filter(
    (x) => !scene.denied.includes(x) && !c.prefs.disabled.includes(x),
  )
  const deny = new Set([...scene.denied, ...c.prefs.disabled, ...e.excluded])
  const all: Item[] = []
  for (const w of dict.words) {
    const id = w.id,
      d = w.dim
    if (
      deny.has(id) ||
      hard.some((h) => conflict(id, h)) ||
      (d === 'target' && !scene.known.includes(id)) ||
      !(w.requires as string[]).every((x) => scene.known.includes(x))
    )
      continue
    const rule = c.prefs.favorites.includes(id)
      ? 1
      : d === 'action'
        ? transition[0] === id
          ? 1
          : transition.includes(id)
            ? 0.6
            : 0
        : scene.known.includes(id)
          ? 1
          : ['ux', 'risks', 'rules', 'list', 'local', 'planout', 'edges', 'test', 'cases'].includes(id)
            ? 0.6
            : 0
    const x = [rule, jac(scene.goal, [id]), ...r.features(id, e.selected)]
    const source = uniq(['规则', ...r.sources(id), ...(c.prefs.favorites.includes(id) ? ['收藏'] : [])])
    const score = dot(x, r.weight(d))
    all.push({
      id,
      ids: [id],
      x,
      score,
      from: source,
      why:
        r.reason(id) ||
        '规则 · ' + matchReason[scene.rule] + (scene.known.includes(id) ? '，本轮提及' + w.label : ''),
      before: 0,
    })
  }
  all.sort((a, b) => dot(b.x, W) - dot(a.x, W) || compare(a, b)).forEach((v, i) => (v.before = i + 1))
  all.sort(compare)
  const index = new Map(all.map((x) => [x.id, x]))
  const candidates = all.filter(
    (x) =>
      !e.selected.includes(x.id) &&
      !e.selected.some((y) => conflict(y, x.id) && (!single(y) || dim(y) !== dim(x.id))) &&
      !e.pins.some((y) => conflict(y, x.id)),
  )
  const mandatory = uniq([...e.pins, ...hard]).filter((x) => index.has(x))
  const actions = all.filter((x) => dim(x.id) === 'action' && !mandatory.some((y) => conflict(x.id, y)))
  const targets = all
    .filter((x) => dim(x.id) === 'target' && !mandatory.some((y) => conflict(x.id, y)))
    .sort((a, b) => scene.known.indexOf(a.id) - scene.known.indexOf(b.id))
    .slice(0, 1)
  const alternatives = new Map<string, Item>()
  function add(raw: string[], src = '规则') {
    const ids = uniq([...mandatory, ...raw])
    const action = ids.find((x) => dim(x) === 'action')
    if (!action || !ids.every((x) => index.has(x) && !ids.some((y) => conflict(x, y)))) return
    const id = stable(ids)
    if (e.rejected.includes(id)) return
    const prev = alternatives.get(id)
    if (prev) {
      prev.from = uniq([...prev.from, src])
      return
    }
    const other = ids.filter((x) => x !== action)
    const act = index.get(action)!
    const vector = act.x.map((v, i) =>
      other.length ? 0.5 * v + (0.5 * other.reduce((s, x) => s + index.get(x)!.x[i], 0)) / other.length : v,
    )
    const score = other.length
      ? 0.5 * act.score + (0.5 * other.reduce((s, x) => s + index.get(x)!.score, 0)) / other.length
      : act.score
    alternatives.set(id, {
      id,
      ids,
      score,
      x: vector,
      from: uniq([src, ...ids.flatMap((x) => index.get(x)!.from)]),
      why: act.why,
      before: 0,
    })
  }
  for (const a of actions) {
    for (const t of targets.length ? targets : [undefined]) add([a.id, ...(t ? [t.id] : [])])
  }
  for (const h of r.history) {
    const knownTarget = h.find((x) => dim(x) === 'target' && scene.known.includes(x)) ?? targets[0]?.id
    add([...h.filter((x) => dim(x) !== 'target'), ...(knownTarget ? [knownTarget] : [])], '历史')
  }
  const simple = [...alternatives.values()].sort(compare)[0]
  let beam = [...alternatives.values()].sort(compare).slice(0, 16)
  for (const d of ['focus', 'method', 'platform', 'deliverable', 'constraints']) {
    const ext = all
      .filter(
        (x) =>
          dim(x.id) === d &&
          (scene.known.includes(x.id) ||
            c.prefs.favorites.includes(x.id) ||
            x.from.includes('漏召回') ||
            (x.from.includes('相似情景') && x.from.includes('近期'))),
      )
      .slice(0, 3)
    for (const a of beam)
      for (const b of ext)
        if (
          a.ids.length < mandatory.length + 3 ||
          (d === 'deliverable' && a.ids.length < mandatory.length + 4)
        )
          add([...a.ids, b.id], '组合')
    beam = [...alternatives.values()].sort(compare).slice(0, 16)
  }
  const list = [...alternatives.values()].sort((a, b) => dot(b.x, W) - dot(a.x, W) || compare(a, b))
  list.forEach((v, i) => (v.before = i + 1))
  const full: Item[] = [],
    penalty = new Map<string, number>()
  // Offer different directions before alternate wordings of the same action.
  const actionOf = (v: Item) => v.ids.find((x) => dim(x) === 'action')!
  const breadth = Math.min(3, new Set(list.map(actionOf)).size),
    offered = new Set<string>()
  while (list.length && full.length < 100) {
    let best = 0,
      value = -Infinity
    for (let i = 0; i < list.length; i++) {
      const x = list[i],
        last = full.at(-1)
      const overlap = last ? Math.max(penalty.get(x.id) ?? 0, jac(x.ids, last.ids)) : 0
      penalty.set(x.id, overlap)
      if (offered.size < breadth && offered.has(actionOf(x))) continue
      const v = x.score - 0.15 * overlap
      if (v > value || (v === value && x.id < list[best].id)) {
        best = i
        value = v
      }
    }
    offered.add(actionOf(list[best]))
    full.push(list.splice(best, 1)[0])
  }
  if (simple && !full.includes(simple)) full.push(simple)
  return { all, full, candidates }
}
export function allocate(items: Item[], d: Config['display']) {
  const { cap, k } = limits(d),
    result: Item[] = [],
    count: Record<string, number> = {}
  const sorted = items
    .slice()
    .sort(
      (a, b) => b.score - a.score || d.order.indexOf(dim(a.id)) - d.order.indexOf(dim(b.id)) || compare(a, b),
    )
  for (const first of [true, false])
    for (const x of sorted) {
      if (result.length >= k) return result
      const group = dim(x.id),
        used = count[group] || 0
      if (used >= (cap(group) ?? Infinity) || (first && used) || result.includes(x)) continue
      result.push(x)
      count[group] = used + 1
    }
  return result
}
export type Change = {
  kind: 'select' | 'exclude' | 'reject' | 'adopt' | 'pin' | 'custom' | 'remove' | 'restore'
  id: string
  unlock?: boolean
}
export function change(old: Edit, op: Change, p: ReturnType<typeof pool>) {
  const e = structuredClone(old),
    { kind, id } = op
  if (kind === 'custom') {
    e.custom = id
    return e
  }
  if (kind === 'restore') {
    e.excluded = e.excluded.filter((x) => x !== id)
    e.rejected = e.rejected.filter((x) => x !== id)
    return e
  }
  if (kind === 'reject') {
    if (!p.full.some((v) => v.id === id)) throw Error('已过期')
    e.rejected.push(id)
    return e
  }
  if (kind === 'pin') {
    if (!e.selected.includes(id)) throw Error('请先选择')
    e.pins = e.pins.includes(id) ? e.pins.filter((x) => x !== id) : [...e.pins, id]
    return e
  }
  if (kind === 'remove' || kind === 'exclude') {
    if (kind === 'exclude' && !e.excluded.includes(id)) e.excluded.push(id)
    if (e.pins.includes(id) && !op.unlock) throw Error('固定冲突：' + label(id))
    e.selected = e.selected.filter((x) => x !== id)
    e.pins = e.pins.filter((x) => x !== id)
    return e
  }
  const incoming =
    kind === 'adopt' ? p.full.find((v) => v.id === id)?.ids : p.all.find((v) => v.id === id)?.ids
  if (!incoming) throw Error('建议已过期')
  const removed = e.selected.filter(
    (x) =>
      incoming.some((y) => conflict(x, y)) ||
      (kind === 'adopt' && !e.pins.includes(x) && !incoming.includes(x)),
  )
  if (
    !op.unlock &&
    removed.some(
      (x) =>
        e.pins.includes(x) || kind === 'adopt' || incoming.some((y) => dim(x) !== dim(y) && conflict(x, y)),
    )
  )
    throw Error('替换确认：' + removed.map(label).join('、') + ' → ' + incoming.map(label).join('、'))
  e.replaced = uniq([
    ...e.replaced,
    ...removed.filter((x) => single(x) && incoming.some((y) => dim(x) === dim(y))),
  ])
  e.selected = uniq([...e.selected.filter((x) => !removed.includes(x)), ...incoming])
  e.pins = e.pins.filter((x) => e.selected.includes(x))
  e.excluded = e.excluded.filter((x) => !incoming.includes(x))
  if (kind === 'adopt') {
    const item = p.full.find((v) => v.id === id)
    e.draft = item?.text ? { text: item.text, ids: item.ids, id } : undefined
  }
  return e
}
