# Bucheon Museum Time Journey

부천 박물관 디지털 도슨트 웹 서비스 초안을 만들어줘. 대학 수업 프로토타입이고, 모바일 우선(390px)이며 앱 설치 없이 브라우저에서 동작해야 해. 백엔드는 쓰지 말고 모든 박물관 데이터는 src/data/museum.ts 한 파일에서 읽어와.

[핵심 원칙]
- 어르신과 외국인도 쓰는 서비스: 버튼 높이 56px 이상, 본문 18px 이상, 글자보다 아이콘+음성 우선, 높은 대비.
- 아래 [박물관 데이터]에 없는 사실은 절대 지어내지 마. 이미지·영상·3D·도면·음성이 필요한 곳은 회색 박스에 "교체 예정" 라벨을 붙인 placeholder로 둬.
- 모든 화면에 한국어/English 토글. 영어 문구는 일단 간단한 번역으로 채워.
- 도슨트 캐릭터는 가상의 궁시장(원형 아바타 placeholder, 이름은 "도슨트")이고, 실존 인물을 닮게 만들지 마.

[화면 구조]
1. / (홈): 서비스 이름 "부천 타임라이드", 한 줄 소개, 큰 버튼 2개 — "시간여행 어트랙션 타기"(/ride), "QR 도슨트 체험하기"(/docent/exhibit). 아래에 방문 안내 카드(운영시간, 휴관일, 관람료, 주소, 문의).

2. /ride (태블릿·키오스크용, 가로 화면 우선):
   - 01 시작: 제목 "부천 타임라이드 — 과거와 현재가 만나는 시간여행", 1인칭 어트랙션 미리보기 placeholder, 큰 "시작하기" 버튼, 문구 "3~5분 · 버튼을 누르면 자동 시작".
   - 02+03 자동 이동과 시점 조작(한 화면에서 동시에): 와이드 파노라마 placeholder 위에서 장면이 자동으로 흘러가. 6컷, 컷당 약 35초, 진행바와 "컷 n/6", 하단 자막. 사용자는 좌/우 화살표 버튼으로 시점만 돌릴 수 있고(이동 불가, "이동은 자동" 문구), 음성 나레이션은 브라우저 speechSynthesis로 자막과 같은 문장을 읽어줘. 음소거 버튼 포함.
   - 04 완료: "시간여행 완료 — 이제 실제 전시실을 만나보세요. 가상 체험은 여기까지입니다." 안내문과 /docent/exhibit로 연결되는 QR, "QR 도슨트 시작" 버튼.

3. /docent/:spotId (모바일, QR로 진입, 하단에 5단계 진행 표시):
   - 01 시작: "전시실 QR 도슨트 — 원하는 전시 공간에서 바로 시작". 해설 난이도(어린이/일반/심화)와 언어(한국어/English)를 큰 버튼으로 선택, "시작하기".
   - 02 역사+유물 설명: 유물 이미지 placeholder, 도슨트 아바타와 말풍선 해설, "음성 듣기"(speechSynthesis)와 "유물 자세히" 버튼. 유물이 여러 개면 좌우로 넘기기.
   - 03 전시 공간 선택: 아이콘+이름 리스트(공간 4곳). 탭하면 해당 공간의 해설로 이동.
   - 04 실제 박물관 지도: 평면도 placeholder(SVG 블록 도식, 4개 공간 핀, "도면 교체 필요" 라벨), 현재 위치 핀 강조.
   - 05 길안내: 현재 위치에서 선택한 공간으로 가는 화살표 애니메이션, "길안내 시작" 버튼, "현장 동선 기준" 문구.

4. /feedback: 2문항(해설이 이해하기 쉬웠나요? 1~5점 / 조작이 쉬웠나요? 1~5점)과 한 줄 의견. 제출하면 localStorage에 저장하고 감사 화면. /ride 04와 /docent 05에서 링크.
5. /qr: 4개 공간의 QR 코드를 이름과 함께 인쇄용으로 나열(qrcode 라이브러리).
# 부천 타임라이드 – 디지털 도슨트

