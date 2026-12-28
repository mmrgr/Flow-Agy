import { test, expect } from 'vitest'
import { extractEntitiesFromTool } from '../packages/adapter-antigravity/transcript'
import { Context } from '../packages/core/context'
import {
  allocateQuotas,
  buildKeywords,
  composeAtoms,
  extractConstraints,
  kwId,
  patchPreview,
  type KeywordState,
} from '../packages/core/keywords'
import { decode } from '../packages/core/generation'
import { Store } from '../packages/storage/db'
import { Runtime, type Job } from '../packages/service/runtime'
import type { Snap } from '../packages/service/state'

test('通道 A · 从 Antigravity toolCall 与 error 提取真实文件与报错实体', () => {
  const r1 = extractEntitiesFromTool({ name: 'read_file', args: { Path: 'C:/repo/packages/ui/Panel.tsx' } }, 'TS2345: TypeError in Panel.tsx', 'C:/repo')
  const r2 = extractEntitiesFromTool({ name: 'read_file', args: { Path: 'C:/repo/node_modules/react/index.js' } }, '', 'C:/repo')
  const all = [...r1.entities, ...r2.entities]
  expect(all.map((e) => e.text)).toContain('ui/Panel.tsx')
  expect(all.map((e) => e.text)).toContain('TS2345')
  expect(all.map((e) => e.text)).toContain('TypeError')
  expect(all.some((e) => e.text.includes('node_modules'))).toBe(false)
})

test('配额、过滤、同义折叠、同次 LLM keywords 解码与自然拼句/补丁', () => {
  expect(allocateQuotas(8)).toEqual({ target: 2, action: 2, constraint: 2, lens: 2 })
  expect(Object.values(allocateQuotas(16)).reduce((a, b) => a + b, 0)).toBe(16)
  expect(Object.values(allocateQuotas(24)).reduce((a, b) => a + b, 0)).toBe(24)

  const f = new Context().advance({
    user: '帮我修复 auth.ts 里的登录报错，先别改接口',
    answer: '已定位问题，可选方案 A 或方案 B。尚未运行单测验证。',
    entities: [{ kind: 'file', text: 'src/auth.ts', insertText: '@src/auth.ts' }],
  })
  const decoded = decode(
    f,
    JSON.stringify({
      items: [{ title: '排查原因', text: '请先定位 src/auth.ts 里登录报错的根因并给出最小修复方案。' }],
      keywords: {
        target: ['src/auth.ts', '登录流程'],
        action: ['补单测', '写测试', '继续'],
        constraint: ['先别改接口'],
        lens: ['并发竞态', '异常边界'],
      },
    }),
    1,
  )
  expect(decoded.keywords.lens).toEqual(['并发竞态', '异常边界'])

  const res = buildKeywords({ frame: f, modelKeywords: decoded.keywords, totalCount: 16 })
  expect(res.atoms).toHaveLength(16)
  // Stopword "继续" filtered, synonym "写测试" folded against "补单测".
  expect(res.atoms.some((a) => a.text === '继续')).toBe(false)
  const testWords = res.atoms.filter((a) => ['补单测', '写测试'].includes(a.text))
  expect(testWords.length).toBeLessThanOrEqual(1)
  expect(res.atoms.some((a) => a.text === '并发竞态')).toBe(true)

  // Patch mode appends cleanly without overwriting full suggestion.
  const cAtom = res.atoms.find((a) => a.dimension === 'constraint')!
  const tAtom = res.atoms.find((a) => a.dimension === 'target' && a.text === 'src/auth.ts')!
  const aAtom = res.atoms.find((a) => a.dimension === 'action')!
  const patched = patchPreview('帮我分析一下登录报错原因', [cAtom])
  expect(patched).toContain('帮我分析一下登录报错原因')
  expect(patched).toContain(cAtom.patchText)

  // Lego direct composition produces natural Chinese without old robotic template.
  const built = composeAtoms([tAtom, aAtom, cAtom])
  expect(built).toContain('@src/auth.ts')
  expect(built).not.toContain('请针对')
  expect(built).not.toContain('以 ')
})

