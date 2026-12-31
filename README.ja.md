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
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.10">
    <img alt="Download Windows v1.0.10" src="https://img.shields.io/badge/Windows_x64_ダウンロード-v1.0.10-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
  </a>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.10">
    <img alt="Download macOS Apple Silicon v1.0.10" src="https://img.shields.io/badge/macOS_Apple_Silicon_ダウンロード-v1.0.10-111827?style=for-the-badge&logo=apple&logoColor=white" />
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

<img src="assets/home.png" alt="Move ブラウザ ホーム画面" width="100%" />

</div>

---

## 主な機能

### 1. 完全環境分離 · ネットワーク保護 · ワンクリック診断

- **独立プロセス＆データ分離**：環境ごとに独立プロセス・独立データを維持し、Cookie / LocalStorage / IndexedDB の混在をゼロに抑えます。
- **環境ごとの独立プロキシ＆遮断保護**：HTTP/SOCKS5 プロキシと Fail-Closed 遮断に対応。**ワンクリック環境診断**で出口 IP・DNS・WebRTC・タイムゾーンの整合性を即座に確認できます。

<img src="assets/environments.png" alt="Move マルチ環境管理" width="100%" />

### 2. AI ネイティブ空間 · ヒューマンライク入力 · シームレス引き継ぎ

- **環境 → 空間の二層ワークスペース**：AI Agent は専用のタスク空間で動作し、ユーザーのタブやマウスを奪いません。ページスナップショットや自然なマウス軌道・タイピングを標準搭載。
- **人間との協調＆並列マトリクス**：ログインや認証時は `handOff()` で人間へ引き継ぎ、完了後に自動再開。[`move-sdk`](move-sdk) の `runMatrix` で複数環境を並列実行できます。

<img src="assets/spaces.png" alt="Move AI タスク空間" width="100%" />

---

## 実測ベンチマーク

> **Move v1.0.0（Windows x64）** を AI エージェントで実操作しながら計測した、ひと目でわかるビジュアル成績表です。

### 耐検知 · 主要 7 サイト同条件比較

Move は**独立フィンガープリント保護を実際に有効化**（3 環境で 3/3 異なる Canvas ハッシュを実証）したまま AI 実操作でテストしても、BrowserScan `100%`・PixelScan `No masking` を通過。カーネルレベルの分離が検知をすり抜けていることを実証しつつ、マルチプロセス分離と AI タスク空間を標準内蔵しています。

<img src="assets/bench-chart-stealth-en.png" alt="Move Stealth Benchmark across 7 Anti-Detect Sites" width="100%" />

<details>
<summary><b>主要 6 サイトの実測オリジナルスクリーンショットを表示</b></summary>

#### Iphey — 100/100 Trustworthy（5/5 緑）
<img src="assets/bench-iphey.png" alt="Move Iphey 100/100 Trustworthy" width="100%" />

#### PixelScan — ブラウザ側 4/4 正常通過
<img src="assets/bench-pixelscan.png" alt="Move PixelScan No Masking No Bot" width="100%" />

#### DeviceAndBrowserInfo — You are human!（22/22 合格）
<img src="assets/bench-deviceinfo.png" alt="Move DeviceAndBrowserInfo Human" width="100%" />

#### BrowserScan — Canvas 改ざんゼロ（タイムゾーン一致時 100%）
<img src="assets/bench-browserscan.png" alt="Move BrowserScan Clean Fingerprint" width="100%" />

#### Rebrowser Bot Detector — 20/20 All Green（AI 実操作中）
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### 速度 · 起動・操作・マルチ環境並列性能

コールドスタートは Playwright より **2.8 倍高速**。タスク空間生成 `2 ms`、スナップショット `7 ms`、3 環境並列起動も独立プロセス＆固有指紋で完了します。

<img src="assets/bench-chart-speed-en.png" alt="Move Speed and Concurrency Benchmark" width="100%" />

---

## クイックスタート

**1. ダウンロード＆インストール**：[Releases v1.0.10](https://github.com/InferiorDuck/Move/releases/tag/v1.0.10) からお使いの OS 向けインストーラーを取得します：
- **Windows x64**：`MoveSetup-v1.0.10-win-x64.exe` を実行
- **macOS（Apple Silicon / M1–M4）**：`Move-v1.0.10-macos-arm64.dmg` を開き `Move.app` を `Applications` へドラッグ（初回ビルドは ad-hoc 署名のため、初回起動時は右クリック → 開く、または `xattr -cr /Applications/Move.app` を実行）

**2. AI Agent Skill を自動インストール**（DSH / Claude Code / Codex / Cursor / Antigravity 対応）：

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
| [Releases `v1.0.10`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.10) | Windows x64 インストーラー・macOS Apple Silicon `.dmg`・SHA-256 チェックサム |

---

## ライセンス

本リポジトリのコードおよびドキュメントは [MIT License](LICENSE) の下で公開されています。インストーラーは [Releases](https://github.com/InferiorDuck/Move/releases) からダウンロードできます。