## 1. 프로젝트 소개

**부천 타임라이드**는 부천시립박물관의 역사 체험과 실제 전시 관람을 연결하는 웹 기반 디지털 도슨트 서비스입니다.

3D 타임라이드를 통해 가상 공간에서 역사 체험을 제공하고, QR 디지털 도슨트를 통해 실제 전시실의 정보와 유물 해설을 탐색할 수 있도록 구성했습니다.

- **대상 사용자:** 박물관 관람객
- **서비스 형태:** 웹 브라우저 기반 디지털 관람 서비스
- **주요 기능**
  - Three.js 기반 3D 타임라이드
  - QR 코드 기반 전시실 디지털 도슨트
  - 건물 및 층별 전시실 정보 안내
  - 전시실 위치 지도
  - 유물 3D 모델 뷰어

**서비스 및 저장소**
- 서비스 URL: https://bucheon-museum-time-journey-oznqq7jfc-pru1ts.vercel.app/
- GitHub: https://github.com/pru1ts/bucheon-museum-time-journey
- 시연 영상: [제작 후 링크 추가]

※ 현재 서비스 URL은 Vercel Preview 배포 주소입니다.

## 2. 실행 환경 및 설치 방법

### 필요한 환경
- Node.js 및 npm
- 최신 웹 브라우저
- 인터넷 연결
- WebGL을 지원하는 브라우저 환경

### 로컬 실행

최종 개발 브랜치를 기준으로 저장소를 내려받습니다.

```bash
git clone -b feature/graphics-upgrade-final --single-branch https://github.com/pru1ts/bucheon-museum-time-journey.git

cd bucheon-museum-time-journey

npm install --legacy-peer-deps

npm run dev
```

실행 후 터미널에 표시되는 로컬 주소로 접속합니다.

### 빌드 확인

```bash
npm run build
```

### 현장 운영 환경
- 3D 타임라이드: 가로형 태블릿 또는 키오스크 화면 권장
- QR 디지털 도슨트: 관람객 개인 스마트폰
- 입력 방식: 터치 및 마우스 조작
- 안정적인 인터넷 연결 및 WebGL 지원 환경 필요

※ 실제 박물관 현장 설치와 장시간 운영 검증은 추가 확인이 필요합니다.

## 3. 개발 기술 및 프로젝트 구조

### 사용 기술

| 구분 | 기술 |
|---|---|
| 프론트엔드 | React 19 |
| 웹 프레임워크 | TanStack Start / Router |
| 개발 및 빌드 | Vite |
| 3D 그래픽스 | Three.js |
| React 기반 3D | React Three Fiber |
| 3D 모델 뷰어 | Google model-viewer |
| 배포 | Vercel |
| 버전 관리 | GitHub |

정확한 패키지 버전은 `package.json`과 `package-lock.json`을 참고합니다.

### 주요 폴더 및 파일

```text
src/
├── data/
│   └── museum.ts
│
├── components/
│   ├── building/
│   │   └── BuildingPreview.tsx
│   │
│   └── docent/
│       └── FloorPlan.tsx
│
├── routes/
│   ├── docent.$spotId.tsx
│   └── ...
│
└── ride-3d/
    └── main.js
```

**주요 파일 역할**

- `museum.ts`: 전시실, 유물, 건물 및 층별 시설 데이터 관리
- `BuildingPreview.tsx`: 건물별 층 및 시설 목록 표시
- `FloorPlan.tsx`: 전시실 위치 지도 표시
- `docent.$spotId.tsx`: QR 도슨트 화면 및 단계별 콘텐츠 관리
- `ride-3d/main.js`: Three.js 기반 3D 타임라이드 실행 모듈

## 4. 3D 타임라이드 실행 구조

React 웹 서비스와 독립적인 Three.js 3D 모듈을 연결하여 실행합니다.

