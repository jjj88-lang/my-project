#!/usr/bin/env node
/**
 * Builds one self-contained HTML file from the running site: every public page in three languages
 * plus sample dashboards, with the site's scripts removed and a small page switcher added. The
 * interactive parts (homepage tools, college explorer, planning tools) are bundled separately and
 * started inside the file, so they work offline. Nothing in the file talks to a server.
 *
 * The site must be built and started with PREVIEW_ISLANDS=1 and demo data (npm run start:e2e):
 *   PREVIEW_ISLANDS=1 npm run build && PREVIEW_ISLANDS=1 npm run start:e2e
 *   node scripts/preview/build-preview.mjs http://localhost:3100 Trailmark_site_preview.html
 */
import { gzipSync } from "node:zlib";
import { writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const [BASE = "http://localhost:3100", OUT = "site-preview.html"] = process.argv.slice(2);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");

const LOCALES = ["en", "zh", "ko"];
const DEMO_PASSWORD = "trailmark-demo-2026";
const ROLES = { student: "student@trailmark.test", parent: "parent@trailmark.test", mentor: "justin@trailmark.test" };
const IMAGE_WIDTH = "828"; // one of next/image's sizes; keeps the file small
const SMALL_IMAGE_WIDTH = "640"; // for pictures only ever shown small (map cards, explorer rows)

const unescapeAttr = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/** "/en/pricing?x=1#top" → "/en/pricing?x=1" (no trailing slash, no hash). Null for anything not a site page. */
function pageKey(href) {
  let u;
  try {
    u = new URL(href, BASE);
  } catch {
    return null;
  }
  if (u.origin !== new URL(BASE).origin) return null;
  let p = u.pathname.replace(/\/+$/, "");
  if (!LOCALES.includes(p.split("/")[1])) return null;
  if (/\.[a-z0-9]+$/i.test(p)) return null;
  return p + u.search;
}

const images = []; // data URIs
const imageIndex = new Map(); // source URL → index
const srcMap = {}; // original path ("/images/…") → index, for the bundled components
async function imageToken(src, width = IMAGE_WIDTH) {
  const url = new URL(unescapeAttr(src), BASE);
  if (url.pathname === "/_next/image") url.searchParams.set("w", width);
  const k = url.pathname + url.search;
  if (!imageIndex.has(k)) {
    const res = await fetch(url, { headers: { accept: "image/webp,image/*" } });
    if (!res.ok) throw new Error(`image ${k}: HTTP ${res.status}`);
    const type = res.headers.get("content-type") || "image/jpeg";
    const buf = Buffer.from(await res.arrayBuffer());
    imageIndex.set(k, images.length);
    images.push(`data:${type};base64,${buf.toString("base64")}`);
  }
  const original = url.pathname === "/_next/image" ? url.searchParams.get("url") : url.pathname;
  if (original && !(original in srcMap)) srcMap[original] = imageIndex.get(k);
  return `__PVIMG_${imageIndex.get(k)}__`;
}

/** Images that only appear in a component's props (later gallery slides, map cards) are fetched too. */
async function collectIslandImages(body) {
  for (const m of body.matchAll(/data-island="([^"]*)" data-props="([^"]*)"/g)) {
    const width = m[1] === "HeroGallery" ? IMAGE_WIDTH : SMALL_IMAGE_WIDTH;
    for (const p of unescapeAttr(m[2]).matchAll(/"(\/images\/[^"\\]+\.(?:jpe?g|png|webp|avif))"/g)) {
      if (!(p[1] in srcMap)) await imageToken(`/_next/image?url=${encodeURIComponent(p[1])}&q=75`, width);
    }
  }
}

const stylesheets = []; // hrefs in first-seen order

async function fetchPage(key, cookie) {
  const res = await fetch(BASE + key, { headers: cookie ? { cookie } : {}, redirect: "follow" });
  return processHtml(key, await res.text(), res.status, pageKey(res.url));
}

/** Loads a page in a real browser, lets `prepare` click things, and keeps the resulting document. */
async function capturePage(browser, key, prepare) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const res = await page.goto(BASE + key, { waitUntil: "networkidle" });
  await prepare(page);
  const html = await page.content();
  await ctx.close();
  return processHtml(key, html, res?.status() ?? 200, key);
}

