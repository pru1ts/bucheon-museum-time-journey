// Single source of museum facts supplied for the classroom prototype.
import hallIntroductionAudio from '@/assets/audio/hall-introduction.wav.asset.json';
import porcelainIntroductionAudio from '@/assets/audio/porcelain-introduction.mp3.asset.json';
import onggiIntroductionAudio from '@/assets/audio/onggi-introduction.mp3.asset.json';
import stoneIntroductionAudio from '@/assets/audio/stone-introduction.mp3.asset.json';
import buildingReference from '@/assets/building/museum-annotated.png.asset.json';
import storyDonation from '@/assets/story/donation.png.asset.json';
import storyKiln from '@/assets/story/kiln.png.asset.json';
import storyTogether from '@/assets/story/together.png.asset.json';
import storySlide from '@/assets/story/slide.png.asset.json';
import storyAudioOne from '@/assets/audio/museum-story-1.mp3.asset.json';
import storyAudioTwo from '@/assets/audio/museum-story-2.mp3.asset.json';
import storyAudioThree from '@/assets/audio/museum-story-3.mp3.asset.json';
import storyVideoOne from '@/assets/story/video/museum-story-1.mp4.asset.json';
import storyVideoTwo from '@/assets/story/video/museum-story-2.mp4.asset.json';
import storyVideoThree from '@/assets/story/video/museum-story-3.mp4.asset.json';
import educationPhotoOne from '@/assets/education/gallery-01.asset.json';
import educationPhotoTwo from '@/assets/education/gallery-02.asset.json';
import educationPhotoThree from '@/assets/education/gallery-03.asset.json';
import educationPhotoFour from '@/assets/education/gallery-04.asset.json';
import educationIntroductionAudio from '@/assets/audio/education-introduction.mp3.asset.json';
import educationPlan from '@/assets/education/official-plan.asset.json';
import educationPlanDetail from '@/assets/education/plan-detail.asset.json';
import educationExhibitOne from '@/assets/education/exhibit-01.webp.asset.json';
import educationExhibitTwo from '@/assets/education/exhibit-02.webp.asset.json';
import educationExhibitThree from '@/assets/education/exhibit-03.webp.asset.json';
import educationExhibitFour from '@/assets/education/exhibit-04.webp.asset.json';
import educationExhibitFive from '@/assets/education/exhibit-05.webp.asset.json';
import educationExhibitSix from '@/assets/education/exhibit-06.webp.asset.json';
import educationExhibitSeven from '@/assets/education/exhibit-07.webp.asset.json';
import educationExhibitEight from '@/assets/education/exhibit-08.webp.asset.json';
import educationExhibitNine from '@/assets/education/exhibit-09.webp.asset.json';
import educationExhibitTen from '@/assets/education/exhibit-10.webp.asset.json';
import educationExhibitEleven from '@/assets/education/exhibit-11.webp.asset.json';
import { collectionImages } from './collectionImages';
export const buildingPreview = { image:buildingReference.url, alt:{ko:'사용자가 제공한 박물관 건물 구조 도면',en:'Museum building drawing supplied by the user'} };
export const facilitySource = 'https://www.bcmuseum.or.kr/ko/pages/facility';
export const facilityDirectory = [
 {building:'onggi', floors:[
  {floor:1,rooms:[{number:1,name:{ko:'부천향토역사관',en:'Bucheon Local History Gallery'}},{number:2,name:{ko:'매표소',en:'Ticket office'}},{number:3,name:{ko:'다목적실',en:'Multipurpose room'}},{number:4,name:{ko:'움찬배움터',en:'Umchan Learning Space'}}]},
  {floor:2,rooms:[{number:5,name:{ko:'기획전시실 1',en:'Special Exhibition Gallery 1'}},{number:6,name:{ko:'옹기 1전시실',en:'Onggi Gallery 1'}},{number:7,name:{ko:'옹기 2전시실',en:'Onggi Gallery 2'}}]}
 ]},
 {building:'integrated',floors:[
  {floor:1,rooms:[{number:1,name:{ko:'어울림강당',en:'Eoullim Auditorium'}},{number:2,name:{ko:'기획전시실 2',en:'Special Exhibition Gallery 2'}},{number:3,name:{ko:'도담도담 배움터',en:'Dodam Dodam Learning Space'}},{number:4,name:{ko:'라온휴게공간',en:'Raon Lounge'}},{number:5,name:{ko:'유아휴게실',en:'Infant lounge'}}]},
  {floor:2,rooms:[{number:6,name:{ko:'유럽자기 전시실',en:'European Porcelain Gallery'}},{number:7,name:{ko:'교육전시실',en:'Education Gallery'}},{number:8,name:{ko:'수석전시실',en:'Viewing Stone Gallery'}},{number:9,name:{ko:'가온누리배움터',en:'Gaonnuri Learning Space'}},{number:10,name:{ko:'사무실',en:'Office'}}]}
 ]}
] satisfies {building:'onggi'|'integrated';floors:{floor:number;rooms:{number:number;name:{ko:string;en:string}}[]}[]}[];
// Positions are approximate drawing anchors, not verified real-world room coordinates.
export const buildingMarkers: {kind:string;label:{ko:string;en:string};position:[number,number,number]}[] = [
 ...[1,2,3,4,5,6].map((n,i)=>({kind:'warm',label:{ko:String(n),en:String(n)},position:[[-4.6,-4.1,-3.6,.1,.4,-5.7][i]??0,1.6,[1.9,2,2.1,.9,.4,-.5][i]??0] as [number,number,number]})),
 ...[1,2,3,4,5,6,7].map((n,i)=>({kind:'blue',label:{ko:String(n),en:String(n)},position:[[4.3,5,6,1.8,4.2,6.3,2.6][i]??0,[2.1,2.1,2,1.2,3.4,2.7,1.5][i]??0,[-1.1,-1.5,-1.7,.9,-3.1,-3.4,.2][i]??0] as [number,number,number]})),
 {kind:'red',label:{ko:'9',en:'9'},position:[-1,2,-.3]},{kind:'red',label:{ko:'10',en:'10'},position:[.7,2.4,-1.5]},
 {kind:'warm',label:{ko:'7',en:'7'},position:[-3.1,2.1,-1.4]},
 {kind:'warm',label:{ko:'8',en:'8'},position:[-2.3,2.1,-1.5]},
 {kind:'red',label:{ko:'P',en:'P'},position:[3,3.2,-4]},
 {kind:'name',label:{ko:'통합관',en:'Integrated Building'},position:[-.5,.8,2.4]},
 {kind:'name',label:{ko:'옹기관',en:'Onggi Building'},position:[7,1.4,-1.4]},
 {kind:'here',label:{ko:'현위치',en:'You are here'},position:[3.7,2.2,-.6]},
 {kind:'toilet',label:{ko:'화장실',en:'Restroom'},position:[-2.3,2.6,-1]},
 {kind:'toilet',label:{ko:'화장실',en:'Restroom'},position:[3.3,2.9,-2]},
 {kind:'toilet',label:{ko:'화장실',en:'Restroom'},position:[3.4,1.1,1.8]},
 {kind:'lift',label:{ko:'엘리베이터',en:'Elevator'},position:[-1.8,2.3,-.1]},
 {kind:'lift',label:{ko:'엘리베이터',en:'Elevator'},position:[4,2.8,-2.1]},
 ];
