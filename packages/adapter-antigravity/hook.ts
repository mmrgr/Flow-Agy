import { homedir } from 'node:os'
import { join } from 'node:path'
import { Store } from '../storage/db'
import { extractEntitiesFromTool, readLatestTurn } from './transcript'

function dataDir() {
  return (
    process.env.FLOW_DATA ||
    process.env.PLUGIN_DATA ||
    join(process.env.LOCALAPPDATA || join(homedir(), '.local', 'share'), 'Antigravity-Flow')
  )
}

async function readStdin(): Promise<string> {
  return await new Promise((resolve) => {
    let raw = ''
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 4 * 1024 * 1024) resolve(raw)
    })
    process.stdin.on('end', () => resolve(raw))
    process.stdin.on('error', () => resolve(raw))
    setTimeout(() => resolve(raw), 1500).unref()
  })
}

async function main() {
  const raw = (await readStdin()).trim()
  if (!raw) return
  let ev: any
  try {
    ev = JSON.parse(raw)
  } catch {
    return
  }
  const conversationId = typeof ev.conversationId === 'string' ? ev.conversationId.trim() : ''
  if (!conversationId) return
  const project =
    (Array.isArray(ev.workspacePaths) && typeof ev.workspacePaths[0] === 'string' && ev.workspacePaths[0]) ||
    (typeof ev.cwd === 'string' && ev.cwd) ||
    ''
  const transcriptPath = typeof ev.transcriptPath === 'string' ? ev.transcriptPath : ''
  const eventName = String(ev.hookEventName || ev.event || '')
  const now = Date.now()
  const dbPath = join(dataDir(), 'flow.sqlite')

  let db: Store | undefined
  try {
    db = new Store(dbPath)
    db.upsertHostSession(conversationId, project, transcriptPath, now)

    if (eventName === 'PreInvocation' && typeof ev.lastUserInput === 'string' && ev.lastUserInput.trim()) {
      const inv = Number(ev.invocationNum ?? 0)
      if (inv === 0 || ev.forceUserCapture) {
        db.enqueueInbox(
          conversationId,
          project,
          'user',
          { id: 'u:' + conversationId + ':' + now, text: ev.lastUserInput.trim() },
          now,
        )
      }
    } else if (eventName === 'PostToolUse') {
      const errText = typeof ev.error === 'string' ? ev.error : ev.error?.message || ''
      const { tools, entities } = extractEntitiesFromTool(ev.toolCall, errText, project)
      if (tools.length || entities.length) {
        db.enqueueInbox(conversationId, project, 'tool', { tools, entities }, now)
      }
    } else if (
      eventName === 'Stop' &&
      transcriptPath &&
      (!ev.terminationReason || ev.terminationReason === 'NO_TOOL_CALL' || ev.fullyIdle)
    ) {
      const turn = readLatestTurn(transcriptPath)
      if (turn?.answer) {
        db.enqueueInbox(
          conversationId,
          project,
          'answer',
          {
            id: 'stop:' + conversationId + ':' + turn.turnId,
            user: turn.user,
            answer: turn.answer,
          },
          turn.at || now,
        )
      }
    }
  } catch (err) {
    process.stderr.write('[flow-antigravity-hook] ' + String(err) + '\n')
  } finally {
    try {
      db?.close()
    } catch {}
  }
}

void main()
