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
  <a href="https://github.com/InferiorDuck/Move/releases/tag/v1.0.0">
    <img alt="Download v1.0.0" src="https://img.shields.io/badge/Windows_x64_다운로드-v1.0.0-1D4ED8?style=for-the-badge&logo=windows&logoColor=white" />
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

<img src="assets/home.png" alt="Move 브라우저 홈 화면" width="100%" />

</div>

---

## 핵심 기능

### 1. 강력한 환경 격리 · 네트워크 누출 방지 · 원클릭 점검

- **독립 프로세스 및 데이터 격리**: Cookie / LocalStorage / IndexedDB 교차 오염 없이 메인 스레드·Worker·Client Hints 일관성을 완벽하게 유지합니다.
- **환경별 독립 프록시 및 차단 보호**: HTTP/SOCKS5 프록시, 우회 규칙, Fail-Closed 보호를 지원하며 **원클릭 환경 점검**으로 출구 IP·DNS·WebRTC·시간대 정합성을 한눈에 확인합니다.

<img src="assets/environments.png" alt="Move 멀티 환경 격리 관리" width="100%" />

### 2. AI 네이티브 작업 공간 · 휴먼라이크 입력 · 자연스러운 제어 인계

- **환경 → 공간 이중 워크스페이스**: AI Agent 전용 작업 공간에서 접근성 스냅샷(`snapshot`), 베지어 마우스 궤적, 관성 스크롤, 자연스러운 타이핑 리듬으로 동작합니다.
- **사람-AI 협업 및 병렬 매트릭스**: 로그인이나 인증 시 `handOff()`로 사용자에게 제어권을 넘기고 완료 후 자동 복귀하며, [`move-sdk`](move-sdk)의 `runMatrix`로 다중 환경을 병렬 실행합니다.

<img src="assets/spaces.png" alt="Move AI 작업 공간" width="100%" />

---

## 실측 벤치마크

> 모든 수치는 동일한 Windows x64 머신(AMD Ryzen 7 5800H / 16 GB RAM)과 동일한 출구 네트워크(`Asia/Tokyo`)에서 **Move v1.0.0(독립 환경 + 네이티브 `move-browser` AI 구동)**, **Camoufox**, **Playwright 공식 Chromium(유두 모드)** 을 직접 비교 측정한 결과입니다.

### 탐지 우회 및 격리 검증 (7대 주요 사이트 동일 환경 비교)

