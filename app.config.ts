import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  ssr: false, // Client-side only for Telegram Web App
  server: {
    preset: "static"
  }
});
