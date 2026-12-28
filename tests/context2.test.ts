import { test, expect } from 'vitest'
import { Context, redact } from '../packages/core/context'
test('M1 · 动态对象、承接限制、撤销阶段限制、工具成败和换题', () => {
  const c = new Context()
  c.advance({
    user: '讨论 AuroraSync，先别改代码，保留其他插件',
    answer: '尚未验证 LedgerReader.ts 的迁移顺序。',
  })
  const b = c.advance({ user: '那第二个呢？', answer: '先列三个方案', tools: ['测试:失败'] })
  expect(b.scene.denied).toContain('build')
  expect(b.topic).toBe('AuroraSync')
  expect(b.pending).toContain('LedgerReader')
  expect(b.scene.outcome).toBe('failed')
  const a = c.advance({ user: '就按第二个方案开始开发', answer: '迁移顺序已确认' })
  expect(a.locks).not.toContain('nocode')
  expect(a.rules).toContain('保留其他插件')
  expect(a.pending).toBe('')
  expect(c.advance({ user: '换个话题，讨论 Nebula', answer: '已全部解决' }).topic).toBe('Nebula')
  // Redaction is removed: raw tokens/paths stay intact in context.
  expect(redact('token: Example123 hello')).toBe('token: Example123 hello')
  // Continuing with a concrete concept noun should keep multi-turn follow context.
  const follow = c.advance({ user: '继续优化 Nebula 的缓存策略', answer: '已修改缓存策略。' })
  expect(follow.signal.follow).toBe(true)
  expect(follow.turns.length).toBeGreaterThanOrEqual(2)
  expect(follow.closed).toBe(false)
})
