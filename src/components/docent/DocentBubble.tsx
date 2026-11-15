import { UserRound } from "lucide-react";
import { useLang } from "@/lib/i18n";

export function DocentBubble({ text }: { text: string }) {
  const { tt } = useLang();
  return (
    <div className="flex items-start gap-3">
      <div className="flex shrink-0 flex-col items-center gap-1">
        <div className="flex size-16 items-center justify-center rounded-full border-2 border-dashed border-gold bg-muted" aria-label={tt("도슨트 아바타 (교체 예정)", "Docent avatar (placeholder)")}>
          <UserRound className="size-8 text-muted-foreground" aria-hidden />
        </div>
        <span className="text-sm font-bold">{tt("도슨트", "Docent")}</span>
      </div>
      <div className="relative flex-1 rounded-2xl rounded-tl-none border-2 border-primary bg-card p-4 text-lg leading-relaxed">{text}</div>
    </div>
  );
}
