import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { spots, spotPhotos } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

const AUTO_MS = 5000;

export function GallerySlides() {
  const { t, tt } = useLang();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [resting, setResting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const n = spots.length;
  const s = spots[i]!;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Auto-advance; the timer restarts whenever the visible photo changes.
  useEffect(() => {
    if (!playing || resting || hidden || reduced) return;
    const id = window.setInterval(() => setI(v => (v + 1) % n), AUTO_MS);
    return () => window.clearInterval(id);
  }, [playing, resting, hidden, reduced, n, i]);

  const go = (d: number) => setI(v => (v + d + n) % n);

  return (
    <div
      className="gallery-slides"
      aria-roledescription="carousel"
      aria-label={tt('전시실 사진', 'Gallery photos')}
      onPointerEnter={() => setResting(true)}
      onPointerLeave={() => setResting(false)}
      onFocus={() => setResting(true)}
      onBlur={() => setResting(false)}
    >
      <figure className="relative overflow-hidden rounded-xl border border-border bg-muted">
        <img key={s.id} src={spotPhotos[s.id]} alt={t(s.name)} className="h-full w-full object-cover" loading="lazy" />
        <figcaption className="absolute inset-x-0 bottom-0 bg-background/85 px-4 py-2 text-lg font-bold">
          <span className="mr-2 text-sm text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>{t(s.name)}
        </figcaption>
        <Button
          variant="outline"
          size="icon"
          className="gallery-slides-toggle"
          onClick={() => setPlaying(p => !p)}
          aria-pressed={playing}
          aria-label={playing ? tt('자동 넘김 중지', 'Pause auto-play') : tt('자동 넘김 시작', 'Resume auto-play')}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
      </figure>
      <div className="mt-3 flex items-center justify-between gap-3">
        <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label={tt('이전 사진', 'Previous photo')}><ChevronLeft /></Button>
        <div className="flex gap-2">{spots.map((p, k) => <button key={p.id} type="button" onClick={() => setI(k)} aria-label={t(p.name)} aria-current={k === i} className={`size-3 rounded-full ${k === i ? 'bg-primary' : 'bg-border'}`} />)}</div>
        <Button variant="outline" size="icon" onClick={() => go(1)} aria-label={tt('다음 사진', 'Next photo')}><ChevronRight /></Button>
      </div>
    </div>
  );
}
