import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, SkipForward, Pause, Play } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { buildRideTimeline, rideTotalSeconds, segmentAt, clampYaw } from '@/lib/ride';
import { spotSilhouette } from './Placeholder';
import { Silhouettes } from './Silhouettes';
// First-person auto-moving ride. Position is automatic; the rider can only turn left/right.
export function TimeRide({ onComplete }: { onComplete: () => void }) {
  const { tt, lang } = useLang();
  const tl = useMemo(() => buildRideTimeline(), []);
  const total = rideTotalSeconds(tl);
  const [t, setT] = useState(0); const [paused, setPaused] = useState(false); const [userYaw, setUserYaw] = useState(0);
  const done = useRef(false); const drag = useRef<number | null>(null);
  useEffect(() => { if (paused) return; const id = setInterval(() => setT(v => Math.min(total, v + 0.1)), 100); return () => clearInterval(id); }, [paused, total]);
  useEffect(() => { if (t >= total && !done.current) { done.current = true; onComplete(); } }, [t, total, onComplete]);
  const seg = segmentAt(tl, t); const spot = seg.spot;
  useEffect(() => setUserYaw(0), [seg.start]);
  const turn = (d: number) => setUserYaw(y => clampYaw(y + d));
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') turn(-0.35); if (e.key === 'ArrowRight') turn(0.35); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const n = spot?.artifacts.length ?? 1; const idx = seg.artifactIndex ?? 0;
  const autoYaw = seg.kind === 'artifact' ? (n === 1 ? 0 : (idx / (n - 1)) * 2 - 1) * 0.8 : 0;
  const yaw = clampYaw(autoYaw + userYaw);
  const p = (t - seg.start) / (seg.end - seg.start);
  let caption = '';
  if (seg.kind === 'intro') caption = tt('부천 타임라이드에 오신 것을 환영합니다. 부천시립박물관의 전시실을 차례로 여행합니다.', 'Welcome to Bucheon TimeRide. We will travel through the galleries of Bucheon Museum.');
  else if (seg.kind === 'outro') caption = tt('시간여행이 끝났습니다. 이제 실제 전시실을 만나보세요.', 'The time journey is over. Now meet the real galleries.');
  else if (seg.kind === 'travel') caption = tt(`다음은 ${spot!.name.ko}입니다.`, `Next: ${spot!.name.en}.`);
  else { const lines = spot!.lines[lang]; caption = lines[idx % lines.length] ?? ''; }
  const left = Math.ceil(total - t); const mm = Math.floor(left / 60); const ss = String(left % 60).padStart(2, '0');
  return <div className="time-ride" data-spot={spot?.id ?? 'story'} data-kind={seg.kind}
    onPointerDown={e => { drag.current = e.clientX; }} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}
    onPointerMove={e => { if (drag.current === null) return; const dx = e.clientX - drag.current; drag.current = e.clientX; setUserYaw(y => clampYaw(y - dx / 300)); }}>
    <div className="ride-world" aria-hidden>
      <div className="ride-pano" style={{ transform: `translateX(${-yaw * 33.3}%)` }}>
        <div className="ride-wall" />
        {seg.kind === 'artifact' && spot!.artifacts.map((a, i) => <div key={a.id} className={`ride-case ${i === idx ? 'is-on' : ''}`} style={{ left: `${n === 1 ? 50 : 15 + (i / (n - 1)) * 70}%` }}>
          <Silhouettes kind={spotSilhouette[spot!.id]} /><span>{i + 1}</span></div>)}
      </div>
      <div className="ride-floor"><div className="ride-rails" style={{ backgroundPositionY: `${t * 60}px` }} /></div>
      {seg.kind === 'travel' && <div className="ride-tunnel" style={{ transform: `scale(${0.4 + p * 3})`, opacity: 1 - Math.max(0, p - 0.7) / 0.3 }} />}
      <div className="ride-cart" />
    </div>
    <span className="placeholder-tag">{tt('공간·유물·음성 교체 예정', 'Space, artifacts, voice: TBD')}</span>
    <div className="ride-hud">
      {spot && <span className="ride-room"><span className="spot-badge" />{spot.name[lang]}{seg.kind === 'artifact' && ` · ${idx + 1}/${n}`}</span>}
      <span className="ride-time">{mm}:{ss}</span>
    </div>
    {seg.kind === 'artifact' && <div className="ride-artifact-name">{spot!.artifacts[idx]?.name[lang]}</div>}
    <button className="ride-turn left" aria-label={tt('왼쪽 보기', 'Look left')} onClick={() => turn(-0.35)}><ChevronLeft /></button>
    <button className="ride-turn right" aria-label={tt('오른쪽 보기', 'Look right')} onClick={() => turn(0.35)}><ChevronRight /></button>
    <div className="ride-bottom">
      <p className="ride-caption" aria-live="polite"><Volume2 aria-hidden />{caption}</p>
      <div className="ride-progress"><div style={{ width: `${(t / total) * 100}%` }} /></div>
      <div className="ride-controls">
        <span>{tt('이동은 자동 · 시점만 좌우 조작', 'Moves automatically · turn left/right only')}</span>
        <button onClick={() => setPaused(v => !v)} aria-label={paused ? tt('계속', 'Resume') : tt('일시정지', 'Pause')}>{paused ? <Play /> : <Pause />}</button>
        <button onClick={() => setT(total)} aria-label={tt('건너뛰기(임시)', 'Skip (temporary)')}><SkipForward /></button>
      </div>
    </div>
  </div>;
}
