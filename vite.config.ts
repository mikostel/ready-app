import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { viteSingleFile } from "vite-plugin-singlefile"

export default defineConfig({
  // Served from https://mikostel.github.io/ready-app/
  base: process.env.GITHUB_PAGES ? "/ready-app/" : "/",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
  },
})
