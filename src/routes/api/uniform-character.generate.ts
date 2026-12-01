import { createFileRoute } from "@tanstack/react-router";
import { generateUniformCharacterFromFace } from "@/server/uniform-character.server";

export const Route = createFileRoute("/api/uniform-character/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const contentType = request.headers.get("content-type") ?? "";
        if (!contentType.toLowerCase().includes("multipart/form-data")) {
          return Response.json(
            {
              ok: false,
              messageKo: "잘못된 요청 형식입니다.",
              messageEn: "Invalid request format.",
            },
            { status: 400 },
          );
        }

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return Response.json(
            {
              ok: false,
              messageKo: "요청 본문을 읽지 못했습니다.",
              messageEn: "Could not read the request body.",
            },
            { status: 400 },
          );
        }

        const face = form.get("face");
        if (!(face instanceof File)) {
          return Response.json(
            {
              ok: false,
              messageKo: "얼굴 사진이 필요합니다.",
              messageEn: "A face photo is required.",
            },
            { status: 400 },
          );
        }

        const result = await generateUniformCharacterFromFace(face);
        if (!result.ok) {
          return Response.json(
            {
              ok: false,
              messageKo: result.messageKo,
              messageEn: result.messageEn,
            },
            { status: result.status },
          );
        }

        return Response.json({
          ok: true,
          mimeType: result.mimeType,
          imageBase64: result.imageBase64,
          background: result.background,
        });
      },
    },
  },
});
