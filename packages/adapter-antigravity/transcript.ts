import { existsSync, openSync, readSync, closeSync, statSync } from 'node:fs'
import { basename, relative, isAbsolute } from 'node:path'
import type { ToolEntity } from '../core/context'

const MAX_TAIL_BYTES = 2 * 1024 * 1024
const IGNORE_SEG = /(?:^|[\\/])(node_modules|\.git|dist|build|\.next|\.cache|coverage)(?:[\\/]|$)/i

export function extractFileEntity(rawPath: string, cwd = ''): ToolEntity | undefined {
  if (!rawPath || typeof rawPath !== 'string') return undefined
  const clean = rawPath.trim().replace(/^["']|["']$/g, '')
  if (!clean || IGNORE_SEG.test(clean)) return undefined
  let rel = clean
  if (cwd && isAbsolute(clean) && isAbsolute(cwd)) {
    const r = relative(cwd, clean)
    if (r && !r.startsWith('..') && !isAbsolute(r)) rel = r
  }
  rel = rel.replace(/\\/g, '/')
  const parts = rel.split('/').filter(Boolean)
  const label = parts.length >= 2 ? parts.slice(-2).join('/') : basename(rel)
  if (!label || label.length > 48) return undefined
  return { kind: 'file', text: label, insertText: '@' + rel }
}

export function extractEntitiesFromTool(
  toolCall: { name?: string; args?: Record<string, any> } | undefined,
  errorText = '',
  cwd = '',
): { tools: string[]; entities: ToolEntity[] } {
  const tools: string[] = []
  const entities: ToolEntity[] = []
  const name = toolCall?.name
  if (typeof name === 'string' && name.trim()) tools.push(name.trim())
  const args = toolCall?.args ?? {}
  for (const k of ['Path', 'path', 'file', 'TargetFile', 'FilePath', 'DirectoryPath', 'SearchPath']) {
    if (typeof args[k] === 'string') {
      const e = extractFileEntity(args[k], cwd)
      if (e) entities.push(e)
    }
  }
  if (typeof errorText === 'string' && errorText.trim()) {
    for (const m of errorText.matchAll(/\b(?:TS\d{4}|ERR_[A-Z0-9_]+|[A-Z][a-zA-Z]+Error)\b/g)) {
      entities.push({ kind: 'error', text: m[0], insertText: m[0] })
    }
  }
  return { tools, entities }
}

function readTailLines(path: string): string[] {
  const st = statSync(path)
  const size = st.size
  const offset = Math.max(0, size - MAX_TAIL_BYTES)
  const length = size - offset
  if (length <= 0) return []
  const fd = openSync(path, 'r')
  try {
    const buf = Buffer.alloc(length)
    readSync(fd, buf, 0, length, offset)
    const text = buf.toString('utf8')
    const lines = text.split(/\r?\n/)
    if (offset > 0) lines.shift()
    return lines.filter(Boolean)
  } finally {
    closeSync(fd)
  }
}

export type ParsedTurn = {
  user: string
  answer: string
  turnId: string
  at: number
}

export function readLatestTurn(transcriptPath: string): ParsedTurn | undefined {
  if (!transcriptPath || !existsSync(transcriptPath)) return undefined
  let lines: string[]
  try {
    lines = readTailLines(transcriptPath)
  } catch {
    return undefined
  }
  let user = ''
  let answer = ''
  let turnId = ''
  let at = Date.now()
  let seenAnswer = false

  for (let i = lines.length - 1; i >= 0; i--) {
    let row: any
    try {
      row = JSON.parse(lines[i])
    } catch {
      continue
    }
    const content = typeof row.content === 'string' ? row.content.trim() : ''
    if (!seenAnswer && row.source === 'MODEL' && row.type === 'PLANNER_RESPONSE' && content) {
      answer = content
      turnId = String(row.step_index ?? i)
      if (row.created_at) {
        const parsed = Date.parse(String(row.created_at))
        if (Number.isFinite(parsed)) at = parsed
      }
      seenAnswer = true
      continue
    }
    if (seenAnswer && row.source === 'USER_EXPLICIT' && row.type === 'USER_INPUT' && content) {
      user = content
      break
    }
    if (!seenAnswer && row.source === 'USER_EXPLICIT' && row.type === 'USER_INPUT' && content && !user) {
      user = content
    }
  }
  if (!answer) return undefined
  return { user, answer, turnId: turnId || 'last', at }
}