```text
React 웹 서비스
      ↓
GraphicsTimeRide
      ↓
mountTimeRide()
      ↓
Three.js / WebGL
      ↓
3D 타임라이드 실행
      ↓
ride-complete 이벤트
      ↓
React onComplete 처리
      ↓
QR 디지털 도슨트 연결
```

### 주요 그래픽스 구현

- Three.js 기반 3D 장면 및 오브젝트 구성
- 카메라 Y축 회전을 이용한 좌우 시점 조작
- WebGL 기반 브라우저 실시간 렌더링
- 타임라이드 완료 이벤트와 QR 도슨트 연동
- WebGL 실행 실패 시 2D 화면 대체
- 화면 종료 시 GPU 및 렌더링 관련 자원 정리

## 5. 데이터 흐름 및 화면 구성

### 박물관 데이터 관리

전시실 및 시설 정보는 `src/data/museum.ts`에서 관리합니다.

- `facilityDirectory`: 건물별 층 및 시설 정보
- `spots`: 전시실별 도슨트 콘텐츠와 위치 정보

시설 정보는 다음과 같은 계층 구조로 구성됩니다.

```text
박물관
 ├── 옹기관
 │    ├── 1층
 │    └── 2층
 │
 └── 통합관
      ├── 1층
      └── 2층
```

### 주요 서비스 경로

| 경로 | 기능 |
|---|---|
| `/` | 메인 화면 |
| `/ride` | 3D 타임라이드 |
| `/docent/hall` | QR 디지털 도슨트 |
| `/qr` | QR 코드 안내 |
| `/feedback` | 사용자 의견 수집 |

## 6. 기능 수정 방법

| 수정 목적 | 관련 파일 및 데이터 |
|---|---|
| 전시실 및 유물 정보 수정 | `src/data/museum.ts` |
| 건물 및 층별 시설 추가 | `facilityDirectory` |
| 전시실별 도슨트 정보 수정 | `spots` |
| 전시실 위치 지도 수정 | `src/components/docent/FloorPlan.tsx` |
| 층별 시설 목록 수정 | `src/components/building/BuildingPreview.tsx` |
| QR 도슨트 화면 수정 | `src/routes/docent.$spotId.tsx` |
| 3D 타임라이드 수정 | `src/ride-3d/main.js` |

### 시설 추가 예시

`facilityDirectory`에서 해당 건물과 층을 찾아 `rooms` 배열에 시설 정보를 추가합니다.

```typescript
{
  number: 11,
  name: {
    ko: '새 전시실',
    en: 'New Exhibition Gallery'
  }
}
```

실제 시설 번호와 위치는 박물관의 최신 시설 정보를 확인한 후 입력해야 합니다.

## 7. 알려진 한계

현재 프로젝트는 웹 기반 디지털 관람 서비스의 구현 및 배포를 완료했으나, 다음과 같은 추가 검증이 필요합니다.

- 실제 관람객 대상 사용성 테스트 결과 부족
- 실제 박물관 현장 설치 및 장시간 운영 검증 필요
- 모바일 기기 및 브라우저별 WebGL 성능 차이
- 전체 타임라이드 재생과 이벤트 연결에 대한 지속적인 검증
- 실제 전시실 위치 및 동선 정보의 현장 대조 필요

### 향후 개선 방향
- 실제 관람객 대상 사용성 테스트 진행
- 다양한 모바일 기기 및 브라우저 환경 최적화
- 실제 전시 동선 및 안내 정보 개선
- 3D 렌더링 성능 및 안정성 향상

## 8. 자료 출처 및 라이선스

프로젝트에 사용한 이미지, 3D 모델, 음원, 폰트 및 외부 라이브러리의 출처와 이용 조건은 `CREDITS.md`에 정리합니다.

기관 자료와 외부 저작물은 사용 권한 및 라이선스를 확인한 후 사용합니다.

## 9. 팀 및 기여

- **팀명:** 컴퓨터그래픽스 7조
- **프로젝트명:** 부천 타임라이드 – 디지털 도슨트
- **GitHub:** https://github.com/pru1ts/bucheon-museum-time-journey

### 팀원별 기여

