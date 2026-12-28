export const dims = ['action', 'target', 'focus', 'platform', 'method', 'deliverable', 'constraints']
export const names: Record<string, string> = {
  action: '动作',
  target: '对象',
  focus: '重点',
  platform: '平台',
  method: '方法',
  deliverable: '交付物',
  constraints: '限制',
  custom: '补充',
}
export type Count = number | null
export type Config = {
  schemaVersion: 1
  display: {
    fullCount: Count
    keywordTotal: Count
    perDimension: Count
    overrides: Record<string, Count>
    mode: 'both' | 'full' | 'keywords' | 'off'
    expanded: boolean
    shortcuts: boolean
    order: string[]
  }
  learning: {
    enabled: boolean
    retentionDays: number
    crossProject: boolean
    memory: 'basic' | 'style' | 'deep'
  }
  prediction: { provider: 'rules' | 'hybrid' | 'deep'; daily: number }
  prefs: {
    snippets: string[]
    disabled: string[]
    defaults: string[]
    favorites: string[]
    language: 'zh' | 'en'
  }
}
export const defaults: Config = {
  schemaVersion: 1,
  display: {
    fullCount: 3,
    keywordTotal: 16,
    perDimension: 3,
    overrides: { action: 4, constraints: 4 },
    mode: 'both',
    expanded: true,
    shortcuts: false,
    order: dims,
  },
  learning: { enabled: true, retentionDays: 90, crossProject: false, memory: 'basic' },
  prediction: { provider: 'rules', daily: 30 },
  prefs: { snippets: [], disabled: [], defaults: [], favorites: [], language: 'zh' },
}
export type Patch = Record<string, unknown>
export function merge(...patches: Patch[]): Config {
  const c = structuredClone(defaults)
  for (const p of patches)
    for (const [k, v] of Object.entries(p)) {
      if (k.split('.').length !== 2) throw Error('未知设置')
      const [section, key] = k.split('.')
      if (section === 'limit' && dims.includes(key)) {
        if (v === 'inherit') delete c.display.overrides[key]
        else c.display.overrides[key] = v as Count
      } else if (
        ['display', 'learning', 'prefs', 'prediction'].includes(section) &&
        Object.hasOwn(c[section as 'display'], key) &&
        key !== 'overrides'
      )
        Object.assign(c[section as 'display'], { [key]: v })
      else throw Error('未知设置')
    }
  const snippets = c.prefs.snippets
  if (
    !Array.isArray(snippets) ||
    snippets.length > 24 ||
    snippets.some((x) => typeof x !== 'string' || x.trim().length < 1 || x.length > 120)
  )
    throw Error('收藏仅限 1–120 字的短语，最多 24 条')
  const d = c.display
  for (const [n, max] of [
    [d.fullCount, 10],
    [d.keywordTotal, 60],
    [d.perDimension, 15],
    ...Object.values(d.overrides).map((v) => [v, 15]),
  ] as [Count, number][])
    if (n !== null && (!Number.isInteger(n) || n < 0 || n > max))
      throw Error('请输入 0–' + max + ' 的整数或选择全部')
  if (
    !['both', 'full', 'keywords', 'off'].includes(d.mode) ||
    !Array.isArray(d.order) ||
    d.order.length !== dims.length ||
    !dims.every((x) => d.order.includes(x)) ||
    ![d.expanded, d.shortcuts, c.learning.enabled, c.learning.crossProject].every(
      (v) => typeof v === 'boolean',
    ) ||
    !Number.isInteger(c.learning.retentionDays) ||
    c.learning.retentionDays < 1 ||
    c.learning.retentionDays > 365 ||
    !['rules', 'hybrid', 'deep'].includes(c.prediction.provider) ||
    !Number.isInteger(c.prediction.daily) ||
    c.prediction.daily < 0 ||
    c.prediction.daily > 500 ||
    !['basic', 'style', 'deep'].includes(c.learning.memory) ||
    !['zh', 'en'].includes(c.prefs.language)
  )
    throw Error('配置值无效')
  return c
}
export function limits(d: Config['display']) {
  const cap = (dim: string) => (Object.hasOwn(d.overrides, dim) ? d.overrides[dim] : d.perDimension)
  const n = ['off', 'keywords'].includes(d.mode) ? 0 : (d.fullCount ?? Infinity)
  const k =
    ['off', 'full'].includes(d.mode) || !dims.some((x) => cap(x) !== 0) ? 0 : (d.keywordTotal ?? Infinity)
  return { cap, n, k, on: !!(n || k) }
}
