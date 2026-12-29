import { createServer, defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const define = { "import.meta.env.RENDER_EXTERNAL_URL": JSON.stringify(process.env.RENDER_EXTERNAL_URL || "") };

// Load the React routes in Node with the same environment as the production bundle.
function staticPages() {
  let config;
  return {
    name: "static-pages",
    apply: "build",
    enforce: "post",
    configResolved(resolved) {
      config = resolved;
    },
    async writeBundle({ dir }) {
      const loader = await createServer({
        configFile: false, root: config.root, mode: config.mode, envDir: config.envDir, define,
        appType: "custom", esbuild: { jsx: "automatic" },
        server: { middlewareMode: true, ws: false, watch: null },
        ssr: { noExternal: ["react-router-dom", "react-router"], resolve: { conditions: ["module", "import", "production"] } },
        optimizeDeps: { noDiscovery: true, include: [] },
      });
      try {
        const { prerender } = await loader.ssrLoadModule("/src/prerender.jsx");
        await prerender(dir);
      } finally {
        await loader.close();
      }
    },
  };
}

export default defineConfig({
  define,
  plugins: [react(), staticPages(), {
    name: "preview-static-routes",
    configurePreviewServer({ config, middlewares }) {
      const dir = resolve(config.root, config.build.outDir);
      middlewares.use((req, res, next) => {
        const path = req.url.split("?")[0];
        if (/^\/[a-z0-9/-]+$/i.test(path) && !path.startsWith("/api/")) {
          const file = path.replace(/\/$/, "") + "/index.html";
          req.url = existsSync(dir + file) ? file : "/app.html";
        }
        next();
      });
    },
  }],
  server: { proxy: { "/api": "http://localhost:5000" } },
});
