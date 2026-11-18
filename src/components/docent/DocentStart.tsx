import { Play } from 'lucide-react';
import { spots, type Spot, type SpotId } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { Placeholder, spotSilhouette } from '@/components/docent/Placeholder';
import { SpotCard } from '@/components/docent/SpotCard';
import { Button } from '@/components/ui/button';

export function DocentStart({ here, onStart, onPick }: { here: Spot; onStart: () => void; onPick: (id: SpotId) => void }) {
  const { t, tt } = useLang();
  return (
    <section className="split-layout">
      <div>
        <Placeholder className="media-panel aspect-[4/3]" silhouette={spotSilhouette[here.id]} label={t(here.name)} />
        <p className="mt-4 text-lg text-muted-foreground">{tt('아래 전시실을 누르면 그 전시실 해설이 바로 시작돼요.', 'Tap a gallery below to start its guide right away.')}</p>
      </div>
      <div className="explanation-panel">
        <p className="eyebrow">01 · {tt('시작', 'Start')}</p>
        <h1 className="page-title">{tt('전시실 QR 도슨트', 'Gallery QR Docent')}</h1>
        <p className="mt-4 text-xl">{tt('원하는 전시실에서 바로 시작', 'Start right in your gallery')}</p>
        <h2 className="mt-8 text-2xl text-primary">{tt('전시실', 'Galleries')}</h2>
        <div className="spot-list mt-4">
          {spots.map(s => <SpotCard key={s.id} spot={s} current={s.id === here.id} onClick={() => onPick(s.id)} />)}
        </div>
        <Button size="lg" className="mt-6 w-full" onClick={onStart}><Play />{tt('시작하기', 'Start')}</Button>
      </div>
    </section>
  );
}
