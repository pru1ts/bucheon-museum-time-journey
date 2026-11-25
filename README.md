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
