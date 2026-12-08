// PathFinder build config: TanStack Start + React + Tailwind 4, with nitro for deploys.
// nitro picks the host on its own (Vercel when VERCEL is set); anywhere else it builds
// for Cloudflare Workers. Never set ssr.external or resolve.external: a Worker cannot
// resolve modules at runtime. Hosting compresses at the edge, so no compression plugin.
import { defineConfig, type UserConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(async ({ command }): Promise<UserConfig> => {
  // nitro is only needed for production builds, not for `vite dev`.
  const deploy =
    command === "build"
      ? [(await import("nitro/vite")).nitro({ defaultPreset: "cloudflare-module" })]
      : [];

  return {
    server: { host: "::", port: 8080 },
    css: { transformer: "lightningcss" },
    resolve: {
      alias: { "@": `${process.cwd()}/src` },
      dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
    },
    plugins: [
      tailwindcss(),
      tsConfigPaths({ projects: ["./tsconfig.json"] }),
      tanstackStart({
        // Our SSR error wrapper lives in src/server.ts.
        server: { entry: "server" },
        // Server-only code must never reach the browser bundle.
        importProtection: {
          behavior: "error",
          client: { files: ["**/server/**"], specifiers: ["server-only"] },
        },
      }),
      ...deploy,
      viteReact(),
      // Offline support (published site only; src/lib/pwa.ts is the sole registrar). Manifest lives in public/.
      VitePWA({
        registerType: "autoUpdate",
        injectRegister: null,
        devOptions: { enabled: false },
        manifest: false,
        outDir: "dist/client",
        filename: "sw.js",
        workbox: {
          navigateFallback: null,
          globPatterns: ["**/*.{js,css,svg,png,ico,woff2,webmanifest}"],
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              urlPattern: ({ request, url }) =>
                request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),
              handler: "NetworkFirst",
              options: { networkTimeoutSeconds: 4 },
            },
            {
              urlPattern: ({ url }) => url.origin === "https://fonts.googleapis.com",
              handler: "StaleWhileRevalidate",
              options: { cacheName: "pf-font-css" },
            },
            {
              urlPattern: ({ url }) => url.origin === "https://fonts.gstatic.com",
              handler: "CacheFirst",
              options: {
                cacheName: "pf-fonts",
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
      }),
    ],
  };
});
