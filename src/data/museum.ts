// Single source of museum facts supplied for the classroom prototype.
export type Lang = 'ko' | 'en';
export type L10n = Record<Lang, string>;
export type SpotId = 'hall' | 'edu' | 'onggi' | 'stone' | 'porcelain' | 'story';
export type BuildingId = 'onggi' | 'integrated';
export type Artifact = { id: string; name: L10n; details: L10n };
export type Spot = { id: SpotId; name: L10n; short: L10n; building?: BuildingId; floor?: number; closed: boolean; lines: Record<Lang, string[]>; audio: { available: boolean; cues: Record<Lang, number[]> }; artifacts: Artifact[]; pin: { x: number; y: number } };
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
const artifact = (id: string): Artifact[] => [{ id: `${id}_1`, name: { ko: '유물 1 (방문 후 확정)', en: 'Artifact 1 (to be confirmed after visit)' }, details: { ko: '유물 상세 해설 교체 예정', en: 'Artifact details to be replaced' } }];
export const spots: Spot[] = [
 { id:'hall', name:{ko:'부천향토역사관',en:'Bucheon Local History Gallery'},short:{ko:'향토역사',en:'Local History'},building:'onggi',floor:1,closed:false,lines:{ko:['부천의 이야기는 땅속에서 시작돼요.','이곳에는 부천에서 출토된 유물이 전시되어 있어요.','고강동에서는 청동기시대 유적이 발굴되었답니다.'],en:['The story of Bucheon begins underground.','Artifacts excavated in Bucheon are displayed here.','Bronze Age remains were discovered in Gogang-dong.']},audio:{available:false,cues:{ko:[],en:[]}},artifacts:artifact('hall'),pin:{x:90,y:240}},
 { id:'edu',name:{ko:'교육전시실',en:'Education Gallery'},short:{ko:'교육',en:'Education'},building:'integrated',floor:2,closed:false,lines:{ko:['삼국시대부터 오늘날까지, 우리나라 교육은 어떻게 달라졌을까요?','이 전시실의 교육 자료는 민경남 선생이 평생 모아 부천시에 기증한 것이에요.'],en:['How has Korean education changed from the Three Kingdoms period to today?','Min Gyeong-nam collected these education materials throughout his life and donated them to Bucheon.']},audio:{available:false,cues:{ko:[],en:[]}},artifacts:artifact('edu'),pin:{x:340,y:100}},
 { id:'onggi',name:{ko:'옹기전시실',en:'Onggi Gallery'},short:{ko:'옹기',en:'Onggi'},building:'onggi',floor:2,closed:false,lines:{ko:['이곳에서는 점말 옹기터의 역사를 만날 수 있어요.','다양한 모양과 쓰임의 옹기를 살펴보세요.'],en:['Meet the history of the Jeommal pottery site.','Explore onggi pots of different shapes and uses.']},audio:{available:false,cues:{ko:[],en:[]}},artifacts:artifact('onggi'),pin:{x:90,y:100}},
 { id:'stone',name:{ko:'수석전시실',en:'Viewing Stone Gallery'},short:{ko:'수석',en:'Viewing Stones'},building:'integrated',floor:2,closed:false,lines:{ko:['자연이 아주 오랜 시간 동안 빚은 돌, 수석이에요.','정철환 선생의 수석 기증으로 이 전시가 시작되었어요.'],en:['These viewing stones were shaped by nature over a very long time.','This exhibition began with Jeong Cheol-hwan’s donation of viewing stones.']},audio:{available:false,cues:{ko:[],en:[]}},artifacts:artifact('stone'),pin:{x:340,y:240}},
 { id:'porcelain',name:{ko:'유럽자기전시실',en:'European Porcelain Gallery'},short:{ko:'유럽자기',en:'Porcelain'},building:'integrated',floor:2,closed:false,lines:{ko:['수백 년 동안 사랑받아 온 유럽 자기를 만날 수 있어요.','복전영자 선생이 기증한 유럽자기 876점이 이 전시의 바탕이 되었어요.'],en:['Discover European porcelain loved for hundreds of years.','Bokjeon Yeongja’s donation of 876 European porcelain pieces formed the basis of this exhibition.']},audio:{available:false,cues:{ko:[],en:[]}},artifacts:artifact('porcelain'),pin:{x:340,y:170}},
 { id:'story',name:{ko:'박물관이 만들어진 이야기',en:'How the Museum Began'},short:{ko:'박물관 이야기',en:'Museum Story'},closed:false,lines:{ko:['왜 부천에 유럽 자기와 수석, 교육 자료가 있을까요?','모두 시민의 기증에서 시작되었기 때문이에요.','기증으로 2003~2004년에 박물관들이 차례로 문을 열었고, 2020년 12월 부천시립박물관으로 통합되었어요.'],en:['Why does Bucheon have European porcelain, viewing stones and education materials?','They all began with donations from citizens.','Museums opened through donations in 2003–2004 and united as Bucheon City Museum in December 2020.']},audio:{available:false,cues:{ko:[],en:[]}},artifacts:[],pin:{x:0,y:0}}
];
export const getSpot = (id: string) => spots.find(s => s.id === id);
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
