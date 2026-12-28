import { Model, type Sample } from '../core/learn'
import { classify, dim, pool, empty, allocate, cold, words, type Scene } from '../core/engine'
import { defaults, type Config } from '../core/config'
import { Round, Session } from '../service/state'
import { settle } from '../service/feedback'
export type Frame = {
  profile: string
  project: string
  session: string
  at: number
  scene: Scene
  click: string[]
  target: string[]
  n: number | null
  k: number | null
  display?: Config['display']
  recorded?: Sample
  promptPair?: [string, string]
}
const transitions = [
  ['Flow 插件架构设计', 'Flow 有两种方案', 'build', 'reason', 'sqlite'],
  ['登录模块已实现', '已生成代码，未测试', 'review', 'test', 'unit'],
  ['接口报错', '接口仍报错，未解决', 'fix', 'debug', 'trace'],
  ['面板交付', '已交付面板', 'review', 'docs', 'list'],
  ['讨论 Flow 架构', 'Flow 方案比较', 'build', 'compare', 'table'],
  ['插件修复', '已修复插件', 'debug', 'test', 'replay'],
]
export function synthetic(n = 240, seed = 415) {
  let state = seed
  const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
  const rows: Frame[] = []
  for (let i = 0; i < n; i++) {
    const group = Math.floor(random() * 4),
      idx = Math.floor(random() * transitions.length)
    const [u, a, wrong, correct, extra] = transitions[idx]
    const scene = classify(u, a)
    const right = idx === 0 && group === 3 ? 'plan' : correct
    const action = random() < 0.12 ? wrong : right
    const target = scene.known.find((x) => dim(x) === 'target')!
    rows.push({
      profile: 'user' + (group >> 1),
      project: 'project' + (group % 2),
      session: String(group) + '-' + Math.floor(i / 24),
      at: Date.UTC(2026, 9, 1) + i * 3600000,
      scene,
      promptPair: [u, a],
      click: i % 3 ? [wrong, right] : [],
      target: [action, target, extra],
      n: [1, 3, 5][i % 3],
      k: [5, 12, 20][i % 3],
    })
  }
  return rows
}
const avg = (v: number[]) => (v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(4) : null)
export function replay(rows: Frame[]) {
  const groups = new Map<string, Model>(),
    recents = new Map<string, { at: number; ids: string[] }[]>()
  const stats: Record<
    string,
    {
      top1: number[]
      top3: number[]
      rr: number[]
      action: number[]
      recall: Record<string, number[]>
      by: Record<string, number[]>
    }
  > = {}
  const tally = { valid: 0, clicked: 0, kept: 0, typed: 0, typedHits: 0, discovered: 0 }
  for (const f of rows.slice().sort((a, b) => a.at - b.at)) {
    const scope = JSON.stringify([f.profile, f.project]),
      m = groups.get(scope) ?? new Model(),
      session = scope + f.session
    groups.set(scope, m)
    const c: Config = {
      ...defaults,
      display: f.display ?? { ...defaults.display, fullCount: f.n, keywordTotal: f.k },
    }
    const recent = recents.get(session) ?? []
    const freeze = (id: string) => {
      const edit = empty()
      if (id === 'D' && f.click.length) edit.selected = f.click.slice(-1)
      const p = pool(
        f.scene,
        c,
        edit,
        id === 'A' ? cold : m.rank(f.scene, f.at, c, recent, undefined, id !== 'B', id === 'D'),
      )
      return {
        full: p.full.map((x) => x.ids),
        keys: allocate(p.candidates, c.display).map((x) => x.id),
        all: p.all,
      }
    }
    const scenarios = ['A', 'B', 'C', ...(f.click.length ? ['D'] : [])]
    const predictions = scenarios.map(freeze)
    // Only consult ground truth after all four variants have been frozen.
    const ids = f.target,
      truth = ids.filter((x) => ['action', 'target'].includes(dim(x)))
    const valid =
      truth.length === 2 && truth.some((x) => dim(x) === 'action') && truth.some((x) => dim(x) === 'target')
    if (valid) tally.valid++
    scenarios.forEach((id, i) => {
      const v = predictions[i]
      const g = (stats[id] ??= { top1: [], top3: [], rr: [], action: [], recall: {}, by: {} })
      const rank = v.full.findIndex((row) => truth.every((x) => row.includes(x))) + 1
      const action = truth.find((x) => dim(x) === 'action')
      if (action) g.action.push(Number(v.full[0]?.includes(action)))
      if (valid) {
        const hit = Number(rank > 0 && rank <= 3)
        g.top1.push(Number(rank === 1))
        g.top3.push(hit)
        g.rr.push(rank ? 1 / rank : 0)
        for (const key of [f.scene.stage, 'N' + f.n + '/K' + f.k, m.total < 10 ? 'cold' : 'mature'])
          (g.by[key] ??= []).push(hit)
      }
      for (const x of ids) (g.recall[dim(x)] ??= []).push(Number(v.keys.includes(x)))
      if (id === 'C' && !f.click.length) {
        tally.typed++
        if (rank > 0 && rank <= 3) tally.typedHits++
      }
    })
    if (f.recorded) {
      m.train(f.recorded)
      recents.set(session, [...recent, { at: f.at, ids }].slice(-6))
      continue
    }
    const before = predictions[2]
    const s = new Session('s', 'p'),
      r = (s.round = new Round(f.scene, 'turn', f.at))
    s.local = { 'display.fullCount': f.n, 'display.keywordTotal': f.k }
    r.snapshots.set(0, new Map(before.all.map((x) => [x.id, { x: x.x, ids: x.ids, rev: 0 }])))
    r.initialFull = before.full
    r.firstKeys = before.keys
    r.shown = new Set([...before.keys, ...before.full.slice(0, f.n ?? Infinity).flat(), ...f.click])
    r.initialShown = new Set(r.shown)
    if (f.click.length) {
      tally.clicked++
      if (ids.includes(f.click.at(-1)!)) tally.kept++
      r.edit.replaced = f.click.slice(0, -1)
      r.edit.selected = f.click.slice(-1)
      r.clicked = f.click
      r.clickedOnce = true
      if (r.edit.selected.some((x) => !f.scene.goal.some((y) => dim(x) === dim(y)))) tally.discovered++
    }
    const sample = settle(s, ids.map((x) => words[x].label).join('，'), f.at)!
    if (sample) {
      m.train(sample)
      recents.set(session, [...recent, { at: f.at, ids: Object.keys(sample.pos) }].slice(-6))
    }
  }
  const metrics = Object.fromEntries(
    Object.entries(stats).map(([id, v]) => [
      id,
      {
        count: v.top1.length,
        top1: avg(v.top1),
        top3: avg(v.top3),
        mrr: avg(v.rr),
        action1: avg(v.action),
        recall: Object.fromEntries(Object.entries(v.recall).map(([k, r]) => [k, avg(r)])),
        byBucket: Object.fromEntries(
          Object.entries(v.by).map(([k, r]) => [k, { count: r.length, top3: avg(r) }]),
        ),
      },
    ]),
  )
  const synthetic = !rows.some((x) => x.recorded)
  return {
    synthetic,
    seed: synthetic ? 415 : undefined,
    count: rows.length,
    evaluable: rows.length ? tally.valid / rows.length : null,
    ...tally,
    metrics,
    editBurden: avg(rows.flatMap((x) => (x.recorded?.distance == null ? [] : [x.recorded.distance]))),
  }
}
