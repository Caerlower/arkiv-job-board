import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // So the Arkiv SDK’s dynamic import("brotli-wasm") gets a Vite-friendly shim
      // that loads the WASM with the correct ?url, fixing "brotli: PADDING_1" in browser.
      "brotli-wasm": path.resolve(__dirname, "./src/lib/brotli-wasm-shim.ts"),
    },
  },
}));
