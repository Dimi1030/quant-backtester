// The web app (GitHub Pages build) end to end: TV + 3 phones + remote control over two local MQTT brokers.
// Covers: QR link, PIN entry, names in the lobby, remote control, a broker going down, phone and TV reloads.
// Usage: node test_app.js DOCS_DIR SHOTS_DIR [--real] [--url=https://…/]
//   --real: the public brokers instead of local ones · --url: test the published app (implies --real)
//   GQ_SETUP='{"rounds":[…],"perRound":2,"timer":30}' plays a longer game (a dress rehearsal), e.g. every round
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const [DOCS, SHOTS] = process.argv.slice(2, 4);
const SITE = (process.argv.find((a) => a.startsWith("--url=")) || "").slice(6);
const REAL = process.argv.includes("--real") || !!SITE;
const PORT = 8793;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const ROOT = path.resolve(DOCS);
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
const SPEECH = `(() => {
  const voice = { name: "Test Deutsch", lang: "de-DE", default: true, localService: true, voiceURI: "test-de" };
  window.__spoken = [];
  class Utt { constructor(t) { this.text = t; this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onend = null; this.onerror = null; } }
  const syn = { getVoices: () => [voice], speaking: false,
    speak(u) { window.__spoken.push(u.text); this.speaking = true; const ms = Math.min(3000, 300 + u.text.length * 20); this._t = setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, ms); },
    cancel() { clearTimeout(this._t); this.speaking = false; }, addEventListener() {}, removeEventListener() {} };
  try { Object.defineProperty(window, "speechSynthesis", { value: syn, configurable: true }); Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utt, configurable: true }); } catch {}
})();`;
const PIN = REAL ? String(100000 + Math.floor(Math.random() * 899999)) : "482913";
const SETUP = { v4: 1, voice: true, teams: [
  { id: "t0", animal: "simba", name: "Simba", members: "" }, { id: "t1", animal: "twiga", name: "Twiga", members: "" }, { id: "t2", animal: "tembo", name: "Tembo", members: "" }],
  rounds: ["wahrfalsch"], perRound: 2, timer: 20, sound: true, mode: "live", code: PIN };
if (process.env.GQ_SETUP) Object.assign(SETUP, JSON.parse(process.env.GQ_SETUP));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const JSQR = fs.readFileSync(require.resolve("jsqr/dist/jsQR.js"), "utf8");
// reads a QR code from the screen like a phone camera would
async function readQR(page, sel) {
  if (!(await page.evaluate(() => typeof window.jsQR === "function"))) await page.addScriptTag({ content: JSQR });
  return page.evaluate(async (sel) => {
    const svg = document.querySelector(sel); if (!svg) return null;
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    const c = document.createElement("canvas"); c.width = c.height = 640; const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, 640, 640); x.drawImage(img, 0, 0, 640, 640);
    const r = window.jsQR(x.getImageData(0, 0, 640, 640).data, 640, 640); return r ? r.data : null;
  }, sel);
}
let brokers = null;
// taps the k-th matching button; retries when the phone redraws in between (a teammate was faster, etc.)
async function tap(page, sel, k = 0) {
  for (let t = 0; t < 4; t++) {
    const els = await page.$$(sel); if (!els.length) return false;
    try { await els[k % els.length].click({ timeout: 3000 }); return true; } catch { await wait(300); }
  }
  return false;
}
const results = []; const check = (name, ok, extra = "") => { results.push({ name, ok: !!ok, extra }); console.log((ok ? "PASS " : "FAIL ") + name + (extra ? "  " + extra : "")); };

