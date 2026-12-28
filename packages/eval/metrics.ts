import { type Sample } from '../core/learn'
import { dim } from '../core/engine'
import { replay } from './index'
import { defaults } from '../core/config'
export function summary(rows: Sample[]) {
  const valid = rows.filter(
    (r) =>
      Object.keys(r.pos).some((x) => dim(x) === 'action' && r.pos[x]) &&
      Object.keys(r.pos).some((x) => dim(x) === 'target'),
  )
  const hits = valid.map((r) =>
    r.top.findIndex((v) =>
      Object.keys(r.pos)
        .filter((x) => ['action', 'target'].includes(dim(x)))
        .every((x) => v.includes(x)),
    ),
  )
  const fmt = (n: number, d: number) => (d ? ((100 * n) / d).toFixed(1) + '%' : '待验证')
  const copy = rows.slice(-500)
  const result = replay(
    copy.map((r) => ({
      profile: 'current',
      project: 'current',
      session: 'isolated-' + r.at,
      at: r.at,
      scene: r.scene,
      click: r.clicks ?? [],
      target: Object.keys(r.pos),
      n: r.n,
      k: r.k,
      recorded: r,
      display: {
        ...defaults.display,
        mode: r.mode as 'both',
        fullCount: r.n,
        keywordTotal: r.k,
        order: r.order,
        overrides: r.limits,
      },
    })),
  )
  const detail = Object.entries(result.metrics)
    .map(
      ([id, v]) =>
        id +
        '  ' +
        v.count +
        ' 轮   ' +
        (v.count ? fmt(v.top1 ?? 0, 1) + ' / ' + fmt(v.top3 ?? 0, 1) : '待验证'),
    )
    .join('\n')
  return (
    '按提交前的冻结排序评估\n可评估：' +
    valid.length +
    ' / ' +
    rows.length +
    ' 次已解析结算\nTop-1：' +
    fmt(hits.filter((i) => i === 0).length, hits.length) +
    '　Top-3：' +
    fmt(hits.filter((i) => i >= 0).length, hits.length) +
    '\n已点选并保留：' +
    rows.filter((r) => r.kept.length).length +
    ' 次；手输：' +
    rows.filter((r) => r.source === 'typed').length +
    ' 次。' +
    (copy.length
      ? '\n最近 ' +
        copy.length +
        ' 条按时间回放 · Top-1 / Top-3\n' +
        detail +
        '\nA 规则　B 情景　C 在线　D 仅点击后\n平均编辑负担：' +
        (result.editBurden ?? '待验证')
      : '')
  )
}
