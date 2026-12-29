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

- **Process & Data Isolation**: Independent processes and data directories with zero cross-profile Cookie / LocalStorage / IndexedDB leakage, keeping Main Thread, Worker, and HTTP Client Hints consistent.
- **Per-Environment Proxy & Fail-Closed**: Dedicated HTTP/SOCKS5 proxy, bypass rules, proxy fail-closed protection, and built-in **One-Click Health Check** covering Exit IP, DNS, WebRTC, and timezone/locale alignment.

<img src="assets/environments.png" alt="Move Isolated Environments" width="100%" />

### 2. AI-Native Task Spaces · Humanized Input · Seamless Handoff

- **Environment → Space Workspace**: Agents operate inside dedicated Task Spaces with native accessibility snapshots (`snapshot`), minimum-jerk Bezier mouse trajectories, inertial scrolling, and natural typing cadence.
- **Human-in-the-Loop & Matrix Concurrency**: Hand off login or verification with `handOff()` and resume automatically; orchestrate multi-environment jobs via [`move-sdk`](move-sdk) (`runMatrix`).

<img src="assets/spaces.png" alt="Move AI Task Spaces" width="100%" />

---

## Verified Benchmarks

> All results measured live on the same Windows x64 machine (AMD Ryzen 7 5800H / 16 GB RAM) over the same `Asia/Tokyo` exit network, comparing **Move v1.0.0** (Isolated Environment + native `move-browser` AI runtime) against **Camoufox** and **Playwright Official Chromium (headed)**.

### Anti-Detect & Isolation (7 Authoritative Sites, Head-to-Head)

| Test Site / Dimension | **Move v1.0.0** (Isolated) | **Camoufox** (Open-Source Anti-Detect) | **Playwright Chromium** (Headed) |
| :--- | :---: | :---: | :---: |
| **[Iphey](https://iphey.com/)** (Identity Trust) | **🟢 Trustworthy · MX `100/100`** (5/5 Green) | 🟢 Trustworthy · MX `100/100` | 🔴 Unreliable · MX `60/100` |
| **[BrowserScan](https://www.browserscan.net/)** (Authenticity) | **🟢 `100%`** · No Canvas Tampering | 🟢 `100%` · Bot: No | 🟡 `85%` · Bot: **Yes** |
| **[PixelScan](https://pixelscan.net/fingerprint-check)** (FP & Bot) | **🟢 4/4 Browser Cards Green** (No masking · No automated)\* | ⏳ Page blocked/incomplete | 🔴 **Automated behavior detected** |
| **[CreepJS](https://abrahamjuliot.github.io/creepjs/)** (Deep Kernel Audit) | **🟢 `0% headless` · `0% stealth`**\*\* | 🟢 `0% headless` · `0% stealth` | 🔴 **`33% headless`** · `31% like headless` |
| **[Rebrowser Bot Detector](https://bot-detector.rebrowser.net/)** | **🟢 `20/20` All Green (`0` Red · Zero CDP Leak)** | 🟢 `14G / 2Y / 0R` (non-Chromium N/A) | 🔴 **`12G / 4Y / 5R`** (`runtimeEnableLeak`, etc.) |
| **[Sannysoft Bot Test](https://bot.sannysoft.com/)** | **🟢 `31 / 31` Passed (0 Failed)** | 🟡 `30 / 31` (`window.chrome` missing) | 🔴 `30 / 31` (`WebDriver: present` failed) |
| **[DeviceAndBrowserInfo](https://deviceandbrowserinfo.com/are_you_a_bot)** | **🟢 `You are human!` (22/22 `false`)** | 🟢 `You are human!` (22/22 `false`) | 🔴 **`You are a bot`** (7 red flags: `webdriver`/`CDP`/`Worker`) |
| **Multi-Profile Process Isolation** | **🟢 Native Multi-Process · Unique Canvas · Per-Env Proxy** | 🟡 Manual orchestration required | 🔴 Single process, shared fingerprint |
| **Native AI Agent Task Space** | **🟢 Built-in (Parallel Spaces + `@N` Snapshot + Handoff)** | 🔴 None | 🔴 External framework required |

> \* PixelScan's `Proxy` card flagged `Proxy detected` solely due to the datacenter test proxy; all 4 browser-side cards (Browser, Location, Fingerprint, Bot check) passed green.  
> \*\* CreepJS `25% like headless` reflects standard Windows light theme (`prefersLightColor: true`); `headless` and `stealth` are both `0%`, with zero RGBA noise anomalies, zero voice/font leaks, and 100% Main/Worker consistency.

<details>
<summary><b>View Verified Screenshots (Iphey 100/100 · PixelScan · DeviceInfo · BrowserScan · Rebrowser · Sannysoft)</b></summary>

#### Iphey — Trustworthy · MX Score 100/100 (5/5 Green)
<img src="assets/bench-iphey.png" alt="Move Iphey 100/100 Trustworthy" width="100%" />

#### PixelScan — 4/4 Browser-Side Green (No masking · No automated behavior)
<img src="assets/bench-pixelscan.png" alt="Move PixelScan No Masking No Bot" width="100%" />

#### DeviceAndBrowserInfo — You are human! (22/22 Signals False)
<img src="assets/bench-deviceinfo.png" alt="Move DeviceAndBrowserInfo Human" width="100%" />

#### BrowserScan — Zero Canvas Tampering (100% When Timezone Aligned)
<img src="assets/bench-browserscan.png" alt="Move BrowserScan Clean Fingerprint" width="100%" />

#### Rebrowser Bot Detector — 20/20 All Green (Under Live AI Control)
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### Speed & Concurrency (Move vs Playwright)

| Metric | **Move v1.0.0** | **Playwright Chromium** | Notes |
| :--- | :---: | :---: | :--- |
| Cold start to AI IPC ready | **`763 ms`** | `2,120 ms` (first cold script) | Resident IPC avoids repeated browser cold launches |
| Create AI Task Space (`createTaskSpace`) | **`2 ms`** | — | Instant in-browser isolated workspace |
| Accessibility snapshot (`page.snapshot`) | **`7 ms`** avg (min `1 ms`) | — | Structured tree with `@N` element refs |
| 6-step realistic workflow (5-run median) | **`740 ms`** (in-session) / `955 ms` (CLI) | `907 ms` (standalone) | Includes dialog-receipt & AX-flush safety guards |
| 3-profile isolated matrix (`runMatrix`, c=3) | **`66 ms` launch · `3` OS processes · `3/3` Canvas hashes** | `1` process · `1/3` Canvas hash | True multi-account isolation in parallel |
| SDK E2E reliability suite (5 suites) | **`97 / 97` Passed (0 Failed)** | — | Stale-ref guard, hit-testing, concurrency & handoff |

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
| [`move-sdk/`](move-sdk) | TypeScript control SDK (customizable & rebuildable via `npm run build`) |
| [`skills/move-browser/`](skills/move-browser) | Ready-to-use Agent Skill for AI coding agents |
| [`examples/`](examples) | Runnable examples (snapshots, `handOff`, multi-env `runMatrix`) |
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 single-file installer & SHA-256 checksum |

---

## License

Code and documentation in this repository are licensed under the [MIT License](LICENSE). Download the desktop installer from [Releases](https://github.com/InferiorDuck/Move/releases).
