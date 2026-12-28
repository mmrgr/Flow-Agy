import type { Frame } from './context'

export type KeywordDimension = 'target' | 'action' | 'constraint' | 'lens'
type RecallChannel =
  | 'context_entity'
  | 'state_action'
  | 'user_constraint'
  | 'model_llm'
  | 'macro_fusion'

type KeywordScores = {
  stateMatch: number
  contextRecency: number
  userHabit: number
  fatiguePenalty: number
  finalScore: number
}

export type KeywordAtom = {
  id: string
  text: string
  insertText: string
  patchText: string
  dimension: KeywordDimension
  channel: RecallChannel
  isPinned?: boolean
  isMacro?: boolean
  macroChildren?: string[]
  why: string
  scores: KeywordScores
}

export type KeywordStatRow = {
  id: string
  text: string
  dimension: KeywordDimension
  acceptCount: number
  missStreak: number
  cooldownUntil: number
  isPinned: boolean
  isBlocked: boolean
  lastUsedAt: number
  lastActionTurn: number
}

export type CoOccurrenceRow = {
  wordA: string
  wordB: string
  coCount: number
  lastCoAt: number
}

export type UserConstraintRow = {
  phrase: string
  count: number
  lastAt: number
}

export type ModelKeywords = Partial<Record<KeywordDimension, string[]>>

export type KeywordState = {
  stats: KeywordStatRow[]
  co: CoOccurrenceRow[]
  constraints: UserConstraintRow[]
  turnIndex: number
}

export const kwDimNames: Record<KeywordDimension, string> = {
  target: '对象',
  action: '动作',
  constraint: '约束',
  lens: '视角',
}

export const kwDimOrder: KeywordDimension[] = ['target', 'action', 'constraint', 'lens']

const STOPWORDS = new Set([
  '继续',
  '优化',
  '修改',
  '处理',
  '代码',
  '问题',
  '帮我',
  '一下',
  '这个',
  '那个',
  '方案',
  '内容',
  '东西',
  '看看',
  '相关',
  '其他',
  '功能',
  '文件',
  '部分',
  '结果',
  '情况',
  '地方',
  '进行',
  '完成',
  '开始',
  '使用',
  '确认',
  '说明',
  '分析',
])

const SYNONYMS: string[][] = [
  ['补单测', '写测试', '加用例', '跑测试', '补测试', '验证测试'],
  ['查根因', '定位问题', '找原因', '排查原因', '定位报错'],
  ['给对比表', '对比方案', '横向对比', '做对比表'],
  ['重构拆解', '拆分子模块', '拆分结构', '模块拆分'],
  ['最小改动', '只改必要处', '少动代码', '局部修改'],
  ['先出方案别动手', '先别改代码', '只讨论不改动', '先规划不动手'],
  ['保持原接口', '不改接口', '兼容原接口'],
  ['不新增依赖', '零新依赖', '别加新依赖'],
  ['找边界漏洞', '边界排查', '查边界情况', '异常边界'],
  ['简明直接', '精简输出', '简洁回答', '少说废话'],
  ['检查遗漏', '对照要求查', '核对遗漏'],
  ['核对原文', '核对转写', '对照原片'],
]

const WEIGHTS: Record<KeywordDimension, [number, number, number]> = {
  target: [0.2, 0.55, 0.25],
  action: [0.35, 0.3, 0.35],
  constraint: [0.2, 0.25, 0.55],
  lens: [0.3, 0.4, 0.3],
}

type Seed = { text: string; patch: string; prior: number }