async function processHtml(key, html, status, finalKey) {
  const htmlAttrs = html.match(/<html([^>]*)>/)?.[1] ?? "";
  const bodyMatch = html.match(/<body([^>]*)>([\s\S]*)<\/body>/);
  if (!bodyMatch) throw new Error(`${key}: no <body>`);
  for (const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)) {
    const href = m[0].match(/href="([^"]+)"/)?.[1];
    if (href && !stylesheets.includes(href)) stylesheets.push(href);
  }
  let body = bodyMatch[2]
    .replace(/<script\b[\s\S]*?<\/script>/g, "")
    .replace(/<link\b[^>]*>/g, "")
    .replace(/<next-route-announcer\b[\s\S]*?<\/next-route-announcer>/g, "");
  if (/id="S:\d/.test(body)) console.warn(`  note: ${key} has streamed content that was not merged`);

  // Images → tokens resolved from one shared table.
  const imgTags = [...body.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  for (const tag of new Set(imgTags)) {
    const src = tag.match(/\bsrc="([^"]+)"/)?.[1];
    if (!src || src.startsWith("data:")) continue;
    const token = await imageToken(src);
    const next = tag
      .replace(/\ssrcset="[^"]*"/i, "")
      .replace(/\ssizes="[^"]*"/i, "")
      .replace(/\bsrc="[^"]+"/, `src="${token}"`);
    body = body.split(tag).join(next);
  }

  await collectIslandImages(body);

  const links = [...body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => pageKey(unescapeAttr(m[1]))).filter(Boolean);
  return {
    status,
    finalKey,
    links,
    page: {
      l: htmlAttrs.match(/\blang="([^"]*)"/)?.[1] ?? "en",
      hc: (htmlAttrs.match(/\bclass="([^"]*)"/)?.[1] ?? "").replace(/\bjs\b/g, "").trim(),
      bc: bodyMatch[1].match(/\bclass="([^"]*)"/)?.[1] ?? "",
      t: unescapeAttr(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ""),
      h: body,
    },
  };
}

/** Breadth-first crawl. Returns Map(key → page) plus redirects (requested key → final key). */
async function crawl(seeds, allow, { cookie, cap }) {
  const pages = new Map();
  const alias = {};
  const queue = [...seeds];
  const seen = new Set(seeds);
  while (queue.length && pages.size < cap) {
    const key = queue.shift();
    let r;
    try {
      r = await fetchPage(key, cookie);
    } catch (e) {
      console.warn(`  skip ${key}: ${e.message}`);
      continue;
    }
    if (r.status >= 400) continue; // not-found and refused pages are left out; the preview says so on click
    if (r.finalKey && r.finalKey !== key) {
      alias[key] = r.finalKey;
      if (!seen.has(r.finalKey) && (allow(r.finalKey) || !cookie)) {
        seen.add(r.finalKey);
        queue.unshift(r.finalKey);
      }
      continue;
    }
    pages.set(key, r.page);
    for (const k of r.links) {
      if (!seen.has(k) && allow(k)) {
        seen.add(k);
        queue.push(k);
      }
    }
  }
  if (queue.length) console.warn(`  cap reached with ${queue.length} pages left unvisited`);
  return { pages, alias };
}

