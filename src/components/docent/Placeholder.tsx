import type { ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { useLang } from "@/lib/i18n";

export function Placeholder({ label, className = "", children }: { label: string; className?: string; children?: ReactNode }) {
  const { tt } = useLang();
  return (
    <div className={`placeholder-box relative flex flex-col items-center justify-center gap-2 ${className}`}>
      <span className="absolute left-2 top-2 rounded bg-foreground px-2 py-1 text-sm font-bold text-background">{tt("교체 예정", "To be replaced")}</span>
      {children ?? <ImageOff className="size-10" aria-hidden />}
      <span className="px-4 text-center text-base">{label}</span>
    </div>
  );
}
