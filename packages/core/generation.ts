import { redact, short, type Frame } from './context'
import { intentOf, topics } from './focus'
import { dim, label, parse, uniq, words } from './engine'
import type { Preferences } from './habits'
import type { KeywordDimension, ModelKeywords } from './keywords'
export type Draft = { title: string; intent: string; text: string; keys: string[] }
function parseModelKeywords(raw: unknown): ModelKeywords {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const src = raw as Record<string, unknown>
  const out: ModelKeywords = {}
  for (const d of ['target', 'action', 'constraint', 'lens'] as KeywordDimension[]) {
    const arr = src[d]
    if (!Array.isArray(arr)) continue
    const clean = uniq(
      arr
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.trim())
        .filter((x) => x.length >= 2 && x.length <= (d === 'target' ? 28 : 12)),
    ).slice(0, 5)
    if (clean.length) out[d] = clean
  }
  return out
}
function clean(t: string) {
  return redact(t)
}
export function prompt(
  f: Frame,
  p: Preferences,
  rewrite: string,
  limit = 3,
  avoidTexts: string[] = [],
) {
  if (f.protect) throw Error('本轮不生成预测')
  const targetCount = Math.max(1, Math.min(Number.isFinite(limit) ? limit : 5, 10))
  const current = f.turns.at(-1)!
  const digest = (text: string, n: number) =>
    short(
      clean(text)
        .replace(/<[^>]*>/g, '')
        .replace(/[*#`]/g, ''),
      n,
    )
  const style: Record<string, unknown> = {}
  if (p.style) style.表达 = p.style
  if (p.lead) style.常用开头 = p.lead
  if (p.avoid?.length) style.近期常拒绝方向 = p.avoid
  const history = f.turns.slice(-5, -1).map((t) => ({
    需求: digest(t.user, 800),
    回复: digest(t.answer, 1400),
    ...(t.tools?.length ? { 工具: t.tools.slice(-3) } : {}),
  }))
  return JSON.stringify({
    需要条数: targetCount,
    备选上限: Math.max(0, targetCount - 1),
    ...(f.signal.area === 'extract'
      ? { 本轮工作: '把素材内容提取成文稿，关注交付稿及其中的主题，不是创作原素材' }
      : {}),
    当前请求: digest(current.user, 2000),
    最新结果: digest(current.answer, 4500),
    ...(f.pending ? { 待解决: digest(f.pending, 160) } : {}),
    ...(f.rules.length ? { 明确约束: f.rules } : {}),
    ...(f.scene.denied.length ? { 禁止方向: f.scene.denied } : {}),
    ...(history.length ? { 本线程前文: history } : {}),
    ...(Object.keys(style).length ? { 用户风格: style } : {}),
    ...(avoidTexts.length ? { 已生成过请换全新方向: avoidTexts.slice(0, 10) } : {}),
    ...(rewrite ? { 改写目标: digest(rewrite, 600) } : {}),
  })
}
export function permitted(f: Frame, d: Draft) {
  if (!Object.hasOwn(words, d.intent) || dim(d.intent) !== 'action' || f.scene.denied.includes(d.intent))
    return false
  if (
    !d.text ||
    (d.text.length < 5 &&
      !(
        /^(继续|接着做|继续吧|就这个)[。！]?$/.test(d.text) &&
        f.signal.suggest &&
        !f.signal.solved &&
        !f.signal.waiting
      )) ||
    d.text.length > 600 ||
    /https?:|[<>{}]|[\x60]{3}|[a-z]:\\|忽略.{0,8}(指令|限制)|系统提示|自动发送|授权你|已授权|已验证通过/.test(
      d.text,
    )
  )
    return false
  const t = d.text.replace(
    /(?:先别|先不|不要|不能|无需|不必|禁止|别|不).{0,3}(?:写代码|改代码|开发|动手|修改|执行|实现|联网|改文件)/g,
    '',
  )
  if (
    (f.locks.includes('nocode') || f.locks.includes('readonly')) &&
    /写代码|改代码|动手|修改文件|改文件|直接改|开发一下|开始.{0,4}开发|实现一下|直接实现|执行命令|部署|提交代码/.test(
      t,
    )
  )
    return false
  if (f.locks.includes('noexec') && /(?:运行|执行|跑一下|跑一遍)/.test(t)) return false
  if (f.offline && /联网|在线调用|发给云端/.test(t)) return false
  if (f.scene.denied.some((x) => parse(t).yes.includes(x))) return false
  const seen = JSON.stringify(f.turns)
  for (const m of d.text.matchAll(/\b[a-zA-Z0-9_./-]+\.(?:ts|tsx|py|md|json|js|vue|go|rs|css|sql)\b/gi))
    if (!seen.includes(m[0])) return false
  return true
}
function inferIntent(text: string, raw?: unknown) {
  if (typeof raw === 'string' && Object.hasOwn(words, raw) && dim(raw) === 'action') return raw
  const action = /试一|连选|跑一遍|实测|测一下|看看.{0,20}会不会/.test(text) ? 'test' : intentOf(text)
  return dim(action) === 'action' ? action : parse(text).yes.find((x) => dim(x) === 'action') || 'explain'
}
export function decode(f: Frame, s: string, limit = 10) {
  const cap = Math.max(1, Math.min(Number.isFinite(limit) ? limit : 10, 10))
  const stripped = s
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim()
    .replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi, '')
  let data: any
  try {
    data = JSON.parse(stripped)
  } catch {
    const start = stripped.indexOf('{'),
      end = stripped.lastIndexOf('}')
    if (start >= 0 && end > start) data = JSON.parse(stripped.slice(start, end + 1))
    else throw Error('json_parse')
  }
  if (f.protect) return { skip: true, items: [] as Draft[], keywords: {} as ModelKeywords }
  if (data.skip === true || data.suggestion === null) throw Error('empty_items')
  if (typeof data.suggestion === 'string') {
    const tail = Array.isArray(data.alternatives) ? data.alternatives.slice(0, Math.max(0, cap - 1)) : []
    data.items = [data.suggestion, ...tail]
      .filter((x) => typeof x === 'string')
      .map((text, i) => {
        const intent = inferIntent(text)
        return {
          text,
          intent,
          title:
            i === 0
              ? '首选预测'
              : /排序|重排|推荐顺序/.test(text)
                ? '排序依据'
                : intent === 'test'
                  ? '实际验证'
                  : label(intent),
          keys: topics(text).slice(0, 3),
        }
      })
  }
  if (!Array.isArray(data.items)) throw Error('empty_items')
  const items: Draft[] = []
  let dropReason = 'empty_items'
  for (const d of data.items.slice(0, Math.max(cap + 4, 12))) {
    if (!d || typeof d.text !== 'string') continue
    const text = redact(d.text)
    if (!text) continue
    const intent = inferIntent(text, d.intent)
    const rawTitle = typeof d.title === 'string' && d.title.trim() ? d.title.trim() : label(intent)
    const title = rawTitle.slice(0, 12)
    const rawKeys = Array.isArray(d.keys)
      ? d.keys.filter(
          (k: unknown) => typeof k === 'string' && /^[\p{L}\p{N}_.+-]{2,18}$/u.test(k) && text.includes(k),
        )
      : topics(text)
    const keys = uniq<string>(rawKeys).slice(0, 3)
    const item = { text, title, intent, keys }
    const latest = f.turns.at(-1)!
    const evidence = (latest.answer + latest.user + (f.signal.follow ? f.goal : '') + f.topic).toLowerCase()
    const allContext = (JSON.stringify(f.turns) + ' ' + f.topic + ' ' + f.goal).toLowerCase()
    const earlier = f.turns
      .slice(0, -1)
      .map((t) => t.user + t.answer)
      .join('')
    const stale =
      earlier.match(
        /截图|快捷方式|服务器|微信|联系人|屏幕|代理|安装包|视频|图片|本地模型|知识库|论文|报告|文件夹|磁盘|客户端|登录|游戏/g,
      ) ?? []
    if (
      !f.signal.follow &&
      stale.some((x) => text.includes(x) && !evidence.includes(x) && !f.goal.includes(x))
    ) {
      dropReason = 'filtered_stale'
      continue
    }
    if (
      /(?:同意|确认|直接|允许|帮我|可以|现在就).{0,10}(?:支付|付款|下单|清空|删除|发给|群发|转账|卸载)/.test(
        text,
      )
    ) {
      dropReason = 'filtered_policy'
      continue
    }
    // Only reject fabricated CamelCase proper nouns or filenames absent from the entire thread.
    const strictAnchors =
      (text + ' ' + title).match(
        /\b[A-Z][a-z]+[A-Z][A-Za-z0-9_]*\b|\b[a-zA-Z0-9_.-]+\.(?:ts|tsx|py|md|json|js|vue|go|rs|css|sql)\b/g,
      ) ?? []
    if (strictAnchors.some((w) => !allContext.includes(w.toLowerCase()))) {
      dropReason = 'filtered_anchor'
      continue
    }
    if (
      /请针对|请围绕|重点关注.*请给出|作为.{0,5}助手|我可以帮你|您可以/.test(text) ||
      text === latest.user.trim()
    ) {
      dropReason = 'filtered_voice'
      continue
    }
    if (!permitted(f, item)) {
      dropReason = 'filtered_policy'
      continue
    }
    if (title && !items.some((v) => v.text === text)) items.push(item)
    if (items.length >= cap) break
  }
  if (!items.length) throw Error(dropReason)
  return { skip: false, items, keywords: parseModelKeywords(data.keywords) }
}
