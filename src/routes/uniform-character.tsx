import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/docent/TopBar";
import { FaceCapturePrototype } from "@/components/uniform-character/FaceCapturePrototype";

export const Route = createFileRoute("/uniform-character")({
  head: () => ({
    meta: [
      { title: "나만의 3D 교복 캐릭터 만들기 — 부천 타임라이드" },
      {
        name: "description",
        content: "부천시립박물관 AI 3D 교복 캐릭터 체험을 위한 얼굴 촬영 프로토타입.",
      },
      { property: "og:title", content: "나만의 3D 교복 캐릭터 만들기 — 부천 타임라이드" },
      {
        property: "og:description",
        content: "카메라로 얼굴을 촬영하는 1단계 프로토타입",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: UniformCharacterPage,
});

function UniformCharacterPage() {
  return (
    <main className="page-shell">
      <TopBar />
      <div className="experience-main fade-in">
        <FaceCapturePrototype />
      </div>
    </main>
  );
}
