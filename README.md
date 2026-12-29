<div align="center">

# Move

**最快最稳的 AI 指纹浏览器**

为多账号环境隔离与 AI Agent 协同而生的原生桌面浏览器

<p>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.0">
    <img alt="Release" src="https://img.shields.io/badge/Release-v1.0.0-2563EB?style=flat-square" />
  </a>
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Windows_x64-0D9488?style=flat-square" />
  <img alt="SDK License" src="https://img.shields.io/badge/SDK_%26_Skill-MIT-4F46E5?style=flat-square" />
  <img alt="Core Binary" src="https://img.shields.io/badge/Browser_Core-Closed_Source-334155?style=flat-square" />
</p>

<p>
  <a href="#核心特性">核心特性</a> •
  <a href="#下载与安装">下载与安装</a> •
  <a href="#架构概览">架构概览</a> •
  <a href="#ai-agent-与-sdk-快速接入">Agent &amp; SDK 接入</a> •
  <a href="#开源边界与许可">开源边界与许可</a>
</p>

</div>

---

**Move** 将**多环境硬隔离**、**网络出口与时空一致性校验**以及**原生 AI Agent 协作能力**融为一体：人可以像日常浏览器一样丝滑使用，AI Agent 也可以直接复用你的真实环境与登录态，在独立任务空间中安全、自然地完成多步骤网页任务。

> [!NOTE]
> 本仓库采用 **Open-Core** 方式维护：对外开源 **SDK（`move-sdk`）**、**AI Agent Skill（`skills/move-browser`）** 与使用文档，并通过 GitHub Releases 分发 Windows 安装包；**浏览器本体与定制内核源码不开源**。

---

## 核心特性

| 维度 | 核心能力 |
| :--- | :--- |
| **环境与指纹隔离** | 每个独立环境运行在独立浏览器进程与独立数据目录中，Cookie / LocalStorage / IndexedDB / Cache Storage 互不串号；主线程、Worker 与 HTTP Client Hints 多端保持一致，支持按环境定制屏幕、硬件、时区、语言与定位。 |
| **网络隔离与一键体检** | 支持为单个独立环境配置独立 HTTP / SOCKS5 代理、直连白名单与代理故障阻断（Fail-Closed）；自动识别本机系统代理 / PAC / 虚拟网卡与分流状态，内置**一键环境体检**核查公网出口、DNS、WebRTC 与时空一致性，并支持一键对齐建议与重启生效。 |
| **任务空间与人机协同** | 独创「环境 → 空间」双层工作台，Agent 在专属任务空间中运行并带有动态可视覆盖提示；遇到登录、扫码或人机验证时可通过 `handOff()` 一键移交人工处理，完成后无缝接回继续执行。 |
| **拟人化操作与原生接口** | 原生内置无障碍树结构快照（`snapshot`）、三次贝塞尔最小加加速度鼠标轨迹、钟形惯性滚动与自然打字节奏；支持多环境并发矩阵调度（`runMatrix`）与 Chrome 书签/历史本地导入。 |

---

## 下载与安装

前往 **[GitHub Releases](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0)** 下载 Windows 单文件安装程序：

