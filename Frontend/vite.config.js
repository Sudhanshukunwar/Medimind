import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import "./ocr-assets.mjs";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "MediMind Health",
        short_name: "MediMind",
        start_url: "/",
        display: "standalone",
        theme_color: "#164fc1",
        background_color: "#ffffff",
        icons: [192, 512].map((size) => ({
          src: "/app-" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png}"],
        globIgnores: ["ocr/**", "ReportTemplate/**"],
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
});
