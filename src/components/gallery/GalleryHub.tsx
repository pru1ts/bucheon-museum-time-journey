import { Box, ChevronRight, LayoutList, Type, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PhotoGallery } from '@/components/education/PhotoGallery';
import { NarrationPlayer } from '@/components/docent/NarrationPlayer';
import PotteryGameLauncher from '@/components/onggi/PotteryGameLauncher';
import {
  buildings,
  collectionUrl,
  getSpot,
  museum,
  spotPhotos,
  type Highlight,
  type L10n,
  type SpotId,
} from '@/data/museum';
import { collectionImages } from '@/data/collectionImages';
import { useLang } from '@/lib/i18n';
import { useEducationPreferences } from '@/lib/education';
import { useExperience } from '@/lib/experience';

/** Short themes taken from verified spot narration / summaries in museum.ts. */
const galleryThemes: Partial<Record<SpotId, L10n>> = {
  hall: {
    ko: '선사, 역사, 변화, 발전',
    en: 'Prehistory, history, change, and development',
  },
  onggi: {
    ko: '옹기의 역사와 문화',
    en: 'The history and culture of onggi',
  },
  stone: {
    ko: '대자연이 만들어낸 수석의 아름다움',
    en: 'The beauty of viewing stones shaped by nature',
  },
  porcelain: {
    ko: '유럽자기에 담긴 유럽문화와 예술',
    en: 'European culture and art through porcelain',
  },
};

const hubSpotIds = ['hall', 'onggi', 'stone', 'porcelain'] as const;
export type GalleryHubSpotId = (typeof hubSpotIds)[number];
export function isGalleryHubSpot(id: string): id is GalleryHubSpotId {
  return (hubSpotIds as readonly string[]).includes(id);
}

function GalleryTools() {
  const { tt } = useLang();
  const { large, resize, storageError } = useEducationPreferences();
  return (
    <>
      <nav className="education-toolbar" aria-label={tt('관람 도구', 'Visitor tools')}>
        <Button variant="outline" aria-pressed={large} onClick={resize}>
          <Type />
          {tt('큰 글씨', 'Large text')}
        </Button>
      </nav>
      {storageError ? (
        <p role="status">
          {tt(
            '브라우저 저장이 제한되어 재접속 시 설정이 유지되지 않을 수 있어요.',
            'Browser storage is restricted. Preferences may not persist on your next visit.',
          )}
        </p>
      ) : null}
    </>
  );
}

function GalleryObjectCard({ highlight }: { highlight: Highlight }) {
  const { t, tt } = useLang();
  const image = collectionImages[highlight.id];
  const name = t(highlight.name);
  return (
    <li className="education-object-card">
      <a
        href={collectionUrl(highlight.id)}
        target="_blank"
        rel="noreferrer"
        className="education-object-link"
      >
        {image ? <img src={image} alt={name} loading="lazy" /> : null}
        <div className="min-w-0">
          <h3>{name}</h3>
          <p>{t(highlight.era)}</p>
          <p>{highlight.size}</p>
          <span className="inline-flex items-center gap-2 font-bold underline mt-3">
            {tt('박물관 소장품 페이지', 'Museum collection page')}
            <ChevronRight aria-hidden="true" />
          </span>
        </div>
      </a>
      <p className="text-lg">{t(highlight.desc)}</p>
    </li>
  );
}

export function GalleryHub({
  spotId,
  onNext,
}: {
  spotId: GalleryHubSpotId;
  onNext: () => void;
}) {
  const { tt, t } = useLang();
  const { large } = useEducationPreferences();
  const { started, start } = useExperience();
  const spot = getSpot(spotId);
  if (!spot || !spot.building) return null;

  const building = buildings[spot.building];
  const location = {
    ko: `${building.ko} ${spot.floor ?? 1}층 · ${spot.name.ko}`,
    en: `${building.en} · ${spot.floor ?? 1}F · ${spot.name.en}`,
  };
  const theme = galleryThemes[spotId];
  const images = spotPhotos[spotId] ? [spotPhotos[spotId]] : [];
  const audioSrc = spot.audio.available ? spot.audio.src : undefined;
  const narrationLabel = tt(`${spot.name.ko} 음성 안내`, `${spot.name.en} narration`);

  return (
    <section className="education-view" data-text={large ? 'large' : 'normal'} data-spot={spotId}>
      <GalleryTools />
      <div className="split-layout">
        <div>
          <PhotoGallery images={images} label={t(spot.name)} />
          <section className="education-narration" aria-label={narrationLabel}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Volume2 />
              {narrationLabel}
            </h2>
            {started ? (
              <NarrationPlayer
                subtitles={spot.lines}
                {...(audioSrc ? { audioSrc } : {})}
                cues={spot.audio.cues.ko}
              />
            ) : (
              <Button size="lg" className="mt-4 w-full" onClick={start}>
                {tt('음성 안내 시작', 'Start narration')}
              </Button>
            )}
          </section>
        </div>
        <div className="explanation-panel">
          <p className="eyebrow">02 · {tt('전시 안내', 'Gallery guide')}</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="page-title">{t(spot.name)}</h1>
            {spotId === 'onggi' ? <PotteryGameLauncher /> : null}
          </div>
          <p className="mt-4">{t(location)}</p>
          {spot.summary ? <p className="mt-4">{t(spot.summary)}</p> : null}
          {theme ? (
            <>
              <h2 className="text-2xl mt-6 font-bold">{tt('전시 주제', 'Exhibition theme')}</h2>
              <p className="mt-3">{t(theme)}</p>
            </>
          ) : null}
          <h2 className="text-2xl mt-6 font-bold">{tt('관람 안내', 'Visitor information')}</h2>
          <p className="mt-3">{t(museum.hours)}</p>
          <p>{t(museum.fee)}</p>
          {spot.vr?.map((url, index) => (
            <Button key={url} asChild variant="outline" className="mt-3 w-full">
              <a href={url} target="_blank" rel="noreferrer">
                <Box />
                {tt('VR 체험관', 'VR tour')}
                {spot.vr && spot.vr.length > 1 ? ` ${index + 1}` : ''}
              </a>
            </Button>
          ))}
          <Button variant="secondary" className="mt-3 w-full" onClick={onNext}>
            <LayoutList />
            {tt('다른 전시실', 'Other galleries')}
          </Button>
        </div>
      </div>

      {spot.highlights && spot.highlights.length > 0 ? (
        <section className="education-section">
          <h2>{tt('대표 소장품', 'Featured collection')}</h2>
          <ul className="education-object-grid">
            {spot.highlights.map((highlight) => (
              <GalleryObjectCard key={highlight.id} highlight={highlight} />
            ))}
          </ul>
        </section>
      ) : null}
    </section>
  );
}
