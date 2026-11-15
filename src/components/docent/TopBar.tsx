import { Link } from "@tanstack/react-router";
import { House } from "lucide-react";
import { LangToggle } from "./LangToggle";
import { useLang } from "@/lib/i18n";

export function TopBar() {
  const { tt } = useLang();
  return (
    <header className="flex items-center justify-between gap-2 py-3">
      <Link to="/" aria-label={tt("홈", "Home")} className="flex size-14 items-center justify-center rounded-full border-2 border-primary text-primary">
        <House className="size-7" />
      </Link>
      <LangToggle />
    </header>
  );
}
