import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/docent/TopBar";
import { RetroPersonalityQuiz } from "@/components/retro-personality/RetroPersonalityQuiz";

export const Route = createFileRoute("/retro-personality")({
  head: () => ({
    meta: [
      { title: "나의 8090 추억 캐릭터 테스트 — 부천 타임라이드" },
      {
        name: "description",
        content: "15문항으로 알아보는 8090 추억 성향 캐릭터 테스트.",
      },
      { property: "og:title", content: "나의 8090 추억 캐릭터 테스트 — 부천 타임라이드" },
      {
        property: "og:description",
        content: "사진 촬영 없이 즐기는 복고 성향 테스트",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RetroPersonalityPage,
});

function RetroPersonalityPage() {
  return (
    <main className="page-shell retro-personality-page">
      <TopBar />
      <div className="experience-main fade-in">
        <RetroPersonalityQuiz />
      </div>
    </main>
  );
}
