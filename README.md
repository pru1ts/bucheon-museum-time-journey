# 부천 타임라이드 (Bucheon Time Journey)
### 부천시립박물관 디지털 도슨트

## 1. 무엇인가

**부천 타임라이드**는 부천시립박물관의 역사 체험과 실제 전시 관람을 연결하는 웹 기반 디지털 도슨트 서비스입니다.

Three.js 기반 3D 타임라이드를 통해 가상 공간에서 역사 체험을 제공하고, QR 디지털 도슨트를 통해 실제 전시실의 위치와 유물 정보를 확인할 수 있도록 제작했습니다.

### 주요 대상 및 이용 환경
- **대상 사용자:** 부천시립박물관 방문객
- **이용 환경:** 웹 브라우저 기반 PC, 태블릿, 스마트폰
- **콘텐츠 위치:** 박물관 입구 및 전시실 안내 화면, 관람객 개인 스마트폰

### 주요 기능
1. **3D 타임라이드**
   - Three.js 및 WebGL 기반 3D 콘텐츠
   - 자동 진행 방식의 시간여행 체험
   - 좌우 방향 카메라 시점 조작
   - 체험 완료 이벤트와 디지털 도슨트 연동

2. **QR 디지털 도슨트**
   - QR 코드를 통한 전시실별 해설 접근
   - 전시실별 역사 및 유물 정보 제공
   - 한국어 및 영어 화면 지원
   - 전시실 위치 및 건물·층별 시설 정보 제공

3. **전시실 안내 및 3D 유물 뷰어**
   - 건물별 층별 시설 목록 제공
   - 전시실 위치 지도 및 확대·축소 기능
   - 3D 모델을 활용한 대표 유물 관람

### 서비스 및 저장소
- **서비스 URL:** https://bucheon-museum-time-journey-oznqq7jfc-pru1ts.vercel.app/
- **GitHub:** https://github.com/pru1ts/bucheon-museum-time-journey
- 시연 영상: [YouTube 시연 영상 보기]()
- **개발 브랜치:** `feature/graphics-upgrade-final`
- **시연 영상:** [2분 이내 영상 제작 후 링크 추가]

※ 현재 서비스 URL은 Vercel Preview 배포 주소입니다.

---

## 2. 어떻게 실행하는가

### 2-1. 필요한 환경

- Node.js
- npm
- 최신 웹 브라우저
- 인터넷 연결
- WebGL을 지원하는 그래픽 환경

QR 디지털 도슨트는 관람객의 스마트폰 브라우저에서 사용할 수 있습니다. QR 코드 스캔은 스마트폰의 기본 카메라 기능을 이용하며, 기본적인 서비스 이용에 별도의 웹캠은 필요하지 않습니다.

### 2-2. 로컬 실행 방법

GitHub 저장소에서 최종 개발 브랜치를 내려받습니다.

```bash
git clone -b feature/graphics-upgrade-final --single-branch https://github.com/pru1ts/bucheon-museum-time-journey.git

cd bucheon-museum-time-journey

npm install

npm run dev
```

### 2-3. 프로덕션 빌드 확인

```bash
npm run build
```

빌드가 성공하면 `.output` 디렉터리에 배포용 결과물이 생성됩니다.

### 2-4. 배포 환경

- 배포 플랫폼: Vercel
- 배포 방식: GitHub 브랜치 연동 Preview 배포
- 주요 브랜치: `feature/graphics-upgrade-final`

Google model-viewer와 Three.js 간 Peer Dependency 충돌을 우회하기 위해 Vercel의 Install Command에 다음 설정을 사용합니다.

```bash
npm install --legacy-peer-deps
```

### 2-5. 현장 설치 및 운영 환경

| 구분 | 권장 환경 |
|---|---|
| 3D 타임라이드 | 가로형 태블릿 또는 키오스크 |
| QR 디지털 도슨트 | 관람객 개인 스마트폰 |
| 화면 조작 | 터치 및 마우스 |
| 그래픽 환경 | WebGL 지원 브라우저 |
| 인터넷 | 온라인 연결 필요 |

본 서비스의 기본 타임라이드와 디지털 도슨트는 웹캠을 이용한 사용자 추적 기능에 의존하지 않습니다. 따라서 별도의 카메라 설치 위치나 조명 조건은 필요하지 않습니다.

