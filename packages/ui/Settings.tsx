import React, { useState } from 'react'
import type { Snap } from '../service/state'
import type { Op } from './Icons'

export function Settings({ s, run }: { s: Snap; run: Op }) {
  const [section, setSection] = useState(0)
  const [level, setLevel] = useState('project'),
    [profile, setProfile] = useState(''),
    [confirm, setConfirm] = useState('')
  const { display: d, learning: l, prefs: f } = s.config
  const set = (id: string, v: unknown) => run('setting', id, v, level)
  const reset = (id: string) => (
    <button className="icon" title="移除此层设置" aria-label={'重置 ' + id} onClick={() => set(id, 'reset')}>
      ↺
    </button>
  )
  const count = (id: string, title: string, value: number | null | undefined, n: number, group = false) => (
    <div key={id} className="row">
      <label htmlFor={'fl-' + id}>{title}</label>
      <div className="inline">
        <select
          id={'fl-' + id}
          value={value === null ? 'all' : (value ?? 'inherit')}
          onChange={(e) => {
            const v = e.target.value
            set(id, v === 'all' ? null : v === 'inherit' ? v : Number(v))
          }}
        >
          {group && <option value="inherit">继承</option>}
          {Array.from({ length: n + 1 }, (_, i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
          <option value="all">全部</option>
        </select>
        {reset(id)}
      </div>
    </div>
  )
  const tick = (id: string, title: string, on: boolean) => (
    <div className="row">
      <label className="inline">
        <input type="checkbox" checked={on} onChange={() => set(id, !on)} />
        {title}
      </label>
      {reset(id)}
    </div>
  )
  return (
    <div className="settings">
      <div className="fl-tabs">
        {['显示与数量', '偏好与排序', '学习与隐私', '智能预测'].map((name, i) => (
          <button
            key={name}
            aria-pressed={section === i}
            onClick={() => {
              setSection(i)
              setConfirm('')
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="row">
        <b>设置范围</b>
        <select aria-label="设置范围" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="session">本次会话</option>
          <option value="project">当前项目</option>
          <option value="profile">个人档案</option>
        </select>
      </div>
      <small>显示当前生效值。会话优先于项目，项目优先于档案。↺ 移除本层设置。</small>
      <div className="fl-settings-pane" hidden={section !== 3}>
        <div className="row">
          <b>预测方式</b>
          <div className="inline">
            <select
              aria-label="预测方式"
              disabled={s.temporary}
              value={s.config.prediction.provider}
              onChange={(e) => set('prediction.provider', e.target.value)}
            >
              <option value="rules">本地优先 · 手动联网</option>
              <option value="hybrid">智能混合</option>
              <option value="deep">深度预测</option>
            </select>
            {reset('prediction.provider')}
          </div>
        </div>
        <small>
          跟随当前会话正在使用的模型（发送原始上下文，不做脱敏）。智能混合在本地把握不足时请求，深度预测每轮请求。路由不可用时不计入次数。
        </small>
        <div className="row">
          每日请求上限
          <div className="inline">
            <select
              aria-label="每日请求上限"
              value={s.config.prediction.daily}
              onChange={(e) => set('prediction.daily', Number(e.target.value))}
            >
              {[0, 1, 3, 5, 10, 15, 20, 30, 50, 100, 200, 500].map((n) => (
                <option key={n} value={n}>
                  {n || '禁止联网'}
                </option>
              ))}
            </select>
            {reset('prediction.daily')}
          </div>
        </div>
        <small>
          本机今日已占用 {s.budget.used} 次 · 已报告 {s.budget.tokens}{' '}
          tokens。每轮最多一次自动请求，手动改写另计。
        </small>
        {s.diagnostics && <div className="note fl-diag">{s.diagnostics}</div>}
        <div className="row">
          <b>输入习惯</b>
          <select
            disabled={s.temporary}
            aria-label="记忆方式"
            value={l.memory}
            onChange={(e) => {
              const mode = e.target.value
              if (
                mode === 'basic' ||
                window.confirm(
                  '将来只在本机以 Windows 账户加密保存' +
                    (mode === 'style' ? '句式' : '提示词摘录') +
                    '。是否开启？',
                )
              )
                set('learning.memory', mode)
            }}
          >
            <option value="basic">基础 · 统计特征</option>
            <option value="style">增强 · 加密句式</option>
            <option value="deep">深度 · 加密摘录</option>
          </select>
        </div>
        <small>
          当前项目 · 最近 {s.habitCount} 条可用样本（最多 400） {s.habitSummary}
        </small>
        <div className="row">
          <b>从本项目历史学习</b>
          <div className="inline">
            {[10, 30, 50].map((n) => (
              <button
                key={n}
                className="link"
                disabled={s.temporary || s.importing || s.paused}
                onClick={() => setConfirm('archive' + n)}
              >
                最近 {n} 个
              </button>
            ))}
          </div>
        </div>
        {confirm.startsWith('archive') && (
          <div className="note">
            仅读取本项目最近 {confirm.slice(7)} 个主会话，按当前记忆方式保存，跳过重复样本。不会调用模型。
            <div className="inline">
              <button
                className="active"
                onClick={() => {
                  run('archive', confirm.slice(7), true)
                  setConfirm('')
                }}
              >
                确认导入
              </button>
              <button onClick={() => setConfirm('')}>取消</button>
            </div>
          </div>
        )}
        {s.importNote && (
          <div className="note" role="status">
            {s.importNote}
          </div>
        )}
        <div className="row">
          管理习惯样本
          <div className="inline">
            <button className="link" onClick={() => setConfirm('habit')}>
              删除最新一条
            </button>
            <button className="link" onClick={() => setConfirm('habits')}>
              清空习惯样本
            </button>
          </div>
        </div>
        {['habit', 'habits'].includes(confirm) && (
          <div className="note">
            仅影响本项目的{confirm === 'habit' ? '最近一条' : '全部'}习惯样本。
            <button
              onClick={() => {
                run('clear', confirm)
                setConfirm('')
              }}
            >
              确认删除
            </button>
            <button onClick={() => setConfirm('')}>取消</button>
          </div>
        )}
      </div>
      <div className="fl-settings-pane" hidden={section !== 0}>
        <div className="row">
          显示模式
          <div className="inline">
            <select
              aria-label="显示模式"
              value={d.mode}
              onChange={(e) => set('display.mode', e.target.value)}
            >
              {['两者', '仅完整建议', '仅关键词', '关闭'].map((x, i) => (
                <option key={x} value={['both', 'full', 'keywords', 'off'][i]}>
                  {x}
                </option>
              ))}
            </select>
            {reset('display.mode')}
          </div>
        </div>
        {count('display.fullCount', '完整建议 N', d.fullCount, 10)}
        {count('display.keywordTotal', '关键词总数 K', d.keywordTotal, 60)}
        {tick('display.expanded', '新回答完成后自动展开', d.expanded)}
        {tick('display.shortcuts', '聚焦建议时按 Tab 采用首条', d.shortcuts)}
      </div>
      <div className="fl-settings-pane" hidden={section !== 1}>
        <div className="row">
          <label className="inline">
            <input
              type="checkbox"
              checked={f.language === 'en'}
              onChange={() => set('prefs.language', f.language === 'zh' ? 'en' : 'zh')}
            />
            要求用英文回答
          </label>
          {reset('prefs.language')}
        </div>
        {!!s.pinnedKeywords?.length && (
          <details className="setting" open>
            <summary>已钉选关键词 · {s.pinnedKeywords.length}</summary>
            <div className="wrap">
              {s.pinnedKeywords.map((kw) => (
                <button key={kw.id} className="active" onClick={() => run('kwPin', kw.id)}>
                  📌 {kw.text} ×
                </button>
              ))}
            </div>
          </details>
        )}
        {!!s.blockedKeywords?.length && (
          <details className="setting">
            <summary>已拉黑关键词 · {s.blockedKeywords.length}</summary>
            <div className="wrap">
              {s.blockedKeywords.map((kw) => (
                <button key={kw.id} onClick={() => run('kwUnblock', kw.id)}>
                  {kw.text} ↺
                </button>
              ))}
            </div>
          </details>
        )}
        {!!f.snippets.length && (
          <details className="setting">
            <summary>项目短语 · {f.snippets.length}</summary>
            {f.snippets.map((x) => (
              <div className="row" key={x}>
                {x}
                <button
                  onClick={() =>
                    run(
                      'setting',
                      'prefs.snippets',
                      f.snippets.filter((y) => y !== x),
                      'project',
                    )
                  }
                >
                  移除
                </button>
              </div>
            ))}
          </details>
        )}
        <small>
          规则、目标匹配、个人与项目习惯、当前阶段、近期、时段和已选词共现参与排序。分数不是命中概率。
        </small>
      </div>
      <div className="fl-settings-pane" hidden={section !== 2}>
        <h3>当前档案 · {s.profile}</h3>
        <div className="row">
          <input
            className="fill"
            aria-label="本机档案"
            placeholder="档案名，例如：工作"
            maxLength={24}
            value={profile}
            onChange={(e) => setProfile(e.target.value)}
          />
          <button onClick={() => run('profile', profile.trim() || '默认')}>切换档案</button>
        </div>
        <div className="row">
          <label className="inline">
            <input type="checkbox" checked={s.temporary} onChange={() => run('temporary')} />
            临时模式 · 仅内存规则
          </label>
        </div>
        {!s.temporary && (
          <>
            {tick('learning.enabled', '允许本地学习', l.enabled)}
            {tick('learning.crossProject', '同档案跨项目共享通用统计', l.crossProject)}
            <div className="row">
              保留天数
              <div className="inline">
                <select
                  aria-label="保留天数"
                  value={l.retentionDays}
                  onChange={(e) => set('learning.retentionDays', Number(e.target.value))}
                >
                  {[7, 14, 30, 60, 90, 180, 365].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
                {reset('learning.retentionDays')}
              </div>
            </div>
            <small>
              当前项目 · {s.history} 次结算。仅在 DSH
              宿主本机存储标准词与反馈数值。临时模式下设置仅当前会话有效。
            </small>
            <div className="wrap">
              <button onClick={() => run('evaluate')}>离线评估</button>
              <button onClick={() => run('export')}>导出统计</button>
            </div>
            {s.analysis && <div className="note">{s.analysis}</div>}
            <div className="wrap">
              {['撤销最近一次学习', '清空本项目', '清空本档案'].map((x, i) => (
                <button
                  className="danger"
                  key={x}
                  onClick={() => setConfirm(['rollback', 'project', 'profile'][i])}
                >
                  {x}
                </button>
              ))}
            </div>
            {['rollback', 'project', 'profile'].includes(confirm) && (
              <div className="alert">
                确认
                {confirm === 'rollback'
                  ? '撤销当前项目最近一轮学习'
                  : confirm === 'project'
                    ? '删除当前项目的学习数据和设置'
                    : '删除「' + s.profile + '」下全部项目的学习数据和设置'}
                ？
                <div className="inline">
                  <button onClick={() => setConfirm('')}>取消</button>
                  <button
                    onClick={() => {
                      run('clear', confirm)
                      setConfirm('')
                    }}
                  >
                    确认执行
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
