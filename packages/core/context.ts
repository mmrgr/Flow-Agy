import { signals } from './focus'
import { classify, dim, uniq } from './engine'
export type ToolEntity = { kind: 'file' | 'symbol' | 'error'; text: string; insertText: string }
export type Turn = { user: string; answer: string; tools?: string[]; entities?: ToolEntity[] }
export const redact = (s: string) => s.replace(/\s+/g, ' ').trim()
export function short(s: string, n: number) {
  return s.length <= n ? s : s.slice(0, Math.floor(n * 0.45)) + ' … ' + s.slice(-Math.floor(n * 0.53))
}
const reset = /换个话题|另一个项目|新任务[：:]|不聊这个|忘掉上面|重新开始/
const release =
  /(?:现在|可以|直接|开始|动手|就按|按这个|同意).{0,24}(?:动手|改代码|实现|开发|修改|落地|执行|写代码)|开始吧/
const restrict =
  /(?:别|不|勿|禁止|不用|不要|暂缓|无需).{0,6}(?:动手|修改|实现|开发|写代码|改代码|改文件|执行|改(?:了|$|[，。；]))|(?:只|仅).{0,6}(?:讨论|方案|分析|规划|调研|只读)/
export class Context {
  turns: Turn[] = []
  topic = ''
  area = ''
  lastAt = 0
  private protectedTurn = false
  goal = ''
  pending = ''
  locks: string[] = []
  rules: string[] = []
  advance(input: Turn, previous = 'unknown', target = '', at = 0) {
    const user = redact(input.user),
      answer = redact(input.answer)
    const instruction = user.replace(/“[^”]*”|「[^」]*」|\[代码\]/g, '')
    if (reset.test(instruction)) {
      Object.assign(this, new Context())
      previous = 'unknown'
      target = ''
    }
    const devContext =
      /功能|需求|设计|代码|接口|实现|检测|组件|插件|系统|提示词|模块|分类|模型|分析|测试|开发|方案/.test(
        instruction,
      )
    const protect =
      !devContext &&
      (/考考我|考我(?:一下|几道|一题)|出.{0,6}题.{0,8}(?:我答|我来|我做|我猜|不要.{0,3}答案)|别.{0,4}告诉我答案|每次一题|不要剧透答案/.test(
        instruction,
      ) ||
        /我.{0,8}(?:分手|失恋|离婚|表白|感情问题|感情纠纷|很难过|很伤心|情绪崩溃|心情不好)|(?:男朋友|女朋友|老公|老婆|前任).{0,12}(?:吵架|冷战|不理我|怎么回)/.test(
          instruction,
        ) ||
        (this.protectedTurn &&
          (instruction.length < 10 || /继续|下一题|再来一题/.test(instruction)) &&
          !/换个话题|结束|不考了/.test(instruction)))
    if (this.protectedTurn) {
      const local =
        this.locks.includes('local') ||
        this.rules.some((x) => /不联网|不调用|禁止.{0,4}模型|仅本地|只用本地/.test(x))
      Object.assign(this, new Context())
      if (local) this.locks = ['local']
      previous = 'unknown'
      target = ''
    }
    this.protectedTurn = protect
    const signal = signals(user, answer, this.topic, this.area)
    const switchTopic =
      !signal.follow &&
      !!this.turns.length &&
      ((!!this.lastAt && at - this.lastAt > 6 * 3600000 && !!signal.topic && signal.topic !== this.topic) ||
        (signal.area !== 'general' &&
          this.area !== 'general' &&
          this.area !== signal.area &&
          !!signal.topic &&
          !!this.topic &&
          ![user, answer].some((x) => x.includes(this.topic)) &&
          user.length > 10))
    if (switchTopic) {
      this.turns = []
      this.goal = ''
      this.pending = ''
      this.locks = this.locks.filter((x) => x === 'local')
      this.rules = this.rules.filter((x) => /不联网|不调用|禁止.{0,4}模型|仅本地|只用本地/.test(x))
      previous = 'unknown'
      target = ''
    }
    this.lastAt = at
    this.topic = signal.topic
    this.area = signal.area
    const scene = classify(instruction, answer, previous, signal.follow ? target : '')
    const allow = release.test(instruction) && !restrict.test(instruction)
    if (allow) {
      this.locks = this.locks.filter((x) => !['nocode', 'readonly', 'noexec', 'confirm'].includes(x))
      this.rules = this.rules.filter((x) => !restrict.test(x))
    }
    if (/(?:允许|可以|解除).{0,4}(?:联网|在线|外部模型)/.test(instruction)) {
      this.locks = this.locks.filter((x) => x !== 'local')
      this.rules = this.rules.filter((x) => !/(本地|联网)/.test(x))
    }
    if (restrict.test(instruction)) this.locks.push('nocode')
    this.locks = uniq([...this.locks, ...scene.goal.filter((x) => dim(x) === 'constraints')]).filter(
      (x) => !scene.denied.includes(x),
    )
    this.rules = uniq([
      ...this.rules,
      ...instruction
        .split(/[。；，！]/)
        .filter((x) =>
          /只用|只能|不允许|不要|不改|不动|先不|仅用|保留|尽量少|禁止|只读|仅本地|不联网|不调用/.test(x),
        )
        .map((s) => short(s, 70)),
    ]).slice(-6)
    scene.goal = uniq([...scene.goal, ...this.locks])
    if (this.locks.some((x) => x === 'readonly' || x === 'nocode'))
      scene.denied = uniq([...scene.denied, 'build', 'fix'])
    if (!this.goal || (!signal.follow && user.length >= 10)) this.goal = short(user, 170)
    const focus = signal.focus
    const closed =
      protect ||
      (/无需后续|到此结束|已验收通过|全部完成|不用继续/.test(answer) && !signal.issue) ||
      (signal.solved &&
        /验证通过|测试通过|可以正常打开|恢复正常/.test(answer) &&
        !signal.suggest &&
        !signal.waiting &&
        !signal.choice)
    const failed = input.tools?.at(-1)?.endsWith(':失败') && !signal.completed
    if (signal.kind === 'plan' && scene.outcome === 'failed' && !failed) {
      scene.outcome = 'unknown'
      scene.rule = 'plan'
      scene.stage = 'plan'
    }
    if (signal.solved) {
      scene.outcome = 'success'
      scene.stage = 'release'
      scene.rule = 'release'
    } else if (failed || signal.kind === 'blocked') {
      scene.outcome = 'failed'
      scene.rule = 'failed'
    }
    if (signal.issue) this.pending = short(signal.issue, 88)
    else if (signal.solved || allow || !signal.follow || /已解决|已确认|验证通过|已修复|修好/.test(answer))
      this.pending = ''
    if (scene.task === 'other' && this.turns.length && signal.follow)
      scene.task = classify(this.goal, '').task
    const prevEntities = signal.follow ? (this.turns.at(-1)?.entities ?? []) : []
    const mergedEntities: ToolEntity[] = []
    const seenEnt = new Set<string>()
    for (const ent of [...(input.entities ?? []), ...prevEntities]) {
      const key = ent.kind + ':' + ent.text.toLowerCase()
      if (!ent.text || seenEnt.has(key)) continue
      seenEnt.add(key)
      mergedEntities.push(ent)
      if (mergedEntities.length >= 12) break
    }
    this.turns.push({
      user: short(user, 2500),
      answer: short(answer, 6000),
      tools: input.tools?.slice(-8),
      entities: mergedEntities,
    })
    this.turns = this.turns.slice(-5)
    return {
      scene,
      protect,
      signal,
      topic: this.topic,
      goal: this.goal,
      focus,
      pending: this.pending,
      closed,
      rules: [...this.rules],
      turns: [...this.turns],
      locks: [...this.locks],
      entities: mergedEntities,
      offline:
        protect ||
        this.locks.includes('local') ||
        this.rules.some((x) => /不联网|不调用|禁止.{0,4}模型|仅本地|只用本地/.test(x)),
    }
  }
}
export type Frame = ReturnType<Context['advance']>
