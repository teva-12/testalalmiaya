import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Strict Content-Security-Policy, injected into the built page only (dev needs Vite's inline HMR scripts).
function csp(): Plugin {
  return {
    name: "alealamia-csp",
    apply: "build",
    transformIndexHtml(html) {
      const api = (process.env.VITE_API_URL ?? loadEnv("production", process.cwd(), "VITE_").VITE_API_URL ?? "http://localhost:5116").replace(/\/$/, "");
      if (process.env.ALLOW_INSECURE_API !== "1" && !/^https:\/\//.test(api) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(api))
        throw new Error(`VITE_API_URL must be https (or localhost) for a build. Got: ${api}`);
      const policy = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self'",
        "font-src 'self'",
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
  build: { sourcemap: false, target: "es2020", assetsInlineLimit: 0 },
});
