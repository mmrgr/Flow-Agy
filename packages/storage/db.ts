import { Vault } from './vault'
import type { Habit, Mode } from '../core/habits'
import {
  extractConstraints,
  type CoOccurrenceRow,
  type KeywordAtom,
  type KeywordDimension,
  type KeywordState,
  type KeywordStatRow,
  type UserConstraintRow,
} from '../core/keywords'
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { randomUUID, createHmac } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, normalize } from 'node:path'
import sql from './001.sql'
import { merge, type Patch } from '../core/config'
import { day, Model, decay, version, type Sample, type Count } from '../core/learn'
import { dim, words, type Item } from '../core/engine'
import type { Session, Action } from '../service/state'
const json = JSON.stringify
export type Identity = { profile: string; scope: string }
export class Store {
  db: DatabaseSync
  salt = ''
  vault = new Vault(this)
  private modelCache = new Map<string, Model>()
  remember(scope: string, id: string, ts: number, h: Habit) {
    const k = this.key(id),
      { fragment, ...meta } = h
    return this.run(
      "INSERT INTO habits VALUES(?,?,?,?,?) ON CONFLICT(scope,message) DO UPDATE SET meta=excluded.meta WHERE json_extract(habits.meta,'$.kind') IS NULL AND habits.body='' AND excluded.body=''",
      scope,
      k,
      ts,
      json(meta),
      this.vault.seal(fragment, scope + k),
    ).changes
  }
  budget(now: number) {
    const day = new Date(now).toLocaleDateString('sv-SE')
    const row = this.one('SELECT COUNT(*) n, SUM(tokens) t FROM usage2 WHERE day=?', day)!
    return { day, used: Number(row.n), tokens: Number(row.t ?? 0) }
  }
  reserve(now: number, limit: number, key: string, auto: boolean) {
    return this.transaction(() => {
      const { day, used } = this.budget(now)
      if (used >= Math.min(500, limit)) throw Error('今日预测额度已用完')
      this.run('DELETE FROM usage2 WHERE day<?', day)
      const job = this.key(key)
      if (
        !this.run('INSERT OR IGNORE INTO usage2(day,job,auto) VALUES(?,?,?)', day, job, Number(auto)).changes
      )
        throw Error('这轮已请求过预测')
      return job
    })
  }
  release(job: string) {
    this.run('DELETE FROM usage2 WHERE job=?', job)
  }
  recordMetric(scope: string, ts: number, kind: string, detail = '', latencyMs = 0, tokens = 0) {
    if (!scope) return
    try {
      this.run(
        'INSERT INTO metrics2(scope,ts,kind,detail,latency_ms,tokens) VALUES(?,?,?,?,?,?)',
        scope,
        ts,
        kind,
        detail.slice(0, 64),
        Math.max(0, Math.round(latencyMs)),
        Math.max(0, Math.round(tokens)),
      )
    } catch {}
  }
  diagnostics(scope: string, now: number) {
    const cutoff = now - 30 * day
    const rows = this.all(
      'SELECT kind, detail, latency_ms FROM metrics2 WHERE scope=? AND ts>=? ORDER BY ts DESC LIMIT 1000',
      scope,
      cutoff,
    )
    if (!rows.length) return '近 30 天暂无预测指标'
    const count = (k: string) => rows.filter((r) => r.kind === k).length
    const ok = count('generate_ok'),
      err = count('generate_error'),
      cancel = count('generate_cancel'),
      drops = count('decode_drop'),
      direct = count('apply_direct'),
      edited = count('apply_edited'),
      rejected = count('reject_generated')
    const lats = rows
      .filter((r) => r.kind === 'generate_ok' && Number(r.latency_ms) > 0)
      .map((r) => Number(r.latency_ms))
      .sort((a, b) => a - b)
    const med = lats.length ? lats[Math.floor(lats.length / 2)] : 0
    const dropReasons = new Map<string, number>()
    for (const r of rows)
      if (r.kind === 'decode_drop' && r.detail)
        dropReasons.set(String(r.detail), (dropReasons.get(String(r.detail)) ?? 0) + 1)
    const topDrop = [...dropReasons.entries()].sort((a, b) => b[1] - a[1])[0]
    return [
      '近 30 天 · 成功 ' + ok + ' / 失败 ' + err + ' / 取消 ' + cancel,
      med ? '中位耗时 ' + (med >= 1000 ? (med / 1000).toFixed(1) + 's' : med + 'ms') : '',
      drops ? '过滤丢弃 ' + drops + (topDrop ? '（主因：' + topDrop[0] + '）' : '') : '',
      '填入 ' + (direct + edited) + '（直填 ' + direct + '）· 拒绝 ' + rejected,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  recentRejectedIntents(scope: string, limit = 12) {
    return this.all(
      "SELECT detail FROM metrics2 WHERE scope=? AND kind='reject_generated' AND detail<>'' ORDER BY ts DESC LIMIT ?",
      scope,
      limit,
    ).map((r) => String(r.detail))
  }
  keywordState(scope: string): KeywordState {
    const stats: KeywordStatRow[] = this.all('SELECT * FROM keyword_stats WHERE scope=?', scope).map(
      (r) => ({
        id: String(r.id),
        text: String(r.text),
        dimension: String(r.dimension) as KeywordDimension,
        acceptCount: Number(r.accept_count),
        missStreak: Number(r.miss_streak),
        cooldownUntil: Number(r.cooldown_until),
        isPinned: !!Number(r.is_pinned),
        isBlocked: !!Number(r.is_blocked),
        lastUsedAt: Number(r.last_used_at),
        lastActionTurn: Number(r.last_action_turn),
      }),
    )
    const co: CoOccurrenceRow[] = this.all(
      'SELECT * FROM keyword_cooccurrence WHERE scope=? ORDER BY co_count DESC LIMIT 200',
      scope,
    ).map((r) => ({
      wordA: String(r.word_a),
      wordB: String(r.word_b),
      coCount: Number(r.co_count),
      lastCoAt: Number(r.last_co_at),
    }))
    const constraints: UserConstraintRow[] = this.all(
      'SELECT * FROM user_constraints WHERE scope=? ORDER BY count DESC, last_at DESC LIMIT 30',
      scope,
    ).map((r) => ({
      phrase: String(r.phrase),
      count: Number(r.count),
      lastAt: Number(r.last_at),
    }))
    const turnRow = this.one('SELECT COUNT(*) AS n FROM habits WHERE scope=?', scope)
    const turnIndex = Number(turnRow?.n ?? 0)
    return { stats, co, constraints, turnIndex }
  }
  pinKeyword(scope: string, atom: Pick<KeywordAtom, 'id' | 'text' | 'dimension'>, now = Date.now()) {
    this.transaction(() => {
      const existing = this.one(
        'SELECT is_pinned FROM keyword_stats WHERE scope=? AND id=?',
        scope,
        atom.id,
      )
      const next = existing && Number(existing.is_pinned) ? 0 : 1
      this.run(
        'INSERT INTO keyword_stats(scope,id,text,dimension,is_pinned,is_blocked,miss_streak,cooldown_until,last_used_at) VALUES(?,?,?,?,?,0,0,0,?) ON CONFLICT(scope,id) DO UPDATE SET is_pinned=excluded.is_pinned,is_blocked=0,miss_streak=0,cooldown_until=0,text=excluded.text,dimension=excluded.dimension',
        scope,
        atom.id,
        atom.text,
        atom.dimension,
        next,
        now,
      )
    })
  }
  blockKeyword(scope: string, atom: Pick<KeywordAtom, 'id' | 'text' | 'dimension'>, now = Date.now()) {
    this.run(
      'INSERT INTO keyword_stats(scope,id,text,dimension,is_pinned,is_blocked,last_used_at) VALUES(?,?,?,?,0,1,?) ON CONFLICT(scope,id) DO UPDATE SET is_blocked=1,is_pinned=0,text=excluded.text,dimension=excluded.dimension',
      scope,
      atom.id,
      atom.text,
      atom.dimension,
      now,
    )
  }
  unblockKeyword(scope: string, id: string) {
    this.run('UPDATE keyword_stats SET is_blocked=0 WHERE scope=? AND id=?', scope, id)
  }
  settleKeywords(
    scope: string,
    opts: {
      exposed: Pick<KeywordAtom, 'id' | 'text' | 'dimension'>[]
      selected: Pick<KeywordAtom, 'id' | 'text' | 'dimension'>[]
      text: string
      turnIndex: number
      now: number
    },
  ) {
    const { exposed, selected, text, turnIndex, now } = opts
    const selIds = new Set(selected.map((x) => x.id))
    const lower = text.toLowerCase()
    this.transaction(() => {
      for (const phrase of extractConstraints(text)) {
        this.run(
          'INSERT INTO user_constraints(scope,phrase,count,last_at) VALUES(?,?,1,?) ON CONFLICT(scope,phrase) DO UPDATE SET count=count+1,last_at=excluded.last_at',
          scope,
          phrase,
          now,
        )
      }
      for (const atom of selected) {
        this.run(
          'INSERT INTO keyword_stats(scope,id,text,dimension,accept_count,miss_streak,cooldown_until,last_used_at,last_action_turn) VALUES(?,?,?,?,1,0,0,?,?) ON CONFLICT(scope,id) DO UPDATE SET accept_count=accept_count+1,miss_streak=0,cooldown_until=0,last_used_at=excluded.last_used_at,last_action_turn=CASE WHEN excluded.dimension=\'action\' THEN excluded.last_action_turn ELSE last_action_turn END,text=excluded.text',
          scope,
          atom.id,
          atom.text,
          atom.dimension,
          now,
          atom.dimension === 'action' ? turnIndex : 0,
        )
      }
      const uniqueSelected = [...new Map(selected.map((x) => [x.id, x])).values()]
      for (let i = 0; i < uniqueSelected.length; i++) {
        for (let j = i + 1; j < uniqueSelected.length; j++) {
          const [a, b] = [uniqueSelected[i].id, uniqueSelected[j].id].sort()
          this.run(
            'INSERT INTO keyword_cooccurrence(scope,word_a,word_b,co_count,last_co_at) VALUES(?,?,?,1,?) ON CONFLICT(scope,word_a,word_b) DO UPDATE SET co_count=co_count+1,last_co_at=excluded.last_co_at',
            scope,
            a,
            b,
            now,
          )
        }
      }
      for (const atom of exposed) {
        if (selIds.has(atom.id)) continue
        const implicit = atom.text.length >= 2 && lower.includes(atom.text.toLowerCase())
        if (implicit) {
          this.run(
            'INSERT INTO keyword_stats(scope,id,text,dimension,accept_count,miss_streak,cooldown_until,last_used_at) VALUES(?,?,?,?,0.4,0,0,?) ON CONFLICT(scope,id) DO UPDATE SET accept_count=accept_count+0.4,miss_streak=0,cooldown_until=0,last_used_at=excluded.last_used_at,text=excluded.text',
            scope,
            atom.id,
            atom.text,
            atom.dimension,
            now,
          )
        } else {
          const row = this.one(
            'SELECT miss_streak,is_pinned FROM keyword_stats WHERE scope=? AND id=?',
            scope,
            atom.id,
          )
          if (row && Number(row.is_pinned)) continue
          const nextMiss = Number(row?.miss_streak ?? 0) + 1
          const cooldown = nextMiss >= 7 ? turnIndex + 5 : 0
          const resetMiss = nextMiss >= 7 ? 0 : nextMiss
          this.run(
            'INSERT INTO keyword_stats(scope,id,text,dimension,miss_streak,cooldown_until) VALUES(?,?,?,?,?,?) ON CONFLICT(scope,id) DO UPDATE SET miss_streak=excluded.miss_streak,cooldown_until=CASE WHEN excluded.cooldown_until>0 THEN excluded.cooldown_until ELSE cooldown_until END,text=excluded.text',
            scope,
            atom.id,
            atom.text,
            atom.dimension,
            resetMiss,
            cooldown,
          )
        }
      }
    })
  }
  habits(scope: string, mode: Mode) {
    return this.all('SELECT * FROM habits WHERE scope=? ORDER BY ts DESC LIMIT 400', scope).map((r) => {
      const h = JSON.parse(String(r.meta)) as Habit
      h.fragment =
        mode !== 'basic' && (mode === 'deep' || mode === h.mode)
          ? this.vault.read(String(r.body), scope + String(r.message))
          : ''
      return h
    })
  }
  constructor(file: string) {
    if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
    this.db = new DatabaseSync(file)
    try {
      this.db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;')
      const v = this.one('PRAGMA user_version')!.user_version
      if (v !== 0 && v !== 1) throw Error('版本不支持')
      if (v === 0 && this.one("SELECT name FROM sqlite_master WHERE type='table'")) throw Error('未知数据库')
      if (v === 0) this.transaction(() => this.db.exec(sql))
      this.db.exec(
        'PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT NOT NULL)',
      )
      this.run("INSERT OR IGNORE INTO meta VALUES('salt',?)", randomUUID())
      this.db.exec(
        'CREATE TABLE IF NOT EXISTS habits(scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,message TEXT NOT NULL,ts INTEGER NOT NULL,meta TEXT NOT NULL,body TEXT NOT NULL,PRIMARY KEY(scope,message));CREATE INDEX IF NOT EXISTS habit_time ON habits(scope,ts DESC)',
      )
      this.db.exec(
        'CREATE TABLE IF NOT EXISTS usage2(day TEXT NOT NULL,job TEXT NOT NULL,auto INTEGER NOT NULL, tokens INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,job))',
      )
      this.db.exec('CREATE TABLE IF NOT EXISTS preferences2(owner TEXT PRIMARY KEY,data TEXT NOT NULL)')
      this.db.exec(
        'CREATE TABLE IF NOT EXISTS metrics2(scope TEXT NOT NULL,ts INTEGER NOT NULL,kind TEXT NOT NULL,detail TEXT NOT NULL,latency_ms INTEGER NOT NULL DEFAULT 0,tokens INTEGER NOT NULL DEFAULT 0);CREATE INDEX IF NOT EXISTS metrics2_scope_ts ON metrics2(scope,ts DESC)',
      )
      this.db.exec(
        'CREATE TABLE IF NOT EXISTS keyword_stats(scope TEXT NOT NULL,id TEXT NOT NULL,text TEXT NOT NULL,dimension TEXT NOT NULL,accept_count REAL NOT NULL DEFAULT 0,miss_streak INTEGER NOT NULL DEFAULT 0,cooldown_until INTEGER NOT NULL DEFAULT 0,is_pinned INTEGER NOT NULL DEFAULT 0,is_blocked INTEGER NOT NULL DEFAULT 0,last_used_at INTEGER NOT NULL DEFAULT 0,last_action_turn INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(scope,id))',
      )
      this.db.exec(
        'CREATE TABLE IF NOT EXISTS keyword_cooccurrence(scope TEXT NOT NULL,word_a TEXT NOT NULL,word_b TEXT NOT NULL,co_count INTEGER NOT NULL DEFAULT 0,last_co_at INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(scope,word_a,word_b))',
      )
      this.db.exec(
        'CREATE TABLE IF NOT EXISTS user_constraints(scope TEXT NOT NULL,phrase TEXT NOT NULL,count INTEGER NOT NULL DEFAULT 0,last_at INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(scope,phrase))',
      )
      this.db.exec(
        'CREATE TABLE IF NOT EXISTS host_inbox(seq INTEGER PRIMARY KEY AUTOINCREMENT,session TEXT NOT NULL,project TEXT NOT NULL,type TEXT NOT NULL,payload TEXT NOT NULL,created_at INTEGER NOT NULL)',
      )
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS host_sessions(session TEXT PRIMARY KEY,project TEXT NOT NULL,transcript_path TEXT NOT NULL DEFAULT '',updated_at INTEGER NOT NULL)",
      )
      this.salt = String(this.one("SELECT v FROM meta WHERE k='salt'")!.v)
      this.clean(Date.now())
    } catch (e) {
      this.db.close()
      throw e
    }
  }
  key(s: string) {
    return createHmac('sha256', this.salt).update(s).digest('base64url')
  }
  all(q: string, ...args: SQLInputValue[]) {
    return this.db.prepare(q).all(...args)
  }
  one(q: string, ...args: SQLInputValue[]) {
    return this.db.prepare(q).get(...args)
  }
  run(q: string, ...args: SQLInputValue[]) {
    return this.db.prepare(q).run(...args)
  }
  transaction<T>(fn: () => T) {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const r = fn()
      this.db.exec('COMMIT')
      return r
    } catch (e) {
      this.db.exec('ROLLBACK')
      throw e
    }
  }
  identity(profileName: string, cwd: string): Identity {
    if (!cwd) throw Error('无项目')
    const profile = this.key('profile:' + profileName)
    const project = this.key(
      'project:' +
        normalize(cwd)
          .replace(/[\\/]+$/, '')
          .toLowerCase(),
    )
    let row = this.one('SELECT scope FROM scopes WHERE profile=? AND project=?', profile, project)
    if (!row) {
      this.run('INSERT INTO scopes VALUES(?,?,?)', randomUUID(), profile, project)
      row = this.one('SELECT scope FROM scopes WHERE profile=? AND project=?', profile, project)
    }
    return { scope: String(row!.scope), profile }
  }
  settings(owner: string): Patch {
    const row = this.one('SELECT config_json FROM settings WHERE owner=?', owner)
    const { schemaVersion, patch } = row
      ? JSON.parse(String(row.config_json))
      : { schemaVersion: 1, patch: {} }
    if (schemaVersion !== 1 || !patch) throw Error('设置版本不兼容')
    Object.assign(
      patch,
      JSON.parse(String(this.one('SELECT data FROM preferences2 WHERE owner=?', owner)?.data ?? '{}')),
    )
    const c = merge(patch)
    for (const k of [c.prefs.disabled, c.prefs.favorites, c.prefs.defaults])
      if (!Array.isArray(k) || k.some((id) => !Object.hasOwn(words, id))) throw Error('设置不兼容')
    return patch
  }
  save(owner: string, patch: Patch) {
    // Keep 1.x settings readable on rollback; only v2-owned keys live in the side table.
    const legacy: Patch = {},
      extended: Patch = {}
    for (const [k, v] of Object.entries(patch))
      (k.startsWith('prediction.') || k === 'learning.memory' ? extended : legacy)[k] = v
    this.transaction(() => {
      const prev = this.one('SELECT config_json FROM settings WHERE owner=?', owner)
      if (json(legacy) !== json(prev ? JSON.parse(String(prev.config_json)).patch : {}))
        this.run(
          'INSERT INTO settings VALUES(?,?,1) ON CONFLICT(owner) DO UPDATE SET config_json=excluded.config_json,rev=rev+1',
          owner,
          json({ schemaVersion: 1, patch: legacy }),
        )
      if (Object.keys(extended).length)
        this.run('INSERT OR REPLACE INTO preferences2 VALUES(?,?)', owner, json(extended))
      else this.run('DELETE FROM preferences2 WHERE owner=?', owner)
    })
  }
  model(scope: string) {
    const cached = this.modelCache.get(scope)
    if (cached) return cached
    const m = new Model()
    for (const r of this.all('SELECT * FROM stats WHERE scope=?', scope))
      m.counts.set(r.bucket + '|' + String(r.value_id), {
        p: Number(r.pos),
        n: Number(r.neg),
        t: Number(r.updated),
      })
    for (const r of this.all('SELECT * FROM weights WHERE scope=? AND version=?', scope, version))
      m.vectors.set(String(r.dimension), { w: JSON.parse(String(r.vector_json)), t: Number(r.updated) })
    m.total = Number(this.one('SELECT count(*) AS n FROM settlements WHERE scope=?', scope)!.n)
    m.history = this.all(
      'SELECT labels_json FROM settlements WHERE scope=? ORDER BY ts DESC,message DESC LIMIT 200',
      scope,
    ).map((r) => JSON.parse(String(r.labels_json)) as Sample)
    this.modelCache.set(scope, m)
    return m
  }
  shared(profile: string, t: number) {
    const sums = new Map<string, Count>()
    for (const r of this.all(
      "SELECT * FROM stats JOIN scopes USING(scope) WHERE profile=? AND bucket='personal'",
      profile,
    )) {
      const id = String(r.value_id)
      if (!Object.hasOwn(words, id) || dim(id) === 'target') continue
      const q = decay(t, Number(r.updated), 90),
        c = sums.get(id) ?? { p: 0, n: 0, t }
      c.p += q * Number(r.pos)
      c.n += q * Number(r.neg)
      sums.set(id, c)
    }
    return sums
  }
  predict(scope: string, s: Session) {
    const r = s.round!
    const result = this.run(
      'INSERT OR IGNORE INTO predictions VALUES(?,?,?,?,?,?,?,?)',
      scope,
      r.id,
      this.key(s.session),
      this.key(r.turn),
      r.at,
      json(r.scene),
      version,
      'Ready',
    )
    return result.changes === 1
  }
  observe(scope: string, s: Session, a: Action, items: Item[], ts: number) {
    const r = s.round!,
      d = s.config.display
    this.transaction(() => {
      const st = this.db.prepare('INSERT OR IGNORE INTO candidates VALUES(?,?,?,?,?,?,?,?,?)')
      for (const item of items) {
        const rank = item.position ?? 0
        const features = {
          x: item.x,
          sources: item.from,
          n: d.fullCount,
          k: d.keywordTotal,
          before: item.before,
          position: rank,
        }
        st.run(scope, r.id, a.revision, item.id, json(item.ids), json(features), rank, item.score, ts)
      }
      this.run(
        'INSERT OR IGNORE INTO feedback VALUES(?,?,?,?,?,?,?)',
        scope,
        this.key(a.event),
        r.id,
        a.revision,
        ts,
        a.op,
        json({ ids: items.map((v) => v.id) }),
      )
      this.run(
        'UPDATE predictions SET state=? WHERE scope=? AND id=?',
        r.applied ? 'Applied' : 'Editing',
        scope,
        r.id,
      )
    })
  }
  persist(scope: string, m: Model) {
    const stat = this.db.prepare('INSERT OR REPLACE INTO stats VALUES(?,?,?,?,?,?,?)')
    for (const k of m.dirty) {
      const c = m.counts.get(k)!,
        [bucket, id] = k.split('|')
      stat.run(scope, bucket, dim(id), id, c.p, c.n, c.t)
    }
    for (const d of m.changed) {
      const v = m.vectors.get(d)!
      this.run('INSERT OR REPLACE INTO weights VALUES(?,?,?,?,?)', scope, d, version, json(v.w), v.t)
    }
    m.dirty.clear()
    m.changed.clear()
  }
  commit(scope: string, message: string, prediction: string | null, s: Sample) {
    try {
      return this.transaction(() => {
        if (
          !this.run(
            'INSERT OR IGNORE INTO settlements VALUES(?,?,?,?,?)',
            scope,
            this.key(message),
            prediction,
            s.at,
            json(s),
          ).changes
        )
          return false
        const m = this.model(scope)
        m.train(s)
        this.persist(scope, m)
        if (prediction)
          this.run("UPDATE predictions SET state='Submitted' WHERE scope=? AND id=?", scope, prediction)
        return true
      })
    } catch (e) {
      this.modelCache.delete(scope)
      throw e
    }
  }
  abandon(scope: string, id: string) {
    this.run(
      "UPDATE predictions SET state='Abandoned' WHERE scope=? AND id=? AND state!='Submitted'",
      scope,
      id,
    )
  }
  samples(scope: string) {
    return this.all('SELECT labels_json FROM settlements WHERE scope=? ORDER BY ts,message', scope).map(
      (r) => JSON.parse(String(r.labels_json)) as Sample,
    )
  }
  rebuild(scope: string) {
    const m = new Model()
    for (const s of this.samples(scope)) m.train(s)
    this.run('DELETE FROM stats WHERE scope=?', scope)
    this.run('DELETE FROM weights WHERE scope=?', scope)
    this.persist(scope, m)
    this.modelCache.set(scope, m)
  }
  clean(t: number) {
    for (const row of this.all('SELECT scope,profile FROM scopes')) {
      const scope = String(row.scope)
      const days = merge(this.settings(String(row.profile)), this.settings(scope)).learning.retentionDays
      const cutoff = t - days * day
      this.transaction(() => {
        this.run('DELETE FROM habits WHERE scope=? AND ts<?', scope, cutoff)
        this.run('DELETE FROM metrics2 WHERE scope=? AND ts<?', scope, cutoff)
        this.run('DELETE FROM user_constraints WHERE scope=? AND last_at<?', scope, cutoff)
        this.run('DELETE FROM keyword_cooccurrence WHERE scope=? AND last_co_at<?', scope, cutoff)
        this.run(
          'DELETE FROM keyword_stats WHERE scope=? AND is_pinned=0 AND is_blocked=0 AND last_used_at>0 AND last_used_at<?',
          scope,
          cutoff,
        )
        const p = this.run('DELETE FROM predictions WHERE scope=? AND ts<?', scope, cutoff)
        const r = this.run('DELETE FROM settlements WHERE scope=? AND ts<?', scope, cutoff)
        const old = this.one('SELECT dimension FROM weights WHERE scope=? AND version<>?', scope, version)
        if (p.changes || r.changes || old) this.rebuild(scope)
      })
    }
  }
  clear({ scope, profile }: Identity, kind: string) {
    this.transaction(() => {
      if (kind === 'habits') this.run('DELETE FROM habits WHERE scope=?', scope)
      else if (kind === 'habit')
        this.run(
          'DELETE FROM habits WHERE scope=? AND message=(SELECT message FROM habits WHERE scope=? ORDER BY ts DESC LIMIT 1)',
          scope,
          scope,
        )
      else if (kind === 'rollback') {
        const row = this.one(
          'SELECT message,prediction FROM settlements WHERE scope=? ORDER BY ts DESC,message DESC LIMIT 1',
          scope,
        )
        if (row) {
          this.run('DELETE FROM habits WHERE scope=? AND message=?', scope, row.message)
          this.run('DELETE FROM settlements WHERE scope=? AND message=?', scope, row.message)
          if (row.prediction)
            this.run('DELETE FROM predictions WHERE scope=? AND id=?', scope, row.prediction)
          this.rebuild(scope)
        }
      } else if (kind === 'project') {
        this.run('DELETE FROM keyword_stats WHERE scope=?', scope)
        this.run('DELETE FROM keyword_cooccurrence WHERE scope=?', scope)
        this.run('DELETE FROM user_constraints WHERE scope=?', scope)
        this.run('DELETE FROM metrics2 WHERE scope=?', scope)
        this.run('DELETE FROM preferences2 WHERE owner=?', scope)
        this.run('DELETE FROM settings WHERE owner=?', scope)
        this.run('DELETE FROM scopes WHERE scope=? AND profile=?', scope, profile)
        this.modelCache.delete(scope)
      } else if (kind === 'profile') {
        this.run(
          'DELETE FROM keyword_stats WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)',
          profile,
        )
        this.run(
          'DELETE FROM keyword_cooccurrence WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)',
          profile,
        )
        this.run(
          'DELETE FROM user_constraints WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)',
          profile,
        )
        this.run(
          'DELETE FROM metrics2 WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)',
          profile,
        )
        this.run(
          'DELETE FROM preferences2 WHERE owner=? OR owner IN (SELECT scope FROM scopes WHERE profile=?)',
          profile,
          profile,
        )
        this.run(
          'DELETE FROM settings WHERE owner=? OR owner IN (SELECT scope FROM scopes WHERE profile=?)',
          profile,
          profile,
        )
        this.run('DELETE FROM scopes WHERE profile=?', profile)
        this.modelCache.clear()
      } else throw Error('未知范围')
    })
    this.db.exec('PRAGMA wal_checkpoint(TRUNCATE)')
  }
  upsertHostSession(session: string, project: string, transcriptPath = '', at = Date.now()) {
    if (!session) return
    const normProject = project ? normalize(project) : ''
    this.run(
      "INSERT INTO host_sessions(session,project,transcript_path,updated_at) VALUES(?,?,?,?) ON CONFLICT(session) DO UPDATE SET project=CASE WHEN excluded.project<>'' THEN excluded.project ELSE project END,transcript_path=CASE WHEN excluded.transcript_path<>'' THEN excluded.transcript_path ELSE transcript_path END,updated_at=excluded.updated_at",
      session,
      normProject,
      transcriptPath,
      at,
    )
  }
  getHostSession(session: string) {
    if (!session) return undefined
    const r = this.one('SELECT session,project,transcript_path,updated_at FROM host_sessions WHERE session=?', session)
    if (!r) return undefined
    return {
      session: String(r.session),
      project: String(r.project),
      transcriptPath: String(r.transcript_path),
      updatedAt: Number(r.updated_at),
    }
  }
  latestHostSession() {
    const r = this.one(
      'SELECT session,project,transcript_path,updated_at FROM host_sessions ORDER BY updated_at DESC LIMIT 1',
    )
    if (!r) return undefined
    return {
      session: String(r.session),
      project: String(r.project),
      transcriptPath: String(r.transcript_path),
      updatedAt: Number(r.updated_at),
    }
  }
  enqueueInbox(session: string, project: string, type: string, payload: unknown, at = Date.now()) {
    if (!session || !type) return 0
    const normProject = project ? normalize(project) : ''
    const res = this.run(
      'INSERT INTO host_inbox(session,project,type,payload,created_at) VALUES(?,?,?,?,?)',
      session,
      normProject,
      type,
      json(payload ?? {}),
      at,
    )
    this.upsertHostSession(session, normProject, '', at)
    return Number(res.lastInsertRowid ?? 0)
  }
  drainInbox(afterSeq: number, limit = 200) {
    const rows = this.all(
      'SELECT seq,session,project,type,payload,created_at FROM host_inbox WHERE seq>? ORDER BY seq ASC LIMIT ?',
      afterSeq,
      limit,
    )
    return rows.map((r) => {
      let payload: any = {}
      try {
        payload = JSON.parse(String(r.payload))
      } catch {}
      return {
        seq: Number(r.seq),
        session: String(r.session),
        project: String(r.project),
        type: String(r.type),
        payload,
        createdAt: Number(r.created_at),
      }
    })
  }
  pruneInbox(keepAfterSeq: number) {
    if (keepAfterSeq > 500) this.run('DELETE FROM host_inbox WHERE seq<=?', keepAfterSeq - 500)
  }
  close() {
    this.modelCache.clear()
    this.db.close()
  }
}
