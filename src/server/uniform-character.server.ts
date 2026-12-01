export const MAX_FACE_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ALLOWED_FACE_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export const UNIFORM_CHARACTER_PROMPT = `입력된 사진 속 인물의 얼굴을 캐릭터의 얼굴 참고 이미지로 사용한다.

입력 사진 속 인물의 정체성을 시각적으로 최대한 유지한다.

얼굴형, 이마, 눈의 형태와 간격, 눈썹, 코, 입술, 턱선, 피부색, 헤어스타일의 특징을 최대한 비슷하게 재현한다.

얼굴을 임의로 다른 사람처럼 바꾸지 않는다.
지나치게 아기처럼 만들거나 얼굴을 과장하지 않는다.

캐릭터는 전신이 모두 보이는 고품질 2D 일러스트로 제작한다.

스타일은 고품질 3D 애니메이션 캐릭터를 2D 이미지로 렌더링한 듯한 스타일로 한다.

한국의 근현대 학교 교복을 착용한다.

교복은 단정하고 역사적인 분위기를 가진 디자인으로 표현한다.

교복과 어울리는 가방, 책, 모자 등의 소품을 자연스럽게 추가한다.

인물은 화면 중앙에 서 있고 머리부터 발끝까지 전신이 모두 보여야 한다.

두 팔과 두 다리가 자연스러운 비율로 표현되어야 한다.

배경은 투명하게 한다.

결과물은 캐릭터 한 명만 포함한 세로형 전신 일러스트로 만든다.

얼굴과 신체가 잘리거나 화면 밖으로 나가면 안 된다.

참고: 프로젝트에 박물관 소장 교복의 검증된 참고 이미지가 없으므로, 실제 박물관 소장품이라고 주장하지 말고 근현대 한국 교복에서 영감을 받은 단정한 디자인으로 표현한다.`;

const OPENAI_IMAGES_EDIT_URL = "https://api.openai.com/v1/images/edits";
const OPENAI_IMAGE_MODEL = "gpt-image-2.5-sunburst";

export type GenerateCharacterSuccess = {
  ok: true;
  imageBase64: string;
  mimeType: "image/png";
  background: "transparent" | "opaque" | "unknown";
};

export type GenerateCharacterFailure = {
  ok: false;
  status: number;
  messageKo: string;
  messageEn: string;
};

export type GenerateCharacterResult = GenerateCharacterSuccess | GenerateCharacterFailure;

function getOpenAIApiKey(): { key?: string; invalid?: boolean } {
  // Server-only. Bracket access avoids accidental static inlining of the secret.
  const key = process.env["OPENAI_API_KEY"]?.trim();
  if (!key) return {};
  // HTTP Authorization values must be ByteString (Latin-1). Reject corrupted keys quietly.
  if ([...key].some((char) => char.charCodeAt(0) > 255)) {
    return { invalid: true };
  }
  return { key };
}

function failure(
  status: number,
  messageKo: string,
  messageEn: string,
): GenerateCharacterFailure {
  return { ok: false, status, messageKo, messageEn };
}

export function validateFaceUpload(file: File | null): GenerateCharacterFailure | null {
  if (!file) {
    return failure(400, "얼굴 사진이 필요합니다.", "A face photo is required.");
  }
  if (!ALLOWED_FACE_MIME.has(file.type)) {
    return failure(
      400,
      "지원하지 않는 이미지 형식입니다. JPEG, PNG, WebP만 사용할 수 있습니다.",
      "Unsupported image type. Please use JPEG, PNG, or WebP.",
    );
  }
  if (file.size <= 0 || file.size > MAX_FACE_UPLOAD_BYTES) {
    return failure(
      400,
      "이미지 용량이 너무 큽니다. 8MB 이하로 다시 촬영해 주세요.",
      "The image is too large. Please recapture under 8MB.",
    );
  }
  return null;
}

export async function generateUniformCharacterFromFace(file: File): Promise<GenerateCharacterResult> {
  const validationError = validateFaceUpload(file);
  if (validationError) return validationError;

  const apiKeyResult = getOpenAIApiKey();
  if (apiKeyResult.invalid) {
    return failure(
      503,
      "이미지 생성 설정이 올바르지 않습니다. API 키를 다시 등록해 주세요.",
      "Image generation is misconfigured. Please re-register the API key.",
    );
  }
  if (!apiKeyResult.key) {
    return failure(
      503,
      "이미지 생성 서비스가 아직 설정되지 않았습니다. 관리자에게 문의해 주세요.",
      "Image generation is not configured yet. Please contact the administrator.",
    );
  }

  // Official Images Edit multipart example uses image[] file fields.
  const outbound = new FormData();
  outbound.append("image[]", file, file.name || "face.jpg");
  outbound.append("prompt", UNIFORM_CHARACTER_PROMPT);
  outbound.append("model", OPENAI_IMAGE_MODEL);
  outbound.append("output_format", "png");
  outbound.append("size", "1024x1536");
  outbound.append("quality", "medium");
  outbound.append("background", "transparent");
  outbound.append("n", "1");

  let response: Response;
  try {
    response = await fetch(OPENAI_IMAGES_EDIT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKeyResult.key}`,
      },
      body: outbound,
    });
  } catch {
    return failure(
      502,
      "이미지 생성 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      "Could not reach the image service. Please try again later.",
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return failure(
      502,
      "이미지 생성 응답을 읽지 못했습니다.",
      "Could not read the image generation response.",
    );
  }

  if (!response.ok) {
    // Do not forward provider details that might include request content or secrets.
    if (response.status === 401 || response.status === 403) {
      return failure(
        503,
        "이미지 생성 인증에 실패했습니다. 관리자에게 문의해 주세요.",
        "Image generation authentication failed. Please contact the administrator.",
      );
    }
    if (response.status === 429) {
      return failure(
        429,
        "요청이 많아 잠시 후 다시 시도해 주세요.",
        "Too many requests. Please try again shortly.",
      );
    }
    return failure(
      502,
      "캐릭터를 만들지 못했습니다. 사진을 다시 촬영한 뒤 시도해 주세요.",
      "Could not create the character. Please retake the photo and try again.",
    );
  }

  const record = payload as {
    background?: string;
    data?: Array<{ b64_json?: string }>;
  };
  const imageBase64 = record.data?.[0]?.b64_json;
  if (!imageBase64 || typeof imageBase64 !== "string") {
    return failure(
      502,
      "생성된 이미지를 받지 못했습니다.",
      "No generated image was returned.",
    );
  }

  const background =
    record.background === "transparent" || record.background === "opaque"
      ? record.background
      : "unknown";

  return {
    ok: true,
    imageBase64,
    mimeType: "image/png",
    background,
  };
}