(async () => {
  brokers = REAL ? null : spawn(process.execPath, [path.join(__dirname, "brokers.js"), "9301", "9302"], { stdio: ["pipe", "inherit", "inherit"], env: process.env });
  if (!SITE) await new Promise((r) => server.listen(PORT, "127.0.0.1", r)); await wait(REAL ? 100 : 700);
  const RELAY = REAL ? "" : "?relay=" + encodeURIComponent("ws://127.0.0.1:9301,ws://127.0.0.1:9302");
  const BASE = SITE || `http://127.0.0.1:${PORT}/`;
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  const errors = [];
  const hook = (p, n) => { p.on("pageerror", (e) => errors.push(n + " PAGEERROR " + e.message)); p.on("console", (m) => { if (m.type() === "error" && !/ERR_CONNECTION_REFUSED|WebSocket connection/.test(m.text())) errors.push(n + " " + m.text()); }); };
  const shot = (p, n) => p.screenshot({ path: path.join(SHOTS, "app-" + n + ".png") });
  const phoneCtx = () => browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

  // ---------- TV ----------
  const tvCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await tvCtx.addInitScript(SPEECH);
  await tvCtx.addInitScript((s) => { if (!localStorage.getItem("gipfelquiz.setup.v2")) localStorage.setItem("gipfelquiz.setup.v2", JSON.stringify(s)); }, SETUP);
  let tv = await tvCtx.newPage(); hook(tv, "TV");
  const g = async () => JSON.parse(await tv.evaluate(() => localStorage.getItem("gipfelquiz.game.v2")));
  await tv.goto(BASE + RELAY); await wait(900);
  check("title shows app note", await tv.$(".appnote"));
  await tv.click("[data-act=new]"); await wait(500);
  await tv.waitForFunction(() => /Live-Verbindung steht|verbunden/.test((document.querySelector("#netstate") || {}).textContent || ""), null, { timeout: 20000 }).catch(() => {});
  check("setup: QR + PIN in live box", (await tv.$(".appbox .qr svg path")) && (await tv.textContent(".appbox .code")).includes(PIN.slice(0, 3) + " " + PIN.slice(3)));
  check("setup: relay connected", /Live-Verbindung steht/.test(await tv.textContent("#netstate")), await tv.textContent("#netstate"));
  await shot(tv, "01-setup");
  await tv.click("[data-act=start]"); await wait(900);
  check("lobby opens on start", await tv.$(".lobby .join-qr svg"));
  const joinUrl = await readQR(tv, ".lobby .join-qr svg");
  check("join link has PIN" + (REAL ? "" : " and relay"), joinUrl.includes("?c=" + PIN) && (REAL || joinUrl.includes("relay=")), joinUrl);
  await shot(tv, "02-lobby-empty");

  // ---------- phone A: QR link ----------
  const t0 = Date.now();
  const ctxA = await phoneCtx(); const A = await ctxA.newPage(); hook(A, "A");
  await A.goto(joinUrl);
  await A.waitForSelector("#pname", { timeout: 30000 });
  check("phone A: QR link goes straight to name + team", true, (Date.now() - t0) + " ms");
  await shot(A, "03-phone-join");
  await A.click("[data-act=pickTeam][data-team=t0]"); await wait(300);
  check("phone A: name required", await A.isVisible("#nameerr"));
  await A.fill("#pname", "Lea"); await wait(800);
  await tv.waitForFunction(() => /Lea/.test((document.querySelector(".lobby-wait") || {}).textContent || ""), null, { timeout: 15000 }).then(() => check("TV lobby: Lea is connecting", true)).catch(() => check("TV lobby: Lea is connecting", false));
  await A.click("[data-act=pickTeam][data-team=t0]");
  await A.waitForSelector(".plobby", { timeout: 15000 });
  await tv.waitForFunction(() => document.querySelectorAll(".lname").length === 1, null, { timeout: 15000 });
  check("TV lobby: Lea appears in Simba", (await tv.textContent(".lteam:nth-child(1) .lteam-names")).includes("Lea"));
  await shot(A, "04-phone-lobby");

  // ---------- phone B: PIN by hand ----------
  const ctxB = await phoneCtx(); const B = await ctxB.newPage(); hook(B, "B");
  await B.goto(BASE + RELAY); await wait(700);
  await B.click("[data-act=playerJoin]"); await B.waitForSelector("#pinin");
  await shot(B, "05-phone-pin");
  await B.click("#pinin"); await B.keyboard.type("4829"); await wait(100);
  check("PIN formats while typing", (await B.inputValue("#pinin")) === "482 9" || REAL);
  if (REAL) { await B.fill("#pinin", ""); await B.keyboard.type(PIN); } else await B.keyboard.type("13");
  await B.waitForSelector("#pname", { timeout: 30000 });
  check("phone B: PIN finds the game", true);
  await B.fill("#pname", "Mia"); await B.click("[data-act=pickTeam][data-team=t1]");
  await B.waitForSelector(".plobby", { timeout: 15000 });

  // ---------- phone C: same team as Mia ----------
  const ctxC = await phoneCtx(); const C = await ctxC.newPage(); hook(C, "C");
  await C.goto(joinUrl); await C.waitForSelector("#pname", { timeout: 30000 });
  await C.waitForFunction(() => /Mia/.test((document.querySelector('[data-names="t1"]') || {}).textContent || ""), null, { timeout: 10000 }).then(() => check("phone C: team button lists Mia", true)).catch(() => check("phone C: team button lists Mia", false));
  await C.fill("#pname", "Noah"); await C.click("[data-act=pickTeam][data-team=t1]");
  await C.waitForSelector(".plobby", { timeout: 15000 });
  await B.waitForFunction(() => /Noah/.test((document.querySelector(".plobby") || {}).textContent || ""), null, { timeout: 15000 }).then(() => check("phone B sees teammate Noah", true)).catch(() => check("phone B sees teammate Noah", false));
  await tv.waitForFunction(() => document.querySelectorAll(".lname").length === 3, null, { timeout: 15000 });
  await wait(900); await shot(tv, "06-lobby-full"); await shot(B, "07-phone-lobby-mates");

  // ---------- remote control ----------
  const ctxR = await phoneCtx(); const R = await ctxR.newPage(); hook(R, "R");
  await tv.click("[data-act=remoteQR]"); await wait(400); await shot(tv, "08-remote-qr");
  const remoteUrl = await readQR(tv, "#modal .join-qr svg");
  check("remote QR carries the remote key", /[?&]fb=[a-z0-9]{10}/.test(remoteUrl || ""), remoteUrl);
  await tv.click("[data-act=closeModal]");
  await R.goto(remoteUrl);
  await R.waitForFunction(() => { const b = document.querySelector(".rm-main"); return b && !b.disabled && /Los geht/.test(b.textContent); }, null, { timeout: 30000 });
  check("remote: shows the TV's next step", true, await R.textContent(".rm-now b"));
  await shot(R, "09-remote-lobby");
  check("remote is not counted as a player", (await tv.$$(".lname")).length === 3);
  await R.click(".rm-main");
  await tv.waitForFunction(() => { try { return !!JSON.parse(localStorage.getItem("gipfelquiz.game.v2")); } catch { return false; } }, null, { timeout: 15000 })
    .then(() => check("remote starts the game", true)).catch(() => check("remote starts the game", false));

  // ---------- play ----------
  const phones = [[A, "t0"], [B, "t1"], [C, "t1"]];
  let killed = false, reloadedPhone = false, reloadedTV = false, remoteUsed = 0, byNames = false, step = 0; const phoneSpins = {};
  const pressRemote = async () => {
    const before = JSON.stringify(await g());
    await R.waitForFunction(() => { const b = document.querySelector(".rm-main"); return b && !b.disabled; }, null, { timeout: 15000 });
    await R.click(".rm-main"); remoteUsed++;
    await tv.waitForFunction((b) => localStorage.getItem("gipfelquiz.game.v2") !== b, before, { timeout: 15000 }).catch(() => console.log("remote press had no effect"));
    await wait(900);
  };
  for (; step < 600; step++) {
    const G = await g(); if (!G || G.finished || G.phase === "podium" || G.phase === "awards") break;
    if (G.phase === "opening") { await wait(1500); await pressRemote(); continue; }
    if (G.phase === "intro") { await tv.waitForFunction(() => !document.querySelector(".wipe"), null, { timeout: 20000 }); await wait(1200); await pressRemote(); continue; }
    if (G.phase === "question" && G.cur && G.cur.stage === "revealed") {
      await tv.waitForFunction(() => !document.querySelector(".callout, .flytext"), null, { timeout: 30000 }).catch(() => {});
      await pressRemote(); continue;
    }
    if (G.phase === "question") {
      if (!killed && !REAL) { killed = true; brokers.stdin.write("kill 9301\n"); await wait(500); }
      for (const [i, ph] of [A, B].entries()) {
        const ok = await ph.waitForFunction(() => document.querySelector("[data-act=pAnswer]:not([disabled]), #pestv"), null, { timeout: 30000 }).then(() => true).catch(() => false);
        if (!ok) { console.log("step", step, "phone", i, "no buttons"); continue; }
        if (await ph.$("#pestv")) { await ph.fill("#pestv", "1950"); await ph.click("[data-act=pEst]"); }
        else await tap(ph, "[data-act=pAnswer]:not([disabled])", i);
        await wait(250);
        if (i === 0 && !reloadedPhone) {
          reloadedPhone = true; await ph.reload(); await wait(400);
          const back = await ph.waitForFunction(() => document.querySelector(".phead .av") && !document.querySelector("#pname"), null, { timeout: 20000 }).then(() => true).catch(() => false);
          check("phone A reload: back in the game without asking again", back);
        }
      }
      await tv.waitForFunction(() => document.querySelectorAll(".lchip.done").length >= 2, null, { timeout: 15000 }).catch(() => {});
      if (!byNames) {
        byNames = true;
        const shared = await C.waitForFunction(() => !document.querySelector("[data-act=pAnswer]:not([disabled])"), null, { timeout: 10000 }).then(() => true).catch(() => false);
        check("teammate's phone locks once the team answered", shared);
        const txt = await tv.evaluate(() => [...document.querySelectorAll(".lchip.done i")].map((e) => e.textContent).join("|"));
        check("TV shows who answered", /Lea/.test(txt) && /Mia/.test(txt), txt);
        if (killed && !REAL) check("answers arrive with one broker down", true);
        await wait(900); await shot(tv, "10-tv-question-names"); await shot(A, "11-phone-question"); await shot(C, "11b-phone-teammate");
      }
      // Tembo has no phone: the remote stops the time and reveals
      for (let k = 0; k < 3; k++) { const G3 = await g(); if (!G3.cur || G3.cur.stage === "revealed" || G3.cur.stage === "revealing") break; await pressRemote(); }
      await tv.waitForSelector(".fact", { timeout: 30000 }).catch(() => console.log("no reveal at", step));
      await wait(900);
      if (!reloadedTV) {
        reloadedTV = true; await tv.reload(); await wait(1200);
        await tv.click("[data-act=resume]"); await wait(1500);
        const back = await A.waitForFunction(() => document.querySelector(".phead .av"), null, { timeout: 25000 }).then(() => true).catch(() => false);
        check("TV reload + resume: phones reconnect", back);
        const rback = await R.waitForFunction(() => { const b = document.querySelector(".rm-main"); return b && !b.disabled; }, null, { timeout: 25000 }).then(() => true).catch(() => false);
        check("TV reload: remote works again", rback);
      }
      continue;
    }
    if (G.phase === "board") {
      await tv.waitForFunction(() => !document.querySelector(".wipe"), null, { timeout: 20000 }); await wait(4500);
      let G1 = await g();
      if (!G1.wheelOpen && (await tv.$("[data-act=wheel]"))) { await pressRemote(); G1 = await g(); }   // the remote opens the wheel
      if (G1.wheelOpen) {
        const team = G1.wheelOpen.team; const ph = team === "t0" ? A : team === "t1" ? B : null;
        if (ph) { await ph.waitForSelector("[data-act=pSpin]", { timeout: 15000 }); await shot(ph, "12a-phone-wheel"); await ph.click("[data-act=pSpin]"); phoneSpins[team] = (phoneSpins[team] || 0) + 1; }
        else await pressRemote();                                                                     // ... and spins it for a team without phone
        const spun = await tv.waitForSelector("[data-act=wheelApply]", { timeout: 30000 }).then(() => true).catch(() => false);
        check("wheel works with the remote", spun);
        await wait(600); await pressRemote(); await wait(4000);
        continue;
      }
      await pressRemote(); continue;
    }
    if (G.phase === "wager") {
      await wait(800);
      for (const [i, [ph]] of phones.entries()) { await tap(ph, "[data-act=pWager]", i + 1); await wait(300); }
      await wait(900); await pressRemote(); continue;
    }
    console.log("unexpected phase", G.phase); break;
  }
  check("remote used for each step", remoteUsed >= 6, "presses: " + remoteUsed);
  // long games: the same team gets the wheel again in a later round and can spin it from its phone again
  if (Object.values(phoneSpins).some((n) => n > 1)) check("a team spins the wheel again from its phone", true, JSON.stringify(phoneSpins));
  await tv.waitForFunction(() => document.querySelector(".ceremony"), null, { timeout: 40000 }).then(() => check("game reaches the ceremony", true)).catch(() => check("game reaches the ceremony", false));
  await wait(2500); await shot(tv, "12-tv-ceremony"); await shot(A, "13-phone-ceremony"); await shot(R, "14-remote-ceremony");

  // ---------- join QR in the game menu ----------
  await tv.click("[data-act=menu]").catch(() => {}); await wait(300);
  check("menu offers join QR", await tv.$("[data-act=joinQR]"));
  if (await tv.$("[data-act=joinQR]")) { await tv.click("[data-act=joinQR]"); await wait(300); await shot(tv, "15-menu-join-qr"); await tv.click("[data-act=closeModal]"); }

  // ---------- all brokers down, then one back ----------
  if (!REAL) {
    brokers.stdin.write("kill 9302\n");
    const down = await A.waitForFunction(() => /Keine Verbindung/.test((document.querySelector("#netpill") || {}).textContent || ""), null, { timeout: 40000 }).then(() => true).catch(() => false);
    check("phone shows 'Keine Verbindung' when every server is gone", down);
    check("TV shows it too", await tv.waitForFunction(() => { const p = document.querySelector("#netpill"); return p && !p.hidden && /Keine Verbindung/.test(p.textContent); }, null, { timeout: 15000 }).then(() => true).catch(() => false));
    await shot(tv, "15c-tv-offline");
    await shot(A, "15b-phone-offline");
    brokers.stdin.write("start 9301\n");
    const up = await A.waitForFunction(() => /Live/.test((document.querySelector("#netpill") || {}).textContent || ""), null, { timeout: 40000 }).then(() => true).catch(() => false);
    check("phone recovers when a server is back", up);
    check("TV hides the badge again", await tv.waitForFunction(() => { const p = document.querySelector("#netpill"); return !p || p.hidden; }, null, { timeout: 20000 }).then(() => true).catch(() => false));
  }

  // ---------- stale link: unknown PIN ----------
  const ctxD = await phoneCtx(); const D = await ctxD.newPage(); hook(D, "D");
  await D.goto(BASE + "?c=" + (REAL ? String(100000 + Math.floor(Math.random() * 899999)) : "111111") + (RELAY ? "&" + RELAY.slice(1) : ""));
  await D.waitForFunction(() => /Kein Spiel gefunden/.test(document.body.textContent), null, { timeout: 30000 }).then(() => check("unknown PIN: clear message", true)).catch(() => check("unknown PIN: clear message", false));
  await shot(D, "16-phone-no-game");

  const fails = results.filter((r) => !r.ok);
  console.log(JSON.stringify({ passed: results.length - fails.length, failed: fails.map((f) => f.name), spoken: await tv.evaluate(() => window.__spoken.length), errors }, null, 1));
  await browser.close(); if (!SITE) server.close(); if (brokers) brokers.kill();
  process.exit(fails.length || errors.length ? 1 : 0);
})().catch((e) => { console.error("TEST FAILED", e); if (brokers) brokers.kill(); process.exit(1); });