실제 박물관 현장 설치 및 장시간 운영에 필요한 화면 크기와 기기 사양은 추가 검증이 필요합니다.

---

## 3. 어떻게 만들어졌는가

### 3-1. 주요 기술 및 라이브러리

| 구분 | 기술 |
|---|---|
| 프론트엔드 | React 19 |
| 웹 프레임워크 | TanStack Start / Router |
| 개발 및 빌드 | Vite |
| 3D 그래픽스 | Three.js |
| React 3D 통합 | React Three Fiber |
| 3D 모델 뷰어 | Google model-viewer |
| 3D 모델 로딩 | GLTFLoader |
| 스타일링 | CSS / Tailwind CSS |
| 배포 | Vercel |
| 버전 관리 | GitHub |

※ 세부 라이브러리 버전은 `package.json` 및 `package-lock.json`을 기준으로 확인할 수 있습니다.

### 3-2. 주요 폴더 및 파일 구조

```text
bucheon-museum-time-journey/
│
├── public/
│   └── models/
│       └── 3D 모델 및 정적 리소스
│
├── src/
│   │
│   ├── data/
│   │   └── museum.ts
│   │
│   ├── components/
│   │   ├── building/
│   │   │   └── BuildingPreview.tsx
│   │   │
│   │   └── docent/
│   │       └── FloorPlan.tsx
│   │
│   ├── routes/
│   │   └── docent.$spotId.tsx
│   │
│   └── ride-3d/
│       └── main.js
│
├── vercel.json
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

### 주요 파일의 역할

| 파일 | 역할 |
|---|---|
| `src/data/museum.ts` | 박물관 및 전시실 데이터 관리 |
| `BuildingPreview.tsx` | 건물별 층 및 시설 목록 시각화 |
| `FloorPlan.tsx` | 전시실 위치 지도 표시 |
| `docent.$spotId.tsx` | QR 디지털 도슨트 화면 구성 |
| `src/ride-3d/main.js` | Three.js 기반 3D 타임라이드 실행 |
| `vercel.json` | Vercel 배포 환경의 이미지 경로 Rewrite 설정 |
| `vite.config.ts` | Vite 개발 및 SSR 빌드 설정 |

### 3-3. 3D 타임라이드 씬(Scene) 및 상태 전환 구조

React 웹 서비스와 독립적인 Three.js 모듈을 연결하여 3D 타임라이드를 실행합니다.

```text
[React 웹 서비스]
       │
       ▼
[GraphicsTimeRide]
       │
       ▼
[mountTimeRide()]
       │
       ▼
[Three.js / WebGL]
       │
       ▼
[3D 타임라이드 실행]
       │
       ├── 자동 장면 진행
       │
       └── 좌우 시점 조작
       │
       ▼
[ride-complete 이벤트]
       │
       ▼
[React onComplete]
       │
       ▼
[QR 디지털 도슨트 연결]
```

- React 컴포넌트에서 3D 모듈을 실행합니다.
- Three.js에서 3D 장면을 렌더링합니다.
- 타임라이드는 자동으로 진행되며 사용자는 좌우 시점을 조작할 수 있습니다.
- 체험 종료 시 `ride-complete` 이벤트를 발생시킵니다.
- React에서 완료 이벤트를 받아 QR 디지털 도슨트로 연결합니다.

### 3-4. QR 디지털 도슨트 데이터 흐름

박물관 정보는 `src/data/museum.ts`를 중심으로 관리합니다.

```text
[museum.ts]
     │
     ├── spots
     │     └── 전시실별 해설 및 유물 정보
     │
     └── facilityDirectory
           └── 건물별 층별 시설 정보
                  │
                  ▼
             [React 화면]
                  │
          ┌───────┴────────┐
          ▼                ▼
     전시실 목록        위치 및 지도
          │                │
          └───────┬────────┘
                  ▼
             QR 도슨트
