// Full single-screen game: family round with photos, music box, wheel, opening show, voice.
// Usage: node test_screen.js BASE_URL SHOTS_DIR PHOTOS_DIR [width] [height]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const [BASE, SHOTS, PHOTOS] = process.argv.slice(2, 5);
const W = Number(process.argv[5] || 1920), H = Number(process.argv[6] || 1080);
const MOCKS = fs.readFileSync(path.join(__dirname, "mocks.js"), "utf8");

(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript(MOCKS);
  await ctx.addInitScript(() => {
    localStorage.setItem("gipfelquiz.fx", JSON.stringify("high"));
    if (!localStorage.getItem("gipfelquiz.setup.v2")) localStorage.setItem("gipfelquiz.setup.v2", JSON.stringify({ v4: 1, teams: [
      { id: "t0", animal: "simba", name: "Simba", members: "Oma, Lea, Ben" }, { id: "t1", animal: "twiga", name: "Twiga", members: "Mia, Papa, Tante Sabine" },
      { id: "t2", animal: "tembo", name: "Tembo", members: "Opa, Noah, Lina" }, { id: "t3", animal: "pundamilia", name: "Pundamilia", members: "Mama, Paul, Onkel Tom" }],
      rounds: ["hoeren"], perRound: 2, timer: 30, sound: true, mode: "screen", code: "AB12" }));
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
  const shot = (n) => page.screenshot({ path: path.join(SHOTS, `s-${n}.png`) });
  const wait = (ms) => page.waitForTimeout(ms);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("gipfelquiz.game.v2") || "null"));
  const noWipe = () => page.waitForFunction(() => !document.querySelector(".wipe"), null, { timeout: 20000 });
  const qReady = () => page.waitForFunction(() => document.querySelector(".screen.q") && !document.querySelector(".screen.q.prep") && !document.querySelector(".qbig"), null, { timeout: 30000 });
  const entryReady = () => page.waitForFunction(() => document.querySelector(".entry") && !document.querySelector(".callout") && !document.querySelector(".cdim"), null, { timeout: 30000 });
  const revealed = () => page.waitForSelector(".fact", { timeout: 20000 });
  const fxDone = () => page.waitForFunction(() => !document.querySelector(".callout, .flytext"), null, { timeout: 30000 }).catch(() => {});

  await page.goto(BASE + "/" + (process.env.GQ_FILE || "Gipfelquiz.html"));
  await wait(2500); await shot("01-title");
  await page.click("[data-act=new]"); await wait(700);
  await page.click("[data-act=xopt][data-k=voice]"); await wait(500);
  await shot("02-setup");
  // ---- family round editor ----
  await page.click("[data-act=famOpen]"); await wait(400);
  await page.setInputFiles("[data-fam-files]", ["kind1.jpg", "kind2.jpg", "kind3.jpg", "kind4.jpg"].map((f) => path.join(PHOTOS, f)));
  await page.waitForFunction(() => document.querySelectorAll(".fam-item").length === 4, null, { timeout: 15000 });
  const who = ["Oma", "Papa", "Opa", "Mama"];
  for (let i = 0; i < 4; i++) await page.selectOption(`.fam-item:nth-child(${i + 1}) select[data-fam=who]`, who[i]);
  await page.fill(".fam-item:nth-child(1) input[data-fam=info]", "Oma mit 5 Jahren auf dem Bauernhof");
  await page.click("[data-act=famAdd][data-t=wer]"); await wait(200);
  await page.fill(".fam-item:nth-child(5) textarea[data-fam=q]", "Wer von uns ist als Kind vom Pferd gefallen?");
  await page.selectOption(".fam-item:nth-child(5) select[data-fam=who]", "Tante Sabine");
  await page.click("[data-act=famAdd][data-t=frage]"); await wait(200);
  await page.fill(".fam-item:nth-child(6) textarea[data-fam=q]", "Wie hieß unser erster Hund?");
  await page.fill(".fam-item:nth-child(6) input[data-fam=a]", "Bello");
  for (const [k, v] of [[0, "Rex"], [1, "Waldi"], [2, "Struppi"]]) await page.fill(`.fam-item:nth-child(6) input[data-fam=alt${k}]`, v);
  await page.click("[data-act=famAdd][data-t=schaetz]"); await wait(200);
  await page.fill(".fam-item:nth-child(7) textarea[data-fam=q]", "In welchem Jahr haben Oma und Opa geheiratet?");
  await page.fill(".fam-item:nth-child(7) input[data-fam=n]", "1968");
  await page.fill(".fam-item:nth-child(7) input[data-fam=u]", "");
  await wait(600); await shot("03-family-editor");
  const famCount = await page.textContent("#famcount");
  await page.click("[data-act=famDone]"); await wait(600);
  await shot("04-setup-family");
  // ---- opening show ----
  await page.click("[data-act=start]"); await noWipe(); await wait(1600); await shot("05-opening-title");
  await page.waitForFunction(() => document.querySelector(".op-card.lit"), null, { timeout: 20000 }); await wait(700); await shot("06-opening-team");
  await page.waitForSelector("#opgo:not(.hidden)", { timeout: 60000 }); await wait(400); await shot("07-opening-lineup");
  await page.click("#opgo"); await noWipe(); await wait(2600); await shot("08-intro-music");
  // ---- melody round ----
  await page.click("[data-act=beginRound]");
  for (let q = 0; q < 3; q++) {
    if (q) await page.click("[data-act=next]");
    await qReady(); await wait(q === 0 ? 1400 : 300); if (q === 0) await shot("09-musicbox");
    await page.click("[data-act=stopTime]"); await entryReady();
    const c = (await state()).cur.correct;
    for (const k of [c, c, (c + 1) % 4, q === 1 ? c : (c + 2) % 4]) { await page.keyboard.press(String(k + 1)); await wait(80); }
    await page.click("[data-act=reveal]"); await revealed(); await wait(q === 0 ? 2200 : 400); if (q === 0) await shot("10-music-reveal");
    await fxDone();
  }
  await page.click("[data-act=next]"); await noWipe(); await wait(5200); await fxDone(); await shot("11-board");
  // ---- wheel ----
  await page.click("[data-act=wheel]"); await wait(900); await shot("12-wheel");
  await page.click("[data-act=wheelSpin]"); await wait(2200); await shot("13-wheel-spin");
  await page.waitForSelector("[data-act=wheelApply]", { timeout: 20000 }); await wait(600); await shot("14-wheel-result");
  const wheelText = await page.textContent("#whres");
  await page.click("[data-act=wheelApply]"); await noWipe(); await wait(4200); await shot("15-board-after-wheel");
  await fxDone();
  // ---- family round ----
  await page.click("[data-act=nextRound]"); await noWipe(); await wait(2600); await shot("16-intro-family");
  await page.click("[data-act=beginRound]");
  let photoShots = 0; const kinds = [];
  for (let q = 0; q < 7; q++) {
    if (q) await page.click("[data-act=next]");
    await qReady();
    const kind = await page.evaluate(() => (document.querySelector(".screen.q").className.match(/q-(\w+)/) || [])[1]);
    kinds.push(kind);
    const st = await state(); const c = st.cur.correct;
    if (kind === "zoom") {
      if (photoShots === 0) { await wait(1500); await shot("17-photo-early"); await wait(9000); await shot("18-photo-mid"); }
      photoShots++;
      await page.click(`[data-act=pick][data-team=t0][data-k="${c}"]`); await wait(200);
      await page.click(`[data-act=pick][data-team=t1][data-k="${(c + 1) % 4}"]`);
      await page.click(`[data-act=pick][data-team=t2][data-k="${c}"]`);
      await page.click(`[data-act=pick][data-team=t3][data-k="${c}"]`);
      await page.waitForSelector("[data-act=reveal]", { timeout: 15000 });
      await page.click("[data-act=reveal]"); await revealed(); await wait(photoShots === 1 ? 1800 : 300); if (photoShots === 1) await shot("19-photo-reveal");
    } else if (kind === "est") {
      await page.click("[data-act=stopTime]"); await entryReady();
      for (const [i, v] of ["1965", "1970", "1980", "1968"].entries()) await page.fill("#est-t" + i, v);
      await page.click("[data-act=reveal]"); await revealed(); await wait(2000); await shot("20-family-est");
    } else {
      await page.click("[data-act=stopTime]"); await entryReady();
      for (const k of [c, (c + 1) % 4, c, c]) { await page.keyboard.press(String(k + 1)); await wait(80); }
      await page.click("[data-act=reveal]"); await revealed(); await wait(300);
    }
    await fxDone();
  }
  await page.click("[data-act=next]"); await noWipe(); await wait(5000); await fxDone(); await shot("21-board2");
  await page.click("[data-act=nextRound]"); await noWipe(); await wait(2600);
  // ---- final ----
  await page.click("[data-act=beginRound]"); await wait(800);
  await page.click("[data-act=showFinal]"); await qReady(); await page.click("[data-act=stopTime]"); await entryReady();
  { const c = (await state()).cur.correct; for (const k of [c, (c + 1) % 4, c, (c + 2) % 4]) { await page.keyboard.press(String(k + 1)); await wait(80); } }
  await page.click("[data-act=reveal]"); await revealed(); await fxDone();
  await page.click("[data-act=next]"); await noWipe(); await wait(4500); await fxDone();
  const tb = await page.$("[data-act=tiebreak]");
  if (tb) {
    await tb.click(); await qReady(); await page.click("[data-act=stopTime]"); await entryReady();
    const ins = await page.$$(".est-input"); for (const [i, el] of ins.entries()) await el.fill(String(40000 + i * 700));
    await page.click("[data-act=reveal]"); await revealed(); await fxDone(); await page.click("[data-act=next]");
  } else await page.click("[data-act=podium]");
  await page.waitForFunction(() => document.querySelector(".ceremony #pfoot:not(.hidden)"), null, { timeout: 90000 });
  await wait(1500); await shot("22-podium");
  await page.click("[data-act=awards]"); await page.waitForSelector(".awards"); await wait(4000); await shot("23-awards");
  const spoken = await page.evaluate(() => window.__spoken);
  console.log(JSON.stringify({ famCount, wheelText, kinds, spokenCount: spoken.length, spokenSample: spoken.slice(0, 14), errors }, null, 1));
  await browser.close();
})().catch((e) => { console.error("TEST FAILED", e); process.exit(1); });
