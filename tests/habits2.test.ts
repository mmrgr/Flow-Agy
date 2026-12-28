import { test, expect } from 'vitest'
import { Runtime, type Job } from '../packages/service/runtime'
import { Context } from '../packages/core/context'
import { preferences } from '../packages/core/habits'
test('M2 · 导入去重、非词典风格、跨项目隔离、加密与删除', () => {
  let job: Job | undefined
  const r = new Runtime(':memory:', false, Date.now, (j) => (job = j))
  const l = r.init('a', 'p'),
    s = l.s
  const action = (op: string, id: string, value: unknown) =>
    r.api(
      {
        op,
        id,
        value,
        session: 'a',
        event: crypto.randomUUID(),
        scope: s.token,
        revision: s.version,
        prediction: '',
        level: 'project',
      },
      'p',
    )
  const rows = Array.from({ length: 5 }, (_, i) => ({
    id: 'm' + i,
    at: Date.now(),
    turn: { user: '先把 Nebula 这个方案再展开讲讲？', answer: '有两种架构方案' },
  }))
  if (process.platform === 'win32') action('setting', 'learning.memory', 'style')
  for (let i = 0; i < 2; i++) {
    action('archive', '10', true)
    r.reply({ ...job!, rows, done: true })
  }
  expect(s.habits).toHaveLength(5)
  expect(s.habits.filter((h) => h.stage === 'opening' && !h.intent)).toHaveLength(1)
  expect(JSON.stringify(r.db!.all('SELECT * FROM habits'))).not.toContain('展开讲讲')
  const pref = preferences(s.habits, new Context().advance(rows[0].turn))
  expect(pref.lead).toBe('先把')
  expect(pref.style).toContain('问句')
  if (process.platform === 'win32') expect(pref.examples[0].fragment).toContain('【对象】')
  expect(r.init('q', 'else').s.habits).toHaveLength(0)
  action('clear', 'habit', true)
  expect(s.habits).toHaveLength(4)
  action('clear', 'habits', true)
  expect(s.habits).toHaveLength(0)
  r.close()
})
