import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // send /api calls to the Express backend, so cookies work without CORS
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
