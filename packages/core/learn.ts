import { W, dot, dim, uniq, words, type Ranker, type Scene, label, parse } from './engine'
import type { Config } from './config'
export const day = 86400000,
  version = '1:1'
type Pair = { delta: number[]; confidence: number; pos: string; neg: string }
export type Sample = {
  scene: Scene
  at: number
  source: string
  pos: Record<string, number>
  neg: Record<string, number>
  pairs: Record<string, Pair[]>
  version: string
  n: number | null
  k: number | null
  time: string
  miss: string[]
  low: string[]
  edited: boolean
  distance: number | null
  kept: string[]
  shown: string[]
  added: string[]
  interactive: boolean
  pre: string[]
  post: string[]
  clicks: string[]
  top: string[][]
  order: string[]
  limits: Record<string, number | null>
  mode: string
}
export type Count = { p: number; n: number; t: number }
export const decay = (now: number, last: number, half: number) =>
  2 ** (-Math.max(now - last, 0) / (half * day))
export function prior(c: Count | undefined, t: number, half: number, parent = 0.5) {
  if (!c) return parent
  const f = decay(t, c.t, half)
  return (c.p * f + 6 * parent) / ((c.p + c.n) * f + 6)
}
function simplex(v: number[]) {
  const u = v.slice().sort((a, b) => b - a)
  let sum = 0,
    theta = 0
  u.forEach((x, i) => {
    sum += x
    const a = (sum - 1) / (i + 1)
    if (x > a) theta = a
  })
  return v.map((x) => Math.max(0, x - theta))
}
export function update(w: number[], pairs: Pair[]) {
  const g = w.map(() => 0),
    batch = pairs.slice(0, 4)
  if (!batch.length) return w
  for (const { delta, confidence } of batch) {
    const q = 1 / (1 + Math.exp(-4 * dot(w, delta)))
    delta.forEach((x, i) => (g[i] += (4 * confidence * (1 - q) * x) / batch.length))
  }
  return simplex(w.map((x, i) => x + 0.05 * (g[i] - 0.02 * (x - W[i]))))
}
export const localTime = (t: number) => {
  const d = new Date(t)
  return ([0, 6].includes(d.getDay()) ? 'we' : 'wd') + Math.floor(d.getHours() / 6)
}
export function similarity(a: Scene, b: Scene) {
  return (['task', 'stage', 'outcome', 'previous'] as const).reduce(
    (s, k, i) => s + (a[k] === b[k] && !['other', 'unknown'].includes(a[k]) ? [0.35, 0.3, 0.2, 0.15][i] : 0),
    0,
  )
}
function buckets(s: Scene) {
  const task = 'task:' + s.task,
    stage = task + ':' + s.stage
  return ['personal', 'project', task, stage, stage + ':' + s.outcome + ':' + s.previous, 'recent']
}
function half(key: string) {
  return key === 'personal' ? 90 : key === 'project' ? 30 : key === 'recent' ? 3 : 14
}
export class Model {
  counts = new Map<string, Count>()
  vectors = new Map<string, { w: number[]; t: number }>()
  dirty = new Set<string>()
  changed = new Set<string>()
  history: Sample[] = []
  total = 0
  weight(d: string, at: number) {
    const rec = this.vectors.get(d)
    if (!rec) return W
    const scale = decay(at, rec.t, 30)
    return W.map((w, i) => w + scale * (rec.w[i] - w))
  }
  train(s: Sample) {
    const ids = Object.keys(s.pos).filter((id) => Object.hasOwn(words, id))
    const inc = (b: string, id: string, p = 1, n = 0) => {
      const k = b + '|' + id,
        c = this.counts.get(k) ?? { p: 0, n: 0, t: s.at },
        q = decay(s.at, c.t, half(b))
      this.counts.set(k, { p: c.p * q + p, n: c.n * q + n, t: Math.max(s.at, c.t) })
      this.dirty.add(k)
    }
    const keys = [...buckets(s.scene), 'time:' + s.time]
    for (const id of uniq([...ids, ...Object.keys(s.neg)]))
      for (const key of keys) inc(key, id, s.pos[id] ?? 0, s.neg[id] ?? 0)
    if (ids.length) inc('time:' + s.time, '*')
    for (const a of ids) {
      inc('co:' + a, '*')
      for (const b of ids) if (a !== b) inc('co:' + a, b)
    }
    if (s.version === version)
      for (const [d, pairs] of Object.entries(s.pairs))
        if (pairs.length) {
          this.vectors.set(d, { w: update(this.weight(d, s.at), pairs), t: s.at })
          this.changed.add(d)
        }
    this.total++
    this.history.unshift(s)
    if (this.history.length > 200) this.history.pop()
  }
  rank(
    scene: Scene,
    t: number,
    c: Config,
    recent: { at: number; ids: string[] }[] = [],
    shared?: Map<string, Count>,
    online = true,
    conditional = true,
  ): Ranker {
    const keys = buckets(scene),
      time = 'time:' + localTime(t)
    const read = (b: string, x: string) => this.counts.get(b + '|' + x)
    const hist = this.history.filter((s) => s.at <= t && t - s.at <= 90 * day)
    const near = hist
      .map((s) => ({ s, score: similarity(s.scene, scene) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.s.at - a.s.at)
      .slice(0, 10)
      .map((v) => v.s)
    const same = hist
      .filter(
        (x) => x.scene.task === scene.task && x.scene.stage === scene.stage && Object.keys(x.pos).length,
      )
      .slice(0, 5)
    const common = new Set(near.flatMap((x) => Object.keys(x.pos)))
    const misses = new Set(hist.filter((s) => s.scene.task === scene.task).flatMap((x) => x.miss))
    const freq = uniq(hist.slice(0, 30).flatMap((s) => Object.keys(s.pos)))
      .sort((a, b) => (read('recent', b)?.p ?? 0) - (read('recent', a)?.p ?? 0))
      .slice(0, 8)
    const rows = near.map((x) => Object.keys(x.pos)).filter((a) => a.some((x) => dim(x) === 'action'))
    const stored = new Map<string, number[]>()
    return {
      history: rows,
      sources: (id) => [
        ...(common.has(id) ? ['相似情景'] : []),
        ...(misses.has(id) ? ['漏召回'] : []),
        ...(freq.includes(id) ? ['近期'] : []),
      ],
      weight: (d) => (online ? this.weight(d, t) : W),
      reason: (id) => {
        const n = same.filter((s) => s.pos[id]).length
        return same.length >= 3 && n
          ? '本项目最近 ' + same.length + ' 次同类情景中，' + n + ' 次提交包含「' + label(id) + '」。'
          : ''
      },
      features: (id, selected) => {
        let features = stored.get(id)
        if (!features) {
          const personal = prior(shared?.get(id) ?? read('personal', id), t, 90)
          const project = prior(read(keys[1], id), t, 30, shared ? personal : 0.5)
          const task = prior(read(keys[2], id), t, 14, project),
            stage = prior(read(keys[3], id), t, 14, task)
          const scenario = prior(read(keys[4], id), t, 14, stage)
          const session = recent
            .slice(-6)
            .reduce((sum, s) => sum + (s.ids.includes(id) ? decay(t, s.at, 2 / 24) : 0), 0)
          const rec = prior(read('recent', id), t, 3)
          const timeValue = (read(time, '*')?.p ?? 0) >= 20 ? prior(read(time, id), t, 14) : 0.5
          features = [personal, scenario, task, (rec * 6 + session) / (6 + session), timeValue]
          stored.set(id, features)
        }
        const adjusted =
          conditional && selected.length
            ? selected.reduce((sum, x) => {
                const both = read('co:' + x, id),
                  all = read('co:' + x, '*')
                return (
                  sum +
                  ((both ? both.p * decay(t, both.t, 14) : 0) + 3) /
                    ((all ? all.p * decay(t, all.t, 14) : 0) + 6)
                )
              }, 0) / selected.length
            : 0.5
        return [...features, adjusted]
      },
    }
  }
}
export function editDistance(a: string, b: string) {
  if (a === b) return 0
  // Keep adversarial pastes off the hot path; long edits are unmeasured.
  if (a.length * b.length > 4e6) return null
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++)
      cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + Number(a[i - 1] !== b[j - 1])))
    prev = cur
  }
  return prev[b.length] / Math.max(1, a.length, b.length)
}
export function confirmed(text: string) {
  const ids = parse(text).yes
  return ids.filter(
    (id) => !['action', 'target'].includes(dim(id)) || ids.filter((x) => dim(x) === dim(id)).length === 1,
  )
}
