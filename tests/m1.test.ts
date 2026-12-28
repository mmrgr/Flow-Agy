import { test, expect } from 'vitest'
import {
  pool,
  allocate,
  cold,
  dim,
  empty,
  change,
  parse,
  classify,
  conflict,
  compose,
} from '../packages/core/engine'
import { limits, merge, defaults } from '../packages/core/config'
import { Session } from '../packages/service/state'
const scene = classify('Flow 插件设计', '这里有两种架构方案')
test('T02–03 独立上限、继承、无效设置和公平分配', () => {
  const list = pool(scene, defaults, empty())
    .all.filter((v) => ['build', 'reason', 'ux', 'cost', 'sqlite', 'ts', 'local', 'keep'].includes(v.id))
    .map((x) => ({ ...x, score: dim(x.id) === 'action' ? 1 : 0.5 }))
  const d = merge({ 'display.keywordTotal': 5 }).display
  const ids = allocate(list, d).map((v) => dim(v.id))
  expect(new Set(ids).size).toBe(4)
  expect(ids[4]).toBe('action')
  expect(allocate(list, { ...d, overrides: { action: 0 } }).map((x) => dim(x.id))).not.toContain('action')
  expect(limits(merge({ 'display.fullCount': 0, 'display.keywordTotal': 0 }).display).on).toBe(false)
  expect(() => merge({ 'display.keywordTotal': 61 })).toThrow()
  expect(
    merge({ 'limit.action': null }, { 'limit.action': 'inherit' }).display.overrides.action,
  ).toBeUndefined()
})
test('T04–05 固定、快速变更、冲突、转义及撤销', () => {
  let e = empty()
  const p = pool(scene, defaults, e)
  for (const id of ['local', 'reason']) e = change(e, { kind: 'select', id }, p)
  e = change(e, { kind: 'pin', id: 'reason' }, p)
  expect(() => change(e, { kind: 'select', id: 'build' }, p)).toThrow()
  for (let i = 0; i < 20; i++) e = change(e, { kind: i % 2 ? 'remove' : 'select', id: 'sqlite' }, p)
  expect(e.selected).toEqual(['local', 'reason'])
  expect(parse('不要实现，只讨论').yes).toContain('reason')
  expect(parse('不要实现，只讨论').yes).not.toContain('build')
  expect(conflict('build', 'nocode')).toBe(true)
  expect(compose(['reason', 'flow'], ' A/B.ts')).toMatch(/ A\/B.ts$/)
  const s = new Session('s', 'p')
  s.answer({ session: 's', project: 'p', type: 'answer', id: '1', at: 1, text: '已实现，未测试' })
  expect(s.view().full[0].ids).toContain('test')
})
