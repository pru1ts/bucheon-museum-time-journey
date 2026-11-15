import { Archive, HandHeart, Hammer, Target, ChevronRight, type LucideIcon } from "lucide-react";
import type { Spot, SpotId } from "@/data/museum";
import { useLang } from "@/lib/i18n";

export const spotIcons: Record<SpotId, LucideIcon> = { exhibit: Archive, donation: HandHeart, demo: Hammer, range: Target };

export function SpotCard({ spot, onClick, active }: { spot: Spot; onClick?: () => void; active?: boolean }) {
  const { t } = useLang();
  const Icon = spotIcons[spot.id];
  return (
    <button onClick={onClick} className={`card-hanji flex min-h-20 w-full items-center gap-4 p-4 text-left ${active ? "ring-4 ring-gold" : ""}`}>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Icon className="size-7" aria-hidden />
      </span>
      <span className="flex-1 text-lg font-bold leading-snug">{t(spot.name)}</span>
      <ChevronRight className="size-6 text-primary" aria-hidden />
    </button>
  );
}