| 테스트 사이트 / 항목 | **Move v1.0.0** (독립 환경) | **Camoufox** (오픈소스 기준) | **Playwright Chromium** (유두) |
| :--- | :---: | :---: | :---: |
| **[Iphey](https://iphey.com/)** (신뢰도) | **🟢 Trustworthy · MX `100/100`** (5/5 녹색) | 🟢 Trustworthy · MX `100/100` | 🔴 Unreliable · MX `60/100` |
| **[BrowserScan](https://www.browserscan.net/)** (진정성) | **🟢 `100%`** · Canvas 변조 없음 | 🟢 `100%` · Bot: No | 🟡 `85%` · Bot: **Yes** |
| **[PixelScan](https://pixelscan.net/fingerprint-check)** (지문 & 봇) | **🟢 브라우저 측 4/4 통과** (No masking · No automated)\* | ⏳ 페이지 로딩 제한 | 🔴 **Automated behavior detected** |
| **[CreepJS](https://abrahamjuliot.github.io/creepjs/)** (심층 감사) | **🟢 `0% headless` · `0% stealth`**\*\* | 🟢 `0% headless` · `0% stealth` | 🔴 **`33% headless`** · `31% like headless` |
| **[Rebrowser Bot Detector](https://bot-detector.rebrowser.net/)** | **🟢 `20/20` 올그린 (빨강 `0` · CDP 누출 0)** | 🟢 `14G / 2Y / 0R` (비 Chromium 항목 N/A) | 🔴 **`12G / 4Y / 5R`** (`runtimeEnableLeak` 등 5건 빨강) |
| **[Sannysoft Bot Test](https://bot.sannysoft.com/)** | **🟢 `31 / 31` 통과 (실패 0)** | 🟡 `30 / 31` (`window.chrome` 없음) | 🔴 `30 / 31` (`WebDriver: present` 실패) |
| **[DeviceAndBrowserInfo](https://deviceandbrowserinfo.com/are_you_a_bot)** | **🟢 `You are human!` (22/22 `false`)** | 🟢 `You are human!` (22/22 `false`) | 🔴 **`You are a bot`** (7건 빨강: `webdriver`/`CDP`/`Worker`) |
| **멀티 환경 프로세스 격리** | **🟢 독립 프로세스 · 고유 Canvas · 환경별 프록시** | 🟡 수동 오케스트레이션 필요 | 🔴 단일 프로세스·지문 공유 |
| **AI Agent 네이티브 작업 공간** | **🟢 기본 내장 (병렬 공간 + `@N` 스냅샷 + 제어 인계)** | 🔴 없음 | 🔴 외부 프레임워크 필요 |

> \* PixelScan의 `Proxy` 카드는 테스트용 데이터센터 프록시로 인한 표시이며, 브라우저 측 4개 카드(Browser / Location / Fingerprint / Bot check)는 모두 정상 통과했습니다.  
> \*\* CreepJS의 `25% like headless`에는 Windows 기본 라이트 테마(`prefersLightColor: true`)가 포함되며 `headless`와 `stealth` 모두 `0%`, 메인 스레드와 Worker는 100% 일치합니다.

<details>
<summary><b>실측 검증 스크린샷 보기 (Iphey 100/100 · PixelScan · DeviceInfo · BrowserScan · Rebrowser · Sannysoft)</b></summary>

#### Iphey — Trustworthy · MX Score 100/100 (5/5 녹색)
<img src="assets/bench-iphey.png" alt="Move Iphey 100/100 Trustworthy" width="100%" />

#### PixelScan — 브라우저 측 4/4 통과
<img src="assets/bench-pixelscan.png" alt="Move PixelScan No Masking No Bot" width="100%" />

#### DeviceAndBrowserInfo — You are human! (22/22 항목 false)
<img src="assets/bench-deviceinfo.png" alt="Move DeviceAndBrowserInfo Human" width="100%" />

#### BrowserScan — Canvas 변조 탐지 0건 (시간대 정렬 시 100%)
<img src="assets/bench-browserscan.png" alt="Move BrowserScan Clean Fingerprint" width="100%" />

#### Rebrowser Bot Detector — 20/20 All Green (실제 AI 제어 상태)
<img src="assets/bench-rebrowser.png" alt="Move Rebrowser Bot Detector 20/20 All Green" width="100%" />

#### Sannysoft Bot Detector — 31/31 Passed
<img src="assets/bench-sannysoft.png" alt="Move Sannysoft Bot Detector 31/31 Passed" width="100%" />

</details>

### 속도 및 병렬 성능 (Move vs Playwright)

| 지표 | **Move v1.0.0** | **Playwright Chromium** | 비고 |
| :--- | :---: | :---: | :--- |
| 콜드 스타트 → AI 준비 완료 | **`763 ms`** | `2,120 ms` (최초 콜드 실행) | 상주 IPC로 브라우저 재기동 오버헤드 제거 |
| AI 작업 공간 생성 (`createTaskSpace`) | **`2 ms`** | — | 밀리초 단위 브라우저 내 작업 공간 격리 |
| 접근성 스냅샷 (`page.snapshot`) | **`7 ms`** 평균 (최소 `1 ms`) | — | `@N` 참조가 포함된 구조화 페이지 트리 반환 |
| 6단계 실무 워크플로우 (5회 중앙값) | **`740 ms`** (세션 내) / `955 ms` (CLI) | `907 ms` (단독 실행) | 대화상자 수신 및 AX 동기화 보호 포함 |
| 3개 환경 병렬 매트릭스 (`runMatrix`, c=3) | **`66 ms` 기동 · `3` 독립 프로세스 · `3/3` 고유 Canvas** | `1` 공유 프로세스 · `1/3` Canvas | 병렬 멀티 계정 운영 시 교차 오염 제로 |
| SDK 신뢰성 E2E 테스트 (5개 스위트) | **`97 / 97` 통과 (실패 0)** | — | 구 참조 차단·가림 검사·병렬성·제어 인계 검증 |

---

## 빠른 시작

**1. 다운로드 및 설치**: [Releases v1.0.0](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0)에서 `MoveSetup-v1.0.0-win-x64.exe`를 내려받아 설치합니다.

**2. AI Agent Skill 원클릭 설치** (Claude / Cursor / Codex / Antigravity 지원):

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
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 단일 설치 파일 및 SHA-256 체크섬 |

---

## 라이선스

이 저장소의 코드와 문서는 [MIT License](LICENSE)로 공개됩니다. 데스크톱 설치 프로그램은 [Releases](https://github.com/InferiorDuck/Move/releases)에서 내려받을 수 있습니다.
