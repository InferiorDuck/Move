<div align="center">

<img src="assets/logo.png" alt="Move Logo" width="104" height="104" />

# Move

**最快最稳的 AI 指纹浏览器**

<p>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.0">
    <img alt="Download v1.0.0" src="https://img.shields.io/badge/下载_Windows_x64-v1.0.0-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
  </a>
</p>

<p>
  <img alt="Platform" src="https://img.shields.io/badge/Windows_10%2F11-x64-0D9488?style=flat-square" />
  <img alt="SDK License" src="https://img.shields.io/badge/SDK_%26_Skill-MIT-4F46E5?style=flat-square" />
  <img alt="Browser Core" src="https://img.shields.io/badge/Core_Binary-Closed_Source-334155?style=flat-square" />
</p>

</div>

---

## 核心能力

- **硬核环境隔离**：独立进程 + 独立数据目录，Cookie / Storage 零串号，主线程 / Worker / Client Hints 全一致。
- **网络隔离与一键体检**：支持独立 HTTP/SOCKS5 代理、断线阻断（Fail-Closed）、系统代理/VPN 识别，一键体检出口与时空一致性。
- **AI 原生任务空间**：内置无障碍树快照（`snapshot`）、拟人化键鼠轨迹，遇验证一键 `handOff()` 移交人工、完事无缝接回。
- **多环境并发矩阵**：通过 [`move-sdk`](move-sdk) 一行调度多环境并发执行任务。

---

## 快速开始

**1. 下载安装**

前往 [Releases v1.0.0](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) 下载 `MoveSetup-v1.0.0-win-x64.exe` 双击安装。

**2. 一键接入 AI Agent（Claude / Cursor / Codex / Antigravity）**

```powershell
move-browser skill install
```

**3. 运行脚本**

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
| [`move-sdk/`](move-sdk) | TypeScript 控制层 SDK（任务空间、并发矩阵、拟人化输入） |
| [`skills/move-browser/`](skills/move-browser) | 面向主流 AI Coding Agent 的即装即用 Skill |
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 单文件安装程序与 SHA-256 校验 |

---

## 开源边界与许可

- 本仓库中的 `move-sdk`、`skills` 与文档采用 **[MIT License](LICENSE)** 开源。
- Move 浏览器客户端二进制与底层内核由 **InferiorDuck** 闭源免费分发，不包含在本仓库源码中；第三方开源组件许可证（Chromium / Node.js）随安装包附带。
