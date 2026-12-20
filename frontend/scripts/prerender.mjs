import { mkdir, readFile, writeFile } from "node:fs/promises";
import { build } from "vite";
import { adsAllowed, getMetadata, ORIGIN, PUBLIC_PAGES, STRUCTURED_DATA } from "../src/routes.js";

const ADSENSE_SCRIPT = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6607775061175830" crossorigin="anonymous"></script>';

await build({
  publicDir: false,
  build: {
    ssr: "src/prerender.jsx",
    outDir: "node_modules/.vite/duallens-prerender",
    emptyOutDir: true,
  },
});

const { render } = await import("../node_modules/.vite/duallens-prerender/prerender.js");
const out = new URL("../dist/", import.meta.url);
const index = new URL("index.html", out);
const template = await readFile(index, "utf8");
const metadataMarker = /<!-- route-metadata-start -->[\s\S]*?<!-- route-metadata-end -->/;
const rootMarker = '<div id="root"></div>';

if (!metadataMarker.test(template) || !template.includes(rootMarker)) {
  throw new Error("The Vite output is missing the metadata or React root marker.");
}

function escape(text) {
  return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function metadata(path) {
  const { title, description, canonical, robots } = getMetadata(path);
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta name="robots" content="${robots}" />`,
  ];
  if (canonical) tags.push(`<link rel="canonical" href="${canonical}" />`);
  const fields = {
    "og:type": "website",
    "og:site_name": "DualLens",
    "og:title": title,
    "og:description": description,
    "og:url": canonical,
    "og:image": ORIGIN + "/logo.png",
    "og:image:type": "image/png",
    "og:image:width": "1536",
    "og:image:height": "1024",
    "og:image:alt": "DualLens logo",
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": ORIGIN + "/logo.png",
    "twitter:image:alt": "DualLens logo",
  };
  for (const [field, value] of Object.entries(fields)) {
    if (value) tags.push(`<meta ${field.startsWith("og:") ? "property" : "name"}="${field}" content="${escape(value)}" />`);
  }
  if (adsAllowed(path)) tags.push(ADSENSE_SCRIPT);
  if (path === "/") {
    tags.push(`<script id="duallens-schema" type="application/ld+json">${JSON.stringify(STRUCTURED_DATA)}</script>`);
  }
  return tags.join("\n    ");
}

const pages = [
  ...Object.keys(PUBLIC_PAGES).map((path) => [path, path === "/" ? "index.html" : `${path.slice(1)}.html`]),
  ["/404", "404.html"],
  ["/movie", "movie-shell.html"],
];

for (const [path, file] of pages) {
  const html = template.replace(metadataMarker, () => metadata(path)).replace(rootMarker,
    () => `<div id="root" data-route="${path}">${render(path)}</div>`);
  const target = new URL(file, out);
  await mkdir(new URL(".", target), { recursive: true });
  await writeFile(target, html);
}

const locs = Object.keys(PUBLIC_PAGES).map((path) => `  <url><loc>${ORIGIN}${path}</loc></url>`).join("\n");
await writeFile(new URL("sitemap.xml", out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs}\n</urlset>\n`);
console.log(`Prerendered ${pages.length} pages and sitemap.`);
