import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { PUBLIC_PAGES, resolveRoute } from "./src/routes.js";

function publicPagePreview() {
  return {
    name: "duallens-public-preview",
    configurePreviewServer(server) {
      const dist = resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use(async (request, response, next) => {
        const accept = request.headers.accept ?? "*/*";
        if (!["GET", "HEAD"].includes(request.method) || !/text\/html|\*\/\*/.test(accept)) return next();
        const url = new URL(request.url, "http://localhost");
        if (url.pathname.startsWith("/api/") || /\.(?!html$)[^/]+$/i.test(url.pathname)) return next();
        const path = url.pathname.replace(/\.html$/, "").replace(/^\/index$/, "/");
        const route = resolveRoute(path);
        const isPublic = Object.hasOwn(PUBLIC_PAGES, route.path);
        const movie = route.path === "/movie";
        const canonical = movie ? path.replace(/\/$/, "") : route.path;
        if ((isPublic || movie) && canonical !== url.pathname) {
          response.writeHead(301, { Location: canonical + url.search }).end();
          return;
        }
        const name = movie ? "movie-shell" : isPublic ? route.path.slice(1) || "index" : "404";
        try {
          const html = await readFile(resolve(dist, name + ".html"));
          response.writeHead(isPublic || movie ? 200 : 404, { "Content-Type": "text/html; charset=utf-8" });
          response.end(request.method === "HEAD" ? undefined : html);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? "mpa" : "spa",
  plugins: [react(), publicPagePreview()],
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
}));
