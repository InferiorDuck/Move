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
  <img alt="License" src="https://img.shields.io/badge/License-MIT-4F46E5?style=flat-square" />
  <img alt="Agent Ready" src="https://img.shields.io/badge/AI_Agent-Skill_Ready-2563EB?style=flat-square" />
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
| [`move-sdk/`](move-sdk) | TypeScript 제어 SDK (작업 공간, 병렬 매트릭스, 휴먼라이크 입력) |
| [`skills/move-browser/`](skills/move-browser) | 주요 AI 코딩 에이전트용 즉시 사용 가능한 Skill |
| [Releases `v1.0.0`](https://github.com/InferiorDuck/Move/releases/tag/v1.0.0) | Windows x64 단일 설치 파일 및 SHA-256 체크섬 |

---

## 라이선스

이 저장소의 SDK, Skill 및 문서는 [MIT License](LICENSE)로 공개됩니다. 클라이언트 설치 프로그램은 [Releases](https://github.com/InferiorDuck/Move/releases)를 통해 무료로 배포되며, 서드파티 라이선스 고지는 설치 디렉터리에 함께 포함됩니다.
