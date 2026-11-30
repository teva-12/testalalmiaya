import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Strict Content-Security-Policy, injected into the built page only (dev needs Vite's inline HMR scripts).
function csp(): Plugin {
  return {
    name: "alealamia-csp",
    apply: "build",
    transformIndexHtml(html) {
      const api = process.env.VITE_API_URL ?? "http://localhost:5116";
      const policy = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        `connect-src 'self' ${api}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join("; ");
      return html.replace("<head>", `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
    },
  };
}

export default defineConfig({
  plugins: [react(), csp()],
  server: { port: 5173, strictPort: true },
  build: { sourcemap: false, target: "es2020" },
});
