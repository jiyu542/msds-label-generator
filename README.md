# ⚠️ MSDS 경고 라벨 생성기

화학물질명을 입력하면 **GHS 경고표지**를 자동으로 생성하는 웹앱입니다.

> **MSDS DB에 있는 물질** → 안전보건공단 공식 데이터 사용  
> **DB에 없는 물질** (상용제품명 등) → **AI(GPT)가 자동 작성**

---

## 📋 목차

1. [사전 준비물](#-사전-준비물)
2. [API 키 발급](#-api-키-발급)
3. [로컬에서 실행 (VSCode)](#-로컬에서-실행-vscode)
4. [Vercel 배포](#-vercel-배포)
5. [사용법](#-사용법)
6. [프로젝트 구조](#-프로젝트-구조)
7. [작동 원리](#-작동-원리)
8. [문제 해결](#-문제-해결)

---

## 🛠 사전 준비물

| 항목 | 설명 | 링크 |
|------|------|------|
| **Node.js** | v18 이상 | https://nodejs.org (LTS 다운로드) |
| **VSCode** | 코드 에디터 | https://code.visualstudio.com |
| **Git** | 버전 관리 | https://git-scm.com |
| **GitHub 계정** | 코드 저장 | https://github.com |
| **Vercel 계정** | 무료 배포 | https://vercel.com |

### Node.js 설치 확인

```bash
node -v    # v18.x.x 이상
npm -v     # 9.x.x 이상
```

---

## 🔑 API 키 발급

이 앱은 **2개의 API 키**를 사용합니다.

### 1. 공공데이터포털 MSDS API 키 (필수)

1. https://www.data.go.kr 회원가입 & 로그인
2. 검색창에 **"물질안전보건자료"** 검색
3. **"물질안전보건자료(MSDS) 정보"** 오픈API → **활용신청**
4. 활용목적 작성 후 신청 (보통 즉시~1시간 내 승인)
5. 마이페이지 → 인증키 발급현황 → **일반 인증키 (Encoding)** 복사

> ⚠️ 반드시 **Encoding** 키를 사용하세요 (Decoding 아님)

### 2. Anthropic (Claude) API 키 (선택 - AI 폴백용)

1. https://console.anthropic.com 회원가입 & 로그인
2. Settings → **API keys** → **Create Key**
3. 생성된 키 복사 (`sk-ant-...` 로 시작)

> 💡 Anthropic 키가 없어도 앱은 작동합니다.  
> 다만 MSDS DB에 없는 물질 검색 시 "검색 결과 없음"이 뜹니다.  
> Anthropic 키가 있으면 → Claude AI가 해당 물질의 경고표지를 자동 생성합니다.

> 💰 **비용**: Claude Sonnet 모델 사용으로 1회 검색당 약 **1~2원** (매우 저렴)

---

## 💻 로컬에서 실행 (VSCode)

### 1단계: 폴더 열기

1. zip 파일 압축 해제
2. VSCode → `파일` → `폴더 열기` → `msds-label-generator` 선택

### 2단계: 패키지 설치

VSCode 터미널 열기: `` Ctrl + ` ``

```bash
npm install
```

> `node_modules` 폴더가 생기면 성공 (1~2분 소요)

### 3단계: API 키 설정

```bash
# Windows (PowerShell)
copy .env.local.example .env.local

# Mac / Linux
cp .env.local.example .env.local
```

`.env.local` 파일을 열어서 키 입력:

```
MSDS_API_KEY=여기에_공공데이터포털_서비스키
ANTHROPIC_API_KEY=여기에_Anthropic_API키
```

> ⚠️ `.env.local` 파일은 GitHub에 올라가지 않습니다 (`.gitignore`에 포함)

### 4단계: 실행

```bash
npm run dev
```

```
▲ Next.js 14.x.x
- Local:    http://localhost:3000
```

### 5단계: 브라우저에서 확인

http://localhost:3000 접속!

---

## 🚀 Vercel 배포

### 1. GitHub에 올리기

GitHub에서 빈 저장소를 먼저 만든 뒤:

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/내아이디/msds-label-generator.git
git push -u origin main
```

### 2. Vercel에서 배포

1. https://vercel.com 로그인
2. **Add New Project** → GitHub 저장소 선택
3. **Environment Variables** 에서 2개 추가:

| Name | Value |
|------|-------|
| `MSDS_API_KEY` | 공공데이터포털 서비스키 |
| `ANTHROPIC_API_KEY` | Anthropic API 키 |

4. **Deploy** 클릭!

> 1~2분 후 URL이 생성됩니다.

### 이후 업데이트

```bash
git add .
git commit -m "update"
git push
```

→ Vercel이 자동 재배포합니다.

---

## 📱 사용법

### 기본 흐름

1. 화학물질명 또는 제품명 입력 (예: `메탄올`, `벤젠`, `아스트랄`, `락스`)
2. **라벨 생성** 클릭
3. MSDS DB 검색 → 있으면 공식 데이터 사용
4. 없으면 → AI가 해당 물질의 GHS 경고표지 자동 생성
5. HTML / PNG 저장 또는 인쇄

### AI 생성 라벨 구분

- AI가 생성한 라벨에는 상단에 **보라색 "AI 생성" 배너**가 표시됩니다
- 라벨 헤더에도 **AI 생성** 태그가 붙습니다
- ⚠️ AI 생성 정보는 **참고용**입니다. 실제 사용 시 반드시 공식 MSDS를 확인하세요.

### 저장 옵션

| 버튼 | 설명 |
|------|------|
| **HTML 저장** | 웹 파일로 저장 |
| **PNG 저장** | 고해상도 이미지 저장 |
| **인쇄** | 브라우저 인쇄 기능 |

---

## 📂 프로젝트 구조

```
msds-label-generator/
├── app/
│   ├── api/
│   │   ├── msds/
│   │   │   └── route.ts      ← KOSHA API 프록시 (CORS 해결)
│   │   └── ai/
│   │       └── route.ts      ← Anthropic Claude API 프록시 (AI 폴백)
│   ├── globals.css            ← 전체 스타일
│   ├── layout.tsx             ← HTML 레이아웃
│   └── page.tsx               ← 메인 페이지
├── public/
├── .env.local.example         ← 환경변수 템플릿
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚙ 작동 원리

```
사용자가 "아스트랄" 입력
        │
        ▼
  ┌─────────────────┐
  │  KOSHA MSDS API  │ ← 공식 DB 검색
  └────────┬────────┘
           │
     결과 있음?
    ┌──┴──┐
   YES    NO
    │      │
    ▼      ▼
  공식    ┌──────────────┐
  라벨    │  Anthropic   │ ← Claude AI가 GHS 정보 생성
  생성    │  Claude      │
          │  Sonnet      │
          └────┬─────────┘
               │
               ▼
          AI 기반 라벨 생성
          (⚠ 참고용 표시)
```

### CORS 해결 구조

```
브라우저 ──→ /api/msds (Vercel 서버) ──→ msds.kosha.or.kr
브라우저 ──→ /api/ai   (Vercel 서버) ──→ api.anthropic.com
```

브라우저에서 직접 외부 API를 호출하면 CORS 에러가 발생하므로,
Next.js API Route가 **서버 사이드 프록시** 역할을 합니다.

---

## ❓ 문제 해결

### "API 키가 설정되지 않았습니다"

- `.env.local` 파일에 키가 입력되어 있는지 확인
- Vercel: Settings → Environment Variables에서 설정 후 **Redeploy**

### "검색 결과가 없습니다" + AI 폴백도 안 됨

- `ANTHROPIC_API_KEY`가 `.env.local` 또는 Vercel 환경변수에 설정되어 있는지 확인
- Anthropic 계정에 크레딧이 있는지 확인 (https://console.anthropic.com/settings/billing)

### "AI 응답을 파싱할 수 없습니다"

- 네트워크 문제이거나 OpenAI 서버 일시 장애 → 다시 시도

### `npm install` 에서 에러

- Node.js v18 이상 확인: `node -v`
- 캐시 초기화: `npm cache clean --force && npm install`

### `npm run dev` 포트 충돌

```bash
npm run dev -- -p 3001
```

### Vercel 배포 후 500 에러

- Vercel 대시보드 → Logs에서 에러 확인
- 환경변수가 올바른지 확인 후 **Redeploy**

---

## 📄 라이센스

MIT License

## 🙏 데이터 출처

- [안전보건공단 MSDS](https://msds.kosha.or.kr)
- [공공데이터포털](https://www.data.go.kr)
- [Anthropic Claude API](https://console.anthropic.com) (AI 폴백)
