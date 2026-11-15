// 모든 박물관 데이터의 단일 출처. 여기에 없는 사실은 화면에 쓰지 않는다.
export type Lang = "ko" | "en";
export type Level = "child" | "general" | "deep";
export type L10n = Record<Lang, string>;
export type SpotId = "exhibit" | "donation" | "demo" | "range";

export const museum = {
  serviceName: { ko: "부천 타임라이드", en: "Bucheon TimeRide" } as L10n,
  tagline: {
    ko: "활과 화살의 시간을 따라 달리고, 실제 전시실에서 도슨트를 만나요.",
    en: "Ride through the history of bows and arrows, then meet the docent in the real gallery.",
  } as L10n,
  name: { ko: "부천활박물관", en: "Bucheon Bow Museum" } as L10n,
  address: { ko: "경기도 부천시 원미구 소사로 482", en: "482 Sosa-ro, Wonmi-gu, Bucheon-si, Gyeonggi-do" } as L10n,
  phone: "032-614-2678",
  hours: {
    ko: "화~일 09:30~18:00 (입장 마감 시간은 방문 전 확인)",
    en: "Tue–Sun 09:30–18:00 (check last admission before visiting)",
  } as L10n,
  closed: {
    ko: "월요일, 법정공휴일 다음날, 1월 1일, 설날·추석 당일",
    en: "Mondays, the day after public holidays, Jan 1, Seollal and Chuseok days",
  } as L10n,
  fee: { ko: "무료", en: "Free" } as L10n,
};

export type Artifact = { id: string; name: L10n; text: Record<Level, L10n> };
export type Spot = {
  id: SpotId;
  name: L10n;
  short: L10n;
  text: Record<Level, L10n>;
  artifacts: Artifact[];
  pin: { x: number; y: number }; // 평면도 placeholder 좌표 (실측 아님)
};

export const spots: Spot[] = [
  {
    id: "exhibit",
    name: { ko: "전시실 — 활과 화살의 변천", en: "Gallery — Evolution of Bows & Arrows" },
    short: { ko: "전시실", en: "Gallery" },
    text: {
      child: { ko: "옛날부터 활과 화살이 어떻게 바뀌었는지 볼 수 있어요.", en: "See how bows and arrows changed over time." },
      general: {
        ko: "삼국시대부터 고려·조선시대까지 활과 화살의 변천을 보여주는 전시실입니다.",
        en: "This gallery shows how bows and arrows changed from the Three Kingdoms period through Goryeo and Joseon.",
      },
      deep: {
        ko: "삼국시대부터 고려·조선시대까지 활과 화살의 변천을 보여줍니다. 각궁, 편전(애기살), 명적을 차례로 살펴보세요.",
        en: "Traces bows and arrows from the Three Kingdoms period to Goryeo and Joseon. Look at the gakgung, pyeonjeon (aegisal) and myeongjeok in turn.",
      },
    },
    artifacts: [
      {
        id: "gakgung",
        name: { ko: "각궁", en: "Gakgung (horn bow)" },
        text: {
          child: { ko: "물소뿔, 소 힘줄, 대나무 같은 재료를 겹쳐 만든 활이에요.", en: "A bow made by layering buffalo horn, ox sinew and bamboo." },
          general: {
            ko: "물소뿔, 소 힘줄, 대나무, 뽕나무, 자작나무 껍질, 민어 부레풀 등으로 만든 활입니다. 손이 1,000번 이상 갑니다.",
            en: "Made of water buffalo horn, ox sinew, bamboo, mulberry wood, birch bark and croaker swim-bladder glue. It takes over 1,000 hand steps.",
          },
          deep: {
            ko: "물소뿔, 소 힘줄, 대나무, 뽕나무, 자작나무 껍질, 민어 부레풀 등으로 만듭니다. 손이 1,000번 이상 가고 작업에 최소 약 2개월(준비 포함 약 1년)이 걸리며, 습도 때문에 12~3월에만 만들 수 있습니다.",
            en: "Made of water buffalo horn, ox sinew, bamboo, mulberry, birch bark and croaker swim-bladder glue. Over 1,000 hand steps, at least about 2 months of work (about a year including preparation), and because of humidity it can only be made from December to March.",
          },
        },
      },
      {
        id: "pyeonjeon",
        name: { ko: "편전(애기살)", en: "Pyeonjeon (Aegisal)" },
        text: {
          child: { ko: "작아서 애기살이라고 불러요. 통아에 넣어 쏘아요.", en: "It is small, so it's called 'baby arrow'. It's shot through a tonga tube." },
          general: { ko: "크기가 작아 애기살이라 불리며 통아에 넣어 쏩니다.", en: "Called aegisal for its small size, it is shot through a guide tube (tonga)." },
          deep: {
            ko: "크기가 작아 애기살이라 불리며 통아에 넣어 쏩니다. 복원한 편전은 최대 428m까지 날아갔습니다.",
            en: "Called aegisal for its small size and shot through a tonga. A restored pyeonjeon flew up to 428 m.",
          },
        },
      },
      {
        id: "myeongjeok",
        name: { ko: "명적", en: "Myeongjeok" },
        text: {
          child: { ko: "날아갈 때 소리가 나는 화살이에요.", en: "An arrow that makes a sound." },
          general: { ko: "소리가 나는 화살입니다.", en: "A whistling arrow." },
          deep: { ko: "명적은 소리가 나는 화살입니다.", en: "The myeongjeok is an arrow that makes a sound." },
        },
      },
    ],
    pin: { x: 80, y: 70 },
  },
  {
    id: "donation",
    name: { ko: "김장환 선생 기증 전시실", en: "Kim Jang-hwan Donation Gallery" },
    short: { ko: "기증 전시실", en: "Donation" },
    text: {
      child: { ko: "활과 화살을 만들던 궁시장 선생님들의 물건을 볼 수 있어요.", en: "See items of master bow-and-arrow makers." },
      general: {
        ko: "김장환(1909~1984) 선생은 국가무형문화재 제47호 초대 궁시장으로 3대에 걸쳐 가업을 이었습니다. 유품 240여 점이 부천시에 기증되었습니다.",
        en: "Kim Jang-hwan (1909–1984) was the first Gungsijang, National Intangible Cultural Heritage No. 47, continuing a three-generation family craft. Over 240 of his belongings were donated to Bucheon.",
      },
      deep: {
        ko: "김장환(1909~1984) 선생은 국가무형문화재 제47호 초대 궁시장으로 3대에 걸쳐 가업을 이었고 1977년 『한국의 궁시』를 펴냈습니다. 유품 240여 점이 부천시에 기증되었습니다. 김박영(1933~2011) 궁시장은 경북 예천 출신으로 부천에 정착해 경기 활의 전통을 이었고 명예관장을 지냈습니다.",
        en: "Kim Jang-hwan (1909–1984), the first Gungsijang (No. 47), carried on a three-generation craft and published 'Korean Bows and Arrows' in 1977. Over 240 belongings were donated to Bucheon. Gungsijang Kim Bak-young (1933–2011), from Yecheon, settled in Bucheon, carried on the Gyeonggi bow tradition and served as honorary director.",
      },
    },
    artifacts: [],
    pin: { x: 230, y: 70 },
  },
  {
    id: "demo",
    name: { ko: "시연 공간 — 활·화살 제작 시연", en: "Demo Space — Bow & Arrow Making" },
    short: { ko: "시연 공간", en: "Demo" },
    text: {
      child: { ko: "활과 화살을 만드는 모습을 볼 수 있는 곳이에요.", en: "Watch how bows and arrows are made." },
      general: {
        ko: "활과 화살 제작 과정을 볼 수 있는 마루 공간입니다. 궁시장 전수조교의 시연회가 열립니다. 일정은 방문 전 확인하세요.",
        en: "A wooden-floor space showing how bows and arrows are made, with demonstrations by an assistant of the Gungsijang. Check the schedule before visiting.",
      },
      deep: {
        ko: "활과 화살 제작 과정을 볼 수 있는 마루 공간이 있고, 궁시장 전수조교의 시연회가 열립니다. 일정은 방문 전 확인하세요.",
        en: "A maru (wooden floor) space for the making process, with demonstrations by a Gungsijang assistant. Check the schedule before visiting.",
      },
    },
    artifacts: [],
    pin: { x: 80, y: 180 },
  },
  {
    id: "range",
    name: { ko: "국궁장·활쏘기 체험장", en: "Archery Range & Experience" },
    short: { ko: "국궁장", en: "Range" },
    text: {
      child: { ko: "박물관 옆 국궁장과 활쏘기 체험장이에요.", en: "The archery range next to the museum." },
      general: {
        ko: "박물관에 국궁장이 붙어 있고 야외 활쏘기 체험학습장이 있습니다. 체험 운영 여부는 방문 전 확인하세요.",
        en: "A traditional archery range is attached to the museum, with an outdoor archery experience area. Check availability before visiting.",
      },
      deep: {
        ko: "박물관에 국궁장이 붙어 있고 야외 활쏘기 체험학습장이 있습니다. 체험 운영 여부는 방문 전 확인하세요.",
        en: "A gukgung range is attached to the museum, with an outdoor archery learning area. Check availability before visiting.",
      },
    },
    artifacts: [],
    pin: { x: 230, y: 180 },
  },
];

