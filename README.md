# Flow 2.2.0 · Antigravity 插件版（`Flow-Agy`）

面向 Google Antigravity 的原生 **MCP App 侧栏面板 + 生命周期 Hooks** 插件，提供下一句跟进建议卡片与 **16 个四维乐高关键词**（对象 / 动作 / 约束 / 视角），数据完全保存在本地 SQLite。

![Flow-Agy 右侧栏多行网格](docs/side-pane-grid.png)

## 环境要求

- **Node.js >= 24.0.0**（需已在 `PATH` 中，使用内置 `node:sqlite`，无原生依赖）
- **Google Antigravity**（支持 SEP-1865 MCP Apps 与 `hooks.json`）

## Windows 安装包一键下载

直接前往 [Releases](https://github.com/mmrgr/Flow-Agy/releases/latest) 下载 `Flow-Agy-v2.2.0-windows.zip`，解压后双击 `Install.cmd` 即可完成安装（无需编译）。

## 安装与卸载

仓库已包含预构建产物 `dist/{mcp-server.js,hook.js,app.html}`，无需编译即可安装。

### Windows
- 安装：双击 `Install.cmd`（复制到 `%USERPROFILE%\.gemini\config\plugins\flow-antigravity`）
- 卸载：双击 `Uninstall.cmd`

### macOS / Linux
- 安装：`bash install.sh`（复制到 `$HOME/.gemini/config/plugins/flow-antigravity`）
- 卸载：`bash uninstall.sh`

## 使用方式

1. 安装后若未立即出现在列表里，重启一次 Antigravity。插件显示名称为 **Flow**（安装目录名 `flow-antigravity`）。
2. 在对话右侧辅助栏点击 **`+`** → 选择 **Flow**（也可从左侧全局栏打开），保持标签页常驻即可。
   - 由于 Antigravity 官方未开放聊天输入框内部插槽，Flow 以官方支持的 **侧栏 MCP App** 形态常驻运行。
3. 每轮对话结束时，`hooks.json`（`SessionStart` / `PreInvocation` / `PostToolUse` / `Stop`）会自动提取改动文件、报错符号与最新回答并写入 SQLite，侧栏面板自动刷新。
4. 交互操作：
   - **自适应多行网格**：窄栏 1 列、常规右侧栏 2 列、宽屏 3+ 列，无需横向翻页。
   - **四维乐高关键词**：点击积木追加补丁或自由拼句；`Shift + 点击` 对象词直插 `@路径`；右键钉选/拉黑。
   - **附加草稿**（`ui/update-model-context`）、**发送**（`ui/message`）、**复制** 一键回填或发出。
5. **模型语义刷新**：本地规则与 SQLite 学习为 0ms 离线运行；如希望由当前会话模型生成更贴合上下文的语义建议和关键词，直接对助手说「刷新 Flow 建议」（调用 `flow_predict`，无需额外 API Key）。

## 本地数据路径

- 默认由 Antigravity 通过 `${PLUGIN_DATA}` 传入（一般为 `%USERPROFILE%\.gemini\antigravity\plugin_data\flow-antigravity\flow.sqlite` 或 `$HOME/.gemini/antigravity/plugin_data/flow-antigravity/flow.sqlite`）。
- 卸载插件目录不会删除历史学习数据库，可按需手动清理。

## 从源码构建与测试

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm test
```

构建脚本 [scripts/build.mjs](scripts/build.mjs) 会同时生成 `dist/mcp-server.js`、`dist/hook.js` 与单文件自包含 UI `dist/app.html`。

## 相关版本

- DSH 原生输入框悬浮版：[mmrgr/Flow-dsh](https://github.com/mmrgr/Flow-dsh)

## 开源协议

本项目基于 **MIT-NC（MIT Non-Commercial License，非商业用途）** 发布，详见 [LICENSE](LICENSE)。允许非商业性质的个人学习、研究、评估、修改与分发；未经版权所有者书面许可，禁止商业使用或收费分发。
