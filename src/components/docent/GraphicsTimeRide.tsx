import { useEffect, useRef, useState } from 'react';
import { useSearch } from '@tanstack/react-router';
import { TimeRide } from './TimeRide';
import '@/ride-3d/ride-3d-host.css';

type GraphicsQuality = 'low' | 'medium' | 'high';

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function resolveQuality(value: unknown): GraphicsQuality {
  return value === 'low' || value === 'medium' || value === 'high' ? value : 'medium';
}

/**
 * Embeds the feature/graphics-upgrade Three.js rail ride inside GameSlot.
 * Falls back to the existing 2D TimeRide when WebGL/init fails.
 * Completes via `ride-complete` (3D) or TimeRide onComplete → shared QR handoff.
 * Quality follows `?quality=low|medium|high` (default medium).
 */
export function GraphicsTimeRide({ onComplete }: { onComplete: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  const [useFallback, setUseFallback] = useState(false);
  const search = useSearch({ strict: false }) as { quality?: string };
  const quality = resolveQuality(search.quality);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (useFallback) return;

    const root = rootRef.current;
    if (!root) return;

    if (!canUseWebGL()) {
      setUseFallback(true);
      return;
    }

    let cancelled = false;
    let completed = false;
    let dispose: (() => void) | undefined;

    const onRideComplete = () => {
      if (completed) return;
      completed = true;
      onCompleteRef.current();
    };

    window.addEventListener('ride-complete', onRideComplete);

    void import('@/ride-3d/main.js')
      .then(({ mountTimeRide }) => {
        if (cancelled) return;
        try {
          dispose = mountTimeRide(root, {
            kiosk: true,
            quality,
            embedded: true,
          });
        } catch (err) {
          console.error('[GraphicsTimeRide] WebGL mount failed', err);
          setUseFallback(true);
        }
      })
      .catch((err) => {
        console.error('[GraphicsTimeRide] failed to load ride module', err);
        if (!cancelled) setUseFallback(true);
      });

    return () => {
      cancelled = true;
      window.removeEventListener('ride-complete', onRideComplete);
      try {
        dispose?.();
      } catch {
        /* ignore dispose errors on unmount */
      }
    };
  }, [useFallback, quality]);

  if (useFallback) {
    return <TimeRide onComplete={onComplete} />;
  }

  return (
    <div ref={rootRef} className="ride-3d-root" data-ride="graphics-upgrade" data-embedded="true">
      <div id="subtitle" aria-live="polite">
        <p id="speaker" hidden />
        <p id="cue" />
      </div>
      <div id="hint-left" className="look-hint" hidden />
      <div id="hint-right" className="look-hint" hidden />
      <div id="debug" hidden />
      <aside id="ride-chapter" hidden>
        <p id="chapter-name" />
        <progress id="chapter-progress" max={1} value={0} aria-label="현재 시대 진행률" />
        <p id="exhibit-focus" hidden />
      </aside>
      <section id="ride-intro" aria-labelledby="ride-title">
        <h1 id="ride-title">부천 타임라이드</h1>
        <p>화면을 드래그하거나 방향키로 시선을 돌릴 수 있어요.</p>
        <button id="start-btn" className="ride-btn" type="button">
          시간여행 시작하기
        </button>
      </section>
      <button id="replay-btn" className="ride-btn" type="button" hidden>
        다시 타기
      </button>
    </div>
  );
}
