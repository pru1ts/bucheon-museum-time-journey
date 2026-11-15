import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, CalendarX, Ticket, MapPin, Phone, Train, QrCode, type LucideIcon } from "lucide-react";
import { museum } from "@/data/museum";
import { useLang } from "@/lib/i18n";
import { TopBar } from "@/components/docent/TopBar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "부천 타임라이드 — 부천활박물관 디지털 도슨트" },
      { name: "description", content: "부천활박물관의 시간여행 어트랙션과 QR 도슨트를 앱 설치 없이 브라우저에서 체험하세요." },
      { property: "og:title", content: "부천 타임라이드" },
      { property: "og:description", content: "부천활박물관 시간여행 어트랙션과 QR 도슨트" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, tt } = useLang();
  const info: [LucideIcon, string, string][] = [
    [Clock, tt("운영시간", "Hours"), t(museum.hours)],
    [CalendarX, tt("휴관일", "Closed"), t(museum.closed)],
    [Ticket, tt("관람료", "Admission"), t(museum.fee)],
    [MapPin, tt("주소", "Address"), t(museum.address)],
    [Phone, tt("문의", "Contact"), museum.phone],
  ];
  return (
    <main className="mx-auto max-w-md px-5 pb-10">
      <TopBar />
      <section className="py-8">
        <p className="text-base font-bold text-gold">{t(museum.name)}</p>
        <h1 className="mt-1 text-5xl text-primary">{t(museum.serviceName)}</h1>
        <p className="mt-3 text-lg">{t(museum.tagline)}</p>
      </section>
      <div className="flex flex-col gap-4">
        <Link to="/ride" className="btn-big btn-primary min-h-20"><Train className="size-8" />{tt("시간여행 어트랙션 타기", "Ride the Time Attraction")}</Link>
        <Link to="/docent/$spotId" params={{ spotId: "exhibit" }} className="btn-big btn-gold min-h-20"><QrCode className="size-8" />{tt("QR 도슨트 체험하기", "Try the QR Docent")}</Link>
      </div>
      <section className="card-hanji mt-8 p-5">
        <h2 className="text-2xl text-primary">{tt("방문 안내", "Visitor Info")}</h2>
        <dl className="mt-3 divide-y divide-border">
          {info.map(([Icon, k, v]) => (
            <div key={k} className="flex gap-3 py-3">
              <Icon className="mt-1 size-6 shrink-0 text-primary" aria-hidden />
              <div><dt className="text-base font-bold">{k}</dt><dd className="text-lg">{k === tt("문의", "Contact") ? <a className="underline" href={`tel:${v}`}>{v}</a> : v}</dd></div>
            </div>
          ))}
        </dl>
      </section>
      <nav className="mt-6 flex justify-center gap-6 text-base underline">
        <Link to="/feedback">{tt("의견 남기기", "Feedback")}</Link>
        <Link to="/qr">{tt("QR 인쇄", "Print QR")}</Link>
      </nav>
    </main>
  );
}