const STATE_ACTIONS: Record<string, Seed[]> = {
  debugging: [
    { text: '查根因', patch: '请先查明最核心的根因并给出证据', prior: 0.95 },
    { text: '给最小修复', patch: '给出风险最低的最小修复方案', prior: 0.88 },
    { text: '补回归测试', patch: '补上能复现并锁住此问题的回归测试', prior: 0.82 },
    { text: '查影响范围', patch: '排查这个改动可能影响哪些相关调用方', prior: 0.78 },
    { text: '复现路径', patch: '列出稳定复现该问题的最小步骤', prior: 0.74 },
  ],
  planning: [
    { text: '给对比表', patch: '用表格对比各方案的优缺点与取舍', prior: 0.92 },
    { text: '拆执行步骤', patch: '拆成可逐步验证的具体执行步骤', prior: 0.88 },
    { text: '找方案风险', patch: '指出最容易踩坑的技术风险与回滚点', prior: 0.82 },
    { text: '给推荐项', patch: '结合当前约束给出你最推荐的一条路径', prior: 0.78 },
    { text: '缩减范围', patch: '砍掉次要设计，只保留最核心的 MVP', prior: 0.72 },
  ],
  coding: [
    { text: '补单测', patch: '为本次改动补充针对性单元测试', prior: 0.9 },
    { text: '核对边界', patch: '检查空值、并发与异常分支的边界处理', prior: 0.85 },
    { text: '跑实测验证', patch: '实际跑一遍关键流程并贴出验证结果', prior: 0.84 },
    { text: '重构拆解', patch: '把过长或耦合的逻辑拆成清晰的小模块', prior: 0.74 },
    { text: '补文档说明', patch: '同步更新相关说明文档与使用提示', prior: 0.68 },
  ],
  writing: [
    { text: '压缩冗词', patch: '删掉重复和空话，保留关键信息与事实', prior: 0.9 },
    { text: '润色语气', patch: '改成更自然、准确、不生硬的表达', prior: 0.86 },
    { text: '核对事实', patch: '逐条核对数据与依据，存疑处单独标注', prior: 0.82 },
    { text: '提炼重点', patch: '先提炼核心结论与可执行要点', prior: 0.78 },
    { text: '换受众重写', patch: '按首次接触该主题的读者视角重写', prior: 0.7 },
  ],
  research: [
    { text: '筛高价值项', patch: '按匹配度筛选最值得试的 2-3 个选项', prior: 0.9 },
    { text: '核实来源', patch: '附上可核验的一手来源或文档链接', prior: 0.86 },
    { text: '对比取舍', patch: '横向对比适用场景、成本和主要短板', prior: 0.82 },
    { text: '本机可行性', patch: '评估在我当前环境下的落地难度与依赖', prior: 0.76 },
  ],
  extract: [
    { text: '核对转写', patch: '对照原始材料核对专有名词、数字与代码', prior: 0.92 },
    { text: '梳理原理', patch: '结合文稿里的核心细节讲清实现原理', prior: 0.88 },
    { text: '提炼笔记', patch: '整理成结构清晰的一页核心观点笔记', prior: 0.84 },
    { text: '补时间戳', patch: '为关键段落补上便于回看的时间锚点', prior: 0.74 },
  ],
  reviewing: [
    { text: '检查遗漏', patch: '对照原始要求逐条检查有没有遗漏项', prior: 0.9 },
    { text: '审安全边界', patch: '检查权限、输入校验与数据完整性风险', prior: 0.84 },
    { text: '给改进清单', patch: '按优先级列出值得顺手修掉的问题清单', prior: 0.8 },
    { text: '跑完整验证', patch: '执行类型检查、构建与对应测试确认全绿', prior: 0.76 },
  ],
}

const DEFAULT_CONSTRAINTS: Seed[] = [
  { text: '先出方案别动手', patch: '先给出方案，暂不修改文件或代码', prior: 0.9 },
  { text: '最小改动', patch: '控制改动范围，仅做必要修改', prior: 0.88 },
  { text: '保持原接口', patch: '保持现有接口和调用方行为不变', prior: 0.84 },
  { text: '不新增依赖', patch: '优先复用现有实现，不新增外部依赖', prior: 0.8 },
  { text: '附验证步骤', patch: '附上可直接复核的验证命令与预期结果', prior: 0.78 },
  { text: '简明直接', patch: '先给结论，表达简明直接不堆套话', prior: 0.76 },
  { text: '保留原功能', patch: '确保不影响现有已正常工作的流程', prior: 0.75 },
  { text: '先确认再改', patch: '涉及破坏性或大范围变动前先与我确认', prior: 0.72 },
]

const AREA_LENS: Record<string, Seed[]> = {
  build: [
    { text: '找边界漏洞', patch: '重点关注异常输入、空值与状态边界漏洞', prior: 0.88 },
    { text: '性能开销', patch: '评估高频路径的延迟与内存占用', prior: 0.82 },
    { text: '并发竞态', patch: '检查异步时序与并发读写竞态风险', prior: 0.78 },
    { text: '兼容回归', patch: '确认对旧数据格式与旧配置向后兼容', prior: 0.76 },
    { text: '失败降级', patch: '明确出错时的降级策略与用户可见提示', prior: 0.74 },
  ],
  writing: [
    { text: '反方视角', patch: '补充可能的反驳角度或薄弱论证', prior: 0.86 },
    { text: '逻辑衔接', patch: '检查段落之间的因果和转折是否自然', prior: 0.82 },
    { text: '数据支撑', patch: '指出哪些判断还缺少具体数据支撑', prior: 0.8 },
    { text: '可执行性', patch: '把抽象建议转成可直接照做的具体动作', prior: 0.76 },
  ],
  extract: [
    { text: '关键结论', patch: '优先突出可直接复用的关键结论', prior: 0.86 },
    { text: '存疑处标注', patch: '把听不清或不确定的片段单独标出', prior: 0.84 },
    { text: '源码细节', patch: '重点关注文稿里涉及的代码与架构细节', prior: 0.78 },
    { text: '行动待办', patch: '单独提取可执行的待办与前提条件', prior: 0.74 },
  ],
  analysis: [
    { text: '关键假设', patch: '显式列出结论依赖的关键假设', prior: 0.88 },
    { text: '统计口径', patch: '核对单位、样本范围与计算口径是否一致', prior: 0.84 },
    { text: '敏感性分析', patch: '看看最关键变量变化时结论是否翻转', prior: 0.78 },
    { text: '结构化表格', patch: '整理成字段清晰的对比表格', prior: 0.76 },
  ],
  research: [
    { text: '实测证据', patch: '区分官方文档宣称与真实实测反馈', prior: 0.86 },
    { text: '隐藏成本', patch: '补充维护成本、配额或迁移限制', prior: 0.82 },
    { text: '替代方案', patch: '列出更轻量或更稳妥的备选路径', prior: 0.78 },
    { text: '版本时效', patch: '确认推荐内容是否仍适用于当前版本', prior: 0.74 },
  ],
  general: [
    { text: '具体例子', patch: '用一个具体贴切的例子解释清楚', prior: 0.84 },
    { text: '给优先级', patch: '按收益和成本排好先后优先级', prior: 0.82 },
    { text: '风险清单', patch: '列出最需要注意的风险与避坑点', prior: 0.78 },
    { text: '直接给模板', patch: '直接给出一份可复制使用的完整模板', prior: 0.75 },
  ],
}

