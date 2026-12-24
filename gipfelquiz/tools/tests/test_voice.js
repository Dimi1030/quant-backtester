// Moderator voice at a lead change: the line with the right answer must not be cut off by
// "… übernimmt die Führung!", and that line is dropped if the host moves on before it is due.
// Usage: node test_voice.js PATH/TO/Gipfelquiz.html
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const FILE = path.resolve(process.argv[2] || path.join(__dirname, "../../Gipfelquiz.html"));

// a silent German voice that takes as long as a real one (about 110 ms per character)
const SPEECH = `(() => {
  const voice = { name: "Test Deutsch", lang: "de-DE", default: true, localService: true, voiceURI: "test-de" };
  class Utt { constructor(t) { this.text = t; this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onend = null; this.onerror = null; } }
  const log = (window.__speech = []); let cur = null, timer = null;
  const syn = { getVoices: () => [voice], speaking: false, pending: false, paused: false,
    speak(u) {
      cur = u; this.speaking = true; log.push({ e: "speak", text: u.text, t: performance.now() });
      timer = setTimeout(() => { if (cur !== u) return; cur = null; this.speaking = false; log.push({ e: "end", text: u.text, t: performance.now() }); u.onend && u.onend(); }, 600 + u.text.length * 110);
    },
    cancel() { clearTimeout(timer); const u = cur; cur = null; this.speaking = false; if (u) { log.push({ e: "cancel", text: u.text, t: performance.now() }); u.onerror && u.onerror({ error: "interrupted" }); } },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(window, "speechSynthesis", { value: syn, configurable: true });
  Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utt, configurable: true });
  // when the "Führungswechsel!" banner first shows up
  new MutationObserver(() => { const c = document.querySelector(".callout"); if (c && !window.__leadCallout && /Führungswechsel/.test(c.textContent)) window.__leadCallout = performance.now(); }).observe(document, { childList: true, subtree: true });
})();`;
const SETUP = { v4: 1, voice: true, sound: true, opening: false, wheel: false, mode: "screen", code: "AB12", perRound: 3, timer: 30, rounds: ["bigfive"],
  teams: [{ id: "t0", animal: "simba", name: "Simba", members: "Oma, Lea" }, { id: "t1", animal: "twiga", name: "Twiga", members: "Mia, Papa" }] };

(async () => {
  const server = http.createServer((req, res) => { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); fs.createReadStream(FILE).pipe(res); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  await ctx.addInitScript(SPEECH);
  await ctx.addInitScript((s) => { localStorage.setItem("gipfelquiz.fx", JSON.stringify("high")); if (!localStorage.getItem("gipfelquiz.setup.v2")) localStorage.setItem("gipfelquiz.setup.v2", JSON.stringify(s)); }, SETUP);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  const results = [];
  const check = (name, ok, info = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${info ? " – " + info : ""}`); };
  const wait = (ms) => page.waitForTimeout(ms);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("gipfelquiz.game.v2") || "null"));
  const speech = () => page.evaluate(() => window.__speech.slice());
  const qReady = () => page.waitForFunction(() => document.querySelector(".screen.q") && !document.querySelector(".screen.q.prep") && !document.querySelector(".qbig"), null, { timeout: 40000 });
  const entryReady = () => page.waitForFunction(() => document.querySelector(".entry") && !document.querySelector(".callout") && !document.querySelector(".cdim"), null, { timeout: 30000 });
  const fxDone = () => page.waitForFunction(() => !document.querySelector(".callout, .flytext"), null, { timeout: 30000 }).catch(() => {});
  async function answer(keys, jokerTeam) {
    await qReady(); await page.click("[data-act=stopTime]"); await entryReady();
    if (jokerTeam) await page.click(`[data-act=joker][data-team=${jokerTeam}]`);
    const c = (await state()).cur.correct;
    for (const right of keys) { await page.keyboard.press(String((right ? c : (c + 1) % 4) + 1)); await wait(80); }
    const n0 = (await speech()).length;
    await page.click("[data-act=reveal]");
    return n0;
  }

  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await wait(1500);
    await page.click("[data-act=new]"); await wait(600);
    await page.click("[data-act=start]");
    await page.waitForSelector("[data-act=beginRound]", { timeout: 30000 }); await wait(1500);
    await page.click("[data-act=beginRound]");

    // Q1: Simba right, Twiga wrong -> Simba leads
    await answer([true, false]); await page.waitForSelector(".fact", { timeout: 20000 }); await fxDone(); await wait(4500);
    await page.click("[data-act=next]");

    // Q2: Simba wrong, Twiga right with "Rückenwind ×2" -> Twiga takes the lead
    const from2 = await answer([false, true], "t1");
    await page.waitForFunction((n) => window.__speech.slice(n).some((x) => x.e === "end" && /übernimmt die Führung/.test(x.text)), from2, { timeout: 25000 }).catch(() => {});
    const log2 = (await speech()).slice(from2);
    const ans = log2.find((x) => x.e === "speak" && /^Richtig ist/.test(x.text));
    const lead = log2.find((x) => x.e === "speak" && /übernimmt die Führung/.test(x.text));
    const ansEnd = ans && log2.find((x) => x.text === ans.text && x.e !== "speak");
    check("lead change is announced", !!lead, lead ? lead.text : JSON.stringify(log2.map((x) => x.e + ":" + x.text)));
    check("answer line is spoken to the end", !!ansEnd && ansEnd.e === "end", ansEnd ? `${ansEnd.e} after ${Math.round(ansEnd.t - ans.t)} ms: ${ans.text}` : "no answer line");
    check("lead change comes after the answer line", !!(lead && ansEnd && ansEnd.e === "end" && lead.t >= ansEnd.t), lead && ansEnd ? `${Math.round(lead.t - ansEnd.t)} ms later` : "");
    const banner = await page.evaluate(() => window.__leadCallout || 0);
    check("banner still shows at once, before the queued line", !!(banner && lead && banner < lead.t), banner && lead ? `banner ${Math.round(lead.t - banner)} ms before the line` : "no banner");
    await fxDone(); await wait(1500);
    await page.click("[data-act=next]");

    // Q3: Simba right with joker -> lead change again, but the host moves on while the answer is still being read
    const from3 = await answer([true, false], "t0");
    await page.waitForFunction(() => /Führungswechsel/.test((document.querySelector(".callout") || {}).textContent || ""), null, { timeout: 20000 }).catch(() => {});
    const moved = await page.$("[data-act=next]:not([disabled])");
    if (moved) await moved.click();
    await wait(7000);
    const log3 = (await speech()).slice(from3);
    check("host moved on during the answer line", !!moved);
    check("queued lead change is dropped after moving on", !log3.some((x) => x.e === "speak" && /Simba übernimmt die Führung/.test(x.text)), log3.filter((x) => x.e === "speak").map((x) => x.text).join(" | "));
    const st = await state();
    check("scores as expected (Simba ahead after the joker)", st && st.teams[0].score > st.teams[1].score, st ? st.teams.map((t) => t.name + " " + t.score).join(", ") : "");
  } catch (e) { check("test ran through", false, e.message); }
  check("no page errors", !errors.length, errors.slice(0, 3).join(" | "));
  await browser.close(); server.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
})();
