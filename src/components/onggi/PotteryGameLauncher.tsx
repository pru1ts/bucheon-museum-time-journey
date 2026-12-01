import { useEffect, useState } from "react";
import PotteryGame from "./PotteryGame";

export default function PotteryGameLauncher() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      {/* 옹기전시실 옆에 표시할 체험 버튼 */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        style={{
          padding: "7px 13px",
          borderRadius: "20px",
          border: "1px solid #a87945",
          background: "#fffaf2",
          color: "#85572f",
          fontSize: "13px",
          fontWeight: 600,
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        체험해보기
      </button>

      {/* 게임 팝업 */}
      {isOpen && (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsOpen(false);
            }
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0, 0, 0, 0.72)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="옹기 만들기 체험"
            style={{
              width: "min(1000px, 100%)",
              maxHeight: "calc(100vh - 40px)",
              overflowY: "auto",
              background: "#fffaf2",
              borderRadius: "18px",
              padding: "20px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "16px",
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "21px",
                    color: "#543820",
                  }}
                >
                  나만의 옹기 만들기
                </h2>
                <p
                  style={{
                    margin: "5px 0 0",
                    fontSize: "13px",
                    color: "#94765b",
                  }}
                >
                  물레를 움직여 나만의 옹기를 만들어 보세요.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="체험 닫기"
                style={{
                  width: "36px",
                  height: "36px",
                  border: "none",
                  borderRadius: "50%",
                  background: "#eee3d5",
                  color: "#543820",
                  fontSize: "22px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ minHeight: "500px" }}>
              <PotteryGame onClose={() => setIsOpen(false)} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}