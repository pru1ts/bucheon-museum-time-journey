import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { TopBar } from "@/components/docent/TopBar";

export const Route = createFileRoute("/feedback")({
  head: () => ({
    meta: [
      { title: "의견 남기기 — 부천 타임라이드" },
      { name: "description", content: "부천 타임라이드 체험에 대한 간단한 의견을 남겨주세요." },
      { property: "og:title", content: "의견 남기기 — 부천 타임라이드" },
      { property: "og:description", content: "체험 만족도 2문항 설문" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Feedback,
});

function Scale({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <fieldset className="card-hanji p-4">
      <legend className="sr-only">{label}</legend>
      <p className="text-xl font-bold">{label}</p>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => onChange(n)} aria-pressed={value === n} className={`btn-big px-0 text-2xl ${value === n ? "btn-primary" : "btn-outline"}`}>{n}</button>
        ))}
      </div>
    </fieldset>
  );
}

function Feedback() {
  const { tt } = useLang();
  const [easy, setEasy] = useState(0);
  const [use, setUse] = useState(0);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const submit = () => {
    const prev = JSON.parse(localStorage.getItem("feedback") || "[]");
    prev.push({ understand: easy, usability: use, comment: note, at: new Date().toISOString() });
    localStorage.setItem("feedback", JSON.stringify(prev));
    setDone(true);
  };
  return (
    <main className="mx-auto max-w-md px-5 pb-10">
      <TopBar />
      {done ? (
        <section className="py-12 text-center">
          <CircleCheck className="mx-auto size-20 text-primary" />
          <h1 className="mt-4 text-3xl text-primary">{tt("감사합니다", "Thank you")}</h1>
          <p className="mt-2 text-lg">{tt("소중한 의견이 저장되었어요.", "Your feedback has been saved.")}</p>
          <Link to="/" className="btn-big btn-primary mt-8">{tt("처음으로", "Home")}</Link>
        </section>
      ) : (
        <section className="flex flex-col gap-4">
          <h1 className="text-3xl text-primary">{tt("의견 남기기", "Feedback")}</h1>
          <p className="text-base text-muted-foreground">1 = {tt("전혀 아니다", "Not at all")} · 5 = {tt("매우 그렇다", "Very much")}</p>
          <Scale label={tt("해설이 이해하기 쉬웠나요?", "Was the guide easy to understand?")} value={easy} onChange={setEasy} />
          <Scale label={tt("조작이 쉬웠나요?", "Was it easy to use?")} value={use} onChange={setUse} />
          <label className="card-hanji block p-4">
            <span className="text-xl font-bold">{tt("한 줄 의견", "One-line comment")}</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className="mt-3 min-h-14 w-full rounded-xl border-2 border-input bg-background px-4 text-lg" />
          </label>
          <button onClick={submit} disabled={!easy || !use} className="btn-big btn-gold min-h-20 disabled:opacity-40"><Send className="size-7" />{tt("제출하기", "Submit")}</button>
        </section>
      )}
    </main>
  );
}
