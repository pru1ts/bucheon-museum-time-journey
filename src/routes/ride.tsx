import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play, Volume2, VolumeX, SkipForward, MessageSquare } from "lucide-react";
import { rideCuts, CUT_SECONDS } from "@/data/museum";
import { useLang, speak, stopSpeak } from "@/lib/i18n";
import { TopBar } from "@/components/docent/TopBar";
import { Placeholder } from "@/components/docent/Placeholder";
import { ProgressBar } from "@/components/docent/ProgressBar";
import { QrImage } from "@/components/docent/QrImage";

export const Route = createFileRoute("/ride")({
  head: () => ({
    meta: [
      { title: "시간여행 어트랙션 — 부천 타임라이드" },
      { name: "description", content: "화살이 되어 활의 역사를 달리는 3~5분 1인칭 시간여행 어트랙션." },
      { property: "og:title", content: "시간여행 어트랙션 — 부천 타임라이드" },
      { property: "og:description", content: "화살이 되어 활의 역사를 달리는 1인칭 어트랙션" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Ride,
});

function Ride() {
  const [phase, setPhase] = useState<"start" | "ride" | "done">("start");
  useEffect(() => () => stopSpeak(), []);
  return (
    <main className="mx-auto max-w-5xl px-5 pb-10">
      <TopBar />
      {phase === "start" && <Start onStart={() => setPhase("ride")} />}
      {phase === "ride" && <Running onDone={() => setPhase("done")} />}
      {phase === "done" && <Done />}
    </main>
  );
}

function Start({ onStart }: { onStart: () => void }) {
  const { tt } = useLang();
  return (
    <section className="grid gap-6 md:grid-cols-2 md:items-center">
      <div>
        <p className="font-bold text-gold">01 {tt("시작", "Start")}</p>
        <h1 className="mt-1 text-4xl leading-tight text-primary">{tt("부천 타임라이드", "Bucheon TimeRide")}</h1>
        <p className="mt-2 text-xl">{tt("과거와 현재가 만나는 시간여행", "A time journey where past meets present")}</p>
        <button onClick={onStart} className="btn-big btn-primary mt-6 min-h-20 text-2xl"><Play className="size-8" />{tt("시작하기", "Start")}</button>
        <p className="mt-3 text-center text-lg text-muted-foreground">{tt("3~5분 · 버튼을 누르면 자동 시작", "3–5 min · Starts automatically")}</p>
      </div>
      <Placeholder className="aspect-video" label={tt("1인칭 어트랙션 미리보기 영상", "First-person attraction preview video")} />
    </section>
  );
}

function Running({ onDone }: { onDone: () => void }) {
  const { lang, t, tt } = useLang();
  const [elapsed, setElapsed] = useState(0);
  const [view, setView] = useState(0);
  const [muted, setMuted] = useState(false);
  const total = rideCuts.length * CUT_SECONDS;
  const cut = Math.min(rideCuts.length - 1, Math.floor(elapsed / CUT_SECONDS));

  useEffect(() => {
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { if (elapsed >= total) { stopSpeak(); onDone(); } }, [elapsed, total, onDone]);
  useEffect(() => {
    if (muted) stopSpeak(); else speak(t(rideCuts[cut].line), lang);
  }, [cut, muted, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const skip = () => setElapsed((cut + 1) * CUT_SECONDS);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-lg font-bold">{tt("컷", "Scene")} {cut + 1}/6 · {t(rideCuts[cut].title)}</p>
        <button onClick={() => setMuted((m) => !m)} aria-label={muted ? tt("소리 켜기", "Unmute") : tt("음소거", "Mute")} className="btn-big btn-outline w-auto min-h-14">
          {muted ? <VolumeX className="size-7" /> : <Volume2 className="size-7" />}
        </button>
      </div>
      <ProgressBar value={elapsed / total} />
      <div className="relative mt-4 overflow-hidden rounded-2xl">
        <div className="transition-transform duration-500" style={{ width: "160%", transform: `translateX(${-18.75 - view * 9}%)` }}>
          <Placeholder className="aspect-[32/9]" label={`${tt("와이드 파노라마 장면", "Wide panorama scene")} ${cut + 1} — ${t(rideCuts[cut].title)}`} />
        </div>
        <button onClick={() => setView((v) => Math.max(-2, v - 1))} aria-label={tt("시점 왼쪽", "Look left")} className="btn-primary absolute left-2 top-1/2 flex size-16 -translate-y-1/2 items-center justify-center rounded-full"><ChevronLeft className="size-9" /></button>
        <button onClick={() => setView((v) => Math.min(2, v + 1))} aria-label={tt("시점 오른쪽", "Look right")} className="btn-primary absolute right-2 top-1/2 flex size-16 -translate-y-1/2 items-center justify-center rounded-full"><ChevronRight className="size-9" /></button>
      </div>
      <p className="mt-2 text-center text-base text-muted-foreground">{tt("좌/우로 시점만 돌릴 수 있어요 · 이동은 자동", "Turn left/right to look · Movement is automatic")}</p>
      <div className="mt-4 rounded-2xl bg-foreground p-5 text-center text-xl font-medium text-background" aria-live="polite">{t(rideCuts[cut].line)}</div>
      <div className="mt-4 flex justify-end">
        <button onClick={skip} className="btn-big btn-outline w-auto min-h-14 text-lg"><SkipForward className="size-6" />{tt("다음 컷", "Next scene")}</button>
      </div>
    </section>
  );
}

function Done() {
  const { tt } = useLang();
  return (
    <section className="card-hanji grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <p className="font-bold text-gold">04 {tt("완료", "Finished")}</p>
        <h1 className="mt-1 text-4xl text-primary">{tt("시간여행 완료", "Time Journey Complete")}</h1>
        <p className="mt-3 text-xl">{tt("이제 실제 전시실을 만나보세요. 가상 체험은 여기까지입니다.", "Now meet the real gallery. The virtual experience ends here.")}</p>
        <Link to="/docent/$spotId" params={{ spotId: "exhibit" }} className="btn-big btn-primary mt-6 min-h-20">{tt("QR 도슨트 시작", "Start QR Docent")}</Link>
        <Link to="/feedback" className="btn-big btn-outline mt-3"><MessageSquare className="size-6" />{tt("의견 남기기", "Leave feedback")}</Link>
      </div>
      <div className="flex flex-col items-center gap-2 rounded-2xl bg-card p-4">
        <QrImage path="/docent/exhibit" size={200} alt={tt("QR 도슨트 QR 코드", "QR docent code")} />
        <span className="text-base">{tt("휴대폰으로 스캔", "Scan with your phone")}</span>
      </div>
    </section>
  );
}
