import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import '@/ride-3d/ride-3d-host.css';

const PREVIEW_VIDEO_SRC = '/video/time-ride-preview.webm';
const PREVIEW_POSTER_SRC = '/video/time-ride-preview.jpg';

type AttractionPreviewProps = {
  className?: string;
  /**
   * `video` — muted looping clip (used on /ride step 1).
   * `look` — live 3D freeze pose; drag or tap arrows to look left/right (home hero).
   */
  variant?: 'video' | 'look';
};

function RideDomShell() {
  return (
    <>
      <div id="subtitle" hidden aria-hidden>
        <p id="speaker" hidden />
        <p id="cue" />
      </div>
      <div id="hint-left" className="look-hint" hidden />
      <div id="hint-right" className="look-hint" hidden />
      <div id="debug" hidden />
      <aside id="ride-chapter" hidden>
        <p id="chapter-name" />
        <progress id="chapter-progress" max={1} value={0} />
        <p id="exhibit-focus" hidden />
      </aside>
      <section id="ride-intro" hidden aria-hidden>
        <h1 id="ride-title">부천 타임라이드</h1>
        <p />
        <button id="start-btn" className="ride-btn" type="button" hidden>
          start
        </button>
      </section>
      <button id="replay-btn" className="ride-btn" type="button" hidden>
        replay
      </button>
    </>
  );
}

/**
 * Attraction opening preview.
 * Home uses interactive 3D look-around; /ride can keep the recorded loop.
 */
export function AttractionPreview({ className = '', variant = 'video' }: AttractionPreviewProps) {
  const { tt } = useLang();
  const liveRootRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'video' | 'live' | 'empty'>(variant === 'look' ? 'live' : 'video');

  useEffect(() => {
    if (variant === 'look') setMode('live');
  }, [variant]);

  useEffect(() => {
    if (mode !== 'live') return;

    if (!canUseWebGL()) {
      setMode('empty');
      return;
    }

    const root = liveRootRef.current;
    if (!root) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;

    void import('@/ride-3d/main.js')
      .then(({ mountTimeRide }) => {
        if (cancelled) return;
        try {
          dispose = mountTimeRide(root, {
            preview: true,
            lookPreview: variant === 'look',
            // Gateway / path opening — strongest first-person scenic beat.
            lookPreviewElapsed: 2.5,
            previewSeconds: 5,
            quality: variant === 'look' ? 'medium' : 'low',
            kiosk: true,
            embedded: true,
          });
        } catch (err) {
          console.error('[AttractionPreview] live mount failed', err);
          setMode('empty');
        }
      })
      .catch((err) => {
        console.error('[AttractionPreview] module load failed', err);
        if (!cancelled) setMode('empty');
      });

    return () => {
      cancelled = true;
      try {
        dispose?.();
      } catch {
        /* ignore */
      }
    };
  }, [mode, variant]);

  const nudgeLook = (dir: -1 | 1) => {
    const canvas = liveRootRef.current?.querySelector('canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const dx = dir * Math.min(72, rect.width * 0.18);
    canvas.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        clientX: x,
        clientY: y,
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
        buttons: 1,
      }),
    );
    canvas.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: x + dx,
        clientY: y,
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
        buttons: 1,
      }),
    );
    window.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        clientX: x + dx,
        clientY: y,
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
        buttons: 0,
      }),
    );
  };

  if (mode === 'video' && variant !== 'look') {
    return (
      <div className={`attraction-preview ${className}`.trim()}>
        <video
          className="attraction-preview__video"
          src={PREVIEW_VIDEO_SRC}
          poster={PREVIEW_POSTER_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={tt('어트랙션 미리보기', 'Attraction preview')}
          onError={() => setMode('live')}
        />
        <span className="attraction-preview__label">{tt('어트랙션 미리보기', 'Attraction preview')}</span>
      </div>
    );
  }

  if (mode === 'live') {
    return (
      <div
        className={`attraction-preview attraction-preview--live ${variant === 'look' ? 'attraction-preview--look' : ''} ${className}`.trim()}
      >
        <div
          ref={liveRootRef}
          className="ride-3d-root ride-preview"
          data-ride={variant === 'look' ? 'look-preview' : 'preview'}
          aria-hidden={variant === 'look' ? true : undefined}
        >
          <RideDomShell />
        </div>
        {variant === 'look' && (
          <div className="attraction-preview__look-ui">
            <button
              type="button"
              className="attraction-preview__nudge"
              aria-label={tt('왼쪽 보기', 'Look left')}
              onClick={() => nudgeLook(-1)}
            >
              <ChevronLeft />
            </button>
            <p className="attraction-preview__hint">
              {tt('화면을 드래그하거나 화살표로 좌우를 둘러보세요', 'Drag or use the arrows to look left and right')}
            </p>
            <button
              type="button"
              className="attraction-preview__nudge"
              aria-label={tt('오른쪽 보기', 'Look right')}
              onClick={() => nudgeLook(1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
        <span className="attraction-preview__label">{tt('어트랙션 미리보기', 'Attraction preview')}</span>
      </div>
    );
  }

  return (
    <div className={`attraction-preview attraction-preview--empty ${className}`.trim()}>
      <span className="attraction-preview__label">{tt('어트랙션 미리보기', 'Attraction preview')}</span>
      {variant === 'look' && (
        <p className="attraction-preview__fallback">
          {tt('이 기기에서는 3D 미리보기를 표시할 수 없습니다', '3D preview is unavailable on this device')}
        </p>
      )}
    </div>
  );
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
