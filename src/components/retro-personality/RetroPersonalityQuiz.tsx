import { useMemo, useState } from "react";
import quizData from "@/data/retroPersonalityQuiz.json";
import {
  calculateRetroResult,
  type QuizData,
  type QuizOption,
} from "@/retroPersonality";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

const data = quizData as QuizData;

type Step = "start" | "quiz" | "result";

export function RetroPersonalityQuiz() {
  const { tt } = useLang();
  const [step, setStep] = useState<Step>("start");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const question = data.questions[index];
  const selectedId = question ? answers[question.id] : undefined;
  const answeredCount = data.questions.filter((item) => answers[item.id]).length;
  const result = useMemo(() => calculateRetroResult(data, answers), [answers]);

  const reset = () => {
    setStep("start");
    setIndex(0);
    setAnswers({});
  };

  const selectOption = (option: QuizOption) => {
    if (!question) return;
    setAnswers((prev) => ({ ...prev, [question.id]: option.id }));
  };

  const goNext = () => {
    if (!question || !answers[question.id]) return;
    if (index < data.questions.length - 1) {
      setIndex((prev) => prev + 1);
      return;
    }
    if (result) setStep("result");
  };

  const goPrev = () => {
    if (index <= 0) return;
    setIndex((prev) => prev - 1);
  };

  const downloadCharacter = async () => {
    if (!result) return;
    const imagePath = result.type.image;
    try {
      const response = await fetch(imagePath);
      if (!response.ok) throw new Error("fetch failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${result.type.id}-8090-character.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(imagePath, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section className="retro-personality">
      {step === "start" ? (
        <div className="retro-card retro-hero">
          <p className="retro-eyebrow">{tt("8090 추억 성향 테스트", "8090 Memory Personality Test")}</p>
          <h1>{data.title}</h1>
          <p className="retro-subtitle">{data.subtitle}</p>
          <p className="retro-intro">{data.intro}</p>
          <ul className="retro-bullets">
            <li>{tt("질문 15개 · 각 3개 선택지", "15 questions · 3 choices each")}</li>
            <li>{tt("사진 촬영 없이 바로 시작", "No camera needed — start right away")}</li>
            <li>{tt("결과 캐릭터 6종 중 하나를 만나요", "Meet one of six memory characters")}</li>
          </ul>
          <Button
            type="button"
            className="retro-btn retro-btn-primary"
            onClick={() => {
              setStep("quiz");
              setIndex(0);
            }}
          >
            {tt("테스트 시작", "Start the test")}
          </Button>
        </div>
      ) : null}

      {step === "quiz" && question ? (
        <div className="retro-card">
          <div className="retro-progress-row">
            <p className="retro-progress">
              {index + 1} / {data.questionCount}
            </p>
            <div className="retro-progress-track" aria-hidden>
              <div
                className="retro-progress-fill"
                style={{ width: `${((index + 1) / data.questionCount) * 100}%` }}
              />
            </div>
          </div>

          <h2 className="retro-question">{question.prompt}</h2>

          <div className="retro-options" role="radiogroup" aria-label={tt("선택지", "Choices")}>
            {question.options.map((option) => {
              const checked = selectedId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  className={`retro-option ${checked ? "is-selected" : ""}`}
                  onClick={() => selectOption(option)}
                >
                  <span className="retro-option-icon" aria-hidden>
                    <img src={option.iconAsset} alt="" />
                  </span>
                  <span className="retro-option-label">{option.label}</span>
                </button>
              );
            })}
          </div>

          <div className="retro-nav">
            <Button type="button" variant="outline" className="retro-btn" onClick={goPrev} disabled={index === 0}>
              {tt("이전", "Previous")}
            </Button>
            <Button
              type="button"
              className="retro-btn retro-btn-primary"
              onClick={goNext}
              disabled={!selectedId || (index === data.questions.length - 1 && !result)}
            >
              {index === data.questions.length - 1
                ? tt("결과 보기", "See result")
                : tt("다음", "Next")}
            </Button>
          </div>
          <p className="retro-answered">
            {tt("응답 완료", "Answered")}: {answeredCount} / {data.questionCount}
          </p>
        </div>
      ) : null}

      {step === "result" && result ? (
        <div className="retro-card retro-result">
          <p className="retro-eyebrow">{tt("나의 8090 추억 캐릭터", "My 8090 memory character")}</p>
          <div className="retro-result-media">
            <img src={result.type.image} alt={result.type.name} />
          </div>
          <h2>{result.type.name}</h2>
          <p className="retro-subtitle">{result.type.subtitle}</p>
          <p className="retro-description">{result.type.description}</p>
          <div className="retro-traits">
            {result.type.traits.map((trait) => (
              <span key={trait} className="retro-trait">
                {trait}
              </span>
            ))}
          </div>
          <div className="retro-memories">
            <h3>{tt("내가 고른 추억", "Memories I picked")}</h3>
            <div className="retro-traits">
              {result.memoryTags.map((tag) => (
                <span key={tag} className="retro-trait retro-trait-memory">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="retro-nav">
            <Button type="button" variant="outline" className="retro-btn" onClick={reset}>
              {tt("다시 테스트하기", "Retake the test")}
            </Button>
            <Button type="button" className="retro-btn retro-btn-primary" onClick={() => void downloadCharacter()}>
              {tt("캐릭터 이미지 저장(PNG)", "Save character image (PNG)")}
            </Button>
          </div>
          <p className="retro-download-fallback">
            <a href={result.type.image} download={`${result.type.id}-8090-character.png`} target="_blank" rel="noreferrer">
              {tt("이미지 열기 / 다운로드 링크", "Open / download image link")}
            </a>
          </p>
        </div>
      ) : null}
    </section>
  );
}
