const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const rootDir = __dirname;
const indexPath = path.join(rootDir, "index.html");
const DEFAULT_CANONICAL_ORIGIN = "https://kanchipuram-gas-service.github.io";

app.use(
  "/images",
  express.static(path.join(rootDir, "images"), {
    maxAge: "7d",
  })
);
app.use(
  "/attached_assets",
  express.static(path.join(rootDir, "attached_assets"), {
    maxAge: "7d",
  })
);

function getSiteOrigin(req) {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, "");
  }
  const proto = req.get("x-forwarded-proto") || req.protocol || "https";
  const host = req.get("x-forwarded-host") || req.get("host");
  return host ? `${proto}://${host}` : DEFAULT_CANONICAL_ORIGIN;
}

app.get("/styles.css", (_req, res) => {
  const cssPath = path.join(rootDir, "styles.css");
  if (fs.existsSync(cssPath)) {
    res.sendFile(cssPath);
  } else {
    res.type("text/css").send("");
  }
});

app.get("/app.js", (_req, res) => {
  const jsPath = path.join(rootDir, "app.js");
  if (fs.existsSync(jsPath)) {
    res.sendFile(jsPath);
  } else {
    res.status(404).type("application/javascript").send("");
  }
});

app.get("/robots.txt", (req, res) => {
  const origin = getSiteOrigin(req);
  res.type("text/plain").send(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get("/sitemap.xml", (req, res) => {
  const origin = getSiteOrigin(req);
  const lastmod = new Date().toISOString().split("T")[0];
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      `  <url>\n` +
      `    <loc>${origin}/</loc>\n` +
      `    <lastmod>${lastmod}</lastmod>\n` +
      `    <changefreq>weekly</changefreq>\n` +
      `    <priority>1.0</priority>\n` +
      `  </url>\n` +
      `</urlset>\n`
  );
});

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/", (req, res) => {
  let html = fs.readFileSync(indexPath, "utf-8");
  const origin = getSiteOrigin(req);
  if (process.env.APP_URL) {
    html = html.replaceAll(DEFAULT_CANONICAL_ORIGIN, origin);
  }
  const mapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (mapsApiKey) {
    html = html.replace("key=YOUR_API_KEY", `key=${encodeURIComponent(mapsApiKey)}`);
  }
  res.type("html").send(html);
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
