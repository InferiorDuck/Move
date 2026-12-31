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
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.10">
    <img alt="Download Windows v1.0.10" src="https://img.shields.io/badge/Download_Windows_x64-v1.0.10-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
  </a>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.10">
    <img alt="Download macOS Apple Silicon v1.0.10" src="https://img.shields.io/badge/Download_macOS_Apple_Silicon-v1.0.10-111827?style=for-the-badge&logo=apple&logoColor=white" />
  </a>
</p>

<p>
  <img alt="Platform" src="https://img.shields.io/badge/Windows_x64_%7C_macOS_Apple_Silicon-0D9488?style=flat-square" />
  <img alt="Iphey" src="https://img.shields.io/badge/Iphey-100%2F100_Trustworthy-16A34A?style=flat-square" />
  <img alt="Rebrowser" src="https://img.shields.io/badge/Rebrowser-20%2F20_All_Green-16A34A?style=flat-square" />
  <img alt="Sannysoft" src="https://img.shields.io/badge/Sannysoft-31%2F31_Passed-16A34A?style=flat-square" />
  <img alt="DeviceInfo" src="https://img.shields.io/badge/DeviceInfo-Human_22%2F22-16A34A?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-4F46E5?style=flat-square" />
</p>

<br />

<img src="assets/home.png" alt="Move Browser Home" width="100%" />

</div>

---

## Key Capabilities

### 1. Isolated Environments · Network Protection · One-Click Health Check

- **Process & Data Isolation**: Independent OS processes and storage per profile with zero Cookie / LocalStorage / IndexedDB bleed, keeping Main Thread, Worker, and HTTP Client Hints consistent.
- **Per-Environment Proxy & Fail-Closed**: Dedicated HTTP/SOCKS5 proxy, fail-closed leak protection, and built-in **One-Click Health Check** verifying Exit IP, DNS, WebRTC, and timezone/locale alignment.

<img src="assets/environments.png" alt="Move Isolated Environments" width="100%" />

### 2. AI-Native Task Spaces · Humanized Input · Seamless Handoff

- **Environment → Space Workspace**: Agents run in background Task Spaces without hijacking your tabs or mouse, with native structured snapshots, humanized mouse trajectories, and natural typing cadence.
- **Human-in-the-Loop & Matrix Concurrency**: Hand off logins or captchas via `handOff()` and resume automatically; orchestrate parallel isolated profiles via [`move-sdk`](move-sdk) (`runMatrix`).

<img src="assets/spaces.png" alt="Move AI Task Spaces" width="100%" />

---

## Verified Benchmarks

> Measured live on **Move v1.0.0 (Windows x64)** under active AI Agent control — clear visual scorecards at a glance.

### Stealth · 7 Authoritative Anti-Detect Sites

With **per-environment fingerprint isolation actively enabled** (verified 3/3 unique Canvas hashes across 3 profiles) under live AI control, Move still passes BrowserScan at `100%` (no tampering flagged) and PixelScan with `No masking detected` — proving kernel-level isolation bypasses modern anti-fraud checks while adding native multi-process isolation and AI Task Spaces.

<img src="assets/bench-chart-stealth-en.png" alt="Move Stealth Benchmark across 7 Anti-Detect Sites" width="100%" />

<details>
<summary><b>View 6 Original Site Screenshots (Raw Verification)</b></summary>

#### Iphey — 100/100 Trustworthy (5/5 Green)
<img src="assets/bench-iphey.png" alt="Move Iphey 100/100 Trustworthy" width="100%" />

#### PixelScan — 4/4 Browser-Side Green (No masking · No automated behavior)
<img src="assets/bench-pixelscan.png" alt="Move PixelScan No Masking No Bot" width="100%" />

#### DeviceAndBrowserInfo — You are human! (22/22 Clean)
<img src="assets/bench-deviceinfo.png" alt="Move DeviceAndBrowserInfo Human" width="100%" />

#### BrowserScan — Zero Canvas Tampering (100% When Timezone Aligned)
<img src="assets/bench-browserscan.png" alt="Move BrowserScan Clean Fingerprint" width="100%" />

#### Rebrowser Bot Detector — 20/20 All Green (Under Live AI Control)
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### Speed · Startup, AI Interaction & Multi-Profile Concurrency

**2.8× faster** cold start to AI-ready than standalone Playwright, millisecond Task Space creation and page snapshots, and true multi-process fingerprint isolation in parallel.

<img src="assets/bench-chart-speed-en.png" alt="Move Speed and Concurrency Benchmark" width="100%" />

---

## Quick Start

**1. Download & Install**: Get your platform installer from [Releases v1.0.10](https://github.com/InferiorDuck/Move/releases/tag/v1.0.10):
- **Windows x64**: Run `MoveSetup-v1.0.10-win-x64.exe`
- **macOS (Apple Silicon / M1–M4)**: Open `Move-v1.0.10-macos-arm64.dmg` and drag `Move.app` to `/Applications` (initial build uses ad-hoc signing; on first launch, right-click → Open or run `xattr -cr /Applications/Move.app`)

**2. Install the AI Agent Skill** (auto-configures DSH / Claude Code / Codex / Cursor / Antigravity):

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
| [`move-sdk/`](move-sdk) | TypeScript control SDK (customizable & rebuildable via `npm run build`) |
| [`skills/move-browser/`](skills/move-browser) | Ready-to-use Agent Skill for AI coding agents |
| [`examples/`](examples) | Runnable examples (snapshots, `handOff`, multi-env `runMatrix`) |
| [Releases `v1.0.10`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.10) | Windows x64 installer, macOS Apple Silicon `.dmg` & SHA-256 checksums |

---

## License

Code and documentation in this repository are licensed under the [MIT License](LICENSE). Download the desktop installer from [Releases](https://github.com/InferiorDuck/Move/releases).