export const getSpot = (id: string) => spots.find((s) => s.id === id);

export const rideCuts: { title: L10n; line: L10n }[] = [
  { title: { ko: "출발선(국궁장)", en: "Starting Line (Range)" }, line: { ko: "활시위가 당겨집니다. 지금부터 제가 화살이 되어 활의 길을 달려갑니다!", en: "The bowstring is drawn. Now I become the arrow and race along the path of the bow!" } },
  { title: { ko: "재료의 숲", en: "Forest of Materials" }, line: { ko: "활 한 자루는 물소뿔, 소 힘줄, 대나무, 뽕나무 같은 재료를 겹쳐 만들어요.", en: "A bow is made by layering water buffalo horn, ox sinew, bamboo and mulberry wood." } },
  { title: { ko: "시간 터널", en: "Time Tunnel" }, line: { ko: "삼국시대부터 고려, 조선까지 활과 화살은 이렇게 달라졌어요.", en: "From the Three Kingdoms to Goryeo and Joseon, this is how bows and arrows changed." } },
  { title: { ko: "편전", en: "Pyeonjeon" }, line: { ko: "애기살이라 불리는 편전은 통아에 넣어 쏘았고, 복원품은 428m까지 날아갔대요.", en: "The pyeonjeon, called aegisal, was shot through a tonga, and a restored one flew 428 m." } },
  { title: { ko: "사람의 길", en: "Path of People" }, line: { ko: "경북 예천에서 온 궁시장 김박영 선생이 부천에 자리 잡고 경기 활의 전통을 이었어요.", en: "Gungsijang Kim Bak-young from Yecheon settled in Bucheon and carried on the Gyeonggi bow tradition." } },
  { title: { ko: "과녁", en: "Target" }, line: { ko: "명중! 이제 박물관에서 진짜 활과 화살을 만나볼까요?", en: "Bullseye! Shall we meet real bows and arrows at the museum?" } },
];

export const CUT_SECONDS = 35;
