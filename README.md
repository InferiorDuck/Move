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
  <img alt="Rebrowser" src="https://img.shields.io/badge/Rebrowser_Bot_Detector-20%2F20_All_Green-16A34A?style=flat-square" />
  <img alt="Sannysoft" src="https://img.shields.io/badge/Sannysoft-31%2F31_Passed-16A34A?style=flat-square" />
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

> 以下结果均在 **Move v1.0.0（Windows x64）+ `move-browser` AI 实际操控状态**下实机测得。

### 稳 · 防检测与隔离

| 权威测试项 | 实测结果 | 关键指标 |
| :--- | :---: | :--- |
| **[Rebrowser Bot Detector](https://bot-detector.rebrowser.net/)** | **20 / 20 全绿（0 红 · 0 黄）** | `runtimeEnableLeak`、`navigatorWebdriver`、`popupBlocking`、`useragent`、`workerConsistency`、`nativeTampering` 全绿 |
| **[Sannysoft Bot Detector](https://bot.sannysoft.com/)** | **31 / 31 全绿（0 失败）** | `WebDriver`、Chrome 对象、Plugins、WebGL、Fingerprint Scanner 全通过 |
| **[CreepJS](https://abrahamjuliot.github.io/creepjs/)** | **`0% headless` · `0% stealth`** | 零注入篡改痕迹，WebRTC 仅返回 `.local` mDNS |
| **[BrowserLeaks WebRTC](https://browserleaks.com/webrtc)** | **0 内网 IP 泄漏** | `Local IP Address` 为空，未暴露真实局域网地址 |
| **主线程 vs Worker 一致性** | **100% 一致** | UA / Client Hints / 平台 / CPU / 内存 / 语言 / 时区完全同步 |

<details>
<summary><b>展开查看实机背书截图（Rebrowser 20/20 全绿 · Sannysoft 31/31 全绿）</b></summary>

#### Rebrowser Bot Detector — 20/20 All Green（AI 操控中实测）
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### 快 · 启动、多开与 AI 操控延迟

| 基准项 | 实测耗时 |
| :--- | :---: |
| 冷启动到 AI IPC 就绪 | **`1,504 ms`** |
| 创建 AI 任务空间（`createTaskSpace`） | **`2 ms`** |
| 无障碍树快照（`page.snapshot`，10 次均值） | **`7 ms`**（最快 `1 ms`） |
| 3 个独立进程并发启停（`runMatrix`, concurrency=3） | **总计 `1,506 ms`**（3/3 成功） |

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
