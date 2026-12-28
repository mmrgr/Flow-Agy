import { test, expect } from 'vitest'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readLatestTurn, extractEntitiesFromTool } from '../packages/adapter-antigravity/transcript'
import { Store } from '../packages/storage/db'
import { Runtime } from '../packages/service/runtime'

test('transcript.jsonl 解析提取最新用户与助手回复', () => {
  const dir = mkdtempSync(join(tmpdir(), 'flow-ag-tr-'))
  try {
    const f = join(dir, 'transcript.jsonl')
    const lines = [
      JSON.stringify({ source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '帮我修复 auth.ts 登录 bug', step_index: 1 }),
      JSON.stringify({ source: 'MODEL', type: 'PLANNER_RESPONSE', content: '我已定位到 token 过期判断逻辑问题。可选方案 A 最小修复，方案 B 重构刷新流程。', step_index: 2, created_at: '2026-12-28T08:00:00Z' }),
      JSON.stringify({ source: 'MODEL', type: 'GENERIC', content: 'tool output', step_index: 3 }),
    ]
    writeFileSync(f, lines.join('\n') + '\n', 'utf8')
    const turn = readLatestTurn(f)
    expect(turn?.user).toContain('auth.ts')
    expect(turn?.answer).toContain('方案 A')
    expect(turn?.turnId).toBe('2')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('host_inbox 跨进程队列 + Runtime.injectModelPrediction 推送 4D 关键词与建议', () => {
  const db = new Store(':memory:')
  try {
    db.enqueueInbox('conv-1', 'C:/repo', 'user', { id: 'u1', text: '修复 Panel.tsx 报错，先别改接口' }, 1000)
    db.enqueueInbox('conv-1', 'C:/repo', 'tool', extractEntitiesFromTool({ name: 'edit_file', args: { Path: 'C:/repo/src/Panel.tsx' } }, 'TS2322', 'C:/repo'), 1010)
    db.enqueueInbox('conv-1', 'C:/repo', 'answer', { id: 'a1', user: '修复 Panel.tsx 报错，先别改接口', answer: '已发现类型不匹配问题，方案 A 补类型断言，方案 B 重构 props。' }, 1020)

    const rows = db.drainInbox(0)
    expect(rows).toHaveLength(3)
    expect(db.latestHostSession()?.session).toBe('conv-1')

    const rt = new Runtime(':memory:')
    rt.db = db
    const snap = rt.ensureTurn('conv-1', 'C:/repo', '修复 Panel.tsx 报错，先别改接口', '已发现类型不匹配问题，方案 A 补类型断言，方案 B 重构 props。', ['edit_file'], [{ kind: 'file', text: 'src/Panel.tsx', insertText: '@src/Panel.tsx' }], 1020, 'a1')
    expect(snap.atoms.length).toBeGreaterThanOrEqual(8)

    const updated = rt.injectModelPrediction('conv-1', 'C:/repo', {
      modelLabel: 'Gemini test',
      items: [{ title: '最小修复', text: '请先按方案 A 给 src/Panel.tsx 补上最小类型修复并跑一次单测验证。' }],
      keywords: { target: ['src/Panel.tsx'], action: ['补单测'], constraint: ['先别改接口'], lens: ['类型安全'] },
    })
    expect(updated.modelLabel).toBe('Gemini test')
    expect(updated.full.some((x) => (x.text ?? '').includes('方案 A'))).toBe(true)
    expect(updated.atoms.some((a) => a.text === '类型安全')).toBe(true)
  } finally {
    db.close()
  }
})
