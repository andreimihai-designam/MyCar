import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "/MyCar/",
  plugins: [
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["icon.svg", "apple-touch-icon.png"],
      manifest: {
        id: "/MyCar/",
        name: "JARVIS Auto — Obsidian Edition",
        short_name: "JARVIS Auto",
        lang: "ro",
        start_url: "/MyCar/",
        scope: "/MyCar/",
        display: "standalone",
        background_color: "#0B0D10",
        theme_color: "#0B0D10",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        navigateFallback: "/MyCar/index.html",
        globPatterns: ["**/*.{js,css,html,png,svg,woff2,glb}"],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
