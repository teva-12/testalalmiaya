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
      // Google Identity Services is allowed only when a Google client id is configured for the build.
      const google = Boolean(process.env.VITE_GOOGLE_CLIENT_ID ?? loadEnv("production", process.cwd(), "VITE_").VITE_GOOGLE_CLIENT_ID);
      const g = (extra: string) => (google ? ` ${extra}` : "");
      const policy = [
        "default-src 'self'",
        `script-src 'self'${g("https://accounts.google.com/gsi/client")}`,
        `style-src 'self'${g("https://accounts.google.com/")}`,
        // The Google button positions itself with style attributes; scripts and style elements stay locked down.
        ...(google ? ["style-src-attr 'unsafe-inline'"] : []),
        "font-src 'self'",
        "img-src 'self' data: blob:",
        `connect-src 'self' ${api}${g("https://accounts.google.com/gsi/")}`,
        ...(google ? ["frame-src https://accounts.google.com/gsi/"] : []),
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
