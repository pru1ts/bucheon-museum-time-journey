import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LangProvider, useLang } from "../lib/i18n";
import { ExperienceProvider } from "@/lib/experience";
import { KioskIdleGuard } from "@/components/docent/KioskIdleGuard";
import { Button } from "@/components/ui/button";
import { useState } from "react";

function NotFoundComponent() {
  const { tt } = useLang();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{tt("페이지를 찾을 수 없어요", "Page not found")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {tt("요청한 전시실이나 페이지가 없어요.", "This gallery or page does not exist.")}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {tt("처음으로", "Home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const { tt } = useLang();
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {tt("화면을 열지 못했어요", "This page did not load")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {tt("다시 시도하거나 처음 화면으로 돌아가 주세요.", "Try again or return home.")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {tt("다시 시도", "Try again")}
          </Button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {tt("처음으로", "Home")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  validateSearch: (search: Record<string, unknown>): {
    kiosk?: number | undefined;
    lang?: string | undefined;
    step?: number | undefined;
    target?: string | undefined;
    quality?: "low" | "medium" | "high" | undefined;
  } => ({
    kiosk: Number(search['kiosk']) === 1 ? 1 : undefined,
    lang: search['lang'] === "ko" || search['lang'] === "en" ? search['lang'] : undefined,
    step: Number(search['step']) >= 1 && Number(search['step']) <= 4 ? Number(search['step']) : undefined,
    target: typeof search['target'] === "string" ? search['target'] : undefined,
    quality:
      search['quality'] === "low" || search['quality'] === "medium" || search['quality'] === "high"
        ? search['quality']
        : undefined,
  }),
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "부천 타임라이드 — 부천시립박물관 디지털 도슨트" },
      { name: "description", content: "부천시립박물관 시간여행 어트랙션과 QR 도슨트" },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "부천 타임라이드 — 부천시립박물관 디지털 도슨트" },
      { property: "og:description", content: "부천시립박물관 시간여행 어트랙션과 QR 도슨트" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700&family=Noto+Sans+KR:wght@400;500;700&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [session, setSession] = useState(0);
  const router = useRouter();
  const resetSession = () => {
    localStorage.removeItem("lang");
    void router.navigate({ to: "/", search: { kiosk: 1 }, replace: true });
    setSession(s => s + 1);
  };

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <LangProvider key={session}>
        <ExperienceProvider>
          <Outlet />
          <KioskIdleGuard onReset={resetSession} />
        </ExperienceProvider>
      </LangProvider>
    </QueryClientProvider>
  );
}