async function sessionCookie(browser, email) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${BASE}/en/login`);
  await page.fill("#email", email);
  await page.fill("#password", DEMO_PASSWORD);
  await Promise.all([page.waitForURL(/\/dashboard/), page.click('button[type="submit"]')]);
  const cookies = await ctx.cookies();
  await ctx.close();
  return cookies.map((c) => `${c.name}=${c.value}`).join("; ");
}

// ---- crawl ---------------------------------------------------------------------------------------
const store = {}; // "role|key" → page
const aliases = {}; // "role|key" → key

const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});

// The explorer shows 16 colleges until "Show all" is pressed, which needs scripts. Keep the full list instead.
console.log("College explorer with every college shown…");
const explorer = {};
for (const l of LOCALES) {
  const r = await capturePage(browser, `/${l}/colleges`, async (page) => {
    const before = await page.locator('main a[href^="/' + l + '/colleges/"]').count();
    const all = page.locator("main button", { hasText: /\d{2}/ }).filter({ hasNotText: /^\d+$/ });
    for (const b of await all.all()) {
      const text = (await b.innerText()).trim();
      if (/^(Show all|显示全部|전체)/.test(text) || /44/.test(text)) {
        await b.click();
        break;
      }
    }
    await page.waitForTimeout(300);
    const after = await page.locator('main a[href^="/' + l + '/colleges/"]').count();
    console.log(`  ${l}: ${before} → ${after} college links`);
  });
  explorer[`/${l}/colleges`] = r;
}

console.log("Public pages…");
const explorerLinks = Object.values(explorer).flatMap((r) => r.links);
const pub = await crawl(
  [...LOCALES.map((l) => `/${l}`), ...new Set(explorerLinks)],
  (k) => !/^\/(en|zh|ko)\/dashboard/.test(k) && !/^\/(en|zh|ko)\/book\/manage/.test(k),
  { cap: 900 },
);
for (const [k, p] of pub.pages) store[`|${k}`] = p;
for (const [k, r] of Object.entries(explorer)) store[`|${k}`] = r.page;
for (const [k, v] of Object.entries(pub.alias)) aliases[`|${k}`] = v;
console.log(`  ${pub.pages.size} pages, ${Object.keys(pub.alias).length} redirects`);

// Signed-in views: the dashboard, plus booking and checkout, which differ once someone is signed in.
const signedInExtras = [...pub.pages.keys()].filter((k) => /^\/(en|zh|ko)\/(checkout\/[a-z0-9-]+|book)$/.test(k));
for (const [role, email] of Object.entries(ROLES)) {
  console.log(`${role} dashboard…`);
  const cookie = await sessionCookie(browser, email);
  const seeds = [...LOCALES.map((l) => `/${l}/dashboard`), ...(role === "mentor" ? [] : signedInExtras)];
  const r = await crawl(seeds, (k) => /^\/(en|zh|ko)\/(dashboard|checkout)(\/|$|\?)/.test(k), { cookie, cap: 200 });
  for (const [k, p] of r.pages) store[`${role}|${k}`] = p;
  for (const [k, v] of Object.entries(r.alias)) aliases[`${role}|${k}`] = v;
  console.log(`  ${r.pages.size} pages, ${Object.keys(r.alias).length} redirects`);
}
await browser.close();

// ---- styles --------------------------------------------------------------------------------------
let css = "";
for (const href of stylesheets) {
  const url = new URL(href, BASE);
  let text = await (await fetch(url)).text();
  const refs = [...new Set([...text.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]))];
  for (const ref of refs) {
    const clean = ref.replace(/^["']|["']$/g, "");
    if (clean.startsWith("data:")) continue;
    const asset = new URL(clean, url);
    const res = await fetch(asset);
    if (!res.ok) throw new Error(`asset ${asset.pathname}: HTTP ${res.status}`);
    const type = asset.pathname.endsWith(".woff2") ? "font/woff2" : res.headers.get("content-type") || "application/octet-stream";
    const data = `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
    text = text.split(`url(${ref})`).join(`url(${data})`);
  }
  css += text + "\n";
}
console.log(`Styles: ${stylesheets.length} file(s), ${(css.length / 1024).toFixed(0)} KB with fonts; images: ${images.length}`);

// ---- assemble ------------------------------------------------------------------------------------
const home = store["|/en"];
if (!home) throw new Error("home page missing");
const inlineImages = (h) => h.replace(/__PVIMG_(\d+)__/g, (_, i) => images[Number(i)]);
const payload = JSON.stringify({ pages: store, aliases, images, srcMap });

// ---- interactive components ----------------------------------------------------------------------
const bundle = await build({
  entryPoints: [path.join(HERE, "islands.tsx")],
  bundle: true,
  write: false,
  format: "iife",
  minify: true,
  target: "es2020",
  jsx: "automatic",
  tsconfig: path.join(ROOT, "tsconfig.json"),
  define: { "process.env.NODE_ENV": '"production"' },
  alias: {
    "next/image": path.join(HERE, "shims/next-image.tsx"),
    "next/link": path.join(HERE, "shims/next-link.tsx"),
    "next/navigation": path.join(HERE, "shims/next-navigation.ts"),
    "@/lib/use-signed-in": path.join(HERE, "shims/use-signed-in.ts"),
  },
  logLevel: "error",
});
const islandsJs = bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
console.log(`Interactive components: ${(islandsJs.length / 1024).toFixed(0)} KB`);
const packed = gzipSync(Buffer.from(payload), { level: 9 }).toString("base64");
const shellCss = await readFile(path.join(HERE, "shell.css"), "utf8");
const shellJs = await readFile(path.join(HERE, "shell.js"), "utf8");
const shellHtml = await readFile(path.join(HERE, "shell.html"), "utf8");

const out = `<!doctype html>
<html lang="${home.l}" class="${home.hc}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Trailmark Admissions: offline preview</title>
<style>${css}</style>
<style>${shellCss}</style>
</head>
<body class="${home.bc}">
<div id="pv-root" style="display:contents">${inlineImages(home.h)}</div>
${shellHtml}
<script id="pv-data" type="application/octet-stream">${packed}</script>
<script>${islandsJs}</script>
<script>${shellJs}</script>
</body>
</html>
`;
await writeFile(OUT, out);
console.log(`Wrote ${OUT}: ${(out.length / 1048576).toFixed(2)} MB (${Object.keys(store).length} pages; page data ${(payload.length / 1048576).toFixed(1)} MB → ${(packed.length / 1048576).toFixed(2)} MB packed)`);
