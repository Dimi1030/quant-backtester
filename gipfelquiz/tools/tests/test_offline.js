// Offline test of the Gipfelquiz app (docs/ build): service worker, cached pictures, start without internet.
// Serves the app below /quant-backtester/ like GitHub Pages, then switches the server off.
//   node test_offline.js DOCS_DIR
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const DOCS = path.resolve(process.argv[2] || "../../../docs");
const PORT = 8796, PREFIX = "/quant-backtester/";
const BASE = `http://127.0.0.1:${PORT}${PREFIX}`;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };

let server = null; const sockets = new Set();
function serve() {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === PREFIX.slice(0, -1)) { res.writeHead(301, { location: PREFIX }); return res.end(); }
    if (!p.startsWith(PREFIX)) { res.writeHead(404); return res.end(); }
    p = p.slice(PREFIX.length) || "index.html";
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(DOCS, p);
    if (!f.startsWith(DOCS) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  server.on("connection", (s) => { sockets.add(s); s.on("close", () => sockets.delete(s)); });
  return new Promise((r) => server.listen(PORT, "127.0.0.1", r));
}
function unserve() { for (const s of sockets) s.destroy(); return new Promise((r) => server.close(() => r())); }

const results = { passed: 0, failed: [] };
function check(name, ok, info = "") { if (ok) { results.passed++; console.log("PASS", name, info); } else { results.failed.push(name); console.log("FAIL", name, info); } }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 15000, step = 250) { const end = Date.now() + ms; while (Date.now() < end) { const v = await fn(); if (v) return v; await wait(step); } return null; }

(async () => {
  const pictures = fs.readdirSync(path.join(DOCS, "img")).length;
  await serve();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  const watch = (page, who) => {
    page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error" && !/WebSocket|ERR_|Failed to load resource/.test(m.text())) errors.push(`${who}: ${m.text()}`); });
  };
  try {
    const tv = await ctx.newPage(); watch(tv, "tv");
    await tv.goto(BASE + "?relay=ws://127.0.0.1:9");
    // the app registers its worker only on https; here (http) we register it by hand
    const scope = await tv.evaluate(async () => { const r = await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready; return r.scope; });
    check("worker registers below the sub path", scope.endsWith(PREFIX), scope);
    check("worker controls the page", !!(await until(() => tv.evaluate(() => !!navigator.serviceWorker.controller))));
    await tv.reload();                                                 // now the background preload runs under the worker
    const cached = await until(async () => {
      const n = await tv.evaluate(async () => { let img = 0, all = 0; for (const k of await caches.keys()) { for (const r of await (await caches.open(k)).keys()) { all++; if (r.url.includes("/img/")) img++; } } return { img, all }; });
      return n.img >= pictures ? n : null;
    }, 30000, 500);
    check("TV caches all pictures in the background", !!cached, cached ? `${cached.img} pictures, ${cached.all} files` : "");

    await unserve();                                                  // internet gone
    await tv.reload();
    await tv.waitForSelector("h1", { timeout: 8000 });
    check("app starts without internet", /Gipfelquiz/.test(await tv.textContent("h1")));
    check("own fonts work offline", await tv.evaluate(async () => { await document.fonts.ready; return document.fonts.check("700 20px 'Bricolage Grotesque'") && document.fonts.check("16px Lexend"); }));
    await tv.click("[data-act=new]"); await wait(800);
    const imgs = await tv.$$eval(".teams img, .team img, img", (xs) => xs.filter((x) => x.src.includes("/img/")).map((x) => x.complete && x.naturalWidth > 0));
    check("pictures come from the cache", imgs.length > 0 && imgs.every(Boolean), `${imgs.filter(Boolean).length}/${imgs.length}`);
    await tv.screenshot({ path: path.join(process.env.SHOTS || ".", "offline-setup.png") }).catch(() => {});

    const phone = await ctx.newPage(); watch(phone, "phone");
    await phone.setViewportSize({ width: 390, height: 844 });
    await phone.goto(BASE + "?c=482913");
    await phone.waitForSelector(".phead", { timeout: 8000 });
    check("join link opens offline too (cached page)", true);
    await until(() => phone.evaluate(() => /Keine Verbindung|Verbinde/.test(document.body.innerText)), 15000);
    check("phone explains the missing connection", /Keine Verbindung|Verbinde/.test(await phone.evaluate(() => document.body.innerText)));

    await serve();                                                    // internet back
    await tv.reload(); await tv.waitForSelector("h1", { timeout: 8000 });
    check("online again: page loads from the network", /Gipfelquiz/.test(await tv.textContent("h1")));
  } catch (e) {
    console.log("TEST FAILED", e);
    results.failed.push("exception");
  } finally {
    await browser.close().catch(() => {});
    if (server.listening) await unserve();
  }
  console.log(JSON.stringify({ ...results, errors }, null, 1));
  process.exit(results.failed.length || errors.length ? 1 : 0);
})();
