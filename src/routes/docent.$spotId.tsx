import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Baby, User, GraduationCap, Volume2, Info, ChevronLeft, ChevronRight, Navigation, MessageSquare, Map as MapIcon, LayoutList, type LucideIcon } from "lucide-react";
import { getSpot, spots, type Level, type Lang, type Spot } from "@/data/museum";
import { useLang, speak, stopSpeak } from "@/lib/i18n";
import { TopBar } from "@/components/docent/TopBar";
import { StepDots } from "@/components/docent/ProgressBar";
import { DocentBubble } from "@/components/docent/DocentBubble";
import { SpotCard, spotIcons } from "@/components/docent/SpotCard";
import { Placeholder } from "@/components/docent/Placeholder";

export const Route = createFileRoute("/docent/$spotId")({
  loader: ({ params }) => {
    if (!getSpot(params.spotId)) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "QR 도슨트 — 부천 타임라이드" },
      { name: "description", content: "전시 공간의 QR을 찍고 바로 듣는 부천활박물관 디지털 도슨트." },
      { property: "og:title", content: "QR 도슨트 — 부천 타임라이드" },
      { property: "og:description", content: "원하는 전시 공간에서 바로 시작하는 도슨트 해설" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Docent,
});

function Docent() {
  const { spotId } = Route.useParams();
  const here = getSpot(spotId)!;
  const { tt } = useLang();
  const [step, setStep] = useState(1);
  const [level, setLevel] = useState<Level>("general");
  const [selected, setSelected] = useState<Spot>(here);
  useEffect(() => { setSelected(here); setStep(1); }, [spotId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeak(), []);
  useEffect(() => { stopSpeak(); window.scrollTo(0, 0); }, [step]);

  const labels = [tt("시작", "Start"), tt("해설", "Guide"), tt("공간", "Spaces"), tt("지도", "Map"), tt("길안내", "Route")];
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-5">
      <TopBar />
      <main className="flex-1 pb-6">
        {step === 1 && <StepStart here={here} level={level} setLevel={setLevel} onNext={() => setStep(2)} />}
        {step === 2 && <StepGuide spot={selected} level={level} onNext={() => setStep(3)} />}
        {step === 3 && <StepSpaces selected={selected} onPick={(s) => { setSelected(s); setStep(2); }} onMap={() => setStep(4)} />}
        {step === 4 && <StepMap here={here} target={selected} onNext={() => setStep(5)} />}
        {step === 5 && <StepRoute here={here} target={selected} />}
      </main>
      <nav className="sticky bottom-0 border-t border-border bg-background py-3">
        <div className="mb-2 flex gap-2">
          {step > 1 && <button onClick={() => setStep(step - 1)} className="btn-big btn-outline min-h-14 text-lg"><ChevronLeft className="size-6" />{tt("이전", "Back")}</button>}
          {step > 1 && step < 5 && <button onClick={() => setStep(step + 1)} className="btn-big btn-primary min-h-14 text-lg">{tt("다음", "Next")}<ChevronRight className="size-6" /></button>}
        </div>
        <StepDots step={step} total={5} labels={labels} />
      </nav>
    </div>
  );
}

function StepStart({ here, level, setLevel, onNext }: { here: Spot; level: Level; setLevel: (l: Level) => void; onNext: () => void }) {
  const { lang, setLang, t, tt } = useLang();
  const levels: [Level, LucideIcon, string][] = [["child", Baby, tt("어린이", "Kids")], ["general", User, tt("일반", "General")], ["deep", GraduationCap, tt("심화", "In-depth")]];
  const langs: [Lang, string][] = [["ko", "한국어"], ["en", "English"]];
  return (
    <section>
      <h1 className="text-3xl leading-tight text-primary">{tt("전시실 QR 도슨트", "Gallery QR Docent")}</h1>
      <p className="mt-1 text-lg">{tt("원하는 전시 공간에서 바로 시작", "Start right where you are")}</p>
      <p className="mt-3 rounded-xl bg-secondary p-3 text-lg font-bold">{tt("현재 위치", "You are at")}: {t(here.name)}</p>
      <h2 className="mt-6 text-xl">{tt("해설 난이도", "Guide level")}</h2>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {levels.map(([id, Icon, label]) => (
          <button key={id} onClick={() => setLevel(id)} aria-pressed={level === id} className={`btn-big min-h-24 flex-col gap-1 px-2 text-lg ${level === id ? "btn-primary" : "btn-outline"}`}><Icon className="size-8" />{label}</button>
        ))}
      </div>
      <h2 className="mt-6 text-xl">{tt("언어", "Language")}</h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {langs.map(([id, label]) => (
          <button key={id} onClick={() => setLang(id)} aria-pressed={lang === id} className={`btn-big ${lang === id ? "btn-primary" : "btn-outline"}`}>{label}</button>
        ))}
      </div>
      <button onClick={onNext} className="btn-big btn-gold mt-8 min-h-20 text-2xl">{tt("시작하기", "Start")}</button>
    </section>
  );
}

function StepGuide({ spot, level, onNext }: { spot: Spot; level: Level; onNext: () => void }) {
  const { lang, t, tt } = useLang();
  const [i, setI] = useState(0);
  const [detail, setDetail] = useState(false);
  useEffect(() => { setI(0); setDetail(false); }, [spot.id]);
  const art = spot.artifacts[i];
  const text = art ? t(art.text[detail ? "deep" : level]) : t(spot.text[level]);
  const n = spot.artifacts.length;
  return (
    <section>
      <p className="font-bold text-gold">02 {tt("역사와 유물", "History & Artifacts")}</p>
      <h1 className="text-2xl leading-snug text-primary">{t(spot.name)}</h1>
      {art && <p className="mt-1 text-base">{t(spot.text[level])}</p>}
      <div className="relative mt-4">
        <Placeholder className="aspect-square" label={art ? `${tt("유물 이미지", "Artifact image")}: ${t(art.name)}` : `${tt("공간 이미지", "Space image")}: ${t(spot.short)}`} />
        {n > 1 && (
          <>
            <button onClick={() => { setI((i - 1 + n) % n); setDetail(false); }} aria-label={tt("이전 유물", "Previous")} className="btn-primary absolute left-2 top-1/2 flex size-14 -translate-y-1/2 items-center justify-center rounded-full"><ChevronLeft className="size-8" /></button>
            <button onClick={() => { setI((i + 1) % n); setDetail(false); }} aria-label={tt("다음 유물", "Next")} className="btn-primary absolute right-2 top-1/2 flex size-14 -translate-y-1/2 items-center justify-center rounded-full"><ChevronRight className="size-8" /></button>
          </>
        )}
      </div>
      {art && <p className="mt-2 text-center text-xl font-bold">{t(art.name)} <span className="text-base font-normal text-muted-foreground">({i + 1}/{n})</span></p>}
      <div className="mt-4"><DocentBubble text={text} /></div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => speak(text, lang)} className="btn-big btn-primary"><Volume2 className="size-7" />{tt("음성 듣기", "Listen")}</button>
        <button onClick={() => setDetail((d) => !d)} disabled={!art} aria-pressed={detail} className="btn-big btn-outline disabled:opacity-40"><Info className="size-7" />{tt("유물 자세히", "Details")}</button>
      </div>
      <button onClick={onNext} className="btn-big btn-outline mt-3"><LayoutList className="size-6" />{tt("다른 전시 공간", "Other spaces")}</button>
    </section>
  );
}

