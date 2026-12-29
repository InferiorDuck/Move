<div align="center">

<img src="assets/logo.png" alt="Move Logo" width="96" height="96" />

# Move

**最速・最強の AI フィンガープリントブラウザ**

<p>
  <a href="README.md">简体中文</a> ·
  <a href="README.en.md">English</a> ·
  <b>日本語</b> ·
  <a href="README.ko.md">한국어</a>
</p>

<p>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.0">
    <img alt="Download v1.0.0" src="https://img.shields.io/badge/Windows_x64_ダウンロード-v1.0.0-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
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

<img src="assets/home.png" alt="Move ブラウザ ホーム画面" width="100%" />

</div>

---

## 主な機能

### 1. 完全環境分離 · ネットワーク保護 · ワンクリック診断

- **独立プロセス＆データ分離**：Cookie / LocalStorage / IndexedDB の混在をゼロに抑え、メインスレッド・Worker・Client Hints の整合性を統一。
- **環境ごとの独立プロキシ＆遮断保護**：HTTP/SOCKS5 プロキシ、バイパスルール、Fail-Closed 遮断に対応。**ワンクリック環境診断**で出口 IP・DNS・WebRTC・タイムゾーンの整合性を即座に確認できます。

<img src="assets/environments.png" alt="Move マルチ環境管理" width="100%" />

### 2. AI ネイティブ空間 · ヒューマンライク入力 · シームレス引き継ぎ

- **環境 → 空間の二層ワークスペース**：AI Agent 専用のタスク空間で動作し、アクセシビリティスナップショット（`snapshot`）、ベジェ曲線マウス軌道、自然なタイピングリズムを標準搭載。
- **人間との協調＆並列マトリクス**：ログインや認証時は `handOff()` で人間へ引き継ぎ、完了後に自動で再開。[`move-sdk`](move-sdk) の `runMatrix` で複数環境を並列実行できます。

<img src="assets/spaces.png" alt="Move AI タスク空間" width="100%" />

---

## 実測ベンチマーク

> すべて同一 Windows x64 環境（AMD Ryzen 7 5800H / 16 GB RAM）・同一出口ネットワーク（`Asia/Tokyo`）にて、**Move v1.0.0（独立環境 + `move-browser` ネイティブ AI 制御）**・**Camoufox**・**Playwright 公式 Chromium（有頭）** を同条件で実測した数値です。

### 耐検知・分離テスト（主要 7 サイト同条件比較）