| 安装包 | 平台 | 版本 | 校验和（SHA-256） |
| :--- | :---: | :---: | :--- |
| [`MoveSetup-v1.0.0-win-x64.exe`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows 10/11 (x64) | `v1.0.0` | `4163A2DC30AEE9520F1EE4543FB0FE72E3C7E4348292AFC3605BDD7F304D733B` |

下载后可选校验文件完整性（PowerShell）：

```powershell
(Get-FileHash .\MoveSetup-v1.0.0-win-x64.exe -Algorithm SHA256).Hash
```

双击安装即可使用，支持将 Move 设为 Windows 默认浏览器（首页右上角设置或安装引导中一键配置）。

---

## 架构概览

```mermaid
flowchart LR
    Agent["AI Agent / 开发者脚本<br/>Claude · Cursor · Codex · Antigravity"]
    Skill["skills/move-browser<br/>Agent Skill（开源 · MIT）"]
    SDK["move-sdk (TypeScript)<br/>空间 · 矩阵 · 拟人化输入（开源 · MIT）"]

    subgraph Binary["Move 浏览器本体（闭源二进制分发）"]
        direction TB
        CLI["move-browser.exe<br/>内置 Node 运行时 & 本地通道"]
        Core["独立环境引擎<br/>进程隔离 · 指纹一致性 · 代理与体检"]
        Space["任务空间 & 人机接管<br/>TaskSpace · Snapshot · Handoff"]
        CLI --> Core
        CLI --> Space
    end

    Agent --> Skill
    Agent --> SDK
    Skill --> CLI
    SDK --> CLI
```

### 仓库目录

```text
Move/
├── README.md                       # 产品主页与快速开始
├── LICENSE                         # MIT 开源协议（适用于本仓库开源代码与文档）
├── move-sdk/                       # Move TypeScript SDK 源码与接口文档
│   ├── src/
│   │   ├── index.ts                # 任务空间（TaskSpace）与配置档入口
│   │   ├── matrix.ts               # 多环境管理与并发矩阵调度（runMatrix）
│   │   ├── page.ts                 # 页面导航、快照、截图、弹窗与上传下载
│   │   ├── input.ts                # 拟人化鼠标轨迹、惯性滚动与打字节奏
│   │   ├── targets.ts              # 多选择器定位与可交互性校验
│   │   └── transport.ts            # 本地通道与底层消息封装
│   └── README.md
└── skills/
    └── move-browser/
        └── SKILL.md                # 面向 AI Coding Agent 的标准技能文件
```

---

## AI Agent 与 SDK 快速接入

### 1. 一键安装 Agent Skill

安装并启动 Move 后，直接运行安装目录中的 `move-browser` 命令，即可把 `move-browser` Skill 自动写入 `.claude`、`.codex`、`.cursor`、`.agents` 技能目录：

```powershell
move-browser skill install
```

也可以直接将本仓库的 [`skills/move-browser`](skills/move-browser) 复制到任意支持 `SKILL.md` 规范的 Agent 宿主技能目录中。

### 2. 验证本地连接

```powershell
move-browser nodejs -e "console.log(await move.getBrowserVersion())"
```

### 3. 运行一段自动化脚本

创建 `demo.mjs`：

```js
// 1. 创建专属任务空间并打开页面
const space = await createTaskSpace('demo');
const page = await space.newPage('https://example.org/');

// 2. 获取页面无障碍快照并拟人化点击
console.log(await page.snapshot());
await page.click('text=More information');

// 3. 需要人工登录/验证时移交控制权，完成后无缝接回
// await space.handOff();
// await space.waitForControl();

// 4. 释放 Agent 控制并保留当前页面
await space.finish({ keep: [page] });
```

通过 `move-browser` 运行：

```powershell
move-browser nodejs ./demo.mjs
```

更多接口（包括独立环境批量管理、模板导入导出、多环境并发矩阵 `runMatrix`、拟人化输入参数调节等）请查阅 [`move-sdk/README.md`](move-sdk/README.md)。

---

## 开源边界与许可

- **本仓库开源代码与文档（`move-sdk/`、`skills/`、`README.md`）**：基于 [MIT License](LICENSE) 开源，可自由使用、修改与集成。
- **Move 浏览器客户端二进制与定制内核**：由 **InferiorDuck** 闭源免费分发，不包含在本仓库开源源码范围内；未经授权请勿对客户端二进制进行二次打包或冒名分发。
- **第三方开源组件声明**：Move 浏览器基于 Chromium 与 Node.js 等开源项目构建，完整第三方许可证文本随安装包一同分发（安装目录下的 `LICENSE.chromium`、`LICENSE.node`）。

---

<div align="center">
  <sub>Built by <b>InferiorDuck</b> · <a href="https://github.com/InferiorDuck/Move/releases">Download Move v1.0.0</a></sub>
</div>
