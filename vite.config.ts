// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin } from "vite";
import { loadEnv } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const modelViewerSsrStub = path.resolve(rootDir, "src/shims/model-viewer-ssr-stub.ts");

/**
 * Force `@google/model-viewer` onto an empty stub during SSR only.
 * A plain `ssr.resolve.alias` is not enough with Rolldown here: the package still
 * lands in a shared server chunk with `three`, and `/` + `/ride` evaluate `self`.
 */
function stubModelViewerOnSsr(): Plugin {
  return {
    name: "stub-model-viewer-on-ssr",
    enforce: "pre",
    resolveId(id, _importer, options) {
      if (options?.ssr && (id === "@google/model-viewer" || id.startsWith("@google/model-viewer/"))) {
        return modelViewerSsrStub;
      }
      return null;
    },
  };
}

// Load non-VITE secrets (e.g. OPENAI_API_KEY) into process.env for local/server runtime only.
// Do not put these into Vite `define` / import.meta.env — that would expose them to the browser.
const loadedEnv = loadEnv(
  process.env["NODE_ENV"] === "production" ? "production" : "development",
  process.cwd(),
  "",
);
for (const [key, value] of Object.entries(loadedEnv)) {
  if (key.startsWith("VITE_")) continue;
  if (process.env[key] === undefined) {
    process.env[key] = value;
  }
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Local-only: Lovable Cloud assets live behind /__l5e and are not in the GitHub clone.
  vite: {
    plugins: [stubModelViewerOnSsr()],
    server: {
      proxy: {
        "/__l5e": {
          target: "https://bucheon-museum-time-journey.lovable.app",
          changeOrigin: true,
        },
      },
    },
    // Keep the real browser package on the client, but never evaluate it during SSR.
    ssr: {
      resolve: {
        alias: {
          "@google/model-viewer": modelViewerSsrStub,
        },
      },
    },
  },
});