function normKw(s: string) {
  return s
    .trim()
    .replace(/^[#@]+/, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

export function kwId(dim: KeywordDimension, text: string) {
  return 'kw:' + dim + ':' + normKw(text).slice(0, 40)
}

function bigrams(s: string) {
  const t = s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  if (t.length <= 1) return new Set(t ? [t] : [])
  return new Set(Array.from(t.slice(1), (_, i) => t.slice(i, i + 2)))
}

function jaccard(a: string, b: string) {
  const sa = bigrams(a),
    sb = bigrams(b)
  if (!sa.size || !sb.size) return 0
  let inter = 0
  for (const x of sa) if (sb.has(x)) inter++
  return inter / (sa.size + sb.size - inter)
}

function sameSynonym(a: string, b: string) {
  const na = normKw(a),
    nb = normKw(b)
  if (na === nb) return true
  return SYNONYMS.some((g) => g.some((w) => normKw(w) === na) && g.some((w) => normKw(w) === nb))
}

function detectStateKey(f: Frame) {
  const q = f.signal
  if (q.area === 'extract') return 'extract'
  if (q.kind === 'blocked' || f.scene.outcome === 'failed') return 'debugging'
  if (q.area === 'writing') return 'writing'
  if (q.area === 'research') return 'research'
  if (q.kind === 'plan' || q.choice || f.scene.stage === 'explore' || f.scene.stage === 'plan')
    return 'planning'
  if (q.testGap || f.scene.stage === 'implement') return 'coding'
  if (q.completed || f.scene.stage === 'verify' || f.scene.stage === 'release') return 'reviewing'
  return f.signal.area === 'build' ? 'coding' : 'planning'
}

function isNoiseWord(raw: string, dimension: KeywordDimension) {
  const s = raw.trim()
  if (!s || s.length < 2) return true
  if (STOPWORDS.has(s)) return true
  if (dimension === 'target') return s.length > 28
  return s.length > 10 || /[。！？；\n]/.test(s)
}

function extractTextTargets(f: Frame): { text: string; insertText: string; recency: number; why: string }[] {
  const last = f.turns.at(-1)
  if (!last) return []
  const out: { text: string; insertText: string; recency: number; why: string }[] = []
  const push = (text: string, insertText: string, recency: number, why: string) => {
    const clean = text.trim()
    if (!clean || clean.length < 2 || STOPWORDS.has(clean)) return
    if (out.some((x) => normKw(x.text) === normKw(clean))) return
    out.push({ text: clean.length > 24 ? clean.slice(0, 24) : clean, insertText, recency, why })
  }
  for (const e of f.entities ?? []) {
    push(
      e.text,
      e.insertText,
      e.kind === 'error' ? 0.98 : 0.95,
      e.kind === 'file' ? '本轮工具触达文件' : e.kind === 'error' ? '本轮工具报错符号' : '本轮关键符号',
    )
  }
  const combined = last.user + '\n' + last.answer
  for (const m of combined.matchAll(/\b(?:[\w.-]+[\\/])+[\w.-]+\.(?:ts|tsx|js|jsx|mjs|py|css|json|md|sql|go|rs|vue)\b/gi)) {
    const p = m[0].replace(/\\/g, '/')
    if (/(?:node_modules|\.git|dist)\//i.test(p)) continue
    const parts = p.split('/')
    const tail = parts.length >= 2 ? parts.slice(-2).join('/') : parts[0]
    push(tail, '@' + tail, 0.9, '对话提及文件')
  }
  for (const m of last.answer.matchAll(/(?:方案|选项|阶段|步骤)\s*([A-D1-4一二三四])(?=[：:、，。 ）)\s]|$)/g)) {
    const label = m[0].trim()
    push(label, label, 0.86, '回复列出的选项')
  }
  for (const m of combined.matchAll(/[《「]([A-Za-z0-9\u4e00-\u9fa5 ._+-]{2,20})[》」]/g)) {
    push(m[1], '《' + m[1] + '》', 0.82, '对话强调对象')
  }
  for (const m of combined.matchAll(/`([A-Za-z_][A-Za-z0-9_.-]{2,24})`/g)) {
    if (!/^(?:true|false|null|const|let|var|npm|pnpm|node|git)$/i.test(m[1]))
      push(m[1], '`' + m[1] + '`', 0.8, '代码符号')
  }
  if (f.topic) push(f.topic, f.topic, 0.85, '当前主题')
  for (const term of f.focus.slice(0, 6)) push(term, term, 0.72, '对话重点概念')
  return out
}

export function extractConstraints(text: string): string[] {
  const found: string[] = []
  const cleaned = text.replace(/\s+/g, ' ').trim()
  if (!cleaned || cleaned.length > 600) return found
  const patterns = [
    /(?:先别|先不要|不要|别|不用|禁止|暂不)\s*[\u4e00-\u9fa5A-Za-z0-9]{2,8}/g,
    /(?:保持|保留|维持)\s*[\u4e00-\u9fa5A-Za-z0-9]{2,7}/g,
    /(?:最小改动|不新增依赖|不改接口|附验证步骤|附验证依据|简明直接|只改必要处)/g,
    /(?:仅修改|只修改|只改)\s*[\u4e00-\u9fa5A-Za-z0-9_.-]{2,8}/g,
    /用\s*(?:表格|清单|步骤|中文|英文)\s*(?:输出|回答|展示|整理)/g,
  ]
  for (const re of patterns) {
    for (const m of cleaned.matchAll(re)) {
      const p = m[0].replace(/\s+/g, '').trim()
      if (p.length >= 2 && p.length <= 10 && !STOPWORDS.has(p) && !found.includes(p)) found.push(p)
      if (found.length >= 5) return found
    }
  }
  return found
}

export function allocateQuotas(totalCount: number): Record<KeywordDimension, number> {
  const n = Math.max(1, Math.min(60, Math.round(totalCount)))
  if (n <= 4) {
    return {
      target: n >= 2 ? 1 : 0,
      action: n >= 1 ? 1 : 0,
      constraint: n >= 3 ? 1 : 0,
      lens: n >= 4 ? 1 : 0,
    }
  }
  const target = Math.max(1, Math.round(n * 0.22))
  const action = Math.max(1, Math.round(n * 0.28))
  const constraint = Math.max(1, Math.round(n * 0.25))
  const lens = Math.max(1, n - target - action - constraint)
  return { target, action, constraint, lens }
}

function emptyState(): KeywordState {
  return { stats: [], co: [], constraints: [], turnIndex: 0 }
}

function scoreAtom(
  dimension: KeywordDimension,
  stateMatch: number,
  contextRecency: number,
  priorHabit: number,
  stat: KeywordStatRow | undefined,
  turnIndex: number,
  isPinned: boolean,
): KeywordScores {
  const accept = stat?.acceptCount ?? 0
  // Bayesian smoothing with K=15 blends prior and local feedback smoothly.
  const localRate = accept / (accept + 5)
  const userHabit = isPinned
    ? 1
    : stat
      ? (accept / (accept + 15)) * Math.max(0.55, localRate) + (15 / (accept + 15)) * priorHabit
      : priorHabit
  const miss = stat?.missStreak ?? 0
  let fatiguePenalty = 0
  if (!isPinned) {
    if (miss >= 4) fatiguePenalty = Math.min(1, 0.25 * (miss - 3))
    if (dimension === 'action' && stat?.lastActionTurn && stat.lastActionTurn >= turnIndex - 1)
      fatiguePenalty = Math.max(fatiguePenalty, 0.8)
  }
  const [wa, wb, wc] = WEIGHTS[dimension]
  const raw = wa * stateMatch + wb * contextRecency + wc * userHabit - 0.4 * fatiguePenalty
  return {
    stateMatch: +stateMatch.toFixed(3),
    contextRecency: +contextRecency.toFixed(3),
    userHabit: +userHabit.toFixed(3),
    fatiguePenalty: +fatiguePenalty.toFixed(3),
    finalScore: +(isPinned ? raw + 0.65 : raw).toFixed(3),
  }
}

export function coHighlight(
  selectedIds: string[],
  coRows: CoOccurrenceRow[],
  totalTurns: number,
  allowedIds?: Set<string>,
) {
  if (totalTurns < 20 || !selectedIds.length || !coRows.length) return []
  const sel = new Set(selectedIds)
  const scores = new Map<string, number>()
  for (const row of coRows) {
    if (row.coCount < 3) continue
    if (sel.has(row.wordA) && !sel.has(row.wordB))
      scores.set(row.wordB, (scores.get(row.wordB) ?? 0) + row.coCount)
    if (sel.has(row.wordB) && !sel.has(row.wordA))
      scores.set(row.wordA, (scores.get(row.wordA) ?? 0) + row.coCount)
  }
  return [...scores.entries()]
    .filter(([id]) => !allowedIds || allowedIds.has(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => id)
}

function buildMacros(atoms: KeywordAtom[], coRows: CoOccurrenceRow[], totalTurns: number): KeywordAtom[] {
  if (totalTurns < 20 || !coRows.length) return []
  const map = new Map(atoms.map((a) => [a.id, a]))
  const macros: KeywordAtom[] = []
  const pairs = coRows
    .filter((r) => r.coCount >= 3)
    .sort((a, b) => b.coCount - a.coCount)
  for (const r of pairs) {
    const a = map.get(r.wordA),
      b = map.get(r.wordB)
    if (!a || !b || a.dimension === b.dimension || a.isMacro || b.isMacro) continue
    const text = (a.text + '+' + b.text).slice(0, 14)
    const id = 'kw:macro:' + normKw(a.id + '|' + b.id).slice(0, 56)
    if (macros.some((m) => m.id === id)) continue
    macros.push({
      id,
      text: '⚡ ' + text,
      insertText: a.insertText + '，' + b.insertText,
      patchText: a.patchText + '，并' + b.patchText,
      dimension: 'action',
      channel: 'macro_fusion',
      isMacro: true,
      macroChildren: [a.id, b.id],
      why: '高频组合（已一起使用 ' + r.coCount + ' 次）',
      scores: {
        stateMatch: 0.9,
        contextRecency: 0.75,
        userHabit: 0.95,
        fatiguePenalty: 0,
        finalScore: +(Math.max(a.scores.finalScore, b.scores.finalScore) + 0.12).toFixed(3),
      },
    })
    if (macros.length >= 2) break
  }
  return macros
}

export function buildKeywords(opts: {
  frame: Frame
  modelKeywords?: ModelKeywords
  state?: KeywordState
  totalCount: number | null
  disabledLabels?: string[]
  selectedIds?: string[]
}) {
  const { frame, modelKeywords = {}, state = emptyState(), disabledLabels = [], selectedIds = [] } = opts
  if (frame.protect) return { atoms: [] as KeywordAtom[], all: [] as KeywordAtom[], co: [] as string[] }
  const total = opts.totalCount === null ? 24 : Math.max(0, Math.min(60, opts.totalCount))
  if (!total) return { atoms: [] as KeywordAtom[], all: [] as KeywordAtom[], co: [] as string[] }

  const statMap = new Map(state.stats.map((s) => [s.id, s]))
  const blocked = new Set<string>(disabledLabels.map(normKw))
  for (const s of state.stats) if (s.isBlocked) blocked.add(normKw(s.text))
  const isBlocked = (id: string, text: string) =>
    !!statMap.get(id)?.isBlocked || blocked.has(normKw(text))
  const inCooldown = (id: string) => {
    const st = statMap.get(id)
    return !!st && !st.isPinned && st.cooldownUntil > state.turnIndex
  }

  const buckets: Record<KeywordDimension, KeywordAtom[]> = {
    target: [],
    action: [],
    constraint: [],
    lens: [],
  }
  const add = (
    dimension: KeywordDimension,
    channel: RecallChannel,
    text: string,
    insertText: string,
    patchText: string,
    stateMatch: number,
    contextRecency: number,
    priorHabit: number,
    why: string,
    forcePin = false,
  ) => {
    const clean = text.trim()
    const id = kwId(dimension, clean)
    if (isNoiseWord(clean, dimension)) return
    if (isBlocked(id, clean)) return
    const stat = statMap.get(id)
    const isPinned = forcePin || !!stat?.isPinned
    if (!isPinned && inCooldown(id)) return
    const existing = buckets[dimension].find((x) => x.id === id)
    if (existing) {
      if (channel === 'context_entity' && (insertText.startsWith('@') || insertText.startsWith('`'))) {
        existing.insertText = insertText
        existing.patchText = patchText || existing.patchText
      }
      return
    }
    const scores = scoreAtom(dimension, stateMatch, contextRecency, priorHabit, stat, state.turnIndex, isPinned)
    buckets[dimension].push({
      id,
      text: clean,
      insertText: insertText || clean,
      patchText: patchText || clean,
      dimension,
      channel,
      ...(isPinned ? { isPinned: true } : {}),
      why: isPinned ? '已钉选常驻 · ' + why : why,
      scores,
    })
  }

  // Always inject user-pinned keywords first across dimensions.
  for (const st of state.stats) {
    if (!st.isPinned || st.isBlocked) continue
    add(st.dimension, st.dimension === 'constraint' ? 'user_constraint' : 'context_entity', st.text, st.text, st.text, 0.8, 0.7, 1, '个人钉选', true)
  }

  // Channel D (merged into the same LLM call): high-precision semantic keywords.
  for (const dim of kwDimOrder) {
    for (const raw of (modelKeywords[dim] ?? []).slice(0, 5)) {
      if (typeof raw !== 'string') continue
      const t = raw.trim()
      add(dim, 'model_llm', t, dim === 'target' ? t : t, t, 0.92, 0.95, 0.65, '模型结合上下文提炼')
    }
  }

  // Channel A: context entities from tool calls, errors, files, explicit options, and focus.
  for (const t of extractTextTargets(frame)) {
    add('target', 'context_entity', t.text, t.insertText, '聚焦 ' + t.insertText, 0.8, t.recency, 0.55, t.why)
  }

  // Channel B: state-driven actions (domain-neutral verbs).
  const stateKey = detectStateKey(frame)
  for (const seed of STATE_ACTIONS[stateKey] ?? STATE_ACTIONS.planning) {
    add('action', 'state_action', seed.text, seed.text, seed.patch, seed.prior, 0.62, 0.55, '当前阶段：' + stateKey)
  }
  for (const seed of STATE_ACTIONS.reviewing.slice(0, 2)) {
    add('action', 'state_action', seed.text, seed.text, seed.patch, seed.prior * 0.75, 0.48, 0.5, '通用下一步动作')
  }

  // Channel C: mined personal constraints + clean engineering/writing constraint seeds.
  for (const uc of state.constraints.filter((c) => c.count >= 2).slice(0, 6)) {
    add(
      'constraint',
      'user_constraint',
      uc.phrase,
      uc.phrase,
      '请遵循：' + uc.phrase,
      0.85,
      0.65,
      Math.min(0.96, 0.62 + uc.count * 0.08),
      '历史高频约束（' + uc.count + ' 次）',
    )
  }
  for (const seed of DEFAULT_CONSTRAINTS) {
    add('constraint', 'user_constraint', seed.text, seed.text, seed.patch, 0.72, 0.52, seed.prior * 0.72, '常用边界约束')
  }

  // Local fallback for Channel D lens pool.
  const lensArea =
    AREA_LENS[frame.signal.area] ?? (frame.signal.area === 'setup' ? AREA_LENS.build : AREA_LENS.general)
  for (const seed of lensArea) {
    add('lens', 'model_llm', seed.text, seed.text, seed.patch, seed.prior, 0.62, 0.55, '领域切入视角')
  }

  // Dedup within each dimension using synonym groups + bigram Jaccard > 0.6.
  for (const dim of kwDimOrder) {
    buckets[dim].sort((a, b) => b.scores.finalScore - a.scores.finalScore)
    const kept: KeywordAtom[] = []
    for (const item of buckets[dim]) {
      if (
        kept.some(
          (k) =>
            !item.isPinned &&
            (sameSynonym(k.text, item.text) || jaccard(k.text, item.text) > 0.6),
        )
      )
        continue
      kept.push(item)
    }
    buckets[dim] = kept
  }

  const all = kwDimOrder.flatMap((d) => buckets[d])
  const quotas = allocateQuotas(total)
  const picked: KeywordAtom[] = []
  const used = new Set<string>()
  const counts: Record<KeywordDimension, number> = { target: 0, action: 0, constraint: 0, lens: 0 }

  for (const dim of kwDimOrder) {
    for (const item of buckets[dim]) {
      if (counts[dim] >= quotas[dim]) break
      picked.push(item)
      used.add(item.id)
      counts[dim]++
    }
  }
  // Redistribute unfilled slots to highest-scoring remaining candidates (action -> constraint -> lens -> target).
  const overflowOrder: KeywordDimension[] = ['action', 'constraint', 'lens', 'target']
  let added = true
  while (picked.length < total && added) {
    added = false
    for (const dim of overflowOrder) {
      if (picked.length >= total) break
      const next = buckets[dim].find((x) => !used.has(x.id))
      if (next) {
        picked.push(next)
        used.add(next.id)
        added = true
      }
    }
  }

  const macros = buildMacros(all, state.co, state.turnIndex)
  const finalList = [...macros, ...picked].slice(0, total)
  const allowed = new Set(finalList.map((x) => x.id))
  const co = coHighlight(selectedIds, state.co, state.turnIndex, allowed)
  return { atoms: finalList, all: [...macros, ...all], co }
}

export function patchPreview(baseText: string, addedAtoms: KeywordAtom[], language = 'zh') {
  let out = baseText.trim()
  if (!addedAtoms.length) return out
  const additions: string[] = []
  for (const a of addedAtoms) {
    const snippet = (a.dimension === 'target' ? a.insertText : a.patchText || a.text).trim()
    if (!snippet) continue
    if (out.includes(a.text) || out.includes(snippet)) continue
    additions.push(a.dimension === 'target' && !snippet.startsWith('聚焦 ') ? '聚焦 ' + snippet : snippet)
  }
  if (!additions.length) return out
  const tail = additions.join('，')
  if (out && !/[。！？!?；;]$/.test(out)) out += '。'
  const merged = (out ? out + ' ' : '') + (out ? '另外，' + tail + '。' : tail + '。')
  return language === 'en' && !merged.includes('英文回答') ? merged + ' 请用英文回答。' : merged
}

export function composeAtoms(selectedAtoms: KeywordAtom[], custom = '', language = 'zh') {
  if (!selectedAtoms.length) return custom
  const targets = selectedAtoms.filter((a) => a.dimension === 'target')
  const actions = selectedAtoms.filter((a) => a.dimension === 'action')
  const constraints = selectedAtoms.filter((a) => a.dimension === 'constraint')
  const lenses = selectedAtoms.filter((a) => a.dimension === 'lens')
  const parts: string[] = []
  if (actions.length && targets.length) {
    parts.push(
      '针对 ' + targets.map((x) => x.insertText).join('、') + '，' + actions.map((x) => x.patchText).join('，并'),
    )
  } else if (actions.length) {
    parts.push(actions.map((x) => x.patchText).join('，并'))
  } else if (targets.length) {
    parts.push('围绕 ' + targets.map((x) => x.insertText).join('、') + ' 继续推进')
  }
  if (lenses.length) parts.push('重点看：' + lenses.map((x) => x.patchText).join('；'))
  if (constraints.length) parts.push('要求：' + constraints.map((x) => x.patchText).join('，'))
  if (language === 'en') parts.push('请用英文回答')
  return parts.join('。') + (parts.length ? '。' : '') + custom
}
