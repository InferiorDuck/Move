<div align="center">

<img src="assets/logo.png" alt="Move Logo" width="96" height="96" />

# Move

**가장 빠르고 안정적인 AI 지문 브라우저**

<p>
  <a href="README.md">简体中文</a> ·
  <a href="README.en.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <b>한국어</b>
</p>

<p>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.10">
    <img alt="Download Windows v1.0.10" src="https://img.shields.io/badge/Windows_x64_다운로드-v1.0.10-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
  </a>
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.10">
    <img alt="Download macOS Apple Silicon v1.0.10" src="https://img.shields.io/badge/macOS_Apple_Silicon_다운로드-v1.0.10-111827?style=for-the-badge&logo=apple&logoColor=white" />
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

<img src="assets/home.png" alt="Move 브라우저 홈 화면" width="100%" />

</div>

---

## 핵심 기능

### 1. 강력한 환경 격리 · 네트워크 누출 방지 · 원클릭 점검

- **독립 프로세스 및 데이터 격리**: 환경별 독립 프로세스와 저장소를 유지해 Cookie / LocalStorage / IndexedDB 교차 오염을 원천 차단합니다.
- **환경별 독립 프록시 및 차단 보호**: HTTP/SOCKS5 프록시와 Fail-Closed 보호를 지원하며 **원클릭 환경 점검**으로 출구 IP·DNS·WebRTC·시간대 정합성을 한눈에 확인합니다.

<img src="assets/environments.png" alt="Move 멀티 환경 격리 관리" width="100%" />

### 2. AI 네이티브 작업 공간 · 휴먼라이크 입력 · 자연스러운 제어 인계

- **환경 → 공간 이중 워크스페이스**: AI Agent가 전용 작업 공간에서 백그라운드로 작업해 사용자의 탭이나 마우스를 방해하지 않습니다.
- **사람-AI 협업 및 병렬 매트릭스**: 로그인이나 인증 시 `handOff()`로 제어권을 넘기고 완료 후 자동 복귀하며, [`move-sdk`](move-sdk)의 `runMatrix`로 다중 환경을 병렬 실행합니다.

<img src="assets/spaces.png" alt="Move AI 작업 공간" width="100%" />

---

## 실측 벤치마크

> **Move v1.0.0(Windows x64)** 을 실제 AI 제어 상태에서 측정한 한눈에 보는 비주얼 성적표입니다.

### 탐지 우회 · 7대 주요 사이트 동일 환경 비교

Move는 **환경별 지문 격리를 실제로 켠 상태**(3개 환경에서 3/3 서로 다른 Canvas 해시 검증)와 AI 실제 제어 환경에서도 BrowserScan `100%` 및 PixelScan `No masking`을 통과했습니다. 커널 수준 격리가 탐지를 우회함을 입증하는 동시에 멀티 프로세스 격리와 AI 작업 공간을 기본 내장했습니다.

<img src="assets/bench-chart-stealth-en.png" alt="Move Stealth Benchmark across 7 Anti-Detect Sites" width="100%" />

<details>
<summary><b>주요 6개 사이트 원본 실측 스크린샷 보기</b></summary>

#### Iphey — 100/100 Trustworthy (5/5 녹색)
<img src="assets/bench-iphey.png" alt="Move Iphey 100/100 Trustworthy" width="100%" />

#### PixelScan — 브라우저 측 4/4 통과
<img src="assets/bench-pixelscan.png" alt="Move PixelScan No Masking No Bot" width="100%" />

#### DeviceAndBrowserInfo — You are human! (22/22 통과)
<img src="assets/bench-deviceinfo.png" alt="Move DeviceAndBrowserInfo Human" width="100%" />

#### BrowserScan — Canvas 변조 0건 (시간대 정렬 시 100%)
<img src="assets/bench-browserscan.png" alt="Move BrowserScan Clean Fingerprint" width="100%" />

#### Rebrowser Bot Detector — 20/20 All Green (실제 AI 제어 상태)
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### 속도 · 기동, 상호작용 및 멀티 환경 병렬 성능

콜드 스타트는 Playwright보다 **2.8배 빠르며**, 작업 공간 생성 `2 ms`, 페이지 스냅샷 `7 ms`, 3개 환경 병렬 기동 시 독립 프로세스 및 고유 지문을 완벽히 유지합니다.

<img src="assets/bench-chart-speed-en.png" alt="Move Speed and Concurrency Benchmark" width="100%" />

---

## 빠른 시작

**1. 다운로드 및 설치**: [Releases v1.0.10](https://github.com/InferiorDuck/Move/releases/tag/v1.0.10)에서 운영체제에 맞는 설치 파일을 내려받습니다:
- **Windows x64**: `MoveSetup-v1.0.10-win-x64.exe` 실행
- **macOS (Apple Silicon / M1–M4)**: `Move-v1.0.10-macos-arm64.dmg`를 열어 `Move.app`을 `Applications`로 드래그 (초기 빌드는 ad-hoc 서명이므로 첫 실행 시 우클릭 → 열기 또는 `xattr -cr /Applications/Move.app` 실행)

**2. AI Agent Skill 원클릭 설치** (DSH / Claude Code / Codex / Cursor / Antigravity 지원):

```powershell
move-browser skill install
```

**3. 스크립트 실행**:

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

## 저장소 구성

| 경로 | 설명 |
| :--- | :--- |
| [`move-sdk/`](move-sdk) | TypeScript 제어 SDK (직접 수정 및 `npm run build` 재빌드 지원) |
| [`skills/move-browser/`](skills/move-browser) | 주요 AI 코딩 에이전트용 즉시 사용 가능한 Skill |
| [`examples/`](examples) | 실행 예제 (스냅샷, `handOff`, 다중 환경 `runMatrix`) |
| [Releases `v1.0.10`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.10) | Windows x64 설치 파일, macOS Apple Silicon `.dmg` 및 SHA-256 체크섬 |

---

## 라이선스

이 저장소의 코드와 문서는 [MIT License](LICENSE)로 공개됩니다. 데스크톱 설치 프로그램은 [Releases](https://github.com/InferiorDuck/Move/releases)에서 내려받을 수 있습니다.
