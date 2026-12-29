<div align="center">

<img src="assets/logo.png" alt="Move Logo" width="96" height="96" />

# Move

**The Fastest, Most Reliable AI Fingerprint Browser**

<p>
  <a href="README.md">简体中文</a> ·
  <b>English</b> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

<p>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.0">
    <img alt="Download v1.0.0" src="https://img.shields.io/badge/Download_Windows_x64-v1.0.0-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
  </a>
</p>

<p>
  <img alt="Platform" src="https://img.shields.io/badge/Windows_10%2F11-x64-0D9488?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-4F46E5?style=flat-square" />
  <img alt="Agent Ready" src="https://img.shields.io/badge/AI_Agent-Skill_Ready-2563EB?style=flat-square" />
</p>

<br />

<img src="assets/home.png" alt="Move Browser Home" width="100%" />

</div>

---

## Key Capabilities

### 1. Isolated Environments · Network Protection · One-Click Health Check

- **Process & Data Isolation**: Independent processes and data directories with zero cross-profile Cookie / LocalStorage / IndexedDB leakage, keeping Main Thread, Worker, and HTTP Client Hints consistent.
- **Per-Environment Proxy & Fail-Closed**: Dedicated HTTP/SOCKS5 proxy, bypass rules, proxy fail-closed protection, and built-in **One-Click Health Check** covering Exit IP, DNS, WebRTC, and timezone/locale alignment.

<img src="assets/environments.png" alt="Move Isolated Environments" width="100%" />

### 2. AI-Native Task Spaces · Humanized Input · Seamless Handoff

- **Environment → Space Workspace**: Agents operate inside dedicated Task Spaces with native accessibility snapshots (`snapshot`), minimum-jerk Bezier mouse trajectories, inertial scrolling, and natural typing cadence.
- **Human-in-the-Loop & Matrix Concurrency**: Hand off login or verification with `handOff()` and resume automatically; orchestrate multi-environment jobs via [`move-sdk`](move-sdk) (`runMatrix`).

<img src="assets/spaces.png" alt="Move AI Task Spaces" width="100%" />

---

## Quick Start

**1. Download & Install**: Get `MoveSetup-v1.0.0-win-x64.exe` from [Releases v1.0.0](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0).

**2. Install the AI Agent Skill** (auto-configures Claude / Cursor / Codex / Antigravity):

```powershell
move-browser skill install
```

**3. Run a Script**:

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

## Repository Contents

| Path | Description |
| :--- | :--- |
| [`move-sdk/`](move-sdk) | TypeScript control SDK (Task Spaces, Matrix concurrency, humanized input) |
| [`skills/move-browser/`](skills/move-browser) | Ready-to-use Agent Skill for AI coding agents |
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 single-file installer & SHA-256 checksum |

---

## License

The SDK, Agent Skill, and documentation in this repository are released under the [MIT License](LICENSE). Browser installers are distributed free of charge via [Releases](https://github.com/InferiorDuck/Move/releases), with third-party license notices bundled in the installation directory.
