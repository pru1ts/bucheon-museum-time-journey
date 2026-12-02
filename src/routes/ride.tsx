import { useCallback } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Play, MessageSquare, CircleCheck } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useExperience, useKioskSearch } from '@/lib/experience';
import { TopBar } from '@/components/docent/TopBar';
import { AttractionPreview } from '@/components/docent/AttractionPreview';
import { RideStage } from '@/components/docent/RideStage';
import { QrImage } from '@/components/docent/QrImage';
import { StepDots } from '@/components/docent/ProgressBar';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/ride')({
  head: () => ({
    meta: [
      { title: '시간여행 어트랙션 — 부천 타임라이드' },
      { name: 'description', content: '부천시립박물관 시간여행 어트랙션 프로토타입.' },
      { property: 'og:title', content: '시간여행 어트랙션 — 부천 타임라이드' },
      { property: 'og:description', content: '과거와 현재가 만나는 시간여행' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: Ride,
});

function Ride() {
  const { tt } = useLang();
  const { start } = useExperience();
  const search = useKioskSearch();
  const state = Route.useSearch();
  const phase = state.step === 2 ? 2 : state.step === 3 ? 3 : 1;
  const navigate = Route.useNavigate();

  const change = useCallback(
    (step: number) => {
      void navigate({ search: (prev) => ({ ...prev, step }) });
    },
    [navigate],
  );

  const onRideComplete = useCallback(() => {
    change(3);
  }, [change]);

  return (
    <div className="page-shell">
      <TopBar />
      <main className="experience-main fade-in" key={phase}>
        {phase === 1 && (
          <section className="split-layout">
            <AttractionPreview className="media-panel aspect-video" />
            <div className="explanation-panel">
              <p className="eyebrow">01 · {tt('시작', 'Start')}</p>
              <h1 className="page-title">{tt('부천 타임라이드', 'Bucheon TimeRide')}</h1>
              <p className="mt-4 text-2xl">{tt('과거와 현재가 만나는 시간여행', 'A time journey where past meets present')}</p>
              <Button
                size="lg"
                className="mt-8 w-full"
                onClick={() => {
                  start();
                  change(2);
                }}
              >
                <Play />
                {tt('시작하기', 'Start')}
              </Button>
              <p className="mt-4 text-lg text-muted-foreground">
                {tt('3~5분 · 버튼을 누르면 자동 시작', '3–5 min · Starts after tapping the button')}
              </p>
            </div>
          </section>
        )}
        {phase === 2 && <RideStage onComplete={onRideComplete} />}
        {phase === 3 && (
          <section className="split-layout">
            <div className="completion-qr">
              <QrImage path="/docent/hall" size={240} alt={tt('QR 도슨트 QR 코드', 'QR docent code')} />
              <p>{tt('휴대폰으로 스캔', 'Scan with your phone')}</p>
            </div>
            <div className="explanation-panel">
              <CircleCheck className="size-12 text-gold" />
              <p className="eyebrow mt-4">03 · {tt('완료', 'Complete')}</p>
              <h1 className="page-title">{tt('시간여행 완료', 'Time Journey Complete')}</h1>
              <p className="mt-4 text-xl">
                {tt(
                  '이제 실제 전시실을 만나보세요. 가상 체험은 여기까지입니다.',
                  'Now meet the real galleries. The virtual experience ends here.',
                )}
              </p>
              <Button asChild size="lg" className="mt-6 w-full">
                <Link to="/docent/$spotId" params={{ spotId: 'hall' }} search={search}>
                  {tt('QR 도슨트 시작', 'Start QR Docent')}
                </Link>
              </Button>
              <Button asChild variant="outline" className="mt-3 w-full">
                <Link to="/feedback" search={search}>
                  <MessageSquare />
                  {tt('의견 남기기', 'Leave feedback')}
                </Link>
              </Button>
            </div>
          </section>
        )}
      </main>
      <div className="progress-footer">
        <StepDots
          step={phase}
          total={3}
          labels={[tt('시작', 'Start'), tt('체험', 'Experience'), tt('완료', 'Complete')]}
        />
      </div>
    </div>
  );
}