- 황지원: 기획 및 제작, 자료조사 & ppt 제작
- 김유형: 기획 및 제작, 발표
- 홍채연: 기획 및 제작, 발표


### 개발 및 협업 도구
- ChatGPT: 프로젝트 기획 및 콘텐츠 구성 보조
- Lovable: 초기 웹 서비스 구성
- Cursor: 코드 수정, 기능 개선 및 통합
- GitHub: 소스 코드 버전 관리
- Vercel: Preview 배포 및 웹 환경 검증

※ 각 도구의 실제 사용 내역과 기여 범위는 팀원별로 구체화합니다.
[디자인]
- 차분한 한지 느낌: 바탕 #F6F2E9, 주색 깊은 청록 #1F4D47, 포인트 금색 #B08A4A, 글자 #1E2B28. 카드, 큰 버튼, 단순한 선 아이콘 중심. 이모지 금지.
- 재사용 컴포넌트로 분리: SpotCard, DocentBubble, ProgressBar, LangToggle.

[박물관 데이터]
- 이름: 부천활박물관 / 주소: 경기도 부천시 원미구 소사로 482 / 문의: 032-614-2678
- 운영: 화~일 09:30~18:00 (입장 마감 시간은 방문 전 확인), 월요일·법정공휴일 다음날·1월 1일·설날·추석 당일 휴관 / 관람료: 무료
- 공간 4곳:
  1) id exhibit, "전시실 — 활과 화살의 변천": 삼국시대부터 고려·조선시대까지 활과 화살의 변천을 보여준다. 유물 카드 3개:
     - 각궁: 물소뿔, 소 힘줄, 대나무, 뽕나무, 자작나무 껍질, 민어 부레풀 등으로 만든 활. 손이 1,000번 이상 가고 작업에 최소 약 2개월(준비 포함 약 1년)이 걸리며, 습도 때문에 12~3월에만 만들 수 있다.
     - 편전(애기살): 크기가 작아 애기살이라 불리며 통아에 넣어 쏜다. 복원한 편전은 최대 428m까지 날아갔다.
     - 명적: 소리가 나는 화살.
  2) id donation, "김장환 선생 기증 전시실": 김장환(1909~1984) 선생은 국가무형문화재 제47호 초대 궁시장으로 3대에 걸쳐 가업을 이었고 1977년 『한국의 궁시』를 펴냈다. 유품 240여 점이 부천시에 기증되었다. 김박영(1933~2011) 궁시장은 경북 예천 출신으로 부천에 정착해 경기 활의 전통을 이었고 명예관장을 지냈다.
  3) id demo, "시연 공간 — 활·화살 제작 시연": 활과 화살 제작 과정을 볼 수 있는 마루 공간이 있고, 궁시장 전수조교의 시연회가 열린다. 일정은 방문 전 확인.
  4) id range, "국궁장·활쏘기 체험장": 박물관에 국궁장이 붙어 있고 야외 활쏘기 체험학습장이 있다. 체험 운영 여부는 방문 전 확인.
- 어트랙션 6컷(자막 겸 나레이션):
  0 출발선(국궁장): "활시위가 당겨집니다. 지금부터 제가 화살이 되어 활의 길을 달려갑니다!"
  1 재료의 숲: "활 한 자루는 물소뿔, 소 힘줄, 대나무, 뽕나무 같은 재료를 겹쳐 만들어요."
  2 시간 터널: "삼국시대부터 고려, 조선까지 활과 화살은 이렇게 달라졌어요."
  3 편전: "애기살이라 불리는 편전은 통아에 넣어 쏘았고, 복원품은 428m까지 날아갔대요."
  4 사람의 길: "경북 예천에서 온 궁시장 김박영 선생이 부천에 자리 잡고 경기 활의 전통을 이었어요."
  5 과녁: "명중! 이제 박물관에서 진짜 활과 화살을 만나볼까요?"

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://bucheon-museum-time-journey.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/29ae4975-f2d8-4bd1-adf7-6c19cd19c3b1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
