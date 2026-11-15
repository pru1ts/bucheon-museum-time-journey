import { Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Language" className="flex items-center gap-1 rounded-full border-2 border-primary bg-card p-1">
      <Languages className="ml-2 size-5 text-primary" aria-hidden />
      {(["ko", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`min-h-12 rounded-full px-4 text-base font-bold ${lang === l ? "bg-primary text-primary-foreground" : "text-primary"}`}
        >
          {l === "ko" ? "한국어" : "English"}
        </button>
      ))}
    </div>
  );
}
