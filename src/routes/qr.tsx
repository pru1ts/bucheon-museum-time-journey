import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { spots } from "@/data/museum";
import { useLang } from "@/lib/i18n";
import { TopBar } from "@/components/docent/TopBar";
import { QrImage } from "@/components/docent/QrImage";

export const Route = createFileRoute("/qr")({
  head: () => ({
    meta: [
      { title: "공간별 QR 인쇄 — 부천 타임라이드" },
      { name: "description", content: "부천시립박물관 전시실 5곳의 도슨트 QR 코드 인쇄용 페이지." },
      { property: "og:title", content: "공간별 QR 인쇄 — 부천 타임라이드" },
      { property: "og:description", content: "전시실 5곳의 도슨트 QR 코드" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QrPage,
});

function QrPage() {
  const { t, tt } = useLang();
  return (
    <main className="page-shell">
      <div className="no-print"><TopBar /></div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl text-primary">{tt("공간별 QR", "QR by Space")}</h1>
        <Button onClick={() => window.print()} className="no-print btn-big btn-primary w-auto"><Printer className="size-6" />{tt("인쇄", "Print")}</Button>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 min-[1200px]:grid-cols-3">
        {spots.filter(s => s.building).map((s) => (
          <div key={s.id} className="card-hanji flex flex-col items-center gap-3 p-5 break-inside-avoid">
            <QrImage path={`/docent/${s.id}`} size={200} alt={t(s.name)} />
            <p className="text-center text-xl font-bold">{t(s.name)}</p>
            
          </div>
        ))}
      </div>
    </main>
  );
}