| テストサイト / 項目 | **Move v1.0.0**（独立環境） | **Camoufox**（OSS 耐検知基準） | **Playwright Chromium**（有頭） |
| :--- | :---: | :---: | :---: |
| **[Iphey](https://iphey.com/)**（信頼スコア） | **🟢 Trustworthy · MX `100/100`**（5/5 緑） | 🟢 Trustworthy · MX `100/100` | 🔴 Unreliable · MX `60/100` |
| **[BrowserScan](https://www.browserscan.net/)**（真正性） | **🟢 `100%`** · Canvas 改ざん無し | 🟢 `100%` · Bot: No | 🟡 `85%` · Bot: **Yes** |
| **[PixelScan](https://pixelscan.net/fingerprint-check)**（指紋 & Bot） | **🟢 ブラウザ側 4/4 全緑**（No masking · No automated）\* | ⏳ 読込ブロック | 🔴 **Automated behavior detected** |
| **[CreepJS](https://abrahamjuliot.github.io/creepjs/)**（深層監査） | **🟢 `0% headless` · `0% stealth`**\*\* | 🟢 `0% headless` · `0% stealth` | 🔴 **`33% headless`** · `31% like headless` |
| **[Rebrowser Bot Detector](https://bot-detector.rebrowser.net/)** | **🟢 `20/20` オールグリーン（赤 `0` · CDP 漏洩ゼロ）** | 🟢 `14G / 2Y / 0R`（非 Chromium は一部 N/A） | 🔴 **`12G / 4Y / 5R`**（`runtimeEnableLeak` 等 5 件赤） |
| **[Sannysoft Bot Test](https://bot.sannysoft.com/)** | **🟢 `31 / 31` 合格（失敗 0）** | 🟡 `30 / 31`（`window.chrome` 欠如） | 🔴 `30 / 31`（`WebDriver: present` 失敗） |
| **[DeviceAndBrowserInfo](https://deviceandbrowserinfo.com/are_you_a_bot)** | **🟢 `You are human!`（22/22 項目 `false`）** | 🟢 `You are human!`（22/22 項目 `false`） | 🔴 **`You are a bot`**（7 項目赤：`webdriver`/`CDP`/`Worker`） |
| **マルチ環境プロセス分離** | **🟢 独立プロセス · 固有 Canvas · 環境別プロキシ** | 🟡 手動オーケストレーションが必要 | 🔴 単一プロセス・同一指紋 |
| **AI Agent タスク空間** | **🟢 標準内蔵（並列空間 + `@N` スナップショット + 引き継ぎ）** | 🔴 なし | 🔴 外部フレームワークが必要 |

> \* PixelScan の `Proxy` カードはテスト用データセンタープロキシに起因する表示であり、ブラウザ側 4 カード（Browser / Location / Fingerprint / Bot check）はすべて正常通過しています。  
> \*\* CreepJS の `25% like headless` には Windows 標準ライトテーマ（`prefersLightColor: true`）が含まれます。`headless` / `stealth` はともに `0%`、Main と Worker は 100% 一致します。

<details>
<summary><b>実測スクリーンショットを表示（Iphey 100/100 · PixelScan · DeviceInfo · BrowserScan · Rebrowser · Sannysoft）</b></summary>

#### Iphey — Trustworthy · MX Score 100/100（5/5 緑）
<img src="assets/bench-iphey.png" alt="Move Iphey 100/100 Trustworthy" width="100%" />

#### PixelScan — ブラウザ側 4/4 正常通過
<img src="assets/bench-pixelscan.png" alt="Move PixelScan No Masking No Bot" width="100%" />

#### DeviceAndBrowserInfo — You are human!（22/22 項目 false）
<img src="assets/bench-deviceinfo.png" alt="Move DeviceAndBrowserInfo Human" width="100%" />

#### BrowserScan — Canvas 改ざん検出ゼロ（タイムゾーン一致時 100%）
<img src="assets/bench-browserscan.png" alt="Move BrowserScan Clean Fingerprint" width="100%" />

#### Rebrowser Bot Detector — 20/20 All Green（AI 実操作中）
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### 速度・並列性能（Move vs Playwright）

| 項目 | **Move v1.0.0** | **Playwright Chromium** | 備考 |
| :--- | :---: | :---: | :--- |
| コールドスタート → AI 準備完了 | **`763 ms`** | `2,120 ms`（初回起動） | 常駐 IPC により再起動オーバーヘッドを排除 |
| AI タスク空間作成（`createTaskSpace`） | **`2 ms`** | — | ブラウザ内でミリ秒単位の空間分離 |
| アクセシビリティスナップショット | **`7 ms`** 平均（最速 `1 ms`） | — | `@N` 参照付き構造化ツリーを即時取得 |
| 6 ステップ実業務フロー（5 回中央値） | **`740 ms`**（セッション内）/ `955 ms`（CLI） | `907 ms`（単体実行） | ダイアログ検知・AX 同期ガード込み |
| 3 環境並列マトリクス（`runMatrix`, c=3） | **`66 ms` 起動 · `3` 独立プロセス · `3/3` 固有 Canvas** | `1` 共有プロセス · `1/3` Canvas | 複数アカウント並列実行でも交差汚染ゼロ |
| SDK 信頼性 E2E テスト（5 スイート） | **`97 / 97` 合格（失敗 0）** | — | 古い参照防止・遮蔽判定・並列・引き継ぎを網羅 |

---

## クイックスタート

**1. ダウンロード＆インストール**：[Releases v1.0.0](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) から `MoveSetup-v1.0.0-win-x64.exe` を取得して実行します。

**2. AI Agent Skill を自動インストール**（Claude / Cursor / Codex / Antigravity 対応）：

```powershell
move-browser skill install
```

**3. スクリプトを実行**：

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

## リポジトリ構成

| パス | 内容 |
| :--- | :--- |
| [`move-sdk/`](move-sdk) | TypeScript 制御 SDK（カスタマイズ＆`npm run build` 再ビルド対応） |
| [`skills/move-browser/`](skills/move-browser) | 主要 AI コーディングエージェント向け Skill |
| [`examples/`](examples) | 実行サンプル（スナップショット・`handOff`・並列 `runMatrix`） |
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 インストーラー＆ SHA-256 チェックサム |

---

## ライセンス

本リポジトリのコードおよびドキュメントは [MIT License](LICENSE) の下で公開されています。インストーラーは [Releases](https://github.com/InferiorDuck/Move/releases) からダウンロードできます。
