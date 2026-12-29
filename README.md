<div align="center">

<img src="assets/logo.png" alt="Move Logo" width="96" height="96" />

# Move

**最快最稳的 AI 指纹浏览器**

<p>
  <b>简体中文</b> ·
  <a href="README.en.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

<p>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.0">
    <img alt="Download v1.0.0" src="https://img.shields.io/badge/下载_Windows_x64-v1.0.0-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
  </a>
</p>

<p>
  <img alt="Platform" src="https://img.shields.io/badge/Windows_10%2F11-x64-0D9488?style=flat-square" />
  <img alt="Iphey" src="https://img.shields.io/badge/Iphey-100%2F100_Trustworthy-16A34A?style=flat-square" />
  <img alt="Rebrowser" src="https://img.shields.io/badge/Rebrowser-20%2F20_All_Green-16A34A?style=flat-square" />
  <img alt="Sannysoft" src="https://img.shields.io/badge/Sannysoft-31%2F31_Passed-16A34A?style=flat-square" />
  <img alt="DeviceInfo" src="https://img.shields.io/badge/DeviceInfo-Human_22%2F22-16A34A?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-4F46E5?style=flat-square" />
</p>

<br />

<img src="assets/home.png" alt="Move 浏览器首页" width="100%" />

</div>

---

## 核心能力

### 1. 硬核环境隔离 · 网络防泄漏 · 一键体检

- **独立进程与数据目录**：Cookie / LocalStorage / IndexedDB 零串号，主线程、Worker 与 Client Hints 全维度自洽。
- **独立代理与断线阻断**：支持按环境配置 HTTP/SOCKS5 代理、直连白名单与 Fail-Closed 保护，内置**一键环境体检**核查出口 IP、DNS、WebRTC 与时空一致性。

<img src="assets/environments.png" alt="Move 多环境隔离与管理" width="100%" />

### 2. AI 原生任务空间 · 拟人化输入 · 人机接管

- **环境 → 空间双层工作台**：Agent 在专属任务空间中操作网页，内置无障碍树快照（`snapshot`）、贝塞尔拟人鼠标与自然打字节奏。
- **无缝协同与并发矩阵**：遇登录或验证一键 `handOff()` 交给人工、完事自动接回；支持 [`move-sdk`](move-sdk) 多环境并发调度（`runMatrix`）。

<img src="assets/spaces.png" alt="Move AI 任务空间" width="100%" />

---

## 实测成绩单

> 以下结果均在同一台 Windows x64 设备（AMD Ryzen 7 5800H / 16 GB RAM）、同一网络出口（`Asia/Tokyo`）下，使用 **Move v1.0.0（独立环境 + `move-browser` 原生 AI 驱动）** 与 **Camoufox**、**Playwright 官方 Chromium（有头模式）** 实机测得。

### 稳 · 7 大权威检测站同机横向对比