```

### 3-5. 주요 데이터 구조

**전시실 데이터**
- `spots`: 전시실별 식별자, 이름, 해설 및 위치 정보
- `floor`: 전시실이 위치한 층 정보
- `museumStory`: 박물관 관련 이야기 및 콘텐츠

**시설 데이터**
- `facilityDirectory`: 건물별 시설 및 층 정보
- `building`: 건물 구분
- `floors`: 층별 공간 구분
- `rooms`: 각 층에 포함된 시설 정보

시설 정보는 건물 → 층 → 시설 순서로 계층화하여 관리합니다.

---

## 4. 무엇을 바꾸려면 어디를 고치는가

| 수정 목적 | 수정 위치 |
|---|---|
| 전시실 이름 및 해설 수정 | `src/data/museum.ts`의 `spots` |
| 새로운 전시실 추가 | `src/data/museum.ts`의 `spots` |
| 유물 정보 수정 | `src/data/museum.ts`의 유물 데이터 |
| 건물 및 층별 시설 수정 | `src/data/museum.ts`의 `facilityDirectory` |
| 전시실 지도 수정 | `src/components/docent/FloorPlan.tsx` |
| 층별 시설 목록 수정 | `src/components/building/BuildingPreview.tsx` |
| QR 도슨트 화면 수정 | `src/routes/docent.$spotId.tsx` |
| 3D 타임라이드 장면 및 동작 수정 | `src/ride-3d/main.js` |
| 배포 이미지 경로 수정 | `vercel.json` |
| 패키지 및 라이브러리 관리 | `package.json` |

---

## 5. 알려진 한계

현재 프로젝트는 웹 기반 디지털 도슨트와 3D 타임라이드 기능을 구현하고 Preview 배포까지 진행했으나, 다음과 같은 한계가 있습니다.

### 현재 한계
- 실제 박물관 관람객을 대상으로 한 사용성 테스트가 충분히 이루어지지 않았습니다.
- 박물관 현장에 키오스크를 설치한 상태에서의 장시간 운영 검증이 필요합니다.
- 다양한 스마트폰 및 브라우저 환경에서 WebGL 성능 차이가 발생할 수 있습니다.
- 실제 전시실 동선 및 위치 정보와 서비스 안내 내용의 지속적인 대조가 필요합니다.
- 전체 3D 체험 흐름에 대한 다양한 기기 환경에서의 반복 검증이 필요합니다.

### 향후 개선 방향
1. 실제 관람객을 대상으로 사용성 테스트 진행
2. 모바일 및 태블릿 환경에서의 반응형 UI 개선
3. 3D 렌더링 성능 및 메모리 관리 최적화
4. 실제 박물관 전시 동선과 안내 정보 정교화
5. 현장 운영 환경에서의 안정성 검증

---

## 6. 자료 출처 및 라이선스

프로젝트에서 활용한 이미지, 유물 자료, 3D 모델, 음원, 폰트 및 외부 라이브러리의 출처와 라이선스는 별도의 `CREDITS.md` 파일에 정리합니다.

- 외부 이미지 및 박물관 자료는 원본 출처와 이용 조건을 확인합니다.
- 3D 모델 및 외부 에셋은 제작자와 라이선스를 확인합니다.
- 오픈소스 라이브러리는 각 라이브러리의 공식 라이선스를 따릅니다.
- 사용 허가가 확인되지 않은 자료는 별도로 표시하고 확인합니다.

---

## 7. 팀과 기여

**프로젝트명:** 부천 타임라이드 – 디지털 도슨트

**팀명:** 컴퓨터그래픽스 7조

### 팀원별 담당 업무

| 팀원 | 담당 업무 |
|---|---|
| 황지원 | 디지털 도슨트 기획 및 제작(도슨트, 3D 유물 제작, 도자기 게임 제작), Lovable - cursor 연동, readme.md & credits.md 작성, 자료조사, PPT 제작 |
| 김유형 | 디지털 도슨트 기획 및 제작(어트랙션 초안 기반 후반부 전체 제작), 발표 |
| 홍채연 | 디지털 도슨트 기획 및 제작(어트랙션 기획 및 초안 제작), 발표 |

### 협업 및 개발 도구
- **Lovable:** 초기 웹 서비스 구성
- **Cursor:** 코드 수정, 기능 개선 및 서비스 통합
- **ChatGPT:** 기획 및 콘텐츠 구성 보조, 코드 분석 및 문서 작성 보조
- **GitHub:** 소스 코드 관리 및 협업
- **Vercel:** Preview 추가 코드 수정, 배포 및 웹 환경 검증

### 프로젝트 저장소

https://github.com/pru1ts/bucheon-museum-time-journey

### 서비스 접속

https://bucheon-museum-time-journey-oznqq7jfc-pru1ts.vercel.app/