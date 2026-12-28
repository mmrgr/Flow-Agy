<div align="center">

<img src="assets/logo.svg" width="72" alt="Flow">

# Flow-Agy

**在 Antigravity 右侧栏，选一句接着问。**

Google Antigravity 非官方插件 · 原生 MCP App 侧栏面板 · 四维乐高关键词 · 本地 SQLite 学习

[**下载 Windows 安装包 ↗**](https://github.com/mmrgr/Flow-Agy/releases/download/v2.2.0/Flow-Agy-v2.2.0-windows.zip)　·　[版本说明](https://github.com/mmrgr/Flow-Agy/releases/tag/v2.2.0)　·　[MIT-NC 非商业许可](LICENSE)

[实际效果](#preview)　/　[对比原生预测](#compare)　/　[安装教程](#install)　/　[使用说明](#usage)　/　[学习与隐私](#privacy)　/　[排查问题](#help)

</div>

<a id="preview"></a>

## 同一条回复，三个继续方向

假设你正在排查搜索框的一个竞态 Bug：连续输入两次，先发出的请求反而最后返回，覆盖了新结果。Antigravity 刚解释完原因。接下来，你想**复现竞态、比较方案，还是最小修复**？

![Flow-Agy 侧栏多行建议卡片：展示复现竞态、比较方案和最小修复三条候选，底部带附加草稿、发送与复制按钮](docs/images/suggestions.png)

`Flow-Agy` 以 **自适应多行网格** 常驻在 Antigravity 右侧辅助栏（窄栏 1 列、常规侧栏 2 列、宽屏 3+ 列，告别单行横向翻页）。每轮回答结束时，`hooks.json` 自动同步最新上下文与触达文件，无需每次对话重新唤起。

### 用 4D 乐高工作台补上关键条件

想让测试覆盖弱网，又不想改现有接口？点击 **组合关键词** 展开 4D 工作台。先选「复现竞态」，再点 **保持现有接口** 和 **弱网场景**，预览会自动进入**外挂补丁模式**把条件追加在句尾，核对后点 **附加草稿** 或 **发送**。

![Flow-Agy 4D 乐高工作台实拍：选中复现竞态，下方按对象、动作、约束、视角展示 16 个关键词，已选积木自动补丁到预览框](docs/images/workbench.png)

| 对象 · 改哪里 | 动作 · 做什么 | 约束 · 保留什么 | 视角 · 从哪看 |
| :--- | :--- | :--- | :--- |
| `src/searchBox.ts`、`src/useQuery.ts`、`AbortController`、`过期响应` | 复现问题、补回归测试、给对比表、最小修复 | 保持现有接口、最小改动、不新增依赖、先给方案别动手 | 弱网场景、并发竞态、响应顺序、错误提示 |

补丁叠加后的预览可直接发出，或再手工润色：

> 先写一条能稳定复现旧请求覆盖新结果的测试，确认问题表现后再动手改代码。 另外，保持现有接口，弱网场景。

*以上截图来自 v2.2.0 实际界面（2x 高清深色主题），使用虚构会话与预设示例演示交互，不含真实用户记录。*

<a id="compare"></a>

## 已经有 GPT 原生预测，为什么还要 Flow？

如果只想顺手接一句，原生输入预测更省事。当你需要**在多个方向之间选择、叠加约束条件、直接引用文件实体，或按项目沉淀本地偏好**时，Flow 提供了更强的控制力。

| 使用场景 | ChatGPT / GPT 原生输入预测 | Flow-Agy 2.2 |
| :--- | :--- | :--- |
| 接着上一轮提问 | 根据当前对话提示下一条消息；按 Tab 采纳 | 侧栏多行网格同时展示多条候选方向，一目了然 |
| 改写与叠加约束 | 采纳后需在输入框手工修改 | 4D 工作台点选 **对象 / 动作 / 约束 / 视角**，补丁模式自动追加并预览 |
| 个性化与本地学习 | 由产品托管当前对话的预测体验 | 本机 SQLite 持久化记录采纳、疲劳冷却、自动约束挖掘与钉选/拉黑 |
| 费用与模型 | 官方说明预测本身不消耗额度，发送按规则计费 | 本地规则与词库 0ms 离线免费运行；按需让当前会话模型调用 `flow_predict` 增强（无需额外 API Key） |
| 宿主形态与使用条件 | 取决于账号、地区、客户端与线程类型 | Antigravity 官方 SEP-1865 MCP App 侧栏常驻，支持 Windows / macOS / Linux |

原生能力参考 [OpenAI 发布说明 · Composer predictions for ChatGPT Pro（2026-12-04）](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)。这里比较的是交互方式与控制粒度，并未对两者做预测准确率评测。

<a id="install"></a>

## 安装教程

**环境要求：** Node.js >= 24.0.0（已在 `PATH` 中，使用内置 `node:sqlite`，零原生编译依赖）以及支持 SEP-1865 MCP Apps 的 Google Antigravity。

1. **检查 Node 版本。** 在终端执行：

   ```bash
   node --version
   ```

   确认输出为 `v24` 或更高版本。

2. **下载安装包。** 前往 [Releases](https://github.com/mmrgr/Flow-Agy/releases/tag/v2.2.0) 下载 **`Flow-Agy-v2.2.0-windows.zip`** 并完整解压（macOS / Linux 用户克隆仓库即可，仓库内已预构建 `dist/`）。

3. **执行安装脚本：**
   - **Windows**：双击解压目录中的 **`Install.cmd`**（自动复制到 `%USERPROFILE%\.gemini\config\plugins\flow-antigravity`）。
   - **macOS / Linux**：在 `Flow-Agy/` 目录运行 `bash install.sh`（自动复制到 `$HOME/.gemini/config/plugins/flow-antigravity`）。

4. **打开常驻侧栏。** 若界面尚未显示插件，重启一次 Antigravity。在对话右侧辅助栏点击 **`+`** → 选择 **Flow**，保持标签页常驻即可（插件列表中显示名称为 **Flow**，也可从左侧全局栏打开）。

> 说明：由于 Antigravity 官方未开放聊天输入框内部插槽，Flow 通过官方支持的侧栏 MCP App 形态常驻运行，无需修改宿主文件或启用调试端口。

<a id="usage"></a>

## 使用说明

| 操作 | 作用 |
| :--- | :--- |
| 单击建议卡片 | 载入底部预览框，准备编辑或叠加关键词 |
| 卡片右上角 `↙` / `?` / `×` | 直接附加草稿 / 查看推荐理由 / 屏蔽此条建议 |
| 展开 **组合关键词** | 打开 16 个四维乐高积木工作台 |
| 已有建议时点击积木 | **外挂补丁模式**：自动追加到预览句尾，不覆盖原文 |
| 无建议时点击积木 | **自由拼句模式**：按对象、动作、约束、视角拼出自然指令 |
| `Shift + 点击` 对象词 | 直接插入完整 `@相对路径` 或符号引用 |
| 右键积木 / 悬停 `×` | **钉选常驻 / 永久拉黑** 关键词 |
| **附加草稿** / **发送** / **复制** | 附加到下一条草稿（`ui/update-model-context`）、直接发送（`ui/message`）或复制到剪贴板 |
| 对助手说「刷新 Flow 建议」 | 由当前会话模型调用 `flow_predict` 写入更贴合上下文的语义建议与关键词（无需额外 API Key） |

<a id="privacy"></a>

## 本地学习与隐私

- **自动上下文采集。** `hooks.json`（`SessionStart` / `PreInvocation` / `PostToolUse` / `Stop`）仅在本机解析当前会话修改的文件路径、报错符号与最新回复，经 SQLite `host_inbox`（WAL 模式）同步给侧栏面板。
- **持久化学习。** 记录词条采纳率、曝光疲劳降温、连续无视自动冷却、高频个人约束自动挖掘；项目累计满 20 轮后自动开启共现高亮与最多 2 个 `⚡` 跨维宏词。
- **零云端上报。** 所有数据均存储在 Antigravity 分配的 `${PLUGIN_DATA}/flow.sqlite`，卸载插件目录不会删除历史学习库，可按需手动清理。

> [!IMPORTANT]
> 提交 Issue 或反馈问题时，请勿上传 `flow.sqlite`、会话 `transcript.jsonl`、日志或包含个人账号与本地路径的截图。

<a id="help"></a>

## 排查问题

<details>
<summary><b>右侧栏 `+` 里看不到 Flow，或工具提示未就绪</b></summary>

确认系统 `PATH` 中的 `node --version` >= `v24.0.0`，然后完全重启一次 Antigravity。重启后在插件列表确认 **Flow** 已启用，再点击右侧辅助栏 `+` 打开。

</details>

<details>
<summary><b>对话结束后侧栏内容没有更新</b></summary>

本机首次安装后若仍在旧对话中，建议新建对话或点击侧栏里的 **读取本轮回答**。若想刷新更贴合语义的建议，可以直接对助手说「刷新 Flow 建议」。

</details>

<details>
<summary><b>数据位置与卸载</b></summary>

- 插件目录：`%USERPROFILE%\.gemini\config\plugins\flow-antigravity`（macOS / Linux 为 `$HOME/.gemini/config/plugins/flow-antigravity`）
- 学习数据库：`${PLUGIN_DATA}/flow.sqlite`（一般位于 `~/.gemini/antigravity/plugin_data/flow-antigravity/flow.sqlite`）
- 卸载：Windows 双击 `Uninstall.cmd`；macOS / Linux 运行 `bash uninstall.sh`。

</details>

<details>
<summary><b>开发者：从源码构建</b></summary>

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm test
```

- `packages/adapter-antigravity/`：SEP-1865 `postMessage` 桥接、stdio MCP Server、Hooks 与 `transcript.jsonl` 解析
- `packages/core/`、`service/`、`storage/`：四维乐高推荐引擎、补丁模式与 SQLite 持久化
- `packages/ui/`：响应式多行网格与 4D 工作台界面
- `scripts/build.mjs`：打包 `dist/mcp-server.js`、`dist/hook.js` 与单文件自包含 `dist/app.html`

</details>

## 相关版本

- **DSH 输入框原生悬浮版**：[mmrgr/Flow-dsh](https://github.com/mmrgr/Flow-dsh)
- **Codex 桌面版**：[mmrgr/Flow-Codex](https://github.com/mmrgr/Flow-Codex)

## 许可

Flow-Agy 使用 [MIT-NC 自定义非商业许可](LICENSE)，**不是标准 MIT 许可**。允许非商业性质的个人学习、研究、评估、修改与分发，须保留版权声明与完整许可；未经版权所有者书面许可，禁止商业使用或收费分发。
