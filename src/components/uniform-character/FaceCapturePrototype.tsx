import { useEffect, useRef, useState } from "react";
import { FaceLandmarker, FilesetResolver, type FaceLandmarkerResult } from "@mediapipe/tasks-vision";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

type FlowStep = "consent" | "capture" | "ready" | "generating" | "done" | "failed";

type CaptureShot = {
  blob: Blob;
  objectUrl: string;
};

type GuidanceStatus = {
  ready: boolean;
  messageKo: string;
  messageEn: string;
  yawDegrees: number | null;
  stable: boolean;
};

type GeneratedCharacter = {
  objectUrl: string;
  background: "transparent" | "opaque" | "unknown";
};

const FRONT_YAW = { min: -12, max: 12, ideal: 0 } as const;
const MEDIAPIPE_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

function revokeUrl(url: string | null | undefined) {
  if (!url) return;
  URL.revokeObjectURL(url);
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function extractYawDegrees(matrixData: ArrayLike<number>): number {
  const r02 = matrixData[8] ?? 0;
  const clamped = Math.max(-1, Math.min(1, r02));
  return (Math.asin(clamped) * 180) / Math.PI;
}

function evaluateFrontFace(result: FaceLandmarkerResult | null, yawHistory: number[]): GuidanceStatus {
  if (!result || result.faceLandmarks.length === 0) {
    return {
      ready: false,
      messageKo: "얼굴이 감지되지 않았습니다. 얼굴을 화면 안에 맞춰 주세요.",
      messageEn: "No face detected. Keep your face inside the frame.",
      yawDegrees: null,
      stable: false,
    };
  }

  if (result.faceLandmarks.length > 1) {
    return {
      ready: false,
      messageKo: "한 명의 얼굴만 촬영해 주세요.",
      messageEn: "Please keep only one face in the frame.",
      yawDegrees: null,
      stable: false,
    };
  }

  const landmarks = result.faceLandmarks[0];
  if (!landmarks || landmarks.length === 0) {
    return {
      ready: false,
      messageKo: "얼굴을 다시 맞춰 주세요.",
      messageEn: "Please reposition your face.",
      yawDegrees: null,
      stable: false,
    };
  }

  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const point of landmarks) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const width = maxX - minX;
  const height = maxY - minY;

  if (minX < 0.04 || maxX > 0.96 || minY < 0.04 || maxY > 0.96) {
    return {
      ready: false,
      messageKo: "얼굴이 잘리지 않도록 조금 물러나 주세요.",
      messageEn: "Step back so your face is not cropped.",
      yawDegrees: null,
      stable: false,
    };
  }

  if (width < 0.22 || height < 0.28) {
    return {
      ready: false,
      messageKo: "얼굴이 너무 작습니다. 조금 더 가까이 와 주세요.",
      messageEn: "Your face is too small. Move a little closer.",
      yawDegrees: null,
      stable: false,
    };
  }

  if (Math.abs(centerX - 0.5) > 0.16 || Math.abs(centerY - 0.48) > 0.18) {
    return {
      ready: false,
      messageKo: "얼굴을 화면 중앙에 맞춰 주세요.",
      messageEn: "Center your face in the frame.",
      yawDegrees: null,
      stable: false,
    };
  }

  const matrix = result.facialTransformationMatrixes?.[0];
  if (!matrix?.data || matrix.data.length < 16) {
    return {
      ready: false,
      messageKo: "얼굴 각도 측정이 불안정합니다. 정면을 유지한 뒤 직접 촬영해 주세요.",
      messageEn: "Angle tracking is unstable. Face the camera and capture manually.",
      yawDegrees: null,
      stable: false,
    };
  }

  const yaw = extractYawDegrees(matrix.data);
  const nextHistory = [...yawHistory, yaw].slice(-8);
  const spread =
    nextHistory.length >= 4 ? Math.max(...nextHistory) - Math.min(...nextHistory) : Number.POSITIVE_INFINITY;
  const stable = nextHistory.length >= 4 && spread <= 10;
  const inRange = yaw >= FRONT_YAW.min && yaw <= FRONT_YAW.max;

  if (!stable) {
    return {
      ready: false,
      messageKo: "각도 측정이 흔들립니다. 정면을 유지한 뒤 직접 촬영해 주세요.",
      messageEn: "Angle reading is shaky. Hold a front pose, then capture yourself.",
      yawDegrees: yaw,
      stable: false,
    };
  }

  if (!inRange) {
    return {
      ready: false,
      messageKo: "정면을 바라봐 주세요. 고개를 너무 돌리지 마세요.",
      messageEn: "Face the camera directly. Avoid turning your head.",
      yawDegrees: yaw,
      stable: true,
    };
  }

  return {
    ready: true,
    messageKo: "정면이 적절합니다. 촬영 버튼을 눌러 주세요.",
    messageEn: "Front pose looks good. Press the capture button.",
    yawDegrees: yaw,
    stable: true,
  };
}

