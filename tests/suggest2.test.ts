import { expect, test } from 'vitest'
import { Runtime, type Job } from '../packages/service/runtime'
import type { Snap } from '../packages/service/state'
test('M4 · 自由文本原样采纳、切换动态实体、去重、拒绝、撤销、仅存统计', () => {
  const jobs: Job[] = []
  const r = new Runtime(':memory:', false, Date.now, (j) => jobs.push(j)),
    s = r.init('s', 'p').s
  const act = (op: string, id = '', value?: unknown) =>
    r.api(
      {
        session: 's',
        scope: s.token,
        op,
        id,
        value,
        unlock: true,
        event: crypto.randomUUID(),
        prediction: s.round?.id ?? '',
        revision: s.round?.rev ?? s.version,
      },
      'p',
    ) as Snap
  const fire = (type: 'user' | 'answer', id: string, text: string) =>
    r.host({ session: 's', project: 'p', id, at: Date.now(), type, text })
  fire('user', 'u', '讨论 Nebula 的增量索引。先别改代码。')
  fire('answer', 'a', '尚未验证断点恢复。')
  const d = {
    title: '对比索引',
    intent: 'compare',
    text: 'Nebula 如果只更新变动的部分，能比全量重建快多少？',
    keys: ['全量重建'],
  }
  act('generate', 'manual')
  r.reply({ ...jobs[0], out: JSON.stringify({ items: [d, d, { ...d, text: '直接实现', intent: 'build' }] }) })
  const v = s.view()
  expect(v.full.filter((x) => x.id.startsWith('g'))).toHaveLength(1)
  expect(v.full[0].text).toContain('Nebula')
  expect(v.full.find((x) => x.ids.includes('build'))).toBeUndefined()
  const next = act('adopt', 'g0')
  expect(next.auto).toContain(d.text)
  expect(act('undo').auto).not.toContain(d.text)
  const key = Object.keys(v.labels).find((x) => v.labels[x] === '全量重建')!
  expect(act('select', key).auto).toContain('全量重建')
  expect(act('reject', 'g0').full.some((x) => x.text === v.full[0].text)).toBe(false)
  fire('user', 'z', '先把 Nebula 对比一下')
  for (const table of ['habits', 'predictions', 'settlements', 'feedback', 'candidates'])
    expect(JSON.stringify(r.db!.all('SELECT * FROM ' + table))).not.toContain('Nebula')
  r.close()
})
