import { enrich, preview } from '../core/suggest'
import type { Draft } from '../core/generation'
import { preferences } from '../core/habits'
import type { Habit } from '../core/habits'
import { Context, type Frame, type Turn, type ToolEntity } from '../core/context'
import {
  buildKeywords,
  composeAtoms,
  patchPreview,
  type KeywordAtom,
  type KeywordState,
  type ModelKeywords,
} from '../core/keywords'
import {
  empty,
  pool,
  allocate,
  change,
  compose,
  parse,
  words,
  dim,
  label,
  conflict,
  cold,
  type Change,
  type Edit,
  type Scene,
  type Item,
  type Ranker,
} from '../core/engine'
import { limits, merge, type Patch, type Config } from '../core/config'
const uuid = () =>
  globalThis.crypto?.randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
export type HostEvent = {
  type: 'answer' | 'user' | 'invalidate' | 'drop'
  session: string
  project: string
  id: string
  at: number
  text?: string
  turn?: number
  tools?: string[]
  entities?: ToolEntity[]
  seed?: Turn[]
}
export type Action = {
  session: string
  event: string
  scope: string
  prediction: string
  revision: number
  op: string
  id?: string
  value?: unknown
  level?: string
  unlock?: boolean
}
export type Snap = {
  scope: string
  prediction: string
  revision: number
  config: Config
  edit: Edit
  full: Item[]
  keys: Item[]
  atoms: KeywordAtom[]
  coHighlight: string[]
  selectedKw: string[]
  pinnedKeywords: { id: string; text: string; dimension: string }[]
  blockedKeywords: { id: string; text: string; dimension: string }[]
  auto: string
  canUndo: boolean
  total: number
  sourceTurn: string
  profile: string
  error: string
  temporary: boolean
  history: number
  paused: boolean
  labels: Record<string, string>
  choices: string[]
  count: number
  habitCount: number
  importNote: string
  importing: boolean
  habitSummary: string
  budget: { used: number; tokens: number }
  status: string
  modelLabel: string
  diagnostics: string
  late: boolean
  generating: boolean
  eligible: boolean
  quiet: boolean
  generated: boolean
  contextInfo: string
  analysis?: string
  download?: unknown
}
export type Frozen = { ids: string[]; x: number[]; rev: number }
export class Round {
  id = uuid()
  frame?: Frame
  labels: Record<string, string> = {}
  late: Draft[] = []
  lateKeywords: ModelKeywords = {}
  generated: Draft[] = []
  modelKeywords: ModelKeywords = {}
  atoms: KeywordAtom[] = []
  atomMap = new Map<string, KeywordAtom>()
  exposedAtoms = new Set<string>()
  selectedKw: string[] = []
  undoKw: string[][] = []
  job = ''
  jobAt = 0
  requestedCount = 5
  modelLabel = ''
  status = ''
  attempted = false
  quiet = false
  suppressed = false
  restored = false
  rev = 0
  evidence = new Map<string, number>()
  edit = empty()
  undo: Edit[] = []
  shown = new Set<string>()
  applied = ''
  appliedIds: string[] = []
  snapshots = new Map<number, Map<string, Frozen>>()
  seen = new Set<string>()
  active = true
  firstKeys: string[] = []
  clickKeys: string[] = []
  initialFull: string[][] = []
  clicked: string[] = []
  initialShown = new Set<string>()
  clickedOnce = false
  cache?: { rev: number; pool: ReturnType<typeof pool> }
  constructor(
    public scene: Scene,
    public turn: string,
    public at: number,
  ) {}
}
export class Session {
  token = uuid()
  profile = '默认'
  personal: Patch = {}
  projectPatch: Patch = {}
  local: Patch = {}
  temp = false
  error = ''
  recent: { at: number; ids: string[] }[] = []
  budget = { used: 0, tokens: 0 }
  habits: Habit[] = []
  kwState: KeywordState = { stats: [], co: [], constraints: [], turnIndex: 0 }
  rejectedIntents: string[] = []
  diagnostics = ''
  readCount = 0
  importNote = ''
  importing = ''
  memory = new Context()
  lastUser = ''
  lastTarget = ''
  prev = 'unknown'
  round?: Round
  count = 0
  history = 0
  events = new Set<string>()
  rank: (s: Scene) => Ranker = () => cold
  version = 0
  constructor(
    public session: string,
    public project: string,
  ) {}
  get config() {
    return merge(this.personal, this.projectPatch, this.local)
  }
  reset() {
    this.token = uuid()
    this.version++
    this.round = undefined
    this.habits = []
    this.importing = ''
    this.importNote = ''
    this.memory = new Context()
    this.lastUser = ''
    this.recent = []
    this.prev = 'unknown'
    this.lastTarget = ''
    this.local = {}
    this.events.clear()
  }
  answer(event: HostEvent) {
    if (this.round?.turn === event.id) return
    const frame = this.memory.advance(
      { user: this.lastUser, answer: event.text ?? '', tools: event.tools, entities: event.entities },
      this.prev,
      this.lastTarget,
      event.at,
    )
    const { scene } = frame
    this.lastUser = ''
    this.prev = scene.previous
    this.lastTarget = scene.known.find((x) => dim(x) === 'target') ?? this.lastTarget
    this.round = limits(this.config.display).on ? new Round(scene, event.id, event.at) : undefined
    if (this.round) {
      this.round.frame = frame
      this.round.quiet = frame.closed
      if (frame.protect) this.round.status = '本轮不预测'
      const hard = [
        ...new Set([...scene.goal.filter((x) => dim(x) === 'constraints'), ...this.config.prefs.defaults]),
      ].filter((x) => !scene.denied.includes(x) && !this.config.prefs.disabled.includes(x))
      this.round.edit.selected = hard
      this.round.edit.pins = [...hard]
    }
    this.version++
  }
  canAuto() {
    const r = this.round,
      c = this.config
    if (
      !r?.frame ||
      r.restored ||
      !r.active ||
      this.temp ||
      r.frame.offline ||
      r.attempted ||
      r.job ||
      r.quiet ||
      r.clickedOnce ||
      r.undo.length ||
      r.applied ||
      c.prediction.provider === 'rules' ||
      this.budget.used >= c.prediction.daily ||
      !limits(c.display).n
    )
      return false
    const pref = preferences(this.habits, r.frame, this.rejectedIntents)
    return (
      c.prediction.provider === 'deep' ||
      !pref.best ||
      pref.n < 5 ||
      pref.similarity(pref.best) < 0.55 ||
      !!r.frame.pending
    )
  }
  view(): Snap {
    const r = this.round,
      c = this.config,
      d = c.display
    const edit = r?.edit ?? empty()
    const make = () => {
      const list = pool(r!.scene, c, edit, this.temp ? cold : this.rank(r!.scene))
      if (r?.frame?.protect) return { all: [], full: [], candidates: [] }
      if (r?.suppressed) return { ...list, full: [] }
      return r?.frame
        ? enrich(
            list,
            r.frame,
            preferences(this.habits, r.frame, this.rejectedIntents),
            r.generated,
            edit,
            c,
            r.labels,
          )
        : list
    }
    const p = r && limits(d).on ? (r.cache?.rev === r.rev ? r.cache.pool : make()) : undefined
    if (p && r) r.cache = { rev: r.rev, pool: p }
    const full = p?.full.slice(0, limits(d).n) ?? [],
      keys = p ? allocate(p.candidates, d) : []
    const kwCap = limits(d).k
    const kw =
      r?.frame && kwCap
        ? buildKeywords({
            frame: r.frame,
            modelKeywords: r.modelKeywords,
            state: this.kwState,
            totalCount: kwCap === Infinity ? null : kwCap,
            disabledLabels: c.prefs.disabled.map(label),
            selectedIds: r.selectedKw,
          })
        : { atoms: [] as KeywordAtom[], all: [] as KeywordAtom[], co: [] as string[] }
    if (r) {
      r.atoms = kw.atoms
      r.atomMap = new Map(kw.all.map((x) => [x.id, x]))
      for (const a of kw.all) r.labels[a.id] = a.text
    }
    const selAtoms = r ? r.selectedKw.map((id) => r.atomMap.get(id)).filter((x): x is KeywordAtom => !!x) : []
    const autoText = selAtoms.length
      ? edit.draft?.text
        ? patchPreview(edit.draft.text, selAtoms, c.prefs.language) + edit.custom
        : composeAtoms(selAtoms, edit.custom, c.prefs.language)
      : preview(edit, r?.labels ?? {}, c.prefs.language, p?.full ?? [])
    if (r && p && !r.snapshots.has(r.rev)) {
      for (const k of r.snapshots.keys())
        if (k !== 0 && ![...r.evidence.values()].includes(k)) r.snapshots.delete(k)
      r.snapshots.set(r.rev, new Map(p.all.map((v) => [v.id, { x: v.x, ids: v.ids, rev: r.rev }])))
      if (!r.rev) {
        r.firstKeys = keys.map((x) => x.id)
        r.initialFull = p.full.map((x) => x.ids)
      }
      if (r.clickedOnce) r.clickKeys = keys.map((x) => x.id)
    }
    return {
      scope: this.token,
      prediction: r?.id ?? '',
      revision: r?.rev ?? this.version,
      config: c,
      edit,
      keys,
      atoms: kw.atoms,
      coHighlight: kw.co,
      selectedKw: r?.selectedKw ?? [],
      pinnedKeywords: this.kwState.stats
        .filter((x) => x.isPinned && !x.isBlocked)
        .map((x) => ({ id: x.id, text: x.text, dimension: x.dimension })),
      blockedKeywords: this.kwState.stats
        .filter((x) => x.isBlocked)
        .map((x) => ({ id: x.id, text: x.text, dimension: x.dimension })),
      full,
      total: p?.full.length ?? 0,
      labels: r?.labels ?? {},
      auto: autoText,
      canUndo: !!r?.undo.length,
      profile: this.profile,
      temporary: this.temp,
      error: this.error,
      history: this.history,
      sourceTurn: r?.turn ?? '',
      paused: !c.learning.enabled,
      budget: this.budget,
      status: r?.status ?? '',
      modelLabel: r?.modelLabel ?? '',
      diagnostics: this.diagnostics,
      late: !!r?.late.length,
      generating: !!r?.job,
      eligible: this.canAuto(),
      quiet: !!r?.quiet,
      generated: full.some((x) => x.id.startsWith('g')),
      contextInfo: r?.frame?.protect
        ? '本轮不预测 · 仅本地'
        : r?.frame
          ? [
              r.frame.turns.length + ' 轮',
              r.frame.topic,
              r.frame.pending ? '待办：' + r.frame.pending : '',
              r.frame.offline ? '仅本地' : '',
            ]
              .filter(Boolean)
              .join(' · ')
          : '',
      count: this.count,
      habitCount: this.habits.length,
      importing: !!this.importing,
      importNote: this.importNote,
      habitSummary: this.habits.length
        ? '偏好短句 ' +
          this.habits.filter((h) => h.style.brief).length +
          ' · 常提验证 ' +
          this.habits.filter((h) => h.style.evidence).length +
          ' · 改写样本 ' +
          this.habits.filter((h) => h.edits).length
        : '',
      choices: p?.all.map((x) => x.id) ?? [],
    }
  }
  check(a: Action) {
    const r = this.round
    if (
      a.session !== this.session ||
      this.token !== a.scope ||
      a.prediction !== (r?.id ?? '') ||
      a.revision !== (r?.rev ?? this.version) ||
      !a.event ||
      this.events.has(a.event)
    )
      throw Error('版本已变化，请重试')
    this.events.add(a.event)
    if (this.events.size > 1024) this.events.delete(this.events.values().next().value!)
  }
  setting(a: Action) {
    const level = a.level === 'profile' ? 'personal' : a.level === 'project' ? 'projectPatch' : 'local'
    const patch = { ...this[level] },
      key = a.id!
    if (key === 'prefs.snippets' && (level !== 'projectPatch' || this.temp))
      throw Error('短语收藏仅支持本机当前项目')
    if (a.value === undefined || a.value === 'reset') delete patch[key]
    else patch[key] = a.value
    const c = merge(patch)
    for (const k of ['disabled', 'defaults', 'favorites'] as const) {
      const arr = c.prefs[k]
      if (
        !Array.isArray(arr) ||
        arr.some(
          (x) =>
            typeof x !== 'string' ||
            !Object.hasOwn(words, x) ||
            (k === 'defaults' && dim(x) !== 'constraints'),
        )
      )
        throw Error('只接受内置标准词')
    }
    this[level] = patch
    if (this.round) this.round.active = limits(this.config.display).on
    if (this.round) this.round.rev++
    this.version++
    return patch
  }
  interact(a: Action) {
    const r = this.round
    if (!r) throw Error('请等待本轮回答完成')
    const { op, id = '' } = a
    const view = this.view(),
      visible = [...view.keys, ...view.full]
    const expose = (v: Item) => {
      const k = r.rev + ':' + v.id
      if (!r.seen.has(k)) {
        r.seen.add(k)
        v.ids.forEach((x) => {
          r.shown.add(x)
          if (!r.clickedOnce) r.initialShown.add(x)
        })
      }
    }
    if (op === 'validate') return
    if (op === 'apply' && r.applied === a.value) return
    if (op === 'impression') {
      for (const v of visible) if (Array.isArray(a.value) && a.value.includes(v.id)) expose(v)
      if (Array.isArray(a.value))
        for (const v of a.value)
          if (typeof v === 'string' && v.startsWith('kw:') && r.atomMap.has(v)) r.exposedAtoms.add(v)
      return
    }
    if (op === 'apply') {
      if (typeof a.value !== 'string' || a.value.length > 64000) throw Error('草稿过长')
      r.applied = a.value
      r.appliedIds = parse(a.value).yes
      return
    }
    if (op === 'undo') {
      const back = r.undo.pop()
      const backKw = r.undoKw.pop()
      if (back) r.edit = back
      if (backKw) r.selectedKw = backKw
    } else if (op === 'select' && id.startsWith('kw:')) {
      const atom = r.atomMap.get(id)
      r.undo.push(r.edit)
      r.undoKw.push([...r.selectedKw])
      if (r.undo.length > 100) r.undo.shift()
      if (r.undoKw.length > 100) r.undoKw.shift()
      if (atom?.isMacro && atom.macroChildren?.length) {
        const allIn = atom.macroChildren.every((cid) => r.selectedKw.includes(cid))
        r.selectedKw = allIn
          ? r.selectedKw.filter((x) => !atom.macroChildren!.includes(x))
          : [...new Set([...r.selectedKw, ...atom.macroChildren])]
      } else {
        r.selectedKw = r.selectedKw.includes(id)
          ? r.selectedKw.filter((x) => x !== id)
          : [...r.selectedKw, id]
      }
      r.exposedAtoms.add(id)
      r.clickedOnce = true
    } else if (op === 'remove' && id.startsWith('kw:')) {
      r.undo.push(r.edit)
      r.undoKw.push([...r.selectedKw])
      if (r.undo.length > 100) r.undo.shift()
      if (r.undoKw.length > 100) r.undoKw.shift()
      r.selectedKw = r.selectedKw.filter((x) => x !== id)
    } else {
      if (
        !['adopt', 'select', 'pin', 'exclude', 'reject', 'custom', 'remove', 'restore'].includes(op) ||
        typeof id !== 'string' ||
        id.length > 12000
      )
        throw Error('操作无效')
      const item = visible.find((x) => x.id === id)
      if (
        ['select', 'adopt', 'reject', 'exclude'].includes(op) &&
        !item &&
        !r.edit.selected.includes(id) &&
        !(op === 'select' && view.choices.includes(id))
      )
        throw Error('建议已变化')
      const p = r.cache!.pool
      const next = change(r.edit, { kind: op as Change['kind'], id, unlock: a.unlock }, p)
      if (item) expose(item)
      else if (op === 'select') {
        const found = p.all.find((x) => x.id === id)
        if (found) expose(found)
      }
      for (const x of [...next.replaced, ...next.excluded])
        if (!r.edit.replaced.includes(x) && !r.edit.excluded.includes(x)) r.evidence.set(x, r.rev)
      if (op === 'adopt' || op === 'select') {
        r.clickedOnce = true
        r.clicked.push(...(item?.ids ?? [id]))
      }
      {
        r.undo.push(r.edit)
        r.undoKw.push([...r.selectedKw])
        if (r.undo.length > 100) r.undo.shift()
        if (r.undoKw.length > 100) r.undoKw.shift()
      }
      if (op === 'adopt') r.selectedKw = []
      r.edit = next
    }
    r.rev++
  }
}
export function conflictText(ids: string[], text: string) {
  const found = parse(text)
  return (
    ids.some((x) => found.no.includes(x) || found.yes.some((y) => conflict(x, y) && dim(x) !== dim(y))) ||
    (ids.includes('build') && /不.{0,3}(写代码|实现|开发|改文件)/.test(text))
  )
}
