import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, Eye, Volume2, X } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { buildRideStations, clampYaw } from '@/lib/ride';
import { spotSilhouette } from './Placeholder';
import { Silhouettes } from './Silhouettes';
// Visual scene theme per gallery (decor only, not museum facts).
const themes: Record<string, { ko: string; en: string }> = {
  hall: { ko: '황토 가마', en: 'Clay kiln' }, edu: { ko: '옛 교실', en: 'Old classroom' },
  onggi: { ko: '옹기 가마', en: 'Onggi kiln' }, stone: { ko: '먹빛 돌 동굴', en: 'Ink-stone cave' },
  porcelain: { ko: '청화 회랑', en: 'Blue-and-white hall' },
};
// First-person 1-seat ride. Rider presses Left / Press / Right; view turns left-right only; no timer.
export function TimeRide({ onComplete }: { onComplete: () => void }) {
  const { tt, lang } = useLang();
  const stations = useMemo(() => buildRideStations(), []);
  const [i, setI] = useState(0); const [yaw, setYaw] = useState(0); const [open, setOpen] = useState(false); const [moving, setMoving] = useState(false);
  const st = stations[i]!; const spot = st.spot;
  const side = yaw < 0 ? st.left : yaw > 0 ? st.right : undefined;
  const focus = spot && side !== undefined ? spot.artifacts[side] : undefined;
  const turn = (d: number) => { setOpen(false); setYaw(y => clampYaw(y + d)); };
  const press = () => {
    if (moving) return;
    if (focus) { setOpen(v => !v); return; }
    if (i === stations.length - 1) { onComplete(); return; }
    setMoving(true); setOpen(false);
    setTimeout(() => { setI(v => v + 1); setYaw(0); setMoving(false); }, 900);
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); });
  let caption = '';
  if (st.kind === 'intro') caption = tt('1인 타임라이드에 탑승했어요. 가운데 버튼을 누르면 출발합니다.', 'You are seated in the 1-person TimeRide. Press the center button to depart.');
  else if (st.kind === 'outro') caption = tt('시간여행이 끝났습니다. 가운데 버튼을 누르면 QR 도슨트가 나와요.', 'The journey is over. Press the center button for the QR docent.');
  else if (focus) caption = open ? focus.details[lang] : tt(`${focus.name.ko} — 가운데 버튼으로 자세히 보기`, `${focus.name.en} — press center to see more`);
  else { const lines = spot!.lines[lang]; caption = lines[(st.left ?? 0) / 2 % lines.length] ?? ''; }
  const centerLabel = focus ? (open ? tt('닫기', 'Close') : tt('유물 보기', 'View')) : st.kind === 'outro' ? tt('QR 받기', 'Get QR') : st.kind === 'intro' ? tt('출발', 'Depart') : tt('앞으로', 'Forward');
  const roomStations = spot ? stations.filter(s => s.spot?.id === spot.id) : []; const ri = roomStations.indexOf(st);
  const Pedestal = ({ idx, pos }: { idx?: number | undefined; pos: 'l' | 'r' }) => idx === undefined || !spot ? null :
    <div className={`ride-ped ${pos} ${side === idx ? 'is-on' : ''}`}><Silhouettes kind={spotSilhouette[spot.id]} /><span>{spot.artifacts[idx]?.name[lang]}</span></div>;
  return <div className="time-ride" data-spot={spot?.id ?? 'story'} data-theme={spot?.id ?? 'intro'}>
    <div className={`ride-world ${moving ? 'is-moving' : ''}`} key={i} aria-hidden>
      <div className="ride-pano" style={{ transform: `translateX(${-yaw * 20}%)` }}>
        <div className="ride-bg" />
        <div className="ride-arch"><div className="ride-arch-inner" /></div>
        <div className="ride-side l" /><div className="ride-side r" />
        <Pedestal idx={st.left} pos="l" /><Pedestal idx={st.right} pos="r" />
        <div className="ride-track" />
      </div>
      <div className="ride-cart"><div className="ride-bar" /></div>
    </div>
    <span className="placeholder-tag">{tt('공간·유물·음성 교체 예정', 'Space, artifacts, voice: TBD')}</span>
    <div className="ride-hud">
      <span className="ride-room"><span className="spot-badge" />{spot ? `${spot.name[lang]} · ${tt(themes[spot.id]?.ko ?? '', themes[spot.id]?.en ?? '')}` : tt('탑승장', 'Boarding')}</span>
      {spot && <span className="ride-time">{ri + 1}/{roomStations.length}</span>}
    </div>
    <div className="ride-bottom">
      <p className="ride-caption" aria-live="polite">{open ? <X aria-hidden /> : <Volume2 aria-hidden />}{caption}</p>
      <div className="ride-pad">
        <button onClick={() => turn(-1)} disabled={yaw <= -1} aria-label={tt('왼쪽 보기', 'Look left')}><ChevronLeft /><span>{tt('왼쪽', 'Left')}</span></button>
        <button className="press" onClick={press} disabled={moving}>{focus ? <Eye /> : <ChevronUp />}<span>{centerLabel}</span></button>
        <button onClick={() => turn(1)} disabled={yaw >= 1} aria-label={tt('오른쪽 보기', 'Look right')}><ChevronRight /><span>{tt('오른쪽', 'Right')}</span></button>
      </div>
    </div>
  </div>;
}
