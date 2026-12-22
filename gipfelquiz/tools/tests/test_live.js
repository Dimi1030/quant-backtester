// Live mode: TV + 3 phones (mock room): opening, music box, wheel spun from a phone, family questions on phones.
// Usage: node test_live.js BASE_URL SHOTS_DIR PHOTOS_DIR
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const [BASE, SHOTS, PHOTOS] = process.argv.slice(2, 5);
const MOCKS = fs.readFileSync(path.join(__dirname, "mocks.js"), "utf8");
const URL = BASE + "/" + (process.env.GQ_FILE || "Gipfelquiz.html");
const SETUP = { v4: 1, voice: true, teams: [
  { id: "t0", animal: "simba", name: "Simba", members: "Oma, Lea, Ben" }, { id: "t1", animal: "twiga", name: "Twiga", members: "Mia, Papa" },
  { id: "t2", animal: "tembo", name: "Tembo", members: "Opa, Noah" }], rounds: ["hoeren"], perRound: 2, timer: 20, sound: true, mode: "live", code: "TEST" };

(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const errors = [];
  const hook = (p, n) => { p.on("pageerror", (e) => errors.push(n + " PAGEERROR " + e.message)); p.on("console", (m) => { if (m.type() === "error") errors.push(n + " " + m.text()); }); };
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await ctx.addInitScript(MOCKS);
  await ctx.addInitScript((s) => { localStorage.setItem("gipfelquiz.fx", JSON.stringify("high")); if (!localStorage.getItem("gipfelquiz.setup.v2")) localStorage.setItem("gipfelquiz.setup.v2", JSON.stringify(s)); }, SETUP);
  const host = await ctx.newPage(); hook(host, "HOST");
  const shot = (p, n) => p.screenshot({ path: path.join(SHOTS, "l-" + n + ".png") });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const g = async () => JSON.parse(await host.evaluate(() => localStorage.getItem("gipfelquiz.game.v2")));
  const noWipe = () => host.waitForFunction(() => !document.querySelector(".wipe"), null, { timeout: 20000 });
  const fxDone = () => host.waitForFunction(() => !document.querySelector(".callout, .flytext"), null, { timeout: 30000 }).catch(() => {});
  await host.goto(URL); await wait(1200);
  await host.click("[data-act=new]"); await wait(800);
  // family round: two photos and one "who of us" question
  await host.click("[data-act=famOpen]"); await wait(300);
  await host.setInputFiles("[data-fam-files]", ["kind1.jpg", "kind2.jpg"].map((f) => path.join(PHOTOS, f)));
  await host.waitForFunction(() => document.querySelectorAll(".fam-item").length === 2, null, { timeout: 15000 });
  await host.selectOption(".fam-item:nth-child(1) select[data-fam=who]", "Oma");
  await host.selectOption(".fam-item:nth-child(2) select[data-fam=who]", "Papa");
  await host.click("[data-act=famAdd][data-t=wer]"); await wait(200);
  await host.fill(".fam-item:nth-child(3) textarea[data-fam=q]", "Wer von uns hat die meisten Geschwister?");
  await host.selectOption(".fam-item:nth-child(3) select[data-fam=who]", "Opa");
  await wait(500); await host.click("[data-act=famDone]"); await wait(600);
  const phones = [];
  for (const [i, team, name] of [[0, "t0", "Lea"], [1, "t1", "Mia"], [2, "t2", "Noah"]]) {
    const ph = await ctx.newPage(); hook(ph, "PHONE" + i);
    await ph.setViewportSize({ width: 390, height: 844 });
    await ph.goto(URL); await ph.evaluate(() => localStorage.removeItem("gipfelquiz.player.v1")); await ph.reload(); await wait(700);
    await ph.click("[data-act=playerJoin]"); await wait(1100);
    await ph.fill("#pname", name); await ph.click(`[data-act=pickTeam][data-team=${team}]`); await wait(500);
    phones.push(ph);
  }
  await shot(host, "01-setup");
  await host.click("[data-act=start]"); await host.waitForSelector(".lobby", { timeout: 10000 }); await host.waitForFunction(() => document.querySelectorAll(".lname").length === 3, null, { timeout: 15000 }).catch(() => console.log("lobby: not all names"));
  await wait(900); await shot(host, "01b-lobby"); await host.click("[data-act=lobbyGo]"); await noWipe();
  await phones[0].waitForSelector(".pop", { timeout: 30000 }); await wait(300); await shot(phones[0], "02-phone-opening-us");
  await shot(phones[1], "03-phone-opening-wait");
  await host.waitForSelector("#opgo:not(.hidden)", { timeout: 60000 });
  await host.click("#opgo"); await noWipe(); await wait(2200);
  const answerAll = async (tag) => {
    for (const [i, ph] of phones.entries()) {
      await ph.waitForFunction(() => document.querySelector("[data-act=pAnswer], #pestv"), null, { timeout: 30000 }).catch(() => console.log(tag, "phone", i, "no buttons"));
      if (await ph.$("#pestv")) { await ph.fill("#pestv", String(1950 + i * 10)); await ph.click("[data-act=pEst]"); continue; }
      const btns = await ph.$$("[data-act=pAnswer]"); if (btns.length) await btns[(i + 1) % btns.length].click();
      await wait(150);
    }
  };
  let wheelDone = false, famShot = false, musicShot = false;
  for (let step = 0; step < 60; step++) {
    const G = await g(); if (!G || G.finished) break;
    if (G.phase === "intro") { await noWipe(); await wait(2000); await host.click("[data-act=beginRound]"); await wait(900); continue; }
    if (G.phase === "question" && G.cur && G.cur.stage === "revealed") { await fxDone(); await host.click("[data-act=next]"); await wait(900); continue; }
    if (G.phase === "question") {
      const round = G.plan[G.r].round;
      if (round === "hoeren" && !musicShot) { await phones[1].waitForFunction(() => document.querySelector("[data-act=pAnswer]"), null, { timeout: 30000 }); await wait(300); await shot(phones[1], "04-phone-music"); }
      if (round === "familie" && !famShot) { await phones[2].waitForFunction(() => document.querySelector("[data-act=pAnswer]"), null, { timeout: 30000 }); await wait(300); await shot(phones[2], "05-phone-family"); await shot(host, "06-host-family"); }
      await answerAll("step" + step);
      await host.waitForSelector(".fact", { timeout: 30000 }).catch(() => console.log("no auto reveal at", step));
      await wait(700);
      if (round === "hoeren" && !musicShot) { musicShot = true; await shot(phones[1], "07-phone-music-result"); }
      if (round === "familie" && !famShot) { famShot = true; await wait(600); await shot(phones[2], "08-phone-family-result"); }
      continue;
    }
    if (G.phase === "board") {
      await noWipe(); await wait(4800); await fxDone();
      if (!wheelDone && await host.$("[data-act=wheel]")) {
        wheelDone = true; await host.click("[data-act=wheel]"); await wait(800);
        const G2 = await g(); const team = G2.wheelOpen.team; const ph = phones[Number(team.slice(1))];
        await ph.waitForSelector("[data-act=pSpin]", { timeout: 15000 }); await wait(300); await shot(ph, "09-phone-wheel"); await shot(host, "10-host-wheel");
        await ph.click("[data-act=pSpin]");
        await host.waitForSelector("[data-act=wheelApply]", { timeout: 30000 }); await wait(800);
        await shot(host, "11-host-wheel-result"); await shot(ph, "12-phone-wheel-result");
        await host.click("[data-act=wheelApply]"); await noWipe(); await wait(4500); await fxDone();
      }
      const nb = (await host.$("[data-act=nextRound]")) || (await host.$("[data-act=podium]")) || (await host.$("[data-act=tiebreak]"));
      await nb.click(); await wait(1500); continue;
    }
    if (G.phase === "wager") {
      await wait(800);
      for (const [i, ph] of phones.entries()) { const b = await ph.$$("[data-act=pWager]"); if (b.length) await b[(i + 1) % b.length].click(); await wait(300); }
      await wait(900); await host.click("[data-act=showFinal]"); await wait(1000); continue;
    }
    console.log("unexpected phase", G.phase); break;
  }
  await host.waitForFunction(() => document.querySelector(".ceremony"), null, { timeout: 30000 }); await wait(2500);
  await shot(phones[0], "13-phone-ceremony-wait");
  await host.waitForFunction(() => document.querySelector(".ceremony #pfoot:not(.hidden)"), null, { timeout: 90000 });
  await wait(1200); await shot(host, "14-host-podium"); await shot(phones[0], "15-phone-podium");
  const spoken = await host.evaluate(() => window.__spoken.length);
  console.log(JSON.stringify({ spoken, errors }, null, 1));
  await browser.close();
})().catch((e) => { console.error("TEST FAILED", e); process.exit(1); });
