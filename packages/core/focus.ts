import { uniq } from './engine'
// Ephemeral evidence only. Persist the closed-set tags, never the extracted spans.
const domains: [string, RegExp][] = [
  ['media', /生图|图生图|文生图|画面|拍摄|音频|剪辑|图像|视频|绘画|图片|画风|提示词.*动作|ComfyUI/i],
  ['writing', /文案|报告|讲稿|论文|排版|段落|标题|改写|润色|文档|幻灯片|PPT|简历|措辞|写作|行文/i],
  ['maintenance', /清理|垃圾|空间|文件夹|磁盘|[a-z]盘|卸载|残留|存储占用/i],
  ['communication', /微信|联系人|聊天记录|发消息|发给谁|定时发|锁屏|后台发|群聊/],
  ['study', /学习路线|考试|面试|岗位|求职|教程|知识点|复习|实习|小白|入门|课程/],
  ['creative', /游戏|玩法|角色|玩家|关卡|规则|人物|剧情|立绘/],
  ['setup', /快捷方式|插件|安装|升级|更新|迁移|连接|配置|启动|客户端|工作区|登录|开不了|打不开|用不了/],
  ['research', /搜索|调研|查找|查一下|搜一下|网上|来源|文献|参考资料|检索|项目推荐|开源项目/],
  ['build', /架构|开发|代码|接口|实现|组件|编译|单测|重构|仓库|数据库|调试|交互|前端|功能|插件/],
  ['analysis', /成本|算一下|比较|统计|对比|分析|数据|计算|收益|价格|预算/],
]
export function domain(s: string) {
  // The source medium is not necessarily what the user wants to create.
  if (
    /(?:视频|音频|播客|录音|会议|字幕|讲座|课件|访谈|音轨|录屏|直播|图片|扫描件|截图|PDF|网页)/i.test(s) &&
    /转录|转写|逐字稿|提取|听写|转成文字|转文字|整理成|整理为|整理.{0,8}笔记|文字版|摘录|文字稿|字幕稿|内容总结|总结.{0,10}内容|纪要|[.]md\b|Markdown/i.test(
      s,
    ) &&
    !/提取.{0,8}(?:音轨|关键帧|封面|画面|元素|颜色|人声|素材|伴奏)/.test(s)
  )
    return 'extract'
  if (
    /(?:找一下|收集|推荐|搜索|查找|搜一下|调研).{0,50}(?:开源|工具|插件|skill|项目|资料|论文|网站)/i.test(s)
  )
    return 'research'
  if (
    /(?:代码|组件|接口|函数|报错|调试|SQLite|TypeScript|前端|后端|构建|编译|插件|仓库|单测|重构|脚本)/i.test(
      s,
    )
  )
    return 'build'
  if (/架构|优化路径|面板|插件.{0,8}(?:规划|设计|开发)|改代码|做好.{0,6}功能/.test(s)) return 'build'
  if (/(?:我|你|能|可以|需要|是否)?.{0,4}(?:微信|发消息|锁屏|后台发|聊天记录)/.test(s)) return 'communication'
  if (/网页|合并|合成/.test(s) && /发给|分享|转发|单文件/.test(s)) return 'share'
  return domains.find(([, r]) => r.test(s))?.[0] ?? ''
}
export function intentOf(t: string) {
  const s = t.trim().slice(0, 450)
  if (
    /^(继续|好的?|行|就这样|对|没错|是的?|接着|按这个来|确认|可以|同意|嗯|没问题|开始吧)[！!。 ，,]*$/.test(s)
  )
    return 'continue'
  if (/不用了|到此为止|先这样|停止|不用继续|就到这/.test(s)) return 'stop'
  if (/修一下|修好|修复|解决一下|改正|纠正/.test(s)) return 'fix'
  if (
    /不对|怎么还|又出|出错|卡死|没用|不行|没反应|没效果|无法|不生效|有问题|不是这样|没有解决|坏了|用不了|问题在|报错|失败/.test(
      s,
    )
  )
    return 'debug'
  if (/对比|差异|区别|比较|还是.{1,12}[？?]|哪个|选哪/.test(s)) return 'compare'
  if (/使用说明|使用手册|文档怎么写|使用文档|操作指南/.test(s)) return 'docs'
  if (/审查|复核|仔细检查|有没有遗漏/.test(s)) return 'review'
  if (/再试|试试|验证|重新测试|检查|试一|再跑|测一下|实测/.test(s)) return 'test'
  if (/先别|先不|只讨论|论证|分析一下|深入|研究一下/.test(s)) return 'reason'
  if (/要怎么|为啥|为什么|如何|能不能|能否|啥意思|干嘛|怎么|解释|有没有|[?？]|吗$|呢$/.test(s))
    return 'explain'
  if (
    /优化|完善|再.{0,3}改|改成|修改|加入|扩展|补充|换个|调整|删掉|去掉|增加|加上|重新|改一下|减少|合成|丰富|新增/.test(
      s,
    )
  )
    return 'refine'
  if (/思路|规划|计划|给出方案|推进方案/.test(s)) return 'plan'
  if (
    /帮我|替我|直接|开始|实施|动手|处理|照做|装上|安装|配置|生成|写一个|做成|实现|开发|下载|升级|整理|清理|搜索|找一下/.test(
      s,
    )
  )
    return 'build'
  if (/继续|按.*方案|就这|接着|确认/.test(s)) return 'continue'
  return ''
}
const plain = (s: string) =>
  s
    .replace(/\[([^\]]{1,48})\]\([^)]{0,260}\)/g, '$1')
    .replace(/[*#\x60>]/g, '')
    .replace(/[\t ]+/g, ' ')
    .trim()
const reject =
  /^(?:[a-z]{1,2}|the|and|or|on|of|with|via|read|roadmap|version|from|file|why|for|user|assistant|error|failed|true|false|null|json|txt|md|http|https|github|www|com|org|main|default|source|token[s]?|python|powershell|unknown|this|that|sum|note|none|ms|it|ok|test|tool|high|low|off|max|plugin|text|win32|desktop|这个|刚才|目前|现在|怎么|已经|关于|项目|方案|目前的|这个插件|这里|本次|上面|这个问题|之前|最后|未响应|仅本地|当前|不需要|不用了|我想|工作区|这几个|剩下的|你说的|可以|有两种方案|当前插件|直接能用|这些|内容|为什么|问题|以上|下一步|第一步|一个|第二个|这里的|下一轮|的|位置)$/i
const concepts =
  /[\w.+-]+[ \t]+(?:Continue|Desktop|Harness|Studio|Code|Agent|API|Pro)\b|[a-zA-Z][a-zA-Z0-9_-]{1,30}\.(?:ts|tsx|js|py|css|json|md|lnk|exe|bat|ps1|go|toml|sql)\b|[a-zA-Z]+[a-zA-Z0-9_+-]*(?:\.[\w+-]+)*|[a-zA-Z]盘|[\u4e00-\u9fa5]{0,4}(?:快捷方式|输入框|缓存|后台发送|锁屏|微信|知识库|重排|召回|时间线|断点恢复|迁移顺序|多轮对话|学习记录|授权范围|错误码|提示词|参考图|工作流|文生图|图生图|数据集|压缩包|文件夹|配置文件|默认值|交互面板|兼容性|资源占用|清理清单|任务栏|面板|插件|引擎|接口|策略|机制|改动|模块|模型|预测|排序|特征|样本|训练|岗位|面试|论文|报告|表格|简历|页面|游戏|玩法|网站|网页|音频|视频|历史记录|客户端|扩展|文案|图片|分辨率|显示器|显存|内存|硬盘|网盘|带宽|电脑|浏览器|账户|权限|界面|项目|服务器|知识点|地区|对话|配置|路径|定价|标题|文档|样式|数据|文件|动作|效果|速度|延迟|成本|费用|时间|预算|步骤|日志|指令|功能|依赖|单元测试|性能|参数|画面|角色|课程|考试|联系人|架构|需求|规则|插件市场|清单|方法|风格|表情|翻译|答案|测试用例|限制条件|运算|根因|结论)/giu
const strip = (x: string) =>
  x.replace(
    /^(?:请|就|把|你|我|先|再|它|只|的|和|或|帮我|这个|那个|那些|一个|一下|这些|只有|怎么|目前|现在|之前|当前|想让|如果|在|是|里|中|做|进行|使用|已经|安装|讨论|帮|要|更|让|能|有|无法|没有|请问|到|跟|几个|了|上|那|从|改|要用|继续|重点|需要|开始|还|加|为什么|不|为|哪些|能否|这|都|原来|根据|其他|查|给|对|用|优化|实现|解决|支持|要求|结合|通过|新的|关于|什么|后|如何|可以|写|生成|下|将|看|分析|选|种|开发|增加|测试|新增|调整|检查|修改|关注|提供|执行|找|针对|但|提高|讨论|考虑|发现|建议|并|给出|希望|本轮|修复|添加|完成)+(?=[\u4e00-\u9fa5]{2})/,
    '',
  )
export function topics(s: string) {
  const value = plain(s)
    .replace(/\[[^\]]{0,45}\]/g, ' ')
    .replace(/\b[A-Za-z_0-9.-]{34,}\b/g, ' ')
  const items: string[] = []
  for (const m of value.matchAll(concepts)) {
    let v = strip(m[0].trim()).replace(/[-_.]+$/, '')
    if (v.includes('的')) v = v.split('的').at(-1)!
    if (
      v.length < 2 ||
      v.length > 35 ||
      reject.test(v) ||
      /^(?:一个|这些|目前|所以|怎么|已经|先别|可以|当前|不是|进行|还没|帮忙|只是|刚才|不能|但|而|给出|是否|每个|若|暂时)/.test(
        v,
      )
    )
      continue
    if (v.endsWith('.lnk') && /Continue/i.test(v)) v = v.slice(0, -4)
    items.push(v)
  }
  const names = Array.from(
    value.matchAll(/[《「“]([^「」《》“”，。；！？、\s]{2,14})[」》”]/g),
    (m) => m[1],
  ).filter(
    (x) => !reject.test(x) && !/[你我了不的有怎吗谁这那再但]|直接|继续|已经|方案|完成|失败|需要/.test(x),
  )
  return uniq([...items, ...names])
    .filter(
      (x) =>
        !items.some(
          (y) =>
            y.toLowerCase() !== x.toLowerCase() &&
            y.toLowerCase().includes(x.toLowerCase()) &&
            y.length <= x.length + 12,
        ),
    )
    .slice(0, 22)
}
export function signals(user: string, answer: string, prev: string, domainBefore: string) {
  const a = plain(answer),
    u = plain(user),
    head = a.slice(0, 360),
    tail = a.slice(-540)
  const query = topics(u),
    reply = topics(head + '。' + tail)
  const available = uniq([...query, ...reply])
  const norm = a.toLowerCase()
  const score = (t: string) => {
    const v = t.toLowerCase()
    return (
      (query.includes(t) ? 8 : 0) +
      (norm.includes(v) ? 3 : 0) +
      (head.toLowerCase().includes(v) ? 2 : 0) +
      Math.min(3, norm.split(v).length - 1) +
      (t === prev ? 1 : 0) +
      (v.length > 3 ? 1 : 0) +
      (/^[A-Z][a-z]+[A-Z]|[a-zA-Z] [a-zA-Z]|\.\w{2,4}$/.test(t) ? 2 : 0) -
      (/^(?:配置|文件|内容|功能|项目|参数|方案|数据|模型|版本|插件|结论|改动|步骤|时间|日志|效果|接口|限制|权限|依赖|路径|界面|桌面|默认|工具|问题|来源|主题|命令|截图|当前|方法)$/.test(
        t,
      )
        ? 5
        : 0)
    )
  }
  const focus = available.sort((x, y) => score(y) - score(x)).filter((x) => score(x) >= 4)
  const hasFollowLead =
    /^(?:继续|刚才|这个|那|再|好的?|现在|为什么|怎么|第二个|按|你再|试试|嗯|这些|它|上面|还是|可以|接着|顺便|补充|改成)/.test(
      u,
    )
  const incomingArea = domain(u)
  const compatibleArea =
    !incomingArea || !domainBefore || domainBefore === 'general' || incomingArea === domainBefore
  const mentionsPrev = !!prev && (u.includes(prev) || query.some((t) => t === prev))
  const follow =
    !/换个话题|另一个项目|新任务[：:]|不聊这个|忘掉上面|重新开始/.test(u) &&
    ((hasFollowLead && compatibleArea) || mentionsPrev)
  const primary = focus[0] || ''
  const qualified = reply.find(
    (x) => primary.length > 2 && x.toLowerCase().endsWith(' ' + primary.toLowerCase()),
  )
  const area = incomingArea || (follow ? domainBefore : '') || domain(head) || domain(tail) || 'general'
  const title =
    area === 'extract'
      ? (
          answer.match(/\[([^\]\n/\\:]{2,85})\.(?:md|txt|docx|pdf|srt)\]\(/i)?.[1] ||
          head.match(/[《「]([^《》「」]{3,40})[》」]/)?.[1] ||
          ''
        )
          .replace(/[-_ ](?:BV[\w]{10,}|[\d_-]{8,})$/i, '')
          .replace(/[-_ ]?(?:逐字稿|转写稿|文字版|字幕稿)$/, '')
          .trim()
          .slice(0, 38)
      : ''
  const topic =
    title ||
    qualified ||
    (follow && prev && !a.includes(primary) ? prev : '') ||
    primary ||
    (follow ? prev : '')
  const completed =
    (area === 'extract' &&
      /^(?:已经?|为你|帮你)?(?:成功)?(?:提取完成|整理好了|已提取|已整理|已转写|已导出|已保存)|已(?:经)?(?:提取|转写|保存|导出|整理|写入)|(?:转写|提取|整理|保存)完(?:成|毕)/.test(
        head,
      )) ||
    /^(?:合并好|打包好|生成好|写好|整理好|修好|搞定|处理好|完成|弄好|改好|做完|装好)|已(?:经)?(?:按.{0,12}(?:修复|处理|完成|修改|更新|生成)|修好|修复|安装|完成|生成|处理|更新|整理|清理|改完|合并|交付|升级|解决|打包|写入)|测试通过|验证通过|可以正常打开/.test(
      head,
    )
  const denied =
    /没有(?:权限|工具)|做不到|不能直接|无法(?:访问|完成|执行|连接|使用|打开|运行|读取|安装)|没能|卡在|仍然失败|仍(?:然)?报错|被阻止|需要(?:你|用户)(?:先|手动)|受阻|未解决/.test(
      head + tail,
    )
  const progress =
    /(?:^|[。；])[^。]{0,18}(?:还没|尚未|暂未|仍需|仍有|缺少|未能|待确认|未完成|未覆盖|未测试|未验证|下一步(?:是|需要|建议)|受阻|未解决|无法运行)/.test(
      head + '。' + tail,
    )
  const suggest =
    tail
      .match(
        /(?:如果你(?:需要|愿意|希望|想要)|要不要|要是你|需要的话|下一步我|我(?:还)?可以(?:继续|帮你|直接|再)|建议(?:你)?(?:先|下一步))[^。！？\n]{3,110}/g,
      )
      ?.at(-1) ?? ''
  const choice =
    /(?:两种|三种|两条|三个|两个)(?:路线|方案|选项|方向|办法|方法|做法|选择|思路|版本|模式)|(?:方案|选项)\s*[AB一二]|二选一|你想选|你选哪|各有优劣/.test(
      a,
    )
  const waiting =
    /请(?:你)?(?:先)?(?:提供|告诉我|选择|确认|补充|发我)|需要你(?:先)?(?:确认|选择|提供|补充)|告诉我|你想(?:要|选)|你希望|要不要|可以吗[？?]|能否提供/.test(
      tail,
    )
  const testGap = /未测试|还没(?:有)?(?:测|验证)|尚未(?:测试|验证)|未验证|未实测|只做了静态/.test(a)
  const planOnly =
    /(?:规划|分析|方案|思路|评估|只读|只讨论)/.test(u) &&
    /(?:只读|仅分析|未改动|规划已|方案已|没有修改|未修改|没有动)/.test(a)
  const solved = completed && !testGap && !progress && !denied && !planOnly
  const availableIssue = plain(head + '。' + tail)
    .split(/[。；！\n]/)
    .filter(
      (t) =>
        /(?:尚未|暂未|仍需|仍有|待确认|未能|还没|未验证|未解决|未测试|未覆盖|尚缺|受阻|缺少|无法运行)/.test(
          t,
        ) && !/(?:若|一旦|如果|没有问题|避免|目标|不代表|无需|从未|已解决|不再|不是|原先|修复了)/.test(t),
    )
  const issue =
    availableIssue
      .at(-1)
      ?.replace(/^\d+[.、]|^\W{1,3}(?=[\u4e00-\u9fa5])/, '')
      .trim() ?? ''
  const kind = waiting
    ? 'ask'
    : testGap
      ? 'untested'
      : solved
        ? 'done'
        : denied
          ? 'blocked'
          : planOnly
            ? 'plan'
            : choice
              ? 'choice'
              : suggest
                ? 'offer'
                : progress
                  ? 'pending'
                  : /下一步|路线|规划|计划|方案/.test(head)
                    ? 'plan'
                    : 'answer'
  return {
    focus: uniq([topic, ...focus])
      .filter(Boolean)
      .slice(0, 10),
    topic,
    title,
    area,
    completed: completed && !planOnly,
    solved,
    waiting,
    choice,
    kind,
    suggest,
    issue,
    testGap,
    follow,
  }
}
