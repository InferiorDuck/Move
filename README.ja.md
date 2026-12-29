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
  <img alt="License" src="https://img.shields.io/badge/License-MIT-4F46E5?style=flat-square" />
  <img alt="Agent Ready" src="https://img.shields.io/badge/AI_Agent-Skill_Ready-2563EB?style=flat-square" />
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
| [`move-sdk/`](move-sdk) | TypeScript 制御 SDK（タスク空間・並列マトリクス・自然入力） |
| [`skills/move-browser/`](skills/move-browser) | 主要 AI コーディングエージェント向け Skill |
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 インストーラー＆ SHA-256 チェックサム |

---

## ライセンス

本リポジトリの SDK・Skill・ドキュメントは [MIT License](LICENSE) の下で公開されています。ブラウザインストーラーは [Releases](https://github.com/InferiorDuck/Move/releases) から無償配布され、サードパーティライセンス表記はインストール先に同梱されています。