function StepSpaces({ selected, onPick, onMap }: { selected: Spot; onPick: (s: Spot) => void; onMap: () => void }) {
  const { tt } = useLang();
  return (
    <section>
      <p className="font-bold text-gold">03 {tt("전시 공간 선택", "Choose a Space")}</p>
      <h1 className="text-2xl text-primary">{tt("어디를 둘러볼까요?", "Where to next?")}</h1>
      <div className="mt-4 flex flex-col gap-3">
        {spots.map((s) => <SpotCard key={s.id} spot={s} active={s.id === selected.id} onClick={() => onPick(s)} />)}
      </div>
      <button onClick={onMap} className="btn-big btn-gold mt-5"><MapIcon className="size-7" />{tt("지도에서 보기", "View on map")}</button>
    </section>
  );
}

function FloorPlan({ here, target, route }: { here: Spot; target: Spot; route?: boolean }) {
  const { t, tt } = useLang();
  return (
    <div className="relative">
      <span className="absolute left-2 top-2 z-10 rounded bg-foreground px-2 py-1 text-sm font-bold text-background">{tt("도면 교체 필요", "Floor plan needed")}</span>
      <svg viewBox="0 0 310 250" className="w-full rounded-2xl border-2 border-dashed border-muted-foreground bg-card" role="img" aria-label={tt("박물관 평면도 도식", "Museum floor plan diagram")}>
        {spots.map((s) => (
          <g key={s.id}>
            <rect x={s.pin.x - 65} y={s.pin.y - 45} width={130} height={90} rx={8} className={s.id === target.id ? "fill-secondary stroke-gold" : "fill-muted stroke-border"} strokeWidth={s.id === target.id ? 4 : 2} />
            <text x={s.pin.x} y={s.pin.y + 35} textAnchor="middle" className="fill-foreground text-[13px] font-bold">{t(s.short)}</text>
          </g>
        ))}
        {route && here.id !== target.id && (
          <path d={`M${here.pin.x} ${here.pin.y} L${here.pin.x} 125 L${target.pin.x} 125 L${target.pin.x} ${target.pin.y}`} fill="none" className="animate-path stroke-primary" strokeWidth={6} strokeLinecap="round" />
        )}
        {spots.map((s) => {
          const isHere = s.id === here.id;
          return (
            <g key={s.id}>
              {isHere && <circle cx={s.pin.x} cy={s.pin.y} r={10} className="animate-ring fill-gold" />}
              <circle cx={s.pin.x} cy={s.pin.y} r={isHere ? 12 : 8} className={isHere ? "fill-gold stroke-foreground" : s.id === target.id ? "fill-primary" : "fill-muted-foreground"} strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex gap-4 text-base">
        <span className="flex items-center gap-2"><span className="size-4 rounded-full bg-gold" />{tt("현재 위치", "You are here")}</span>
        <span className="flex items-center gap-2"><span className="size-4 rounded-full bg-primary" />{tt("목적지", "Destination")}</span>
      </div>
    </div>
  );
}

function StepMap({ here, target, onNext }: { here: Spot; target: Spot; onNext: () => void }) {
  const { t, tt } = useLang();
  return (
    <section>
      <p className="font-bold text-gold">04 {tt("박물관 지도", "Museum Map")}</p>
      <h1 className="text-2xl text-primary">{tt("지금 여기에 있어요", "You are here")}</h1>
      <p className="mt-1 text-lg">{t(here.name)}</p>
      <div className="mt-4"><FloorPlan here={here} target={target} /></div>
      <button onClick={onNext} className="btn-big btn-gold mt-5"><Navigation className="size-7" />{tt("길안내로", "Get directions")}</button>
    </section>
  );
}

function StepRoute({ here, target }: { here: Spot; target: Spot }) {
  const { t, tt } = useLang();
  const [started, setStarted] = useState(false);
  const Icon = spotIcons[target.id];
  return (
    <section>
      <p className="font-bold text-gold">05 {tt("길안내", "Directions")}</p>
      <h1 className="flex items-center gap-2 text-2xl text-primary"><Icon className="size-7" />{t(target.short)}</h1>
      <p className="mt-1 text-lg">{t(here.short)} → {t(target.short)}</p>
      <div className="mt-4">{started ? <FloorPlan here={here} target={target} route /> : <Placeholder className="aspect-video" label={tt("길안내 화살표 애니메이션", "Direction arrow animation")}><Navigation className="size-12" /></Placeholder>}</div>
      <p className="mt-2 text-base text-muted-foreground">{tt("현장 동선 기준", "Based on on-site routes")}</p>
      {here.id === target.id && <p className="mt-2 text-lg font-bold">{tt("이미 이 공간에 있어요.", "You are already here.")}</p>}
      <button onClick={() => setStarted(true)} className="btn-big btn-primary mt-4 min-h-20"><Navigation className="size-7" />{tt("길안내 시작", "Start directions")}</button>
      <Link to="/feedback" className="btn-big btn-outline mt-3"><MessageSquare className="size-6" />{tt("의견 남기기", "Leave feedback")}</Link>
    </section>
  );
}
