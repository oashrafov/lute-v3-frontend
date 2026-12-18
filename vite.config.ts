import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import packageJson from "./package.json" with { type: "json" };

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // The backend is reached through this proxy (dev server and preview), so
  // the frontend always calls the relative /api and the URL isn't bundled.
  // Set LUTE_BACKEND_URL in the environment or in .env.
  const { LUTE_BACKEND_URL = "http://localhost:5001" } = loadEnv(mode, ".", "");

  return {
    define: {
      __APP_VERSION__: JSON.stringify(packageJson.version),
    },
    plugins: [
      tanstackRouter({
        target: "react",
        autoCodeSplitting: true,
      }),
      react(),
    ],
    server: {
      proxy: {
        "/api": { target: LUTE_BACKEND_URL, changeOrigin: true },
      },
    },
  };
});
