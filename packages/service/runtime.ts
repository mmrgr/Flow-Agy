import { Context, type Turn, type ToolEntity } from '../core/context'
import { prompt, decode } from '../core/generation'
import type { KeywordDimension } from '../core/keywords'
import { observe, preferences } from '../core/habits'
import { Store, type Identity } from '../storage/db'
import { cold, dim } from '../core/engine'
import { limits } from '../core/config'
import { Session, type Action, type HostEvent, type Snap } from './state'
import { settle } from './feedback'
import { summary } from '../eval/metrics'
export type Job = {
  kind: 'archive' | 'cancel' | 'generate'
  summary?: string
  manual?: boolean
  session: string
  token: string
  limit?: number
}
export type Reply = {
  session: string
  token: string
  late?: boolean
  out?: string
  tokens?: number
  modelLabel?: string
  rows?: { turn: Turn; id: string; at: number }[]
  done?: boolean
  error?: string
}
export type ModelPredictionInput = {
  items?: Array<{ title?: string; intent?: string; text: string; why?: string; keys?: string[]; keywords?: string[] }>
  keywords?:
    | Partial<Record<KeywordDimension, string[]>>
    | Array<{ id?: string; text: string; insertText?: string; dim: KeywordDimension; reason?: string }>
  modelLabel?: string
}
type Live = { s: Session; who?: Identity; registered?: string; water: Set<string>; expiry: number }
const warning = '学习库不可用，已降级为本轮规则。请关闭 Antigravity，备份数据库并检查权限、锁或版本，再重启。'
export class Runtime {
  lives = new Map<string, Live>()
  db?: Store
  problem = false
  constructor(
    public file: string,
    public remote = false,
    public clock = Date.now,
    public send: (j: Job) => void = () => {},
  ) {}
  get(l: Live) {
    if (!this.db && !this.problem && !this.remote) this.db = new Store(this.file)
    if (!this.db) throw Error(warning)
    return this.db
  }
  init(session: string, project: string) {
    let l = this.lives.get(session)
    if (l && (!project || project === l.s.project)) return l
    const s = new Session(session, project)
    l = { s, water: new Set(), expiry: this.clock() }
    this.lives.set(session, l)
    s.temp = this.remote || !project
    if (this.remote) s.error = '远程宿主：仅用临时规则，不在服务器持久学习。'
    else if (!project) s.error = '尚无可靠工作区，使用临时规则。'
    else this.load(l)
    return l
  }
  fail(l: Live) {
    l.s.error = warning
    l.s.temp = true
    l.s.rank = () => cold
    l.who = undefined
    l.registered = undefined
    l.s.history = 0
    l.s.habits = []
    l.s.importing = ''
    l.s.version++
    if (l.s.round) l.s.round.rev++
  }
  load(l: Live) {
    const { s } = l
    if (s.temp) return
    if (s.round) s.round.cache = undefined
    try {
      const db = this.get(l)
      l.who = db.identity(s.profile, s.project)
      s.personal = db.settings(l.who.profile)
      s.projectPatch = db.settings(l.who.scope)
      const m = db.model(l.who.scope)
      s.history = m.total
      s.budget = db.budget(this.clock())
      s.habits = db.habits(l.who.scope, s.config.learning.memory)
      s.kwState = db.keywordState(l.who.scope)
      s.rejectedIntents = db.recentRejectedIntents(l.who.scope)
      s.diagnostics = db.diagnostics(l.who.scope, this.clock())
      const shared = s.config.learning.crossProject ? db.shared(l.who.profile, this.clock()) : undefined
      let cached: ReturnType<typeof m.rank> | undefined, scene: unknown
      s.rank = (x) => {
        if (!cached || x !== scene) {
          scene = x
          cached = m.rank(x, this.clock(), s.config, s.recent, shared)
        }
        return cached
      }
      s.error = ''
    } catch {
      if (!this.db) this.problem = true
      this.fail(l)
    }
  }
  cancel(s: Session) {
    if (s.round?.job) {
      const l = this.lives.get(s.session)
      if (l?.who && this.db && s.round.jobAt)
        this.db.recordMetric(l.who.scope, this.clock(), 'generate_cancel', '', this.clock() - s.round.jobAt)
      this.send({ kind: 'cancel', session: s.session, token: s.round.job })
      s.round.job = ''
      s.round.jobAt = 0
      s.round.status = ''
      this.touch(s)
    }
  }
  abandon(l: Live) {
    this.cancel(l.s)
    if (l.registered && l.who && !l.s.temp && l.s.config.learning.enabled)
      this.db?.abandon(l.who.scope, l.registered)
    l.registered = undefined
    l.s.round = undefined
    l.s.version++
  }
  host(e: HostEvent) {
    if (e.type === 'drop') {
      const l = this.lives.get(e.session)
      if (l) {
        try {
          this.abandon(l)
        } catch {}
        if (l.s.importing) this.send({ kind: 'cancel', session: e.session, token: l.s.importing })
        this.lives.delete(e.session)
      }
      return
    }
    const l = this.init(e.session, e.project),
      s = l.s
    try {
      l.expiry = this.clock()
      if (e.type === 'invalidate') {
        this.abandon(l)
        s.lastUser = ''
        return
      }
      const key = e.type + ':' + e.id
      if (l.water.has(key)) return
      l.water.add(key)
      if (l.water.size > 256) l.water.delete(l.water.values().next().value!)
      if (e.type === 'user') {
        if (!s.memory.turns.length && !s.temp) for (const t of e.seed ?? []) s.memory.advance(t)
        const text = e.text ?? ''
        if (
          l.who &&
          !s.temp &&
          s.config.learning.enabled &&
          s.round?.frame &&
          e.at >= s.round.at &&
          e.at - s.round.at <= 1800000
        ) {
          const h = observe(s.round.frame, text, s.round.applied, s.config.learning.memory)
          if (h) this.db!.remember(l.who.scope, e.id, e.at, h)
          const exposed = [...s.round.exposedAtoms]
            .map((id) => s.round!.atomMap.get(id))
            .filter((x): x is NonNullable<typeof x> => !!x && !x.isMacro)
          const selected = s.round.selectedKw
            .map((id) => s.round!.atomMap.get(id))
            .filter((x): x is NonNullable<typeof x> => !!x && !x.isMacro)
          if (exposed.length || selected.length || text.trim()) {
            this.db!.settleKeywords(l.who.scope, {
              exposed,
              selected,
              text,
              turnIndex: s.kwState.turnIndex + 1,
              now: e.at,
            })
            s.kwState = this.db!.keywordState(l.who.scope)
          }
        }
        const sample = settle(s, text, e.at)
        if (
          sample &&
          l.who &&
          this.db &&
          l.registered &&
          this.db.commit(l.who.scope, e.id, l.registered, sample)
        ) {
          s.recent = [...s.recent, { at: e.at, ids: Object.keys(sample.pos) }].slice(-6)
          l.registered = undefined
          this.load(l)
        }
        this.abandon(l)
        s.lastUser = text.slice(0, 12000)
        return
      }
      this.abandon(l)
      this.load(l)
      s.answer(e)
      if (!s.round || s.round.frame?.protect) return
      s.view()
      if (l.who && !s.temp && s.config.learning.enabled && this.db?.predict(l.who.scope, s))
        l.registered = s.round.id
    } catch {
      this.fail(l)
      if (e.type === 'answer' && !s.round) s.answer(e)
    }
  }
  touch(s: Session) {
    s.version++
    if (s.round) s.round.rev++
  }
  reply(x: Reply) {
    const l = this.lives.get(x.session)
    if (!l?.who || !this.db) return
    const s = l.s
    if (x.token && s.round?.job === x.token && s.round.frame) {
      const r = s.round
      const latency = r.jobAt ? Math.max(0, this.clock() - r.jobAt) : 0
      r.job = ''
      r.jobAt = 0
      try {
        if (x.tokens) this.db.run('UPDATE usage2 SET tokens=? WHERE job=?', x.tokens, x.token)
        if (x.error) {
          if (/^(当前会话未选定可用模型|当前会话模型提供商不可用|宿主没有可用的模型服务)/.test(x.error))
            this.db.release(x.token)
          this.db.recordMetric(l.who.scope, this.clock(), 'generate_error', x.error.slice(0, 32), latency)
          r.status = x.error
        } else {
          let data
          try {
            data = decode(r.frame!, x.out ?? '', r.requestedCount || 5)
          } catch (err) {
            const reason = (err as Error).message || 'decode_error'
            this.db.recordMetric(l.who.scope, this.clock(), 'decode_drop', reason, latency, x.tokens ?? 0)
            r.status = '未收到合适建议，保留本地结果'
            s.budget = this.db.budget(this.clock())
            s.diagnostics = this.db.diagnostics(l.who.scope, this.clock())
            this.touch(s)
            return
          }
          const modelLabel = x.modelLabel || '当前模型'
          this.db.recordMetric(
            l.who.scope,
            this.clock(),
            'generate_ok',
            modelLabel,
            latency,
            x.tokens ?? 0,
          )
          if (x.late && !data.skip) {
            r.late = data.items
            r.lateKeywords = data.keywords ?? {}
            r.modelLabel = modelLabel
            r.status = ''
            s.budget = this.db.budget(this.clock())
            s.diagnostics = this.db.diagnostics(l.who.scope, this.clock())
            this.touch(s)
            return
          }
          r.generated = data.items
          r.modelKeywords = data.keywords ?? {}
          r.modelLabel = modelLabel
          r.suppressed = data.skip
          r.quiet = data.skip
          r.edit.rejected = r.edit.rejected.filter((x) => !/^g\d+$/.test(x))
          r.status = data.skip ? '本轮无需跟进' : modelLabel
        }
        s.budget = this.db.budget(this.clock())
        s.diagnostics = this.db.diagnostics(l.who.scope, this.clock())
      } catch {
        r.status = '未收到合适建议，保留本地结果'
      }
      this.touch(s)
      return
    }
    if (!x.token || x.token !== s.importing || s.temp || !s.config.learning.enabled) return
    try {
      if (x.rows) {
        s.readCount++
        const c = new Context(),
          scope = l.who.scope,
          cutoff = this.clock() - s.config.learning.retentionDays * 86400000
        let frame: ReturnType<Context['advance']> | undefined
        this.db.transaction(() => {
          for (const row of x.rows!) {
            const next = c.advance(row.turn, undefined, undefined, row.at)
            if (row.at >= cutoff) {
              // A first prompt teaches phrasing only. It isn't a transition from an invented previous state.
              const h = observe(frame ?? next, row.turn.user, '', frame ? s.config.learning.memory : 'basic')
              if (h && !frame) {
                h.intent = ''
                h.stage = 'opening'
                h.outcome = 'unknown'
                h.tags = []
              }
              if (h) this.db!.remember(scope, row.id, row.at, h)
            }
            frame = next
          }
        })
      }
      if (x.done || x.error) {
        s.importing = ''
        this.load(l)
        s.importNote =
          x.error || '导入完成 · 读取 ' + s.readCount + ' 个会话 · 最近可用 ' + s.habits.length + ' 条'
        this.touch(s)
      }
    } catch {
      s.importing = ''
      s.importNote = '导入中止，请检查学习库或系统密钥'
      this.touch(s)
    }
  }
  restart(l: Live) {
    const s = l.s
    if (s.importing) this.send({ kind: 'cancel', session: s.session, token: s.importing })
    this.cancel(s)
    s.reset()
    s.personal = {}
    s.projectPatch = {}
    s.history = 0
    s.rank = () => cold
    l.who = undefined
    l.registered = undefined
    if (!s.temp) this.load(l)
  }
  api(a: Action, project: string, restored?: Reply['rows']): Snap | {} {
    const l = this.init(a.session, project),
      s = l.s
    if (a.op === 'state')
      return a.scope === s.token &&
        a.prediction === (s.round?.id ?? '') &&
        a.revision === (s.round?.rev ?? s.version)
        ? {}
        : s.view()
    if (a.op === 'cancel' && a.scope === s.token && a.prediction === s.round?.id) {
      this.cancel(s)
      return s.view()
    }
    s.check(a)
    if (a.op === 'restoreTurn') {
      if (s.round || s.temp || !restored?.length || !limits(s.config.display).on)
        throw Error('没有可恢复的已完成回答')
      s.memory = new Context()
      for (const x of restored.slice(0, -1)) s.memory.advance(x.turn, undefined, undefined, x.at)
      const last = restored.at(-1)!
      s.lastUser = last.turn.user
      s.answer({
        type: 'answer',
        id: last.id,
        session: s.session,
        project,
        at: last.at,
        text: last.turn.answer,
        tools: last.turn.tools,
      })
      if (s.round) {
        const r = s.round as import('./state').Round
        r.restored = true
        r.status = r.frame?.protect ? '本轮不预测' : '本轮已恢复'
      }
      return s.view()
    }
    if (a.op === 'reveal' && s.round?.late.length) {
      s.round.suppressed = false
      s.round.generated = s.round.late
      s.round.modelKeywords = s.round.lateKeywords
      s.round.late = []
      s.round.lateKeywords = {}
      s.round.status = s.round.modelLabel || '当前模型'
      this.touch(s)
      return s.view()
    }
    if (a.op === 'generate') {
      const r = s.round
      const manual = a.id === 'manual'
      if (
        !r?.active ||
        !r.frame ||
        r.frame.offline ||
        !l.who ||
        s.temp ||
        !this.db ||
        r.job ||
        !limits(s.config.display).n ||
        (!manual && !s.canAuto())
      )
        throw Error('当前轮次不允许旁路生成')
      const text = manual && typeof a.value === 'string' ? a.value.slice(0, 500) : ''
      const configuredN = limits(s.config.display).n
      const targetCount = Number.isFinite(configuredN) ? Math.min(configuredN, 10) : 5
      r.requestedCount = targetCount
      const avoidTexts =
        manual && !text && r.generated.length ? r.generated.map((x) => x.text) : []
      const info = prompt(
        r.frame,
        preferences(s.habits, r.frame, s.rejectedIntents),
        text,
        targetCount,
        avoidTexts,
      )
      r.job = this.db.reserve(
        this.clock(),
        s.config.prediction.daily,
        manual ? crypto.randomUUID() : s.session + ':' + r.turn,
        !manual,
      )
      r.jobAt = this.clock()
      r.attempted = true
      r.status = '生成中…'
      s.budget = this.db.budget(this.clock())
      for (const item of this.lives.values())
        if (item.s !== s && !item.s.temp) {
          item.s.budget = s.budget
          this.touch(item.s)
        }
      this.send({ kind: 'generate', token: r.job, session: s.session, summary: info, manual })
      this.touch(s)
      return s.view()
    }
    if (a.op !== 'impression') {
      this.cancel(s)
      if (s.round) s.round.late = []
    }
    if (a.op === 'validate') {
      if (!s.round?.active || !limits(s.config.display).on) throw Error('当前预测已失效')
      return {}
    }
    if (a.op === 'temporary' || a.op === 'profile') {
      if (a.op === 'temporary' && s.temp && (this.remote || !s.project)) throw Error('请在本机工作区开启学习')
      if (a.op === 'profile' && !/^[\p{L}\p{N}_ -]{1,24}$/u.test(a.id ?? ''))
        throw Error('档案名限 1 至 24 个字母、汉字或数字')
      if (a.op === 'temporary') {
        s.temp = !s.temp
        if (s.temp) s.error = ''
      } else s.profile = a.id!
      this.restart(l)
      return s.view()
    }
    if (a.op === 'archive') {
      if (
        !l.who ||
        s.temp ||
        !s.config.learning.enabled ||
        !this.db ||
        s.importing ||
        ![10, 30, 50].includes(Number(a.id)) ||
        a.value !== true
      )
        throw Error('请先开启本地学习并确认范围')
      s.readCount = 0
      s.importing = crypto.randomUUID()
      s.importNote = '正在读取当前项目的主会话…'
      this.send({ kind: 'archive', limit: Number(a.id), session: s.session, token: s.importing })
      this.touch(s)
      return s.view()
    }
    if (a.op === 'setting') {
      if (a.id === 'learning.memory' && ['style', 'deep'].includes(String(a.value))) {
        if (!this.db || s.temp) throw Error('请先退出临时模式')
        this.db.vault.open()
      }
      if (s.importing && a.id?.startsWith('learning.')) {
        this.send({ kind: 'cancel', token: s.importing, session: s.session })
        s.importing = ''
        s.importNote = '已停止导入'
      }
      const before = s.config.learning.enabled
      const patch = s.setting(a)
      if (!s.temp && l.who)
        try {
          if (a.level === 'profile' || a.level === 'project') {
            const owner = a.level === 'profile' ? l.who.profile : l.who.scope
            this.db!.save(owner, patch)
            if (a.id === 'learning.retentionDays') this.db!.clean(this.clock())
            for (const item of this.lives.values())
              if (
                item !== l &&
                item.who &&
                (a.level === 'profile' ? item.who.profile : item.who.scope) === owner
              ) {
                this.load(item)
                item.s.version++
                this.cancel(item.s)
                if (item.s.round) {
                  item.s.round.rev++
                  item.s.round.active = limits(item.s.config.display).on
                }
                if (!item.s.config.learning.enabled || !limits(item.s.config.display).on)
                  item.registered = undefined
              }
          }
          if (
            !s.config.learning.enabled ||
            !before ||
            (!limits(s.config.display).on && a.id === 'display.mode')
          )
            l.registered = undefined
          this.load(l)
        } catch {
          this.fail(l)
        }
      return s.view()
    }
    if (['clear', 'export', 'evaluate'].includes(a.op)) {
      if (s.temp || !l.who || !this.db) throw Error('临时模式不读取学习库')
      const who = l.who
      if (a.op === 'clear') {
        this.db.clear(who, a.id!)
        for (const item of this.lives.values())
          if (item.who?.profile === who.profile) {
            if (a.id === 'profile' || item.who.scope === who.scope) this.restart(item)
            else if (item.s.config.learning.crossProject) {
              this.load(item)
              item.s.version++
              if (item.s.round) item.s.round.rev++
            }
          }
        return s.view()
      }
      const m = this.db.model(who.scope)
      if (a.op === 'export')
        return {
          ...s.view(),
          download: {
            schemaVersion: 1,
            count: m.total,
            stats: [...m.counts].filter(([k]) => k.startsWith('project|')),
            weights: [...m.vectors],
          },
        }
      return { ...s.view(), analysis: summary(this.db.samples(who.scope)) }
    }
    if (['kwPin', 'kwBlock', 'kwUnblock'].includes(a.op)) {
      if (s.temp || !l.who || !this.db || !a.id) throw Error('临时模式不支持保存关键词偏好')
      const atom = s.round?.atomMap.get(a.id)
      const existing = s.kwState.stats.find((x) => x.id === a.id)
      if (a.op === 'kwUnblock') this.db.unblockKeyword(l.who.scope, a.id)
      else if (atom && !atom.isMacro) {
        if (a.op === 'kwPin') this.db.pinKeyword(l.who.scope, atom, this.clock())
        else this.db.blockKeyword(l.who.scope, atom, this.clock())
      } else if (existing) {
        if (a.op === 'kwPin') this.db.pinKeyword(l.who.scope, existing, this.clock())
        else this.db.blockKeyword(l.who.scope, existing, this.clock())
      } else throw Error('关键词已变化')
      s.kwState = this.db.keywordState(l.who.scope)
      if (a.op === 'kwBlock' && s.round) s.round.selectedKw = s.round.selectedKw.filter((x) => x !== a.id)
      this.touch(s)
      return s.view()
    }
    if (!s.round?.active) throw Error('当前预测已关闭')
    const v = s.view(),
      order = v.config.display.order
    const visible = [
      ...v.keys
        .slice()
        .sort((a, b) => order.indexOf(dim(a.id)) - order.indexOf(dim(b.id)))
        .map((v, i) => ({ ...v, position: i + 1 })),
      ...v.full.map((v, i) => ({ ...v, position: i + 1 })),
    ]
    const items = visible.filter((x) =>
      a.op === 'impression'
        ? Array.isArray(a.value) && a.value.includes(x.id) && !s.round!.seen.has(a.revision + ':' + x.id)
        : a.id === x.id,
    )
    if (a.op === 'select' && !items.length) {
      const x = s.round.snapshots.get(a.revision)?.get(a.id!)
      if (x)
        items.push({
          id: a.id!,
          ids: x.ids,
          x: x.x,
          position: 0,
          score: 0,
          before: 0,
          why: '词典选择',
          from: ['词典'],
        })
    }
    s.interact(a)
    if (
      !s.temp &&
      s.config.learning.enabled &&
      l.who &&
      l.registered &&
      (a.op !== 'impression' || items.length)
    )
      try {
        this.db!.observe(l.who.scope, s, a, items, this.clock())
      } catch {
        this.fail(l)
      }
    if (!s.temp && l.who && this.db) {
      if (a.op === 'apply' && typeof a.value === 'string') {
        const direct = !!s.round?.edit.draft?.id?.startsWith('g') && s.round.edit.draft.text === a.value
        this.db.recordMetric(
          l.who.scope,
          this.clock(),
          direct ? 'apply_direct' : 'apply_edited',
          s.round?.edit.draft?.id?.startsWith('g') ? 'gen' : 'local',
        )
        s.diagnostics = this.db.diagnostics(l.who.scope, this.clock())
      } else if (a.op === 'reject' && a.id?.startsWith('g')) {
        const intent = items[0]?.ids[0] ?? ''
        this.db.recordMetric(l.who.scope, this.clock(), 'reject_generated', intent)
        s.rejectedIntents = this.db.recentRejectedIntents(l.who.scope)
        s.diagnostics = this.db.diagnostics(l.who.scope, this.clock())
      }
    }
    return a.op === 'impression' || a.op === 'apply' ? {} : s.view()
  }
  ensureTurn(
    session: string,
    project: string,
    userText: string,
    assistantText: string,
    tools: string[] = [],
    entities: ToolEntity[] = [],
    at = this.clock(),
    turnId?: string,
  ): Snap {
    const l = this.init(session, project)
    const id = turnId || 'turn:' + session + ':' + at
    if (userText && userText.trim() && l.s.lastUser !== userText.slice(0, 12000)) {
      this.host({
        type: 'user',
        session,
        project,
        id: 'u:' + id,
        at,
        text: userText,
      })
    }
    if (assistantText && assistantText.trim()) {
      this.host({
        type: 'answer',
        session,
        project,
        id: 'a:' + id,
        at,
        text: assistantText,
        tools,
        entities,
      })
    }
    return l.s.view()
  }
  injectModelPrediction(session: string, project: string, payload: ModelPredictionInput): Snap {
    const l = this.init(session, project)
    const s = l.s
    if (!s.round?.frame) {
      if (s.lastUser) {
        this.host({
          type: 'answer',
          session,
          project,
          id: 'ctx:' + crypto.randomUUID(),
          at: this.clock(),
          text: s.memory.turns.at(-1)?.answer || s.lastUser,
        })
      } else {
        throw Error('当前会话尚无已完成轮次，无法写入预测结果')
      }
    }
    const r = s.round!
    const kwObj: Partial<Record<KeywordDimension, string[]>> = {}
    if (Array.isArray(payload.keywords)) {
      for (const k of payload.keywords) {
        if (!k || !k.text || !['target', 'action', 'constraint', 'lens'].includes(k.dim)) continue
        const list = (kwObj[k.dim] ??= [])
        if (!list.includes(k.text.trim())) list.push(k.text.trim())
      }
    } else if (payload.keywords && typeof payload.keywords === 'object') {
      for (const d of ['target', 'action', 'constraint', 'lens'] as KeywordDimension[]) {
        const arr = payload.keywords[d]
        if (Array.isArray(arr) && arr.length) kwObj[d] = arr
      }
    }
    const items = (payload.items ?? [])
      .filter((x) => x && typeof x.text === 'string' && x.text.trim())
      .map((x) => ({
        title: x.title || x.why || '',
        intent: x.intent || '',
        text: x.text.trim(),
        keys: Array.isArray(x.keys) ? x.keys : Array.isArray(x.keywords) ? x.keywords : [],
      }))
    const requested = Math.max(items.length || 0, Math.min(limits(s.config.display).n || 5, 10))
    const raw = JSON.stringify({ items, keywords: kwObj })
    const decoded = decode(r.frame!, raw, requested)
    if (decoded.items.length) {
      r.generated = decoded.items
      r.suppressed = decoded.skip
      r.quiet = decoded.skip
      r.edit.rejected = r.edit.rejected.filter((x) => !/^g\d+$/.test(x))
    }
    if (Object.keys(decoded.keywords).length) {
      r.modelKeywords = decoded.keywords
    }
    const modelLabel = (payload.modelLabel || '当前会话模型').slice(0, 48)
    r.modelLabel = modelLabel
    r.status = decoded.skip ? '本轮无需跟进' : modelLabel
    if (l.who && !s.temp && this.db) {
      this.db.recordMetric(l.who.scope, this.clock(), 'generate_ok', modelLabel, 0, 0)
      s.diagnostics = this.db.diagnostics(l.who.scope, this.clock())
    }
    this.touch(s)
    return s.view()
  }
  sweep() {
    const t = this.clock()
    try {
      this.db?.clean(t)
    } catch {
      for (const l of this.lives.values()) if (!l.s.temp) this.fail(l)
    }
    for (const [k, l] of this.lives) {
      if (t - l.expiry > 86400000) this.lives.delete(k)
      else if (!l.s.temp) this.load(l)
    }
  }
  close() {
    this.lives.clear()
    this.db?.close()
  }
}