export type Lang = 'ko' | 'en';
export type L10n = Record<Lang, string>;
// Summarized from the user-supplied museum history HTML; illustrations are conceptual, not archival records.
export const museumStory = {
 summary: {ko:'소중히 모은 물건을 나누는 마음에서 시작해, 여러 박물관이 한곳에 모였어요.',en:'It began with people sharing treasured collections. Later, several museums came together in one place.'},
 narration: { available: true, tracks: [storyAudioOne.url, storyAudioTwo.url, storyAudioThree.url] },
 videos: [storyVideoOne.url, storyVideoTwo.url, storyVideoThree.url],
 chapters: [
  {id:'donations',era:{ko:'2003–2004 · 기증과 시작',en:'2003–2004 · Sharing collections'},title:{ko:'소중한 물건을 함께 나눠요',en:'Treasures to share'},image:storyDonation.url,alt:{ko:'수집한 책과 찻잔, 수석을 아이들과 함께 살펴보며 기증하는 모습을 그린 설명 그림',en:'Conceptual illustration of a collector sharing books, porcelain and stones with children'},text:{ko:'오랫동안 모은 책, 예쁜 찻잔, 멋진 돌을 모두가 볼 수 있도록 나누었어요. 이런 기증이 교육·유럽자기·수석박물관의 바탕이 되었답니다.',en:'People shared books, pretty cups and beautiful stones they had collected for years. These donations helped the education, European porcelain and viewing stone museums begin.'},docent:{ko:'기증은 내가 아끼던 물건을 다른 사람들도 볼 수 있게 나누는 일이에요. 작은 나눔이 박물관의 시작이 되었지요!',en:'A donation means sharing something you treasure so others can enjoy it too. Sharing helped these museums begin!'}},
  {id:'onggi',era:{ko:'옛 점말 옹기가마터 · 2011',en:'Old Jeommal kiln site · 2011'},title:{ko:'옹기를 만들던 곳에 박물관이',en:'Where onggi stories live'},image:storyKiln.url,alt:{ko:'옛 옹기 제작 문화를 설명하는 가마와 항아리, 옹기 장인의 상상 그림',en:'Conceptual historical illustration of an onggi potter, jars and a kiln'},text:{ko:'여월동에는 옛 점말 옹기가마터와 관련된 이야기가 있어요. 2011년 문을 연 부천옹기박물관은 그곳의 옹기문화를 소개했어요.',en:'Yeowol-dong is connected to the old Jeommal onggi kiln site. Bucheon Onggi Museum opened in 2011 to introduce this pottery culture.'},docent:{ko:'옹기는 흙으로 빚어 가마에서 구운 그릇이에요. 지금 박물관이 있는 여월동에는 옹기를 만들던 옛 이야기가 남아 있어요.',en:'Onggi are pots shaped from clay and fired in a kiln. Yeowol-dong, where the museum stands today, has stories of this pottery-making past.'}},
  {id:'together',era:{ko:'2021년 3월 2일 · 정식 개관',en:'2 March 2021 · Official opening'},title:{ko:'여러 이야기가 한곳에 모였어요',en:'Many stories, one museum'},image:storyTogether.url,alt:{ko:'아이들이 책과 자기, 수석, 옹기를 한 공간에서 감상하는 설명 그림',en:'Conceptual illustration of children exploring books, porcelain, viewing stones and onggi together'},text:{ko:'여러 곳에 있던 박물관을 더 편하게 둘러볼 수 있도록 한곳에 모았어요. 2021년 3월 2일, 부천시립박물관이 정식으로 문을 열었답니다.',en:'Museums in different places came together so visitors could explore more easily. Bucheon City Museum officially opened on 2 March 2021.'},docent:{ko:'책도, 찻잔도, 돌도, 옹기도! 서로 다른 이야기가 한곳에 모였어요. 시민들의 나눔으로 시작된 박물관을 우리 함께 만나봐요.',en:'Books, cups, stones and onggi! Different stories came together in one place. Let’s discover a museum that grew from people sharing their treasures.'}}
 ],
 timeline:[
  {date:'2001',label:{ko:'박물관 설치·운영 조례 제정',en:'Museum establishment and operation ordinance adopted'}},
  {date:'2003',label:{ko:'교육박물관·유럽자기박물관 개관',en:'Education and European Porcelain Museums opened'}},
  {date:'2004',label:{ko:'수석박물관 개관',en:'Viewing Stone Museum opened'}},
  {date:'2011',label:{ko:'부천옹기박물관 개관',en:'Bucheon Onggi Museum opened'}},
  {date:'2019-03-26',label:{ko:'통합박물관 공사 시작',en:'Construction of the integrated museum began'}},
  {date:'2020-08',label:{ko:'통합박물관 건물 완성',en:'Integrated museum building completed'}},
  {date:'2020-12',label:{ko:'제1종 종합박물관 등록·시범운영',en:'Registered as a Class 1 comprehensive museum; trial operation'}},
  {date:'2021-03-02',label:{ko:'부천시립박물관 정식 개관',en:'Bucheon City Museum officially opened'}}
 ],
 donors:[
  {name:{ko:'민경남',en:'Min Gyeong-nam'},collection:{ko:'교육 자료 약 4,700점 제공',en:'Provided about 4,700 education materials'}},
  {name:{ko:'복전영자',en:'Bokjeon Yeongja'},collection:{ko:'유럽자기 876점 기증',en:'Donated 876 European porcelain pieces'}},
  {name:{ko:'정철환',en:'Jeong Cheol-hwan'},collection:{ko:'수석·관련 자료 약 2,200점 기증',en:'Donated about 2,200 viewing stones and related materials'}}
 ],
 background:{ko:'제조업 중심으로 성장한 부천은 문화시설과 축제를 늘려 갔어요. 1997년 부천국제판타스틱영화제가 시작되고, 다양한 주제의 박물관도 만들어졌어요. 여러 곳에 흩어진 박물관을 더 편하게 관람하고 운영하기 위해 기존 옹기박물관이 있던 여월동에 통합관을 지었어요.',en:'Bucheon grew as a manufacturing city and later expanded its cultural venues and festivals. The Bucheon International Fantastic Film Festival began in 1997, and museums on different themes followed. An integrated building was built in Yeowol-dong, beside the existing Onggi Museum, to make visits and operations easier.'},
 sources:[{name:{ko:'박물관 공식 연혁',en:'Official museum history'},url:'https://www.bcmuseum.or.kr/ko/pages/history'},{name:{ko:'박물관 소개',en:'About the museum'},url:'https://www.bcmuseum.or.kr/ko/pages/intro'}]
};
export type SpotId = 'hall' | 'edu' | 'onggi' | 'stone' | 'porcelain' | 'story';
export type BuildingId = 'onggi' | 'integrated';
export type Highlight = { id: number; name: L10n; era: L10n; size: string; desc: L10n };
export const collectionUrl = (id: number) => `https://www.bcmuseum.or.kr/ko/collection/${id}/view`;
export type Artifact = { id: string; name: L10n; details: L10n; room?: L10n };
export type Spot = { id: SpotId; name: L10n; short: L10n; building?: BuildingId; floor?: number; closed: boolean; lines: Record<Lang, string[]>; audio: { available: boolean; src?: string; cues: Record<Lang, number[]> }; summary?: L10n; vr?: string[]; highlights?: Highlight[]; artifacts: Artifact[]; pin: { x: number; y: number } };
export const museum = {
 serviceName: { ko: '부천 타임라이드', en: 'Bucheon TimeRide' },
 tagline: { ko: '시간여행을 떠나고, 전시실에서 부천의 이야기를 만나요.', en: 'Travel through time and meet the stories of Bucheon.' },
 name: { ko: '부천시립박물관', en: 'Bucheon City Museum' },
 address: { ko: '경기도 부천시 오정구 소사로 638', en: '638 Sosa-ro, Ojeong-gu, Bucheon-si, Gyeonggi-do' },
 contact: { ko: '교체 예정', en: 'To be replaced' },
 hours: { ko: '화~일 09:30~18:00 (입장 마감 17:00)', en: 'Tue–Sun 09:30–18:00 (last admission 17:00)' },
 closed: { ko: '월요일, 법정공휴일 다음날, 1월 1일, 설날·추석 당일', en: 'Mondays, the day after public holidays, Jan 1, Seollal and Chuseok days' },
 fee: { ko: '무료', en: 'Free' },
} satisfies Record<string, L10n>;
export const buildings: Record<BuildingId, L10n> = { onggi: { ko: '옹기관', en: 'Onggi Building' }, integrated: { ko: '통합관', en: 'Integrated Building' } };
export const spots: Spot[] = [
 { id:'hall', name:{ko:'부천향토역사관',en:'Bucheon Local History Gallery'},short:{ko:'향토역사',en:'Local History'},building:'onggi',floor:1,closed:false,lines:{ko:["부천의 오랜 역사와 문화적 발자취를 만나볼 수 있는 곳,", "부천시립박물관 옹기관 1층에 자리한 부천향토역사관입니다.", "이곳은 부천의 역사를 선사, 역사, 변화, 발전이라는 네 가지 주제로 소개하고 있습니다.", "먼저 선사시대 전시관입니다.", "고강동 청동기 시대 유적에서 발견된 반달돌칼과 가락바퀴,", "간돌검 등을 통해 부천에 살았던 선사시대 사람들의 생활 모습을 살펴볼 수 있습니다.", "다음은 조선시대 역사 전시관입니다.", "영조의 열 번째 딸인 화유옹주의 묘에서 출토된 유물을 통해", "조선 왕실의 문화와 당시 부천의 역사를 만나볼 수 있습니다.", "마지막은 부천의 변화와 발전을 보여주는 전시 공간입니다.", "옛 부천의 모습과 다양한 역사 자료를 통해", "작은 지역에서 오늘날의 문화도시로 성장하기까지의 과정을 살펴볼 수 있습니다.", "부천의 과거와 현재가 담긴 부천향토역사관에서", "그 특별한 역사의 흔적을 만나보세요."],en:["A place where you can discover Bucheon’s long history and cultural footprints:", "this is the Bucheon Local History Gallery, on the first floor of the Onggi Building at Bucheon City Museum.", "Here, Bucheon’s history is presented through four themes: prehistory, history, change, and development.", "First is the Prehistoric Gallery.", "Through semilunar stone knives, spindle whorls,", "and polished stone daggers found at the Bronze Age site in Gogang-dong, you can see how prehistoric people lived in Bucheon.", "Next is the Joseon Dynasty History Gallery.", "Through artifacts excavated from the tomb of Princess Hwayu, the tenth daughter of King Yeongjo,", "you can discover the culture of the Joseon royal family and the history of Bucheon at that time.", "Last is the exhibition space showing Bucheon’s change and development.", "Through images of old Bucheon and a variety of historical materials,", "you can trace how a small area grew into today’s cultural city.", "At the Bucheon Local History Gallery, where Bucheon’s past and present come together,", "discover those special traces of history."]},audio:{available:true,src:hallIntroductionAudio.url,cues:{ko:[0, 4.3, 9.76, 17.86, 20.5, 25.44, 31.52, 34.62, 38.88, 43.64, 47.92, 51.4, 57.1, 60.78],en:[0, 4.3, 9.76, 17.86, 20.5, 25.44, 31.52, 34.62, 38.88, 43.64, 47.92, 51.4, 57.1, 60.78]}},summary:{ko:'부천 고강동에서 출토된 선사유물들과 부천 작동에 있던 화유옹주(1740~1777년, 조선왕조 영조의 열 번째 딸) 묘에서 출토된 조선 후기 유물들을 통해 부천의 오랜 역사를 살펴볼 수 있습니다.',en:'See the long history of Bucheon through prehistoric artifacts excavated in Gogang-dong and late Joseon artifacts from the tomb of Princess Hwayu (1740–1777, tenth daughter of King Yeongjo) in Jak-dong.'},vr:['https://my.matterport.com/show/?m=9aTbyhPvvsB'],highlights:[{id:1760,name:{ko:"지방의회 원년 기념 부천시의회 전체 의원 명기 백자",en:"White porcelain inscribed with all members of the first Bucheon City Council"},era:{ko:"한국/광복이후(1991년)",en:"Korea / 1991"},size:"높이 34cm",desc:{ko:"1991년 지방의회 원년을 기념하여 송철흠 부천시의회 초대 의장이 제작한 백자로, 2025년 당선증·문서·사진·명패와 함께 기증되었습니다.",en:"Made in 1991 by Song Cheol-heum, first chair of the Bucheon City Council, to mark the first year of local councils; donated in 2025."}},{id:1759,name:{ko:"제2대 부천시의회 1주년 기념 전체 의원 명기 백자",en:"White porcelain marking the 1st anniversary of the 2nd Bucheon City Council"},era:{ko:"한국/광복이후(1996년)",en:"Korea / 1996"},size:"높이 54cm",desc:{ko:"1996년 제2대 부천시의회 발족 1주년을 기념하여 이해선 민선 1기 부천시장이 제작한 백자로, 2025년에 기증되었습니다.",en:"Made in 1996 by Lee Hae-seon, Bucheon’s first elected mayor, for the council’s first anniversary; donated in 2025."}}],artifacts:[{id:'hall_1',name:{ko:'고강동 출토 선사유물',en:'Prehistoric artifacts from Gogang-dong'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'hall_2',name:{ko:'화유옹주 묘 출토 조선 후기 유물',en:'Late Joseon artifacts from Princess Hwayu’s tomb'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}}],pin:{x:90,y:240}},
 { id:'edu',name:{ko:'교육전시실',en:'Education Gallery'},short:{ko:'교육',en:'Education'},building:'integrated',floor:2,closed:false,lines:{ko:['삼국시대부터 오늘날까지, 우리나라 교육은 어떻게 달라졌을까요?','이 전시실의 교육 자료는 민경남 선생이 평생 모아 부천시에 기증한 것이에요.'],en:['How has Korean education changed from the Three Kingdoms period to today?','Min Gyeong-nam collected these education materials throughout his life and donated them to Bucheon.']},audio:{available:false,cues:{ko:[],en:[]}},summary:{ko:'서당교육부터 민족교육을 거쳐 7차 교육과정까지 대한민국의 시대별 교육 변천사를 한 눈에 볼 수 있습니다.',en:'See how Korean education changed by era, from seodang schooling through national education to the 7th curriculum.'},vr:['https://my.matterport.com/show/?m=HsCkG1jEQ2D'],highlights:[{id:1751,name:{ko:"대한지지",en:"Daehan Jiji (Geography of Korea)"},era:{ko:"한국/대한제국",en:"Korea / Korean Empire"},size:"15.9×23cm",desc:{ko:"대한제국 시기에 간행된 지리 교과서로, 현채가 역집하여 1899년 초판이 발행되었습니다. 민경남 당시 부천교육박물관장이 2003년에 기증했습니다.",en:"A geography textbook of the Korean Empire, first published in 1899 (compiled by Hyeon Chae). Donated by Min Gyeong-nam in 2003."}},{id:1753,name:{ko:"중등 사회 생활과 우리나라(지리 부분)",en:"Middle-school social studies: Our Country (geography)"},era:{ko:"한국/해방 이후",en:"Korea / after 1945"},size:"14.9×20.8cm",desc:{ko:"1949년에 발간된 중등 지리 교과서로, 지리학자 노도양 교수가 저술했습니다. 표지와 내지에 ‘문교부검정필’ 표시가 있습니다.",en:"A 1949 middle-school geography textbook by geographer Prof. No Do-yang, stamped as approved by the Ministry of Education."}},{id:1060,name:{ko:"학교종",en:"School bell"},era:{ko:"한국/광복이후",en:"Korea / after 1945"},size:"24×24×24cm",desc:{ko:"과거 학교에서 사용하던 종입니다.",en:"A bell once used at schools."}}],artifacts:[{id:'edu_1',name:{ko:'삼국 조선의 교육',en:'Education in the Three Kingdoms and Joseon'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_2',name:{ko:'개화기 일제강점기의 교육',en:'Education in the Enlightenment and Japanese occupation eras'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_3',name:{ko:'미군정기 6.25 전란기의 교육',en:'Education under US military rule and the Korean War'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_4',name:{ko:'문방구',en:'Stationery shop'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_5',name:{ko:'시대별 공부방',en:'Study rooms by era'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_6',name:{ko:'1~7차 교육과정',en:'1st–7th national curricula'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_7',name:{ko:'부천교육의 역사 및 현황',en:'History and present of education in Bucheon'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_8',name:{ko:'성적표와 졸업',en:'Report cards and graduation'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_9',name:{ko:'교복입어보기 체험',en:'Try on school uniforms'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_10',name:{ko:'오늘은 운동회',en:'Sports day'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'edu_11',name:{ko:'추억의 교실',en:'Classroom of memories'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}}],pin:{x:340,y:100}},
 { id:'onggi',name:{ko:'옹기전시실',en:'Onggi Gallery'},short:{ko:'옹기',en:'Onggi'},building:'onggi',floor:2,closed:false,lines:{ko:["이곳은 부천시립박물관 옹기관 2층에 위치한 옹기전시실입니다.", "옹기전시실에서는 우리 조상들의 생활 속에 자리해 온", "옹기의 역사와 문화를 살펴볼 수 있습니다.", "옹기 1전시실에서는 부천 여월동 점말의 옹기 가마터 이야기와", "시대별 옹기, 그리고 옹기의 제작 과정을 만나볼 수 있습니다.", "이어지는 옹기 2전시실에서는 생활 속에서 사용된", "다양한 옹기와 지역별 옹기의 특징, 음식 발효에 담긴", "옹기의 과학을 알아볼 수 있습니다.", "소박한 그릇 속에 담긴 조상들의 지혜와", "부천의 역사적 이야기를 함께 느껴볼 수 있는 공간입니다."],en:["This is the Onggi Gallery, on the second floor of the Onggi Building at Bucheon City Museum.", "In the Onggi Gallery, you can explore the history and culture of onggi,", "which has long been part of our ancestors’ daily lives.", "In Onggi Gallery 1, you can discover the story of the onggi kiln site at Jeommal in Yeowol-dong, Bucheon,", "along with onggi from different eras and how onggi is made.", "In the next room, Onggi Gallery 2,", "you can learn about the many kinds of onggi used in daily life, the features of onggi from each region,", "and the science of onggi in fermenting food.", "It is a space where you can feel the wisdom of our ancestors held in these humble vessels,", "together with the historical stories of Bucheon."]},audio:{available:true,src:onggiIntroductionAudio.url,cues:{ko:[0, 5.6, 9.18, 12.76, 17.98, 22.88, 26.8, 31.34, 34.22, 37.16],en:[0, 5.6, 9.18, 12.76, 17.98, 22.88, 26.8, 31.34, 34.22, 37.16]}},summary:{ko:'부천 여월동의 옹기 가마터 유래와 시대별 옹기, 옹기의 제작과정, 쓰임과 지역에 따라 달라지는 옹기를 살펴보고 체험할 수 있습니다.',en:'Learn about the onggi kiln site in Yeowol-dong, onggi by era, how onggi is made, and how it differs by use and region, with hands-on activities.'},vr:['https://my.matterport.com/show/?m=ckQy8JMv3Xj', 'https://my.matterport.com/show/?m=TxszNY2dSqx'],highlights:[{id:1118,name:{ko:"십자가문 항아리",en:"Jar with cross pattern"},era:{ko:"대한민국/조선",en:"Korea / Joseon"},size:"58×58×91cm",desc:{ko:"부천의 ‘점말’은 병인박해를 피해 천주교인들이 모여 살며 옹기를 만들던 곳으로, 이 항아리도 그러한 역사 속에서 만들어졌습니다.",en:"Jeommal in Bucheon was where Catholics fleeing the 1866 persecution made onggi; this jar comes from that history."}},{id:1121,name:{ko:"전라도항아리",en:"Jeolla-do jar"},era:{ko:"대한민국/근대",en:"Korea / modern era"},size:"30×50cm",desc:{ko:"넓은 평야가 있는 전라도의 항아리는 다른 지방보다 크고 넉넉하며 둥근 모양이고, 뚜껑이 깊고 정확히 맞게 만들어졌습니다.",en:"Jars from Jeolla, a region of wide plains, are larger and rounder, with deep, tightly fitting lids."}},{id:1754,name:{ko:"약뇨병",en:"Medicinal urine bottle"},era:{ko:"한국/근대",en:"Korea / modern era"},size:"29.0cm",desc:{ko:"소변을 약용으로 발효·보관하기 위해 만든 근대기 옹기로, 입구가 좁고 목이 높으며 어깨 한쪽에 따르는 주구가 붙어 있습니다.",en:"A modern-era onggi for fermenting and storing urine as medicine, with a narrow mouth, tall neck and a spout."}},{id:1115,name:{ko:"연초항아리",en:"Tobacco jar"},era:{ko:"한국/근대",en:"Korea / modern era"},size:"42×42×75cm",desc:{ko:"옹기 생산과 사용이 활발했던 근대기에 만들어진 연초(담배) 저장용 항아리로, 2011년에 구입했습니다.",en:"A jar for storing tobacco, made in the modern era when onggi was widely used; acquired in 2011."}}],artifacts:[{id:'onggi1_1',name:{ko:'점말의 옹기',en:'Onggi of Jeommal'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기1전시실',en:'Onggi Gallery 1'}},{id:'onggi1_2',name:{ko:'시대별 옹기',en:'Onggi by era'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기1전시실',en:'Onggi Gallery 1'}},{id:'onggi1_3',name:{ko:'옹기의 종류',en:'Types of onggi'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기1전시실',en:'Onggi Gallery 1'}},{id:'onggi1_4',name:{ko:'옹기의 제작과정',en:'How onggi is made'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기1전시실',en:'Onggi Gallery 1'}},{id:'onggi1_5',name:{ko:'옹기토, 문양, 유약, 굽는온도',en:'Clay, patterns, glaze and firing temperature'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기1전시실',en:'Onggi Gallery 1'}},{id:'onggi2_1',name:{ko:'생활용품 옹기',en:'Everyday onggi'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기2전시실',en:'Onggi Gallery 2'}},{id:'onggi2_2',name:{ko:'지역별 옹기',en:'Onggi by region'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기2전시실',en:'Onggi Gallery 2'}},{id:'onggi2_3',name:{ko:'발효과학과 옹기',en:'Fermentation science and onggi'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기2전시실',en:'Onggi Gallery 2'}},{id:'onggi2_4',name:{ko:'체험공간',en:'Hands-on space'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'},room:{ko:'옹기2전시실',en:'Onggi Gallery 2'}}],pin:{x:90,y:100}},
 { id:'stone',name:{ko:'수석전시실',en:'Viewing Stone Gallery'},short:{ko:'수석',en:'Viewing Stones'},building:'integrated',floor:2,closed:false,lines:{ko:["이곳은 부천시립박물관 통합관 2층에 위치한 수석전시실입니다.", "수석전시실에서는 오랜 세월 자연이 만들어낸 다양한 수석의 아름다움을 감상할 수 있습니다.", "우리나라의 주요 수석 산지와 조선시대의 수석 문화를 살펴보고 산과 강, 동물과 사람 등 다양한 형상을 닮은 수석들을 만나볼 수 있습니다.", "또한 수석의 형태와 무늬에 따른 감상법을 통해 돌 하나하나에 담긴 자연의 아름다움과 예술적 가치를 발견할 수 있습니다.", "오랜 시간 자연이 빚어낸 작품을 통해 자연의 신비로움과 감상의 즐거움을 느낄 수 있는 공간입니다."],en:["This is the Viewing Stone Gallery, on the second floor of the Integrated Building at Bucheon City Museum.", "In the Viewing Stone Gallery, you can admire the beauty of a variety of viewing stones shaped by nature over many years.", "You can explore Korea’s major sources of viewing stones and the viewing-stone culture of the Joseon dynasty, and discover stones resembling mountains, rivers, animals, people, and other forms.", "By learning how to appreciate viewing stones according to their shapes and patterns, you can also discover the natural beauty and artistic value within each stone.", "Through works shaped by nature over a long time, this is a space where you can experience the wonder of nature and the joy of appreciating viewing stones."]},audio:{available:true,src:stoneIntroductionAudio.url,cues:{ko:[0, 5.662, 12.815, 24.161, 33.995],en:[0, 5.662, 12.815, 24.161, 33.995]}},summary:{ko:'억겁의 세월 속에서 대자연이 만들어낸 수석의 아름다움을 찾아 볼 수 있습니다.',en:'Discover the beauty of viewing stones shaped by nature over countless ages.'},vr:['https://my.matterport.com/show/?m=YGNH5XtWHNP'],highlights:[{id:606,name:{ko:"동굴형산수경석",en:"Cave-shaped landscape stone"},era:{ko:"한국",en:"Korea"},size:"20×12×17cm",desc:{ko:"산수경석은 자연 풍경의 요소가 작은 돌에 축소된 것으로, 이 돌은 관통된 부분이 동굴 모양을 띱니다.",en:"A landscape stone holds a scene of nature in miniature; this one has a hole shaped like a cave."}},{id:611,name:{ko:"도형산수경석",en:"Patterned landscape stone"},era:{ko:"한국",en:"Korea"},size:"19×10×14cm",desc:{ko:"산지가 영흥도로 추정되며, 검은색과 하얀색 줄의 대조가 매력적입니다.",en:"Thought to come from Yeongheungdo, with striking black and white bands."}},{id:613,name:{ko:"동물물형석",en:"Animal-shaped stone"},era:{ko:"한국",en:"Korea"},size:"22×20×7cm",desc:{ko:"물형석은 사람·새·짐승 등의 형상을 닮은 돌로, 이 돌은 강아지가 하늘을 올려다보는 모습입니다.",en:"A figure stone resembling a living form — here, a puppy looking up at the sky."}}],artifacts:[{id:'stone_1',name:{ko:'수석이란',en:'What is a viewing stone?'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_2',name:{ko:'우리나라 수석산지',en:'Viewing stone sites in Korea'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_3',name:{ko:'조선시대 수석문화',en:'Viewing stone culture in Joseon'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_4',name:{ko:'감상법에 따른 수석',en:'Stones by way of viewing'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_5',name:{ko:'자연을 담은 수석',en:'Stones that hold nature'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_6',name:{ko:'인터렉티브 존',en:'Interactive zone'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_7',name:{ko:'흥미로운 수석문화',en:'Fascinating stone culture'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_8',name:{ko:'수석의 미',en:'The beauty of viewing stones'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'stone_9',name:{ko:'대형 수석',en:'Large viewing stones'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}}],pin:{x:340,y:240}},
 { id:'porcelain',name:{ko:'유럽자기전시실',en:'European Porcelain Gallery'},short:{ko:'유럽자기',en:'Porcelain'},building:'integrated',floor:2,closed:false,lines:{ko:["이곳은 부천시립박물관 통합관 2층에 위치한 유럽자기전시실입니다.", "유럽자기전시실에서는 유럽 자기의 역사와 함께", "도자기에 담긴 유럽의 문화와 예술을 만나볼 수 있습니다.", "독일, 프랑스, 영국의 다양한 자기 작품을 비롯해", "섬세한 자기 인형과 크리스털 등을 감상할 수 있습니다.", "또한 유럽의 식탁 문화와 디너 서비스, 도자기 문양 등을 통해", "일상생활 속에 녹아 있는 유럽 자기의 예술적 가치를 살펴볼 수 있습니다.", "아름다운 색채와 정교한 장식 속에서", "유럽 도자기 문화의 매력을 느낄 수 있는 공간입니다."],en:["This is the European Porcelain Gallery, on the second floor of the Integrated Building at Bucheon City Museum.", "In the European Porcelain Gallery, along with the history of European porcelain,", "you can discover the culture and art of Europe held in its ceramics.", "You can admire a wide range of porcelain works from Germany, France, and England,", "as well as delicate porcelain figurines and crystal.", "Through European dining culture, dinner services, and porcelain patterns,", "you can also explore the artistic value of European porcelain woven into everyday life.", "Amid beautiful colors and intricate decoration,", "this is a space where you can feel the charm of European ceramic culture."]},audio:{available:true,src:porcelainIntroductionAudio.url,cues:{ko:[0, 5.82, 9.54, 14, 18.04, 22.16, 26.88, 32.24, 35.2],en:[0, 5.82, 9.54, 14, 18.04, 22.16, 26.88, 32.24, 35.2]}},summary:{ko:'유럽자기에 담긴 유럽문화와 예술에 대한 이해의 폭을 넓히고 국제적 감각과 안목을 키워주며 세계적으로 유명한 브랜드의 작품들을 만나볼 수 있습니다.',en:'Broaden your understanding of European culture and art through porcelain, and meet works from world-famous brands.'},vr:['https://my.matterport.com/show/?m=9tNpkxNdyTi'],highlights:[{id:1000,name:{ko:"마이센 마크가 있는 접시 액자",en:"Plaque of Meissen marks"},era:{ko:"독일/21C",en:"Germany / 21st c."},size:"52.5×52.5cm",desc:{ko:"서양 최초로 경질자기를 만든 독일 마이센의 역대 문양(초기 ‘AR’, 1723년 이후 쌍칼) 변천사를 한눈에 볼 수 있는 도자기 화판입니다.",en:"A porcelain plaque showing the history of Meissen marks, from early “AR” to the crossed swords used since 1723."}},{id:998,name:{ko:"바카라 크리스탈 촛대",en:"Baccarat crystal candlestick"},era:{ko:"프랑스/19C",en:"France / 19th c."},size:"16.5×58.5cm",desc:{ko:"바카라에서 만든 촛대로, 오팔린 유리로 물고기 형태의 기둥을 세우고 나뭇잎 문양과 크리스탈 장식을 달았습니다.",en:"A Baccarat candlestick with a fish-shaped opaline glass stem, leaf engraving and crystal drops."}},{id:995,name:{ko:"르그라 포도넝쿨 화병",en:"Legras grapevine vase"},era:{ko:"프랑스/19C",en:"France / 19th c."},size:"45.5cm",desc:{ko:"카메오 기법과 에나멜로 장식한 오팔린 유리 화병으로, 긴 목을 따라 포도넝쿨이 타고 오르듯 표현되었습니다.",en:"An enamelled opaline glass vase in cameo technique, with grapevines climbing its long neck."}},{id:993,name:{ko:"랄리크 와인색 장미 화병",en:"Lalique wine-red rose vase"},era:{ko:"프랑스/19C",en:"France / 19th c."},size:"15.8×26.5cm",desc:{ko:"르네 랄리크의 와인색 크리스탈 화병으로, 장미 문양과 샌드블라스트 기법의 표면이 특징입니다.",en:"A wine-red crystal vase by René Lalique with rose motifs and a sandblasted finish."}}],artifacts:[{id:'porcelain_1',name:{ko:'유럽 자기의 배경',en:'Background of European porcelain'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_2',name:{ko:'유럽 자기의 역사(연표)',en:'History of European porcelain (timeline)'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_3',name:{ko:'독일의 자기',en:'German porcelain'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_4',name:{ko:'프랑스의 자기',en:'French porcelain'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_5',name:{ko:'영국의 자기',en:'English porcelain'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_6',name:{ko:'자기 인형',en:'Porcelain figurines'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_7',name:{ko:'식탁문화체험',en:'Table culture experience'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_8',name:{ko:'디너서비스 체험',en:'Dinner service experience'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_9',name:{ko:'다이닝 룸',en:'Dining room'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_10',name:{ko:'크리스탈',en:'Crystal'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_11',name:{ko:'도자기 문양체험',en:'Porcelain pattern activity'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}},{id:'porcelain_12',name:{ko:'도자기 화판(액자)',en:'Porcelain plaques (frames)'},details:{ko:'코너 상세 해설·유물 사진 교체 예정',en:'Section details and artifact photos to be replaced'}}],pin:{x:340,y:170}},
 { id:'story',name:{ko:'박물관이 만들어진 이야기',en:'How the Museum Began'},short:{ko:'박물관 이야기',en:'Museum Story'},closed:false,summary:museumStory.summary,lines:{ko:museumStory.chapters.map(c=>c.docent.ko),en:museumStory.chapters.map(c=>c.docent.en)},audio:{available:false,cues:{ko:[],en:[]}},artifacts:[],pin:{x:0,y:0}}
];
export const getSpot = (id: string) => spots.find(s => s.id === id);
// Pixel anchors follow the official numbered education plan, not measured building coordinates.
export type EducationExhibit = { id:string; titleKo:string; titleEn:string; descriptionKo:string; descriptionEn:string; images:string[]; collectionItems:number[]; displayOrder:number; officialSource:string; position:null | {x:number;y:number}; plan?:number; referenceImages?:boolean };
export type EducationObject = { id:number; nameKo:string; nameEn:string; period:L10n; productionYear:string; dimensions:string; material:L10n; descriptionKo:string; descriptionEn:string; historicalBackground:L10n; donation:L10n; holding:L10n; images:string[]; exhibitionId:string; officialSource:string; modelSrc?:string };
// Optional GLB paths for education objects that have a supplied 3D model.
const educationObjectModels: Partial<Record<number, string>> = {
 1753: '/models/uri-nara.glb',
};
const educationSpot = getSpot('edu');
export const educationGallery = {
 narration:educationIntroductionAudio.url,
 title:{ko:'교육전시실',en:'Education Gallery'},
 description:educationSpot?.summary ?? {ko:'',en:''},
 location:{ko:'통합관 2층 · 교육전시실',en:'Integrated Building · 2F · Education Gallery'},
 theme:{ko:'서당교육부터 7차 교육과정까지, 시대별 교육의 변천',en:'Changes in education, from seodang schooling to the 7th curriculum'},
 images:[educationPhotoOne.url,educationPhotoTwo.url,educationPhotoThree.url,educationPhotoFour.url],
 planImage:educationPlan.url,
 planDetail:educationPlanDetail.url,
 planLabel:{ko:'교육전시실 공식 배치도',en:'Official Education Gallery floor plan'},
 planNotice:{ko:'교육전시실 · 통합관 2층',en:'Education Gallery · Integrated Building · 2F'},
 source:'https://www.bcmuseum.or.kr/ko/pages/exhi_permanent',
};
export const educationPlanAnchors = [[656,179],[603,109],[537,109],[401,138],[503,180],[554,206],[632,246],[634,286],[505,280],[305,252],[307,139]];
// Detailed descriptions supplied in the uploaded education exhibit document.
const educationExhibitDescriptions:Record<string,L10n> = {
  "edu_1": {
    "ko": "우리나라의 교육은 삼국시대부터 발전해 왔습니다. 고구려에는 태학, 신라에는 국학이 설립되었으며, 고려시대에는 국자감과 향교 등의 교육기관이 운영되었습니다.\n\n조선시대에는 성균관, 향교, 서원, 서당 등을 중심으로 교육이 이루어졌습니다. 전시에서는 《동몽선습》, 《소학》, 《대학》, 《중용》 등의 전통 교재와 과거시험 답안지, 김홍도의 풍속화 〈서당〉 등을 살펴볼 수 있습니다.",
    "en": "Education in Korea has developed since the Three Kingdoms period. Taehak was established in Goguryeo and Gukhak in Silla. During the Goryeo period, educational institutions such as Gukjagam and hyanggyo operated.\n\nDuring the Joseon period, education centered on Seonggyungwan, hyanggyo, seowon and seodang. The exhibit includes traditional textbooks such as Dongmong Seonseup, Sohak, Daehak and Jungyong, civil service examination answer sheets, and Kim Hong-do’s genre painting Seodang (Village School)."
  },
  "edu_2": {
    "ko": "개항 이후 우리나라에는 새로운 교육제도와 근대식 학교가 등장했습니다. 원산학사와 육영공원 등의 학교가 설립되었으며, 국어와 외국어, 역사, 지리, 수학, 과학 등 다양한 과목을 가르쳤습니다.\n\n일제강점기에는 조선교육령이 시행되면서 우리나라의 교육제도와 학교생활에도 큰 변화가 일어났습니다. 전시에서는 《동국사략》, 《대한신지지》, 《보통학교 학도용 조선어독본》 등의 교과서와 일제강점기의 교육 관련 자료를 확인할 수 있습니다.",
    "en": "After Korea opened its ports, new education systems and modern schools appeared. Schools such as Wonsan Haksa and Yugeong Gongwon were established, teaching Korean, foreign languages, history, geography, mathematics, science and other subjects.\n\nDuring the Japanese occupation, the Joseon Education Ordinances brought major changes to Korea’s education system and school life. The exhibit includes textbooks such as Dongguk Saryak, Daehan Sinjiji and the Korean Language Reader for Common School Students, along with education-related materials from this period."
  },
  "edu_3": {
    "ko": "1945년 광복 이후 우리나라는 새로운 교육제도를 마련하기 시작했습니다. 그러나 1950년 한국전쟁이 발발하면서 학교와 교육시설은 큰 어려움을 겪었습니다.\n\n전쟁 중에는 천막과 노천교실, 임시 교실 등에서 수업이 이루어졌으며, 학생들에게 임시교과서가 보급되기도 했습니다. 전시에서는 전쟁 당시의 학교생활을 담은 사진과 1952년 발행된 전시 학생증, 임시교과서 등을 살펴볼 수 있습니다.",
    "en": "After liberation in 1945, Korea began developing a new education system. However, the outbreak of the Korean War in 1950 caused great hardship for schools and educational facilities.\n\nDuring the war, lessons took place in tents, open-air classrooms and temporary classrooms, and emergency textbooks were distributed to students. The exhibit includes photographs of school life during the war, a wartime student identification card issued in 1952, and emergency textbooks."
  },
  "edu_4": {
    "ko": "문방구는 과거 학생들이 학용품을 구입하던 익숙한 공간이었습니다.\n\n전시에서는 옛날 문방구의 모습을 재현한 공간을 만나볼 수 있습니다. 과거 학생들이 이용했던 문방구의 진열과 학용품을 통해 당시의 학교생활과 일상적인 모습을 살펴볼 수 있습니다.",
    "en": "Stationery shops were familiar places where students bought their school supplies.\n\nThe exhibit recreates an old stationery shop. Its displays and school supplies offer a glimpse of students’ school life and everyday experiences in the past."
  },
  "edu_5": {
    "ko": "시대가 변화하면서 학생들이 공부하는 공간과 학습환경도 달라졌습니다.\n\n1970년대 공부방에는 앉은뱅이책상과 사과 궤짝, 등잔불이 등장합니다. 1980년대에는 스탠드 조명과 벽지, 장판이 있는 공부방으로 변화했으며, 1990년대에는 침대와 책상, 연예인 포스터 등이 있는 개인적인 공부 공간이 나타납니다.\n\n시대별 공부방을 비교하며 당시 학생들의 생활환경을 살펴볼 수 있습니다.",
    "en": "Students’ study spaces and learning environments changed over time.\n\nStudy rooms from the 1970s feature low desks, apple crates and oil lamps. In the 1980s, rooms changed to include desk lamps, wallpaper and floor coverings. By the 1990s, beds, desks and celebrity posters appeared in more personal study spaces.\n\nComparing these study rooms offers a glimpse of students’ living environments in each era."
  },
  "edu_6": {
    "ko": "우리나라의 교육과정은 1954년 제1차 교육과정을 시작으로 여러 차례 개정되어 왔습니다.\n\n전시에서는 제1차부터 제7차 교육과정에 이르기까지 시대별 교과서의 변천사를 살펴볼 수 있습니다. 국어, 수학, 사회, 과학 등 다양한 과목의 교과서를 통해 시대에 따라 달라진 교육 내용과 교과서의 모습을 확인할 수 있습니다.",
    "en": "Korea’s national curriculum has been revised several times since the first curriculum was introduced in 1954.\n\nThe exhibit traces changes in textbooks from the first through the seventh national curricula. Textbooks for Korean, mathematics, social studies, science and other subjects show how educational content and textbook design changed over time."
  },
  "edu_7": {
    "ko": "부천의 교육은 지역의 성장과 함께 발전해 왔습니다.\n\n1924년 소사북보통학교(현 부천북초등학교), 1932년 오정공립보통학교(현 오정초등학교), 1949년 약대공립국민학교(현 약대초등학교) 등이 설립되었습니다.\n\n전시에서는 부천 지역 학교의 설립과 발전 과정, 학교 교지와 지역 관련 교과서 등을 살펴볼 수 있습니다. 또한 부천교육 발전에 기여한 몽당 한항길 선생과 신성우 신부에 관한 자료도 소개하고 있습니다.",
    "en": "Education in Bucheon developed alongside the growth of the region.\n\nSchools established here include Sosa Buk Common School in 1924 (now Bucheon Buk Elementary School), Ojeong Public Common School in 1932 (now Ojeong Elementary School), and Yakdae Public Elementary School in 1949 (now Yakdae Elementary School).\n\nThe exhibit explores the founding and development of local schools through school magazines and textbooks related to the region. It also introduces materials about Han Hang-gil, known by the pen name Mongdang, and Father Sin Seong-u, who contributed to the development of education in Bucheon."
  },
  "edu_8": {
    "ko": "성적표와 상장, 졸업장은 과거 학생들의 학교생활과 학업 기록을 보여주는 자료입니다.\n\n전시에서는 1942년 소사북공립국민학교 성적표와 1949년 성적통지표, 1950년 개근상장, 1957년 소사중학교 졸업장 등을 살펴볼 수 있습니다.\n\n또한 1966년 부천군 계수국민학교와 1971년 오정중학교 등의 졸업앨범을 통해 당시의 학교생활과 졸업 문화를 확인할 수 있습니다.",
    "en": "Report cards, award certificates and diplomas record students’ school life and academic achievements in the past.\n\nThe exhibit includes a 1942 report card from Sosa Buk Public Elementary School, a 1949 report card, a 1950 perfect attendance award, and a 1957 diploma from Sosa Middle School.\n\nGraduation albums from schools such as Gyesu Elementary School in Bucheon County in 1966 and Ojeong Middle School in 1971 also offer a glimpse of school life and graduation traditions at the time."
  },
  "edu_9": {
    "ko": "과거 학생들이 착용했던 교복을 경험할 수 있는 체험 공간입니다.\n\n전시에서는 약 50년 전 중학생들이 입었던 교복을 소개하고 있으며, 교복 입어보기 가상체험을 통해 과거의 교복 스타일을 경험할 수 있습니다.",
    "en": "This hands-on space lets visitors experience school uniforms worn by students in the past.\n\nThe exhibit introduces uniforms worn by middle-school students about 50 years ago. A virtual uniform try-on experience allows visitors to explore these past styles."
  },
  "edu_10": {
    "ko": "교육전시실의 열 번째 전시 코너입니다.\n\n현재 확인 가능한 공식 홈페이지와 공개된 현장 자료에서는 이 코너의 구체적인 전시물 및 체험 방식에 대한 상세 설명을 확인하지 못했습니다.",
    "en": "This is the tenth exhibit corner in the Education Gallery.\n\nDetailed information about its specific exhibits and activities could not be confirmed from the currently available official website and publicly shared on-site materials."
  },
  "edu_11": {
    "ko": "과거 국민학교 교실의 모습을 재현한 공간입니다.\n\n전시에서는 낡은 나무 책상과 걸상, 칠판, 빛바랜 태극기, 교실 중앙의 난로와 그 위에 올려놓은 도시락 등을 만나볼 수 있습니다.\n\n또한 학교 종과 악보 등을 통해 과거의 교실 풍경을 살펴볼 수 있습니다.",
    "en": "This space recreates an elementary-school classroom from the past.\n\nThe exhibit features worn wooden desks and chairs, a blackboard, a faded Korean national flag, and a stove in the center of the classroom with lunch boxes placed on top.\n\nA school bell and sheet music also offer a glimpse of the classroom atmosphere in earlier times."
  }
};
// Uploaded collage panels follow the user's 1–11 exhibit numbering; badges are removed from the media.
const educationExhibitPhotos:Record<string,string> = {
 edu_1:educationExhibitOne.url, edu_2:educationExhibitTwo.url, edu_3:educationExhibitThree.url,
 edu_4:educationExhibitFour.url, edu_5:educationExhibitFive.url, edu_6:educationExhibitSix.url,
 edu_7:educationExhibitSeven.url, edu_8:educationExhibitEight.url, edu_9:educationExhibitNine.url,
 edu_10:educationExhibitTen.url, edu_11:educationExhibitEleven.url,
};
export const educationExhibits:EducationExhibit[] = (educationSpot?.artifacts ?? []).map((a,i)=>{const anchor=educationPlanAnchors[i];const photo=educationExhibitPhotos[a.id];return {id:a.id,titleKo:a.name.ko,titleEn:a.name.en,descriptionKo:educationExhibitDescriptions[a.id]?.ko??'',descriptionEn:educationExhibitDescriptions[a.id]?.en??'',images:photo?[photo]:[],collectionItems:[],displayOrder:i+1,officialSource:educationGallery.source,position:anchor?{x:((anchor[0]??220)-220)/480*100,y:((anchor[1]??60)-60)/270*100}:null};});
const educationObjectFacts:Record<number, {year:string;material:L10n; background:L10n;donation:L10n}> = {
 1751:{year:'1899',material:{ko:'지류',en:'Paper'},background:{ko:'전통적인 지리지에서 학생 교육을 위한 근대 지리 교과서로 전환되는 과정을 보여줍니다. 국한문 혼용체로 서술되었으며, 학부편집국이 간행한 대한전도가 수록되어 있습니다.',en:'It shows the transition from traditional geographical records to modern geography textbooks for students. Written in mixed Korean and Chinese characters, it includes the Daehan Jeondo map issued by the Ministry of Education’s editorial bureau.'},donation:{ko:'민경남 · 2003년 4월 29일 기증',en:'Donated by Min Gyeong-nam on 29 April 2003'}},
 1753:{year:'1949',material:{ko:'지류',en:'Paper'},background:{ko:'1946년부터 제1차 교육과정이 제정·공포되기 전인 1954년까지는 교수요목기입니다. 이 책은 당시 국내 학자와 교육자가 저술한 중등 교과서 중 하나입니다.',en:'The syllabus period lasted from 1946 until the first national curriculum was established and promulgated in 1954. This is one of the secondary-school textbooks written by Korean scholars and educators during that period.'},donation:{ko:'민경남 · 2003년 부천시에 일괄 기증',en:'Part of Min Gyeong-nam’s collection donated to Bucheon in 2003'}},
};
export const educationObjects:EducationObject[] = (educationSpot?.highlights ?? []).map(h=>{const f=educationObjectFacts[h.id];const modelSrc=educationObjectModels[h.id];return {id:h.id,nameKo:h.name.ko,nameEn:h.name.en,period:h.era,productionYear:f?.year??'',dimensions:h.size,material:f?.material??{ko:'',en:''},descriptionKo:h.desc.ko,descriptionEn:h.desc.en,historicalBackground:f?.background??{ko:'',en:''},donation:f?.donation??{ko:'',en:''},holding:museum.name,images:collectionImages[h.id]?[collectionImages[h.id]??'']:[],exhibitionId:'',officialSource:collectionUrl(h.id),...(modelSrc?{modelSrc}:{})};});
export const getEducationExhibit=(id:string)=>educationExhibits.find(e=>e.id===id);
export const getEducationObject=(id:string|number)=>educationObjects.find(o=>String(o.id)===String(id));
export const audioPath = (id: string, lang: Lang) => `/audio/${id}_${lang}.mp3`;
export const IDLE_SECONDS = 60;
export const IDLE_COUNTDOWN_SECONDS = 10;
export const CAPTION_CHARACTERS_PER_SECOND = 6;
export const captionDuration = (line: string) => Math.max(1, Array.from(line).length / CAPTION_CHARACTERS_PER_SECOND);
export function directionLines(here: Spot, target: Spot, lang: Lang): string[] {
 if (!target.building) return [lang === 'ko' ? '박물관 이야기는 해설 화면에서 만나요.' : 'Read the museum story on the guide screen.'];
 if (!here.building) return [lang === 'ko' ? '실제 현재 위치를 선택해 주세요.' : 'Select your physical starting gallery.'];
 if(here.id === target.id) return [lang === 'ko' ? '이미 이 전시실에 있어요.' : 'You are already in this gallery.'];
 const lines: string[] = [];
 if(here.building !== target.building) {
  if(here.floor !== 1) lines.push(lang === 'ko' ? `${buildings[here.building].ko} 1층으로 엘리베이터 또는 계단을 이용하세요.` : `Take the elevator or stairs to floor 1 of the ${buildings[here.building].en}.`);
  lines.push(lang === 'ko' ? `야외로 이동해 ${buildings[target.building].ko}으로 가세요.` : `Go outdoors to the ${buildings[target.building].en}.`);
  if(target.floor !== 1) lines.push(lang === 'ko' ? `${target.floor}층으로 엘리베이터 또는 계단을 이용하세요.` : `Take the elevator or stairs to floor ${target.floor}.`);
 } else if(here.floor !== target.floor) lines.push(lang === 'ko' ? `${target.floor}층으로 엘리베이터 또는 계단을 이용하세요.` : `Take the elevator or stairs to floor ${target.floor}.`);
 lines.push(lang === 'ko' ? `${target.name.ko}으로 이동하세요.` : `Go to the ${target.name.en}.`);
 return lines;
}
// Official representative photos from bcmuseum.or.kr (exhi_permanent; story uses intro?tab=tab1 building image).
const BCM_IMG='https://www.bcmuseum.or.kr/common/images/person/bg/';
export const spotPhotos: Record<SpotId,string> = { hall:BCM_IMG+'exhibition/bg_1_3_03.jpg', edu:BCM_IMG+'exhibition/bg_1_5_01.jpg', onggi:BCM_IMG+'exhibition/bg_1_1_01_new.jpg', stone:BCM_IMG+'exhibition/bg_1_6_01.jpg', porcelain:BCM_IMG+'exhibition/bg_1_4_01.jpg', story:storySlide.url };

// Onggi reuses confirmed gallery/collection facts; no invented corner photos or coordinates.
const onggiSpot = getSpot('onggi');
const ONGGI_IMG=BCM_IMG+'exhibition/';
// Pixel anchors on the official 945x532 plans; descriptions are only the supplied corner topics.
const onggiCorners:Record<string,{plan:number;at:[number,number];ko:string;en:string}>={
 onggi1_1:{plan:0,at:[291,173],ko:'부천 여월동의 옛 옹기 마을 점말의 역사를 소개합니다.\n\n조선 후기 옹기 생산과 마을의 생활문화, 부천의 지역적 역사와 옹기의 관계를 살펴봅니다.',en:'Introduces the history of Jeommal, the old onggi village in Yeowol-dong, Bucheon.\n\nExplore late Joseon onggi production, village life and culture, and the link between Bucheon’s local history and onggi.'},
 onggi1_2:{plan:0,at:[173,178],ko:'시대에 따른 옹기의 변화를 보여줍니다.\n\n옹기의 형태와 제작 방식이 어떻게 달라졌는지 살펴봅니다.',en:'Shows how onggi changed over time.\n\nSee how the forms and making methods of onggi changed.'},
 onggi1_3:{plan:0,at:[237,124],ko:'다양한 옹기의 형태를 소개합니다.\n\n형태와 쓰임에 따라 옹기를 분류해 살펴봅니다.',en:'Presents the many forms of onggi.\n\nOnggi are classified by form and use.'},
 onggi1_4:{plan:0,at:[337,86],ko:'옹기 제작에 사용되는 흙을 소개합니다.\n\n옹기를 빚고 완성하는 전통 제작 과정을 살펴봅니다.',en:'Introduces the clay used to make onggi.\n\nFollow the traditional process of shaping and finishing onggi.'},
 onggi1_5:{plan:0,at:[350,167],ko:'옹기토의 특징과 옹기의 문양·장식을 소개합니다.\n\n유약의 역할, 가마의 소성 온도와 옹기의 특징을 살펴봅니다.',en:'Introduces the qualities of onggi clay and onggi patterns and decoration.\n\nLearn the role of glaze, kiln firing temperatures and how they shape onggi.'},
 onggi2_1:{plan:1,at:[600,307],ko:'일상생활에서 사용된 다양한 옹기를 소개합니다.\n\n용도에 따른 형태와 특징을 살펴봅니다.',en:'Presents the many onggi used in daily life.\n\nSee how form and features follow each use.'},
 onggi2_2:{plan:1,at:[734,304],ko:'우리나라 각 지역의 옹기 형태를 소개합니다.\n\n지역별 옹기의 차이와 특징을 살펴봅니다.',en:'Presents onggi forms from regions across Korea.\n\nCompare regional differences and features.'},
 onggi2_3:{plan:1,at:[829,271],ko:'옹기와 발효식품의 관계를 소개합니다.\n\n전통 발효식품의 보관과 숙성, 옹기의 과학적 특성을 살펴봅니다.',en:'Explains the relationship between onggi and fermented foods.\n\nLearn about storing and aging traditional fermented foods and the scientific properties of onggi.'},
 onggi2_4:{plan:1,at:[729,208],ko:'옹기와 관련된 체험 요소를 만날 수 있는 공간입니다.\n\n관람객이 직접 참여하는 콘텐츠로 구성되어 있습니다.',en:'A space with hands-on onggi activities.\n\nIt features content visitors can take part in.'},
};
export const onggiGallery = {
 narration:onggiIntroductionAudio.url,
 title:onggiSpot?.name??{ko:'옹기전시실',en:'Onggi Gallery'},
 description:onggiSpot?.summary??{ko:'',en:''},
 location:{ko:'옹기관 2층 · 옹기 1·2전시실',en:'Onggi Building · 2F · Onggi Galleries 1 & 2'},
 theme:{ko:'점말의 옹기부터 제작과정, 생활·지역별 옹기와 발효과학까지',en:'From Jeommal and onggi making to everyday uses, regional pottery and fermentation science'},
 images:[ONGGI_IMG+'bg_1_1_01_new.jpg',ONGGI_IMG+'bg_1_1_02.jpg',ONGGI_IMG+'bg_1_1_03.jpg',ONGGI_IMG+'bg_1_1_04.jpg'],
 planImage:ONGGI_IMG+'bg_1_1_1map.png',planDetail:ONGGI_IMG+'bg_1_1_1map.png',
 plans:[{label:{ko:'옹기 1전시실',en:'Onggi Gallery 1'},image:ONGGI_IMG+'bg_1_1_1map.png',vr:'https://my.matterport.com/show/?m=ckQy8JMv3Xj'},{label:{ko:'옹기 2전시실',en:'Onggi Gallery 2'},image:ONGGI_IMG+'bg_1_2_map_new.jpg',vr:'https://my.matterport.com/show/?m=TxszNY2dSqx'}],
 planLabel:{ko:'옹기전시실 공식 배치도',en:'Official Onggi Gallery floor plans'},
 planNotice:{ko:'옹기전시실 · 옹기관 2층 · 번호를 누르면 코너 안내로 이동해요.',en:'Onggi Galleries · Onggi Building · 2F · Tap a number to open that corner.'},
 source:'https://www.bcmuseum.or.kr/ko/pages/exhi_permanent',
};
export const onggiExhibits:EducationExhibit[]=(onggiSpot?.artifacts??[]).map((a,i)=>({
 id:a.id,titleKo:a.name.ko,titleEn:a.name.en,descriptionKo:onggiCorners[a.id]?.ko??'',descriptionEn:onggiCorners[a.id]?.en??'',
 images:onggiGallery.images,referenceImages:true,collectionItems:[],displayOrder:i+1,officialSource:onggiGallery.source,
 ...(onggiCorners[a.id]?{plan:onggiCorners[a.id]!.plan,position:{x:onggiCorners[a.id]!.at[0]/945*100,y:onggiCorners[a.id]!.at[1]/532*100}}:{position:null}),
}));
export const onggiObjects:EducationObject[]=(onggiSpot?.highlights??[]).map(h=>({
 id:h.id,nameKo:h.name.ko,nameEn:h.name.en,period:h.era,productionYear:'',dimensions:h.size,
 material:{ko:'',en:''},descriptionKo:h.desc.ko,descriptionEn:h.desc.en,
 historicalBackground:{ko:'',en:''},donation:{ko:'',en:''},holding:museum.name,
 images:collectionImages[h.id]?[collectionImages[h.id]??'']:[],exhibitionId:'',officialSource:collectionUrl(h.id),
}));
export const getOnggiExhibit=(id:string)=>onggiExhibits.find(e=>e.id===id);
export const getOnggiObject=(id:string|number)=>onggiObjects.find(o=>String(o.id)===String(id));
