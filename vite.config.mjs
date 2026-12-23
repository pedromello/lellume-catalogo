import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import table from "./src/tarifas.json";

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react(), {
    name: "data-tabela-frete",
    transformIndexHtml() {
      return [{tag:"meta",attrs:{name:"lellume-tabela-frete",content:table.date},injectTo:"head"}];
    },
  }],
});
