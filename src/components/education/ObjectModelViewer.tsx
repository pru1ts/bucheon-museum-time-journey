import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/lib/i18n';

type ObjectModelViewerProps = {
  src: string;
  poster?: string;
  alt: string;
};

type ModelViewerElement = HTMLElement & {
  src?: string;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<ModelViewerElement>, ModelViewerElement> & {
        src?: string;
        poster?: string;
        alt?: string;
        'camera-controls'?: boolean;
        'touch-action'?: string;
        'interaction-prompt'?: string;
        'shadow-intensity'?: string | number;
        exposure?: string | number;
        'camera-orbit'?: string;
        'min-camera-orbit'?: string;
        'max-camera-orbit'?: string;
        'field-of-view'?: string;
        'min-field-of-view'?: string;
        'max-field-of-view'?: string;
        loading?: 'auto' | 'lazy' | 'eager';
        reveal?: 'auto' | 'interaction' | 'manual';
      };
    }
  }
}

function canUseModelViewer(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    typeof customElements !== 'undefined' &&
    !import.meta.env.SSR
  );
}

/**
 * Client-only GLB viewer. `@google/model-viewer` is loaded inside useEffect so
 * SSR never evaluates the browser package (see vite SSR alias stub).
 */
export function ObjectModelViewer({ src, poster, alt }: ObjectModelViewerProps) {
  const { tt } = useLang();
  const viewer = useRef<ModelViewerElement | null>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!canUseModelViewer()) return;

    let cancelled = false;

    void import('@google/model-viewer')
      .then(async () => {
        // customElements registration happens as a side effect of the package.
        if (cancelled) return;
        if (!customElements.get('model-viewer')) {
          // Package registers on import; wait a tick if the define is deferred.
          await customElements.whenDefined('model-viewer').catch(() => undefined);
        }
        if (!cancelled) setReady(true);
      })
      .catch((err) => {
        console.error('[ObjectModelViewer] failed to load @google/model-viewer', err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setLoaded(false);
    const el = viewer.current;
    if (!el || !ready) return;
    const onLoad = () => setLoaded(true);
    const onError = () => setLoaded(false);
    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    return () => {
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
    };
  }, [ready, src]);

  return (
    <div className="education-model">
      <div className="education-model-frame" data-loaded={loaded ? 'true' : 'false'}>
        {(!ready || !loaded) && poster ? (
          <img className="education-model-poster" src={poster} alt={alt} />
        ) : null}
        {ready ? (
          <model-viewer
            ref={viewer}
            className="education-model-viewer"
            src={src}
            {...(poster ? { poster } : {})}
            alt={alt}
            camera-controls
            touch-action="none"
            interaction-prompt="auto"
            shadow-intensity="0.6"
            exposure="1"
            camera-orbit="25deg 70deg 105%"
            min-camera-orbit="auto auto 40%"
            max-camera-orbit="Infinity 180deg 250%"
            field-of-view="30deg"
            min-field-of-view="12deg"
            max-field-of-view="45deg"
            loading="eager"
            reveal="auto"
          />
        ) : null}
      </div>
      <p className="education-model-hint">
        {tt(
          '드래그하거나 손가락으로 돌려 앞면·책등·뒷면·윗면·밑면을 살펴보세요. 확대·축소도 가능합니다.',
          'Drag or swipe to turn the book and see the cover, spine, back, top, and bottom. Pinch or scroll to zoom.',
        )}
      </p>
    </div>
  );
}
