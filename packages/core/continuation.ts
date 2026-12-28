import { topics } from './focus'
import type { Frame } from './context'
import type { Preferences } from './habits'
import type { Draft } from './generation'
import { dim, label } from './engine'
// Ground the offline proposals in a conversational move, not the first noun of the session.
export function local(f: Frame, p: Preferences): Draft[] {
  if (f.protect) return []
  const { signal: q, scene: s } = f
  const { user, answer } = f.turns.at(-1)!
  const list: Draft[] = []
  const add = (intent: string, title: string, text: string) => {
    if (text && !list.some((x) => x.text === text)) list.push({ intent, title, text, keys: [] })
  }
  const t = f.topic || s.known.filter((x) => dim(x) === 'target').map(label)[0] || ''
  const obj = t || '这个'
  const say = p.lead === '麻烦' ? '麻烦你' : p.lead === '直接帮我' ? '直接帮我' : '帮我'
  const issue = topics(f.pending).find((x) => x !== t)
  const subj = issue || t
  const clean = (s: string) =>
    s
      .replace(/[\x60*#]/g, '')
      .replace(/^[，、：: ]+/, '')
      .trim()
  const canAct = !s.denied.includes('build') && !f.locks.includes('confirm') && !f.locks.includes('noexec')
  const offer = clean(
    q.suggest
      .replace(/^.*?(?:我(?:还)?可以(?:继续|帮你|直接|再)?|建议(?:你)?(?:先|下一步)|要不要(?:我)?)/, '')
      .split(/[（(，。；！？]/)[0],
  )
  const usable = (txt: string) =>
    txt.length >= 4 &&
    txt.length < 38 &&
    !/我|你|请|如果|同时|无需|自动|删除|发给|发送|禁用|重启|清空|账号|密码|授权|\[|[{}]|[：:]/.test(txt)
  const steps = Array.from(
    answer.matchAll(
      /(?:^|\s)(?:[1-4][.、)]|步骤[一二三四\d][：:])\s*([^，。；！？：:\n]{4,37})(?=[，。；！？：:\n])/g,
    ),
    (r) => clean(r[1]),
  ).filter(usable)
  if (q.area === 'extract') {
    const source =
      user.match(/视频|播客|录音|讲座|直播|图片|截图|音频|会议|访谈|课件|网页|PDF/i)?.[0] || '原始材料'
    const subject = q.title ? '《' + q.title + '》' : '这份整理稿'
    if (q.kind === 'blocked' || (!q.completed && s.outcome === 'failed')) {
      add('debug', '提取受阻', '具体是拿不到' + source + '，还是内容转成文字时出了问题？')
      add('explain', '补充材料', '我需要补充什么文件，你才能接着整理？')
      return list
    }
    if (!q.completed && !q.title && !/转写稿|逐字稿|已整理|整理如下/.test(answer)) return list
    const technique = answer.match(
      /源码|源代码|代码片段|技术原理|实现原理|实现细节|公式|研究方法|实验结果/,
    )?.[0]
    if (technique)
      add(
        'explain',
        '梳理原理',
        /公式|实验结果|研究方法/.test(technique)
          ? '结合' + subject + '里的' + technique + '，这个结论是怎么得出来的？'
          : '结合' + subject + '里的' + technique + '，讲讲它具体是怎么实现的？',
      )
    if (/转写|语音识别|OCR|逐字稿|ASR/i.test(answer))
      add(
        'review',
        '核对转写',
        '再对照' +
          (source.startsWith('原') ? source : '原' + source) +
          '检查一下' +
          (/源码|代码片段|源代码/.test(answer) ? '代码和专有名词' : '人名、数字和术语') +
          '，有把握的错字直接改，不确定的标出来。',
      )
    if (/纪要|会议/.test(user))
      add('docs', '提炼待办', '把明确说好的待办、负责人和截止时间单独列出来，没提到的就留空。')
    else if (!/摘要|总结|只要原文|不.{0,2}概括/.test(user))
      add('docs', '提炼重点', '帮我把' + subject + '的核心观点和依据整理成一页笔记，原稿保留。')
    if (/视频|音频|录音|讲座|播客/.test(source) && !/时间戳|时间轴|分秒|章节时间/.test(answer))
      add('refine', '回到原片', '能不能给每个关键段落补上时间戳，方便我回到原' + source + '看对应内容？')
    return list
  }
  if (
    !q.waiting &&
    usable(offer) &&
    /^(把|将|做|按|给|先|在|整理|增加|补|接入|检查|验证|列|生成|继续|写|帮|比较|查|分|改|搭|对)/.test(offer)
  ) {
    if (canAct) add('build', '接着做', say + offer.replace(/你的/g, '我的') + '。')
    else add('reason', '确认范围', '如果要' + offer + '，具体会涉及哪些改动？')
  }
  if (q.area === 'communication' && /锁屏|后台/.test(user + answer)) {
    const channel = f.focus.find((x) => /MCP|iLink|ClawBot/i.test(x)) || '这个方案'
    if (/锁屏/.test(answer) && /不支持|需要解锁|不能|无法|只能|用不了/.test(answer)) {
      add('compare', '筛选可用方案', '排除需要解锁和模拟点击的办法，剩下哪个能在后台用？')
    } else add('explain', '确认条件', channel + ' 在电脑锁屏后还能正常用吗？需要一直保持登录吗？')
    add(
      'test',
      '先做验证',
      /文件传输助手/.test(answer)
        ? '先只用文件传输助手验证锁屏后能不能发，不要联系其他人。'
        : '怎么在不打扰其他人的情况下验证后台发送？',
    )
    if (/安装|装|接入/.test(answer))
      add('plan', '接入方式', '接入' + channel + '需要哪些权限？先把配置步骤列出来。')
    return list
  }
  if (q.solved && q.area === 'share') {
    add('test', '检查分享文件', '把这个文件单独放到另一台电脑上，离线也能正常打开吗？')
    return list
  }
  if (q.testGap || (s.stage === 'implement' && !q.solved)) {
    add(
      'test',
      '补上验证',
      issue
        ? '先验证一下' + issue + '，实际结果和预期有什么差别？'
        : say + '实际测一下' + (t || '刚才改的地方') + '，看看还有没有问题。',
    )
    add('review', '检查影响', '再检查一下这次改动有没有影响原来的功能。')
  }
  if (q.solved && !q.waiting && !q.suggest && !q.choice) {
    if (
      /修好|修复完成|已修复|已解决|正常打开|恢复正常/.test(answer.slice(0, 180)) &&
      ['setup', 'build', 'general'].includes(q.area)
    ) {
      if (/启动|打开|快捷方式|离线/.test(answer))
        add(
          'test',
          '复查启动',
          '如果' +
            (/离线/.test(answer) ? '离线' : '重启电脑') +
            '，再从' +
            (/快捷方式/.test(answer) ? '快捷方式' : obj) +
            '启动还会卡住吗？',
        )
      if (!/验证|测试|实测|复测/.test(answer) && !/启动|打开|离线/.test(answer))
        add('test', '复测原问题', '按我之前遇到问题的操作再试一遍，看看' + obj + '还会不会出错。')
      add('explain', '避免复发', t + '下次更新后还可能出现同样的问题吗？')
      if (/原来|旧版|旧的|残留|备份/.test(answer)) add('review', '保留项', '之前的配置和历史记录都还在吗？')
      return list
    }
    if (
      q.area === 'setup' &&
      /安装|升级|迁移|更新|配置/.test(user + answer.slice(0, 90)) &&
      !/不再安装|没有安装|未安装/.test(answer)
    ) {
      add('explain', '确认版本', '现在实际用的是哪个版本？原来的配置还在吗？')
      if (/旧版|旧的|备份|残留/.test(answer))
        add('review', '检查残留', '旧版本还有哪些文件没清理？先列出来。')
      add('test', '检查可用性', '实际打开' + (t || '看一下') + '，确认常用功能还能正常用。')
      return list
    }
    if (q.area === 'maintenance') {
      if (/保留|未删|没删|暂存/.test(answer))
        add('explain', '剩余占用', '保留下来的文件里，哪些占用空间最大，分别是做什么用的？')
      return list
    }
    if (
      /已交付|打包好|已打包|已发布|已生成|已完成开发|已实现/.test(answer.slice(0, 160)) &&
      /功能|组件|插件|面板|脚本|应用|软件|工具|程序|网页|网站|项目/.test(user + answer.slice(0, 160))
    ) {
      if (!/使用说明|使用指南|操作手册/.test(answer))
        add('docs', '使用说明', '给我一份' + obj + '的使用说明，从哪里打开、怎么用都写清楚。')
      if (!/已测试|已验证|测试通过|实测通过|验证通过/.test(answer))
        add('test', '实机检查', '帮我实际打开' + obj + '，按正常的使用流程试一遍。')
      add('review', '对照要求', '对照我最初的要求检查一下，' + obj + '还有哪些地方没做到？')
      return list
    }
    if (!['writing', 'media', 'creative', 'study'].includes(q.area)) return list
  }
  if (q.kind === 'blocked' || s.outcome === 'failed') {
    add(
      'debug',
      '定位阻塞',
      subj
        ? '先查清楚' + subj + '这一步为什么会失败，能不能把具体原因找出来？'
        : '具体是哪一步失败了？能查到最早的报错吗？',
    )
    if (q.area === 'setup' && /切换|重试|代理|网络|节点|重启/.test(user + answer))
      add('test', '复查连接', '再试一下，确认' + obj + '现在能不能正常用。')
    if (/不再安装|不要安装|不装/.test(user + answer))
      add('compare', '替代办法', '不额外装客户端，还有别的办法吗？')
    else if (canAct)
      add('fix', '修复问题', say + '把' + (subj ? subj + '的问题' : '出错的地方') + '修好，其他配置先别动。')
    if (canAct && /网络|连接|超时|请求失败|代理|访问失败/.test(answer))
      add('test', '重试', '现在再试一次，还是同一个错误吗？')
    add('explain', '替代办法', '如果这条路走不通，还有什么办法能达到原来的目的？')
    return list
  }
  if (f.pending && issue && !q.testGap && !q.solved && q.kind === 'pending' && q.area !== 'research')
    add('reason', '跟进未决项', subj + '这一步还缺什么？需要我先确认哪一项？')
  const alternatives = answer.match(
    /(?:[：:，。]|^)([\p{L}\p{N} .+_-]{2,16})(?:还是|或者|或)([\p{L}\p{N} .+_-]{2,16})(?=[，。？！；?]|$)/u,
  )
  if (
    alternatives &&
    alternatives
      .slice(1)
      .every((x) => !/(?:你|我|能|需要|没有|尚未|选择|是否|问题|要不|其他|已|不能|一些|具体)/.test(x))
  )
    add(
      'compare',
      '对比选项',
      alternatives[1].trim() + '和' + alternatives[2].trim() + '，按我的需求选哪个更合适？',
    )
  if (q.choice) {
    add('compare', '明确取舍', '按我现在的情况，这几个方案里你最推荐哪一个？为什么？')
    if (canAct && q.area === 'build' && !q.waiting)
      add('build', '按方案推进', say + '把' + obj + '最关键的那一步先做出来，我想看看实际效果。')
  }
  if (q.area === 'maintenance') {
    if (/占用|[GMT]B|大文件/i.test(answer))
      add('build', '整理大文件', '帮我把占用最大的几项按完整路径和大小列出来，先不要删除。')
    add('explain', '确认用途', '剩下这些分别是干嘛用的？哪些还得留着？')
    add('review', '核对占用', '按占用空间从大到小列一下，区分能清理的和需要保留的。')
    if (canAct) add('plan', '安全范围', '先给我列个不会影响现有软件和数据的清理方案。')
  }
  if (q.area === 'media') {
    const key = f.focus.find((x) => /图|参数|提示词|视频|风格/.test(x)) || t
    add(
      'refine',
      '修改表达',
      /提示词/.test(answer + user)
        ? '直接给我一版能复制用的完整提示词，保留前面说的限制。'
        : '能不能把' + (key || '刚才的效果') + '再调整一下？先给我看一版。',
    )
    const knob = answer.match(/\b(?:CFG|LoRA|Steps|denoise|Sampler|FPS|VAE)\b/i)?.[0]
    if (knob || /参数|调节|调整到|调到|数值|分辨率/.test(answer))
      add(
        'explain',
        '具体参数',
        knob ? knob + ' 调到多少合适？再往上调会有什么影响？' : '具体改哪个参数？给我一个可以直接试的值。',
      )
    if (/对比|区别|差别|版本/.test(user))
      add('compare', '实际差异', '其他设置不变，把两种结果并排放一起，差别主要在哪？')
    add('test', '看效果', '用同一个例子试一下，只改这一项，看看结果差多少。')
  }
  if (q.area === 'writing' || q.area === 'study') {
    if (q.area === 'writing') {
      const section = f.focus.find((x) => /报告|论文|文档|标题|简历|文案|段落|讲稿/.test(x)) || '这段话'
      add(
        'refine',
        '调整表达',
        '把' +
          section +
          '再改得自然一点，' +
          (/数据|统计|数字/.test(user + answer) ? '保留关键数据，' : '') +
          '删掉重复的部分。',
      )
    }
    if (q.area === 'writing' && /润色|改写|修改|减少|删掉|压缩|精简|调整/.test(user))
      add('review', '复核修改', '改完后有没有把原意改掉？把变化最大的几处列出来。')
    if (q.area === 'writing' && /数据|来源|事实|报告|结论|引用/.test(user + answer))
      add('explain', '核实内容', '这些结论分别有什么依据？没有可靠来源的地方单独标出来。')
    if (
      q.area === 'writing' &&
      /第.{1,4}[章节部分]|下一段|后续章节/.test(answer) &&
      /接下来|要不要|继续|下一[章节段]|还剩/.test(answer) &&
      !q.solved
    )
      add('docs', '接着写', '继续写下一部分，保持前面的格式和语气。')
    if (q.area === 'study')
      add('explain', '举个例子', '能不能拿一道实际的题讲一下' + (t || '刚才这个知识点') + '？')
    add(
      'docs',
      '整理内容',
      say + '把刚才的要点整理成一份可以直接用的' + (q.area === 'study' ? '复习资料' : '完整稿子') + '。',
    )
    add('review', '核对遗漏', '再对照我的要求检查一遍，哪些地方还漏了？')
  }
  if (q.area === 'research' || /开源|github\.com|找一下|搜一下/i.test(user)) {
    if (canAct && /安装|本地部署/.test(answer) && /工具|插件|开源|skill/i.test(user))
      add('build', '试用推荐项', '帮我把你最推荐的那个装好，拿刚才的需求试一下。')
    add('compare', '筛选结果', '这里面哪几个最符合我刚才的条件？只保留最值得试的。')
    add('review', '核实来源', '你核对过原始来源了吗？把对应链接和依据放在一起。')
    if (/安装|本地|下载/.test(answer)) add('explain', '本机适配', '在我这台电脑上能直接用吗？还缺什么依赖？')
  }
  if (q.area === 'creative') {
    if (/角色|剧情|人物|设定/.test(user + answer))
      add('refine', '完善设定', '把刚才的设定再补充一下，前后矛盾的地方一起改掉。')
    if (/游戏|玩家|玩法|规则|机制/.test(user + answer))
      add('explain', '具体推演', '按这个规则走一局，玩家实际会怎么选？')
    if (/问题|不足|缺点|改进/.test(answer))
      add('refine', '调整细节', '刚才提到的问题里，哪一处最影响实际体验？先改那一处。')
    if (/问题|错误|异常/.test(answer)) add('test', '实际体验', '按刚才的思路再试一轮，看看问题还在不在。')
  }
  if (q.area === 'setup' && !q.solved) {
    if (canAct && /安装|配置|接入|迁移/.test(answer))
      add('build', '本机配置', say + '在本机配置好' + t + '，已有的设置不要覆盖。')
    if (/版本|更新|升级/.test(user + answer))
      add('explain', '核对版本', '我本机的' + t + '和最新版本差在哪？')
    if (/启动|安装|配置|接入|登录|连接/.test(answer) && canAct)
      add('test', '试运行', '帮我在本机试一下' + t + '能不能正常用，不要改现有设置。')
    if (/报错|用不了|故障|异常|卡顿/.test(user + answer))
      add('debug', '找出原因', '能不能查一下' + obj + '出问题的具体原因？')
  }
  if (q.area === 'build' || (q.area === 'general' && (s.task === 'design' || q.kind === 'plan'))) {
    if (steps.length && canAct && !q.completed)
      add('build', '先做第一步', '就按第一步来，先' + steps[0] + '。')
    if (canAct && !q.completed && !q.waiting && (s.stage === 'explore' || q.kind === 'plan' || q.choice))
      add('build', '按方案推进', say + '把' + obj + '按刚才的方案做出来，再实际跑一下。')
    if (!q.completed)
      add('reason', '确认细节', '把' + (subj || '这一块') + '具体怎么做讲清楚，哪些地方可以复用现有的实现？')
    if (f.locks.includes('nocode') || q.kind === 'plan' || q.choice)
      add('plan', '分步推进', '把' + obj + '拆成几步，每一步做完怎么判断有没有达到预期？')
    if (!q.testGap) add('test', '验证方案', '拿一个真实例子走一下' + obj + '的完整流程，我想看实际结果。')
    if (!q.choice) add('compare', '取舍依据', '为什么' + obj + '要用这种做法？换成更简单的方案会损失什么？')
    add('review', '检查边界', '检查一下' + obj + '和已有功能有没有冲突。')
    add('refine', '缩小范围', '只保留最影响使用的部分，' + obj + '还能怎么简化？')
  }
  if (q.area === 'analysis') {
    if (/\d+(?:\.\d+)?(?:%|元|次|倍|个|GB|天|小时|分钟|人)/i.test(answer))
      add('test', '核对计算', '按原始数据再算一遍，检查一下单位和统计口径有没有问题。')
    if (/排名|各项|分别|列表|数据|价格|收益|预算|成本/.test(answer))
      add('docs', '整理数字', '帮我整理成表格，标清楚每一项的单位和计算依据。')
    add('explain', '复核依据', '这个结论是怎么算出来的？把关键假设和中间数字列一下。')
    add('compare', '改变条件', '如果把最关键的一个条件换掉，结论还成立吗？')
  }
  if (q.waiting && !list.length) add('explain', '补全条件', '还需要我提供哪些信息？先列最必要的几项。')
  if (!list.length && t && q.area === 'general' && !q.completed) {
    if (
      /为什么|怎么|如何|有没有|能不能|吗|[？?]/.test(user) ||
      /原因|含义|意思|区别|通常|一般来说/.test(answer)
    )
      add('explain', '继续追问', '能不能拿' + t + '举个具体的例子？')
    if (/做法|操作|设置|使用|步骤|流程/.test(answer))
      add('plan', '具体操作', t + '具体要怎么操作？从第一步开始说。')
  }
  if (
    p.repeat >= 2 &&
    canAct &&
    !q.solved &&
    !q.waiting &&
    usable(offer) &&
    !/(付款|支付|卸载|重置|覆盖|外发)/.test(offer)
  )
    list.unshift({ intent: 'reason', title: '继续', text: '继续。', keys: [] })
  return list
}