test('SQLite 持久化：疲劳降温、冷却、隐式撞车、约束挖掘、Pin/Block、共现高亮与宏词熔合', () => {
  const db = new Store(':memory:')
  const now = Date.now()
  const who = db.identity('默认', 'C:/proj')
  const scope = who.scope

  expect(extractConstraints('先别改代码，保持原接口，最小改动')).toEqual(
    expect.arrayContaining(['先别改代码', '保持原接口', '最小改动']),
  )

  const a1 = { id: kwId('action', '补单测'), text: '补单测', dimension: 'action' as const }
  const c1 = { id: kwId('constraint', '最小改动'), text: '最小改动', dimension: 'constraint' as const }
  const tired = { id: kwId('lens', '风险清单'), text: '风险清单', dimension: 'lens' as const }

  // 7 consecutive ignores -> cooldown.
  for (let i = 1; i <= 7; i++) {
    db.settleKeywords(scope, { exposed: [tired], selected: [], text: '随便说点别的', turnIndex: i, now })
  }
  // 3 co-occurrences + mined constraint.
  for (let i = 8; i <= 10; i++) {
    db.settleKeywords(scope, {
      exposed: [a1, c1],
      selected: [a1, c1],
      text: '先别改代码，保持原接口',
      turnIndex: i,
      now,
    })
  }
  // Implicit hit on a non-selected exposed word.
  const imp = { id: kwId('lens', '并发竞态'), text: '并发竞态', dimension: 'lens' as const }
  db.settleKeywords(scope, { exposed: [imp], selected: [], text: '重点看看并发竞态问题', turnIndex: 11, now })

  const state = db.keywordState(scope)
  expect(state.stats.find((s) => s.id === tired.id)?.cooldownUntil).toBeGreaterThan(7)
  expect(state.stats.find((s) => s.id === imp.id)?.acceptCount).toBeCloseTo(0.4, 2)
  expect(state.constraints.find((c) => c.phrase === '先别改代码')?.count).toBeGreaterThanOrEqual(2)

  // Pin & block persistence.
  db.pinKeyword(scope, c1, now)
  db.blockKeyword(scope, tired, now)
  const state2 = db.keywordState(scope)
  expect(state2.stats.find((s) => s.id === c1.id)?.isPinned).toBe(true)
  expect(state2.stats.find((s) => s.id === tired.id)?.isBlocked).toBe(true)
  db.unblockKeyword(scope, tired.id)
  expect(db.keywordState(scope).stats.find((s) => s.id === tired.id)?.isBlocked).toBe(false)

  // Phase 3 activates automatically at turnIndex >= 20.
  const f = new Context().advance({ user: '测试 auth.ts', answer: '代码已写完，待测试。' })
  const matureState: KeywordState = { ...state2, turnIndex: 25 }
  const built = buildKeywords({ frame: f, state: matureState, totalCount: 16, selectedIds: [a1.id] })
  expect(built.co).toContain(c1.id)
  expect(built.atoms.some((x) => x.isMacro && x.text.includes('⚡'))).toBe(true)
  db.close()
})

test('Runtime 端到端集成：默认 16 词、补丁叠加、kwPin/kwBlock 与 LLM 关键词合并', () => {
  const jobs: Job[] = []
  const r = new Runtime(':memory:', false, Date.now, (j) => jobs.push(j))
  const s = r.init('s', 'p').s
  const act = (op: string, id = '', value?: unknown) =>
    r.api(
      {
        session: 's',
        scope: s.token,
        op,
        id,
        value,
        event: crypto.randomUUID(),
        prediction: s.round?.id ?? '',
        revision: s.round?.rev ?? s.version,
      },
      'p',
    ) as Snap
  r.host({ session: 's', project: 'p', id: 'u1', at: Date.now(), type: 'user', text: '设计缓存层' })
  r.host({
    session: 's',
    project: 'p',
    id: 'a1',
    at: Date.now(),
    type: 'answer',
    text: '有两种淘汰策略：LRU 和 TTL，尚未测试并发。',
  })
  const initial = s.view()
  expect(initial.config.display.keywordTotal).toBe(16)
  expect(initial.atoms).toHaveLength(16)

  act('generate', 'manual')
  r.reply({
    ...jobs[0],
    out: JSON.stringify({
      items: [{ title: '对比策略', text: '对比一下 LRU 和 TTL 在高并发写入下的内存开销和命中率差别。' }],
      keywords: { lens: ['缓存穿透'] },
    }),
  })
  const withLlm = s.view()
  expect(withLlm.atoms.some((a) => a.text === '缓存穿透')).toBe(true)

  // Adopt full suggestion, then click a constraint atom -> Patch mode appends without wiping!
  const adopted = act('adopt', 'g0')
  const constraint = adopted.atoms.find((a) => a.dimension === 'constraint')!
  const patched = act('select', constraint.id)
  expect(patched.auto).toContain('LRU 和 TTL')
  expect(patched.auto).toContain(constraint.patchText)

  // Block removes immediately; pin persists.
  const target = patched.atoms.find((a) => a.text === '缓存穿透')!
  const pinned = act('kwPin', target.id)
  expect(pinned.pinnedKeywords.some((p) => p.text === '缓存穿透')).toBe(true)
  const blocked = act('kwBlock', target.id)
  expect(blocked.atoms.some((a) => a.text === '缓存穿透')).toBe(false)
  expect(blocked.blockedKeywords.some((b) => b.text === '缓存穿透')).toBe(true)
  r.close()
})