| 权威检测站 / 维度 | **Move v1.0.0**（独立环境） | **Camoufox**（开源防检测标杆） | **Playwright Chromium**（有头） |
| :--- | :---: | :---: | :---: |
| **[Iphey](https://iphey.com/)**（综合可信度） | **🟢 Trustworthy · MX `100/100`**（5/5 全绿） | 🟢 Trustworthy · MX `100/100` | 🔴 Unreliable · MX `60/100` |
| **[BrowserScan](https://www.browserscan.net/)**（指纹真实度） | **🟢 `100%`** · 无 Canvas 篡改 | 🟢 `100%` · Bot: No | 🟡 `85%` · Bot: **Yes** |
| **[PixelScan](https://pixelscan.net/fingerprint-check)**（指纹 & 行为） | **🟢 浏览器侧 4/4 全绿**（No masking · No automated）\* | ⏳ 页面加载受阻 | 🔴 **Automated behavior detected** |
| **[CreepJS](https://abrahamjuliot.github.io/creepjs/)**（深度内核审计） | **🟢 `0% headless` · `0% stealth`**\*\* | 🟢 `0% headless` · `0% stealth` | 🔴 **`33% headless`** · `31% like headless` |
| **[Rebrowser Bot Detector](https://bot-detector.rebrowser.net/)** | **🟢 `20/20` 全绿（`0` 红灯 · 零 CDP 泄漏）** | 🟢 `14G / 2Y / 0R`（非 Chromium 多项 N/A） | 🔴 **`12G / 4Y / 5R`**（`runtimeEnableLeak` 等 5 红） |
| **[Sannysoft Bot Test](https://bot.sannysoft.com/)** | **🟢 `31 / 31` 全通过（0 失败）** | 🟡 `30 / 31`（无 `window.chrome`） | 🔴 `30 / 31`（`WebDriver: present` 失败） |
| **[DeviceAndBrowserInfo](https://deviceandbrowserinfo.com/are_you_a_bot)** | **🟢 `You are human!`（22/22 项全 `false`）** | 🟢 `You are human!`（22/22 项全 `false`） | 🔴 **`You are a bot`**（7 项红标：`webdriver`/`CDP`/`Worker`） |
| **多环境进程与指纹隔离** | **🟢 原生多进程 · 独立 Canvas 哈希 · 独立代理** | 🟡 需自行编排多实例 | 🔴 单进程共享指纹 |
| **原生 AI Agent 任务空间** | **🟢 内建（人机并行 + `@N` 快照 + 人工接管）** | 🔴 无 | 🔴 无（需外挂框架） |

> \* PixelScan 的 `Proxy` 卡片因测试网络使用机房代理显示 `Proxy detected`，浏览器侧 4 张卡片（Browser / Location / Fingerprint / Bot check）全部通过；使用住宅代理即可 5/5 全绿。  
> \*\* CreepJS 的 `25% like headless` 含 Windows 默认浅色主题信号（`prefersLightColor: true`），`headless` 与 `stealth` 均为 `0%`，零 RGBA 噪点异常、零语音/字体泄漏，Main 与 Worker 100% 一致。

<details>
<summary><b>展开查看实机验证截图（Iphey 100/100 · PixelScan · DeviceInfo · BrowserScan · Rebrowser · Sannysoft）</b></summary>

#### Iphey — Trustworthy · MX Score 100/100（5/5 全绿）
<img src="assets/bench-iphey.png" alt="Move Iphey 100/100 Trustworthy" width="100%" />

#### PixelScan — 浏览器侧 4/4 全绿（No masking · No automated behavior）
<img src="assets/bench-pixelscan.png" alt="Move PixelScan No Masking No Bot" width="100%" />

#### DeviceAndBrowserInfo — You are human!（22/22 检测项全 false）
<img src="assets/bench-deviceinfo.png" alt="Move DeviceAndBrowserInfo Human" width="100%" />

#### BrowserScan — 零 Canvas 篡改（对齐时区后 100%）
<img src="assets/bench-browserscan.png" alt="Move BrowserScan Clean Fingerprint" width="100%" />

#### Rebrowser Bot Detector — 20/20 All Green（AI 操控中实测）
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### 快 · 启动、交互与多环境并发（Move vs Playwright）

| 基准项 | **Move v1.0.0** | **Playwright Chromium** | 说明 |
| :--- | :---: | :---: | :--- |
| 冷启动到 AI 可执行就绪 | **`763 ms`** | `2,120 ms`（首次冷脚本） | Move 常驻 IPC 免重复拉起浏览器 |
| 创建 AI 任务空间（`createTaskSpace`） | **`2 ms`** | — | 同一浏览器内毫秒级隔离空间 |
| 无障碍树快照（`page.snapshot`） | **`7 ms`** 均值（最快 `1 ms`） | — | 直接输出带 `@N` 引用的结构化页面树 |
| 6 步真实业务流程（5 轮中位数） | **`740 ms`**（会话内）/ `955 ms`（CLI） | `907 ms`（独立脚本） | Move 内置弹窗确认与无障碍树刷新保护 |
| 3 环境并发矩阵（`runMatrix`, concurrency=3） | **`66 ms` 拉起 · `3` 独立进程 · `3/3` 独立 Canvas** | `1` 共享进程 · `1/3` Canvas | 真正做到并行多开且互不串号 |
| SDK 自动化可靠性验收（5 套 E2E） | **`97 / 97` 全部通过（0 失败）** | — | 覆盖引用防误点、遮挡校验、并发与人工接管 |

---

## 快速开始

**1. 下载安装**：前往 [Releases v1.0.0](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) 下载 `MoveSetup-v1.0.0-win-x64.exe`。

**2. 一键安装 Agent Skill**（自动适配 Claude / Cursor / Codex / Antigravity）：

```powershell
move-browser skill install
```

**3. 运行脚本**：

```js
const space = await createTaskSpace('demo');
const page = await space.newPage('https://example.org/');
console.log(await page.snapshot());
await page.click('text=More information');
await space.finish({ keep: [page] });
```

```powershell
move-browser nodejs ./demo.mjs
```

---

## 仓库内容

| 路径 | 说明 |
| :--- | :--- |
| [`move-sdk/`](move-sdk) | TypeScript 控制层 SDK（支持自行修改并通过 `npm run build` 重新打包） |
| [`skills/move-browser/`](skills/move-browser) | 面向主流 AI Coding Agent 的即装即用 Skill |
| [`examples/`](examples) | 即跑示例（页面快照、人机接管 `handOff`、多环境并发 `runMatrix`） |
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 单文件安装程序与 SHA-256 校验 |

---

## 许可

本仓库代码与文档基于 [MIT License](LICENSE) 开源；客户端安装程序请前往 [Releases](https://github.com/InferiorDuck/Move/releases) 下载。