export function FaceCapturePrototype() {
  const { tt, lang } = useLang();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastDetectTs = useRef(0);
  const yawHistoryRef = useRef<number[]>([]);
  const generatingLockRef = useRef(false);

  const [step, setStep] = useState<FlowStep>("consent");
  const [consentChecked, setConsentChecked] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [detectorReady, setDetectorReady] = useState(false);
  const [detectorError, setDetectorError] = useState<string | null>(null);
  const [shot, setShot] = useState<CaptureShot | null>(null);
  const shotRef = useRef<CaptureShot | null>(null);
  const [generated, setGenerated] = useState<GeneratedCharacter | null>(null);
  const generatedRef = useRef<GeneratedCharacter | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [guidance, setGuidance] = useState<GuidanceStatus>({
    ready: false,
    messageKo: "카메라를 준비하는 중입니다.",
    messageEn: "Preparing the camera.",
    yawDegrees: null,
    stable: false,
  });

  shotRef.current = shot;
  generatedRef.current = generated;

  const cleanupCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const clearShot = () => {
    revokeUrl(shotRef.current?.objectUrl);
    setShot(null);
  };

  const clearGenerated = () => {
    revokeUrl(generatedRef.current?.objectUrl);
    setGenerated(null);
  };

  useEffect(() => {
    return () => {
      cleanupCamera();
      revokeUrl(shotRef.current?.objectUrl);
      revokeUrl(generatedRef.current?.objectUrl);
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- unmount-only cleanup
  }, []);

  useEffect(() => {
    if (step !== "capture") return;

    let cancelled = false;

    const start = async () => {
      setCameraError(null);
      setDetectorError(null);
      setDetectorReady(false);
      yawHistoryRef.current = [];

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        if (cancelled) {
          stopStream(stream);
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) {
          stopStream(stream);
          return;
        }
        video.srcObject = stream;
        await video.play();
      } catch (error) {
        if (cancelled) return;
        const denied =
          error instanceof DOMException &&
          (error.name === "NotAllowedError" || error.name === "PermissionDeniedError");
        setCameraError(
          denied
            ? tt(
                "카메라 권한이 거부되었습니다. 브라우저 설정에서 허용한 뒤 다시 시도해 주세요.",
                "Camera permission was denied. Allow access in browser settings and try again.",
              )
            : tt(
                "카메라를 열 수 없습니다. 다른 앱이 카메라를 사용 중인지 확인해 주세요.",
                "Could not open the camera. Check if another app is using it.",
              ),
        );
        return;
      }

      try {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: FACE_MODEL,
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numFaces: 2,
          outputFacialTransformationMatrixes: true,
        });
        if (cancelled) {
          landmarker.close();
          return;
        }
        landmarkerRef.current?.close();
        landmarkerRef.current = landmarker;
        setDetectorReady(true);
      } catch {
        if (cancelled) return;
        setDetectorError(
          tt(
            "얼굴 안내 모델을 불러오지 못했습니다. 촬영은 가능하지만 각도 안내는 제한됩니다.",
            "Could not load face guidance. You can still capture manually without angle assist.",
          ),
        );
        setGuidance({
          ready: true,
          messageKo: "얼굴 각도 자동 안내를 사용할 수 없습니다. 정면을 보고 직접 촬영해 주세요.",
          messageEn: "Automatic angle guidance is unavailable. Face forward and capture manually.",
          yawDegrees: null,
          stable: false,
        });
      }

      const loop = () => {
        if (cancelled) return;
        const video = videoRef.current;
        const landmarker = landmarkerRef.current;
        if (video && landmarker && video.readyState >= 2) {
          const now = performance.now();
          if (now - lastDetectTs.current > 90) {
            lastDetectTs.current = now;
            try {
              const result = landmarker.detectForVideo(video, now);
              const next = evaluateFrontFace(result, yawHistoryRef.current);
              if (next.yawDegrees !== null) {
                yawHistoryRef.current = [...yawHistoryRef.current, next.yawDegrees].slice(-8);
              } else {
                yawHistoryRef.current = [];
              }
              setGuidance(next);
            } catch {
              setGuidance({
                ready: false,
                messageKo: "얼굴 각도 측정이 불안정합니다. 직접 촬영해 주세요.",
                messageEn: "Angle tracking is unstable. Capture manually.",
                yawDegrees: null,
                stable: false,
              });
            }
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    };

    void start();

    return () => {
      cancelled = true;
      cleanupCamera();
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restart only when entering capture
  }, [step]);

  const captureFront = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0 || video.videoHeight === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) return;

    const objectUrl = URL.createObjectURL(blob);
    revokeUrl(shotRef.current?.objectUrl);
    setShot({ blob, objectUrl });
    cleanupCamera();
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
    setStep("ready");
  };

  const retake = () => {
    clearShot();
    clearGenerated();
    setErrorMessage(null);
    setStep("capture");
  };

  const resetAll = () => {
    cleanupCamera();
    clearShot();
    clearGenerated();
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
    generatingLockRef.current = false;
    setStep("consent");
    setConsentChecked(false);
    setCameraError(null);
    setDetectorError(null);
    setDetectorReady(false);
    setErrorMessage(null);
    setGuidance({
      ready: false,
      messageKo: "카메라를 준비하는 중입니다.",
      messageEn: "Preparing the camera.",
      yawDegrees: null,
      stable: false,
    });
  };

  const generateCharacter = async () => {
    if (!shot || generatingLockRef.current || step === "generating") return;
    generatingLockRef.current = true;
    setErrorMessage(null);
    setStep("generating");
    clearGenerated();

    try {
      const form = new FormData();
      form.append("face", shot.blob, "face.jpg");

      const response = await fetch("/api/uniform-character/generate", {
        method: "POST",
        body: form,
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        mimeType?: string;
        imageBase64?: string;
        background?: "transparent" | "opaque" | "unknown";
        messageKo?: string;
        messageEn?: string;
      };

      if (!response.ok || !payload.ok || !payload.imageBase64) {
        setErrorMessage(
          lang === "ko"
            ? payload.messageKo || "캐릭터를 만들지 못했습니다."
            : payload.messageEn || "Could not create the character.",
        );
        setStep("failed");
        return;
      }

      const binary = atob(payload.imageBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const pngBlob = new Blob([bytes], { type: payload.mimeType || "image/png" });
      const objectUrl = URL.createObjectURL(pngBlob);
      setGenerated({
        objectUrl,
        background: payload.background ?? "unknown",
      });
      setStep("done");
    } catch {
      setErrorMessage(
        tt(
          "네트워크 오류로 캐릭터를 만들지 못했습니다. 잠시 후 다시 시도해 주세요.",
          "A network error prevented character creation. Please try again shortly.",
        ),
      );
      setStep("failed");
    } finally {
      generatingLockRef.current = false;
    }
  };

  const downloadPng = () => {
    if (!generated) return;
    const anchor = document.createElement("a");
    anchor.href = generated.objectUrl;
    anchor.download = "my-school-avatar.png";
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const canGenerate = Boolean(shot) && (step === "ready" || step === "failed");

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div>
        <p className="eyebrow">{tt("교복 캐릭터 체험", "Uniform character")}</p>
        <h1 className="page-title mt-2">{tt("나만의 3D 교복 캐릭터 만들기", "Create my 3D uniform character")}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {tt(
            "카메라를 이용해 얼굴을 촬영하면 나와 닮은 교복 캐릭터를 만들 수 있습니다.",
            "Capture your face with the camera to create a school-uniform character that looks like you.",
          )}
        </p>
      </div>

      {step === "consent" ? (
        <div className="card-hanji flex flex-col gap-4 p-5">
          <h2 className="text-xl font-bold">{tt("촬영 전 안내 및 동의", "Notice and consent before capture")}</h2>
          <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>
              {tt(
                "브라우저 카메라로 정면 얼굴 사진 1장을 촬영합니다.",
                "You will capture one front-facing face photo with the browser camera.",
              )}
            </li>
            <li>
              {tt(
                "‘나만의 캐릭터 만들기’를 누르면 촬영한 얼굴 사진이 외부 AI(OpenAI) 이미지 처리 서비스로 전달됩니다.",
                "When you tap Create my character, the face photo is sent to an external AI (OpenAI) image service.",
              )}
            </li>
            <li>
              {tt(
                "사진은 이 웹사이트에 영구 저장되지 않으며, 페이지를 닫거나 체험을 취소하면 브라우저 메모리에서 삭제됩니다.",
                "Photos are not permanently stored on this website and are cleared from browser memory when you leave or cancel.",
              )}
            </li>
            <li>
              {tt(
                "생성된 캐릭터는 근현대 한국 교복에서 영감을 받은 일러스트이며, 특정 박물관 소장품을 복제한 것이 아닙니다.",
                "The result is an illustration inspired by modern Korean school uniforms, not a replica of a specific museum artifact.",
              )}
            </li>
          </ul>
          <label className="flex items-start gap-3 rounded-md border border-border bg-background/70 p-3 text-base">
            <input
              type="checkbox"
              className="mt-1 size-5"
              checked={consentChecked}
              onChange={(event) => setConsentChecked(event.target.checked)}
            />
            <span>
              {tt(
                "위 안내를 확인했으며, 카메라 이용과 외부 AI 이미지 처리에 동의합니다.",
                "I have read the notice and agree to camera use and external AI image processing.",
              )}
            </span>
          </label>
          <Button
            type="button"
            className="btn-big btn-primary"
            disabled={!consentChecked}
            onClick={() => setStep("capture")}
          >
            {tt("촬영 시작", "Start capture")}
          </Button>
        </div>
      ) : null}

      {step === "capture" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-lg font-semibold">{tt("정면 얼굴 촬영", "Front face capture")}</p>
            <Button type="button" variant="outline" onClick={resetAll}>
              {tt("체험 취소", "Cancel")}
            </Button>
          </div>

          {cameraError ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4" role="alert">
              <p>{cameraError}</p>
              <Button type="button" className="mt-3" onClick={() => setStep("consent")}>
                {tt("안내로 돌아가기", "Back to notice")}
              </Button>
            </div>
          ) : (
            <>
              <div className="relative overflow-hidden rounded-2xl border border-border bg-black">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="aspect-[4/3] w-full object-cover"
                  style={{ transform: "scaleX(-1)" }}
                />
                <div className="pointer-events-none absolute inset-6 rounded-[40%] border-2 border-dashed border-white/70" />
              </div>
              <canvas ref={canvasRef} className="hidden" aria-hidden />

              <div className="rounded-xl border border-border bg-background p-4">
                <p className="mt-1 text-muted-foreground">{tt(guidance.messageKo, guidance.messageEn)}</p>
                {guidance.yawDegrees !== null ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {tt("추정 각도", "Estimated yaw")}: {guidance.yawDegrees.toFixed(1)}°
                    {guidance.stable ? "" : ` · ${tt("불안정", "unstable")}`}
                  </p>
                ) : null}
                {detectorError ? <p className="mt-2 text-sm text-amber-800">{detectorError}</p> : null}
                {!detectorReady && !detectorError ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {tt("얼굴 안내를 준비하는 중입니다…", "Preparing face guidance…")}
                  </p>
                ) : null}
              </div>

              <Button type="button" className="btn-big btn-primary" onClick={() => void captureFront()}>
                {tt("정면 촬영하기", "Capture front")}
              </Button>
            </>
          )}
        </div>
      ) : null}

      {step === "ready" || step === "failed" ? (
        <div className="card-hanji flex flex-col gap-4 p-5">
          <h2 className="text-xl font-bold">{tt("정면 사진 미리보기", "Front photo preview")}</h2>
          {shot ? (
            <img
              src={shot.objectUrl}
              alt={tt("촬영한 정면 얼굴", "Captured front face")}
              className="mx-auto max-h-[420px] rounded-xl border border-border object-contain"
            />
          ) : null}
          {errorMessage ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={retake}>
              {tt("다시 촬영", "Retake")}
            </Button>
            <Button
              type="button"
              className="btn-big btn-primary"
              disabled={!canGenerate}
              onClick={() => void generateCharacter()}
            >
              {tt("나만의 캐릭터 만들기", "Create my character")}
            </Button>
            <Button type="button" variant="outline" onClick={resetAll}>
              {tt("체험 종료", "End experience")}
            </Button>
          </div>
        </div>
      ) : null}

      {step === "generating" ? (
        <div className="card-hanji flex flex-col items-center gap-4 p-8 text-center">
          <div className="size-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" aria-hidden />
          <p className="text-xl font-bold">{tt("나와 닮은 캐릭터를 만들고 있어요.", "Creating a character that looks like you.")}</p>
          <p className="text-muted-foreground">
            {tt("잠시만 기다려 주세요. 요청은 한 번만 전송됩니다.", "Please wait. Only one request is sent.")}
          </p>
          <Button type="button" className="btn-big btn-primary" disabled>
            {tt("생성 중…", "Generating…")}
          </Button>
        </div>
      ) : null}

      {step === "done" && generated ? (
        <div className="card-hanji flex flex-col gap-4 p-5">
          <h2 className="text-2xl font-bold">{tt("캐릭터 생성 완료", "Character ready")}</h2>
          <div
            className="mx-auto w-full max-w-md rounded-2xl border border-border p-4"
            style={{
              backgroundImage:
                "linear-gradient(45deg, #ddd 25%, transparent 25%), linear-gradient(-45deg, #ddd 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ddd 75%), linear-gradient(-45deg, transparent 75%, #ddd 75%)",
              backgroundSize: "20px 20px",
              backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
              backgroundColor: "#f7f7f7",
            }}
          >
            <img
              src={generated.objectUrl}
              alt={tt("생성된 교복 캐릭터", "Generated uniform character")}
              className="mx-auto max-h-[640px] w-full object-contain"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {generated.background === "transparent"
              ? tt("투명 배경 PNG로 생성되었습니다.", "Generated as a transparent-background PNG.")
              : generated.background === "opaque"
                ? tt(
                    "응답상 배경이 불투명할 수 있습니다. 아래 체커보드로 확인해 주세요.",
                    "The response may be opaque. Check against the checkerboard below.",
                  )
                : tt(
                    "투명 배경 여부는 응답에 명시되지 않았습니다. 체커보드 위에서 확인해 주세요.",
                    "Transparency was not specified in the response. Check against the checkerboard.",
                  )}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              className="btn-primary"
              onClick={() => {
                clearGenerated();
                setErrorMessage(null);
                setStep("ready");
              }}
            >
              {tt("다시 만들기", "Generate again")}
            </Button>
            <Button type="button" variant="outline" onClick={downloadPng}>
              {tt("PNG 다운로드", "Download PNG")}
            </Button>
            <Button type="button" variant="outline" onClick={retake}>
              {tt("처음부터 다시 촬영", "Start over with a new photo")}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
