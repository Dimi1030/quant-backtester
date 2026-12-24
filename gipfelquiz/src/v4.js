/* =====================================================================
   Version 4: Die große Weihnachts-Show.
   Familienrunde (eigene Fragen und Kinderfotos), Show-Eröffnung mit
   Teamvorstellung, Glücksrad, Hörrätsel mit Spieluhr, Moderator-Stimme,
   Weihnachtsmützen und Schlittenglöckchen.
   ===================================================================== */
I.note = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 17.5a3 3 0 1 1-2-2.83V4l11-2v12.5a3 3 0 1 1-2-2.83V6.3L9 7.6v9.9z"/></svg>';
I.camera = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/></svg>';
I.gift = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3 8 3a2.5 2.5 0 0 0 0 5M12 8s1.5-5 4-5a2.5 2.5 0 0 1 0 5"/></svg>';
I.wheel = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/></svg>';
I.mic = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/></svg>';
I.spark = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5l2.2 6.3 6.3 2.2-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-2.2L12 1.5zM19 15l1 2.6 2.5 1-2.5 1L19 22l-1-2.4-2.5-1 2.5-1L19 15z"/></svg>';
I.trash = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
I.users = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.7-3.6 3.3-5.5 6.5-5.5s5.8 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 4.9"/></svg>';
I.down = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
I.up = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7 9l5-5 5 5M5 20h14"/></svg>';

/* ---------- Settings: new options, the melody round switched on once ---------- */
if (!setup.v4) {
  setup.v4 = 1;
  if (!setup.rounds.includes("hoeren")) setup.rounds = ROUNDS.map((r) => r.id).filter((id) => id === "hoeren" || setup.rounds.includes(id));
  saveSetup();
}
const optOn = (k) => setup[k] !== false && (k !== "voice" || setup.voice === true);

/* ---------- Santa hats ---------- */
const hatHTML = '<i class="hat" aria-hidden="true"></i>';
function santaHatSVG() {
  return `<g class="hat-g" transform="translate(-36 -50) rotate(-20) scale(.95)" aria-hidden="true">
    <path d="M6 42 C10 24 24 8 42 6 C54 5 62 14 60 26 C56 22 50 21 46 24 C40 29 41 38 46 44 Z" fill="#D62E3C"/>
    <path d="M15 30 C22 19 33 12 45 10" stroke="#F2707C" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>
    <rect x="2" y="38" width="48" height="14" rx="7" fill="#FBF7F0"/><circle cx="59" cy="29" r="6.5" fill="#FBF7F0"/></g>`;
}

/* ---------- Pictures for the new rounds ---------- */
IMG.ill_familie = IMG.ill_familie || svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><radialGradient id="g" cx=".5" cy=".45" r=".72"><stop offset="0" stop-color="#5A2A66"/><stop offset="1" stop-color="#0D1330"/></radialGradient></defs>
  <rect width="400" height="400" fill="url(#g)"/>${STARS}
  <g transform="translate(110 214) rotate(-13)"><rect x="-70" y="-84" width="140" height="166" rx="6" fill="#F6F2EA"/><rect x="-58" y="-72" width="116" height="114" fill="#15A7A3"/><circle cy="-30" r="20" fill="#0D1330"/><path d="M-38 42 C-38 6 38 6 38 42 Z" fill="#0D1330"/></g>
  <g transform="translate(292 210) rotate(11)"><rect x="-70" y="-84" width="140" height="166" rx="6" fill="#F6F2EA"/><rect x="-58" y="-72" width="116" height="114" fill="#E0693E"/><circle cy="-24" r="18" fill="#0D1330"/><path d="M-30 42 C-30 10 30 10 30 42 Z" fill="#0D1330"/></g>
  <g transform="translate(200 172) rotate(-2)"><rect x="-84" y="-100" width="168" height="198" rx="7" fill="#FFFDF8"/><rect x="-70" y="-86" width="140" height="138" fill="#F6B427"/><circle cy="-20" r="30" fill="#0D1330"/><path d="M-44 52 C-44 18 44 18 44 52 Z" fill="#0D1330"/>
    <g transform="translate(-34 -70) rotate(-16) scale(.95)"><path d="M6 42 C10 24 24 8 42 6 C54 5 62 14 60 26 C56 22 50 21 46 24 C40 29 41 38 46 44 Z" fill="#D62E3C"/><rect x="2" y="38" width="48" height="14" rx="7" fill="#FBF7F0"/><circle cx="59" cy="29" r="6.5" fill="#FBF7F0"/></g>
    <text y="82" text-anchor="middle" font-family="Arial" font-weight="700" font-size="20" fill="#2C3466">Wer ist das?</text></g>
  <path d="M332 92 c-9-14-30-6-26 10 3 12 26 26 26 26s23-14 26-26c4-16-17-24-26-10z" fill="#E5487D"/>
  <path d="M70 96 c-6-9-20-4-17 7 2 8 17 17 17 17s15-9 17-17c3-11-11-16-17-7z" fill="#F6B427"/></svg>`);
IMG.ill_hoeren = IMG.ill_hoeren || svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><radialGradient id="g" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#22407E"/><stop offset="1" stop-color="#0D1330"/></radialGradient></defs>
  <rect width="400" height="400" fill="url(#g)"/>${STARS}
  ${["#E5487D", "#E0693E", "#F6B427", "#5AA83C", "#15A7A3", "#5E8FF3", "#8E6BF0"].map((c, k) => `<rect x="${58 + k * 42}" y="${210 + k * 6}" width="32" height="${150 - k * 14}" rx="7" fill="${c}"/><circle cx="${74 + k * 42}" cy="${226 + k * 6}" r="4" fill="#0D1330" opacity=".5"/>`).join("")}
  <rect x="44" y="300" width="312" height="14" rx="7" fill="#AAB4D8" opacity=".55"/>
  <g fill="#F6F2EA"><g transform="translate(118 140)"><ellipse rx="16" ry="11" transform="rotate(-20)"/><rect x="12" y="-70" width="6" height="70"/><path d="M18 -70 C34 -58 42 -46 33 -28 C37 -42 30 -51 18 -54 Z"/></g>
  <g transform="translate(258 112)"><ellipse rx="14" ry="10" transform="rotate(-20)"/><ellipse cx="52" cy="-12" rx="14" ry="10" transform="rotate(-20 52 -12)"/><rect x="10" y="-62" width="5" height="62"/><rect x="62" y="-74" width="5" height="62"/><path d="M10 -62 L67 -74 L67 -62 L10 -50 Z"/></g></g>
  <g fill="#F6B427"><path d="M330 60 l4 11 11 4-11 4-4 11-4-11-11-4 11-4z"/><path d="M60 70 l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g></svg>`);

/* ---------- Moderator voice (the browser's own German voice) ---------- */
const Voice = (() => {
  const syn = "speechSynthesis" in window ? window.speechSynthesis : null;
  let voice = null, list = [], seq = 0, busy = Promise.resolve();
  const rank = (v) => (/natural|neural|online/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : /(katja|hedda|anna|petra|marlene|vicki|helena|seraphina|amala)/i.test(v.name) ? 2 : 3);
  function pick() {
    try {
      list = (syn ? syn.getVoices() : []).filter((v) => /^de([-_]|$)/i.test(v.lang || ""));
      list.sort((a, b) => rank(a) - rank(b));
      voice = list.find((v) => v.name === setup.voiceName) || list[0] || null;
    } catch { voice = null; list = []; }
  }
  if (syn) { pick(); try { syn.addEventListener("voiceschanged", pick); } catch { syn.onvoiceschanged = pick; } }
  return {
    get available() { return !!(syn && list.length); },
    get list() { return list; },
    get name() { return voice ? voice.name : ""; },
    choose(name) { setup.voiceName = name; saveSetup(); pick(); },
    get on() { return !!(syn && setup.voice === true && Sound.enabled && list.length); },
    stop() { seq++; try { if (syn) syn.cancel(); } catch { /* ignore */ } },
    say(text, o = {}) {
      text = String(text || "").replace(/\s+/g, " ").trim();
      if (!text || !(o.force || this.on)) return Promise.resolve(false);
      const my = ++seq;
      return (busy = new Promise((res) => {
        let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
        try {
          syn.cancel();
          const u = new SpeechSynthesisUtterance(text);
          if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "de-DE";
          u.rate = o.rate || 1.04; u.pitch = o.pitch || 1; u.volume = 1;
          u.onend = () => fin(true); u.onerror = () => fin(false);
          setTimeout(() => { if (my === seq) { try { syn.speak(u); } catch { fin(false); } } else fin(false); }, 70);
          setTimeout(() => fin(false), Math.min(22000, 2500 + text.length * 115));
        } catch { fin(false); }
      }));
    },
    // Speak once the current line has ended instead of cutting it off. Dropped if another line starts
    // or the voice is stopped meanwhile, or if o.alive() says the moment has passed (the view changed).
    after(text, o = {}) {
      const my = seq;
      return busy.then(() => (my === seq && (!o.alive || o.alive()) ? this.say(text, o) : false));
    }
  };
})();
const say = (t, o) => Voice.say(t, o);
const spokenList = (s) => { const a = String(s || "").split(/\s*(?:,|;|\/| und | & )\s*/).map((x) => x.trim()).filter(Boolean); return a.length > 1 ? a.slice(0, -1).join(", ") + " und " + a[a.length - 1] : a[0] || ""; };
const spokenM = (n) => `${Math.round(n)} Meter`;

/* ---------- Music box for the melody round ---------- */
function noteFreq(name) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(name); if (!m) return 0;
  const idx = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * Math.pow(2, ((Number(m[3]) + 1) * 12 + idx - 69) / 12);
}
const Melody = (() => {
  let cur = null;
  function chime(x, bus, f, t, dur, vol) {
    const ring = Math.max(0.7, dur * 2.4);
    const g = x.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    g.connect(bus);
    for (const [m, a] of [[1, 1], [2, 0.3], [3.02, 0.11], [4.17, 0.05]]) {
      const o = x.ctx.createOscillator(); o.type = "sine"; o.frequency.value = Math.min(f * m, 18000);
      const og = x.ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + ring + 0.05);
    }
  }
  return {
    get playing() { return !!cur; },
    play(id, onNote) {
      this.stop();
      const M = MELODIES[id]; if (!M) return 0;
      const x = Sound._x(); const beat = 60 / M.bpm; const timers = [];
      let bus = null, t0 = 0, acc = 0;
      if (x.ok()) { t0 = x.ctx.currentTime + 0.12; bus = x.ctx.createGain(); bus.gain.value = 1; bus.connect(x.master); if (x.rev) bus.connect(x.rev); }
      M.n.forEach(([p, d], i) => {
        const f = p === "R" ? 0 : noteFreq(p); const at = acc * beat; acc += d;
        if (f && bus) chime(x, bus, f, t0 + at, d * beat, 0.3);
        if (onNote && f) timers.push(setTimeout(() => onNote(p, i), 120 + at * 1000));
      });
      const total = acc * beat;
      cur = { bus, x, timers, end: setTimeout(() => { cur = null; }, total * 1000 + 400) };
      return total;
    },
    stop() {
      if (!cur) return;
      cur.timers.forEach(clearTimeout); clearTimeout(cur.end);
      try { if (cur.bus) { const t = cur.x.ctx.currentTime; cur.bus.gain.setTargetAtTime(0.0001, t, 0.04); const b = cur.bus; setTimeout(() => { try { b.disconnect(); } catch { /* ignore */ } }, 600); } } catch { /* ignore */ }
      cur = null;
    }
  };
})();
const XYLO = [PAL.hibiskus, PAL.udongo, PAL.safran, PAL.majani, PAL.bahari, PAL.anga, "#8E6BF0", PAL.hibiskus];
function melodyFigureHTML() {
  return `<figure class="qimg mbox" id="mbox"><span class="mb-glow" aria-hidden="true"></span>
    <div class="xylo" aria-hidden="true">${XYLO.map((c, i) => `<i style="--c:${c};--h:${100 - i * 7}%" data-bar="${i}"></i>`).join("")}</div>
    <figcaption class="mb-cap">${I.note} Die Spieluhr spielt …</figcaption>
    <button class="btn small mb-play" data-act="melPlay">${I.play} Nochmal hören</button></figure>`;
}
function melodyBar(p) {
  const m = /^([A-G])#?b?(\d)$/.exec(p); if (!m) return -1;
  const i = "CDEFGAB".indexOf(m[1]); return m[1] === "C" && Number(m[2]) >= 5 ? 7 : i;
}
function playMelodyQ(Q) {
  if (!Q || !Q.mel) return;
  const token = renderToken;
  Melody.play(Q.mel, (p) => {
    if (token !== renderToken) return;
    const bar = $(`.xylo i[data-bar="${melodyBar(p)}"]`); if (!bar) return;
    bar.classList.remove("hit"); void bar.offsetWidth; bar.classList.add("hit");
    if (!reduced) {
      const n = document.createElement("span"); n.className = "mnote"; n.innerHTML = I.note; n.style.color = getComputedStyle(bar).getPropertyValue("--c");
      const r = bar.getBoundingClientRect(); n.style.left = r.left + r.width / 2 + "px"; n.style.top = r.top + "px"; document.body.appendChild(n);
      n.animate([{ transform: "translate(-50%, 0) scale(.6)", opacity: 0 }, { transform: "translate(-50%, -2.5rem) scale(1.1)", opacity: 1, offset: 0.2 }, { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 80}px), -9rem) scale(.8) rotate(${(Math.random() - 0.5) * 50}deg)`, opacity: 0 }], { duration: 1500, easing: "ease-out" }).onfinish = () => n.remove();
    }
  });
}
// no background music while the music box plays
{ const sm = Sound.startMusic; Sound.startMusic = function () { try { if (view === "game" && game && game.phase === "question" && current().Q && current().Q.mel) return; } catch { /* ignore */ } return sm.call(Sound); }; }

/* ---------- Pixel reveal for family photos ---------- */
const PX = { key: "", img: null, last: -2, tmp: null };
function applyPixel(remainingFrac, Q) {
  const cv = $("#zcv"); if (!cv) return;
  const src = imgSrc(Q.img);
  const lens = $("#zlens");
  if (!src) { if (lens) lens.textContent = "Foto fehlt"; return; }
  if (PX.key !== src) { PX.key = src; PX.last = -2; PX.img = new Image(); PX.img.onload = () => { PX.last = -2; applyPixel(remainingFrac, Q); }; PX.img.src = src; return; }
  const im = PX.img; if (!im.complete || !im.naturalWidth) return;
  const prog = clamp((1 - remainingFrac) / 0.85, 0, 1);
  const cols = prog >= 1 ? 0 : Math.max(5, Math.round(5 * Math.pow(36, prog)));
  const box = cv.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(2, Math.round(box.width * dpr)), H = Math.max(2, Math.round(box.height * dpr));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; PX.last = -2; }
  if (cols === PX.last) return; PX.last = cols;
  const cx = cv.getContext("2d");
  const t = PX.tmp || (PX.tmp = document.createElement("canvas")); const tx = t.getContext("2d");
  // backdrop: a blurry colour wash of the photo, then the photo itself (whole, not cropped)
  t.width = 8; t.height = 6; tx.imageSmoothingEnabled = true; tx.drawImage(im, 0, 0, 8, 6);
  cx.imageSmoothingEnabled = true; cx.drawImage(t, 0, 0, 8, 6, 0, 0, W, H); cx.fillStyle = "rgba(5,8,26,.55)"; cx.fillRect(0, 0, W, H);
  const r = Math.min(W / im.naturalWidth, H / im.naturalHeight); const w = im.naturalWidth * r, h = im.naturalHeight * r, x = (W - w) / 2, y = (H - h) / 2;
  if (cols === 0) { cx.drawImage(im, x, y, w, h); if (lens) lens.textContent = "Ganz scharf"; return; }
  const rows = Math.max(3, Math.round((cols * h) / w));
  t.width = cols; t.height = rows; tx.imageSmoothingEnabled = true; tx.drawImage(im, 0, 0, cols, rows);
  cx.imageSmoothingEnabled = false; cx.drawImage(t, 0, 0, cols, rows, x, y, w, h);
  if (lens) lens.textContent = `Schärfe ${Math.round(prog * 100)} %`;
}

/* ---------- Family round: storage ---------- */
const KV = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open("gipfelquiz", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
  }));
  return {
    async get(k) {
      try { const db = await open(); return await new Promise((res, rej) => { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
      catch { return store.get("gipfelquiz.kv." + k); }
    },
    async set(k, v) {
      try { const db = await open(); await new Promise((res, rej) => { const tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); return true; }
      catch { store.set("gipfelquiz.kv." + k, v); return false; }
    }
  };
})();
let FAM = { names: [], items: [] };
let famReady = false;
const famUid = () => Math.random().toString(36).slice(2, 9);
function famNormalize(f) {
  const out = { names: [], items: [] };
  if (f && Array.isArray(f.names)) out.names = f.names.map((n) => String(n || "").trim().slice(0, 30)).filter(Boolean);
  if (f && Array.isArray(f.items)) out.items = f.items.filter((it) => it && ["foto", "wer", "frage", "schaetz"].includes(it.t)).map((it) => ({
    id: String(it.id || famUid()).slice(0, 12), t: it.t, img: typeof it.img === "string" && it.img.startsWith("data:image/") ? it.img : "",
    q: String(it.q || "").slice(0, 200), who: String(it.who || "").slice(0, 30), a: String(it.a || "").slice(0, 80),
    alt: Array.isArray(it.alt) ? it.alt.slice(0, 3).map((x) => String(x || "").slice(0, 80)) : ["", "", ""],
    n: String(it.n ?? "").slice(0, 24), u: String(it.u || "").slice(0, 24), info: String(it.info || "").slice(0, 200)
  }));
  out.items.forEach((it) => { while (it.alt.length < 3) it.alt.push(""); });
  return out;
}
function famImages() { for (const it of FAM.items) if (it.img) IMG["fam_" + it.id] = it.img; }
function famNames() {
  const out = []; const seen = new Set();
  const add = (n) => { n = String(n || "").trim().replace(/\s+/g, " "); if (!n || n.length > 30) return; const k = n.toLowerCase(); if (seen.has(k)) return; seen.add(k); out.push(n); };
  for (const t of setup.teams) String(t.members || "").split(/\s*(?:,|;|\/| und | & )\s*/).forEach(add);
  FAM.names.forEach(add);
  return out;
}
function famOptions(it, names) {
  const who = String(it.who || "").trim(); if (!who) return null;
  const own = (it.alt || []).map((x) => String(x || "").trim()).filter((x) => x && x.toLowerCase() !== who.toLowerCase());
  const pool = names.filter((n) => n.toLowerCase() !== who.toLowerCase() && !own.some((o) => o.toLowerCase() === n.toLowerCase()));
  const d = own.slice(0, 3).concat(shuffle(pool).slice(0, Math.max(0, 3 - own.length)));
  return d.length >= 3 ? [who, d[0], d[1], d[2]] : null;
}
function famProblem(it, names) {
  if (it.t === "foto") { if (!it.img) return "Foto fehlt"; if (!it.who) return "Wer ist auf dem Foto?"; if (!famOptions(it, names)) return "Mindestens 4 Namen nötig"; return ""; }
  if (it.t === "wer") { if (!it.q.trim()) return "Frage fehlt"; if (!it.who) return "Wer ist richtig?"; if (!famOptions(it, names)) return "Mindestens 4 Namen nötig"; return ""; }
  if (it.t === "frage") { if (!it.q.trim()) return "Frage fehlt"; if (!it.a.trim()) return "Richtige Antwort fehlt"; if (it.alt.filter((x) => x.trim()).length < 3) return "3 falsche Antworten nötig"; return ""; }
  if (it.t === "schaetz") { if (!it.q.trim()) return "Frage fehlt"; if (!Number.isFinite(parseNum(it.n))) return "Richtige Zahl fehlt"; return ""; }
  return "?";
}
function famBuild() {
  const names = famNames(); const out = [];
  for (const it of FAM.items) {
    if (famProblem(it, names)) continue;
    if (it.t === "foto") out.push({ k: "zoom", px: 1, q: "Wer ist das?", img: "fam_" + it.id, o: famOptions(it, names), f: it.info.trim() || `Das ist ${it.who.trim()}!` });
    else if (it.t === "wer") out.push({ k: "mc", q: it.q.trim(), o: famOptions(it, names), f: it.info.trim() || `Richtig: ${it.who.trim()}.` });
    else if (it.t === "frage") out.push({ k: "mc", q: it.q.trim(), o: [it.a.trim(), ...it.alt.map((x) => x.trim())], f: it.info.trim() });
    else if (it.t === "schaetz") out.push({ k: "est", q: it.q.trim(), a: parseNum(it.n), u: it.u.trim(), f: it.info.trim() });
  }
  return out.slice(0, 20);
}
function famRefresh() { window.__FAMQ = famBuild(); }
let famTimer = 0;
function famSave() { famRefresh(); clearTimeout(famTimer); famTimer = setTimeout(() => { KV.set("family", FAM).then((ok) => { const s = $("#famsaved"); if (s) s.textContent = ok ? "Gespeichert" : "Nur vorläufig gespeichert"; }); }, 350); const s = $("#famsaved"); if (s) s.textContent = "Speichert …"; }
KV.get("family").then((f) => {
  FAM = famNormalize(f); famImages(); famRefresh(); famReady = true;
  if (view === "setup" && !modalOpen) render();
  else if (view === "game" && game && game.phase === "question" && game.plan[game.r].round === "familie") render();
}).catch(() => { famReady = true; });

/* ---------- Family round: editor ---------- */
function famItemHTML(it, names) {
  const prob = famProblem(it, names);
  const sel = (val) => { const list = names.includes(val) || !val ? names : [val, ...names]; return `<select data-fam="who" aria-label="Richtige Person"><option value="">– Person wählen –</option>${list.map((n) => `<option ${n === val ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`; };
  const info = `<input data-fam="info" maxlength="200" value="${esc(it.info)}" placeholder="Auflösung (freiwillig), z. B. Papa mit 4 Jahren am Strand">`;
  let body = "";
  if (it.t === "foto") body = `<img class="fam-thumb" src="${it.img}" alt=""><div class="fam-fields"><b class="fam-type">${I.camera} Wer ist das?</b><label class="fam-row">Richtig ist ${sel(it.who)}</label>${info}</div>`;
  else if (it.t === "wer") body = `<span class="fam-ic">${I.users}</span><div class="fam-fields"><b class="fam-type">Wer von uns …?</b><textarea data-fam="q" rows="2" maxlength="200" placeholder="z. B. Wer von uns ist als Kind vom Pferd gefallen?">${esc(it.q)}</textarea><label class="fam-row">Richtig ist ${sel(it.who)}</label>${info}</div>`;
  else if (it.t === "frage") body = `<span class="fam-ic">${I.bulb}</span><div class="fam-fields"><b class="fam-type">Eigene Frage</b><textarea data-fam="q" rows="2" maxlength="200" placeholder="z. B. Wie hieß unser erster Hund?">${esc(it.q)}</textarea>
      <div class="fam-grid"><input data-fam="a" maxlength="80" class="ok" value="${esc(it.a)}" placeholder="Richtige Antwort">${it.alt.map((x, k) => `<input data-fam="alt${k}" maxlength="80" value="${esc(x)}" placeholder="Falsche Antwort ${k + 1}">`).join("")}</div>${info}</div>`;
  else body = `<span class="fam-ic">${I.target || I.bulb}</span><div class="fam-fields"><b class="fam-type">Schätzfrage</b><textarea data-fam="q" rows="2" maxlength="200" placeholder="z. B. In welchem Jahr haben Oma und Opa geheiratet?">${esc(it.q)}</textarea>
      <div class="fam-grid two"><input data-fam="n" inputmode="decimal" maxlength="24" class="ok" value="${esc(it.n)}" placeholder="Richtige Zahl"><input data-fam="u" maxlength="24" value="${esc(it.u)}" placeholder="Einheit, z. B. Jahre (freiwillig)"></div>${info}</div>`;
  return `<div class="fam-item ${prob ? "bad" : ""}" data-id="${it.id}">${body}<div class="fam-side"><span class="fam-st">${prob ? esc(prob) : `${I.check} bereit`}</span><button class="icon-btn" data-act="famDel" data-id="${it.id}" aria-label="Frage löschen" title="Löschen">${I.trash}</button></div></div>`;
}
function famListHTML() {
  const names = famNames();
  if (!FAM.items.length) return `<div class="fam-empty">${I.camera}<p><b>Noch keine Fragen.</b> Am meisten Spaß machen Kinderfotos: Ladet ein paar Fotos aus der Kindheit von Oma, Opa, Mama, Papa, Onkel und Tante hoch – wer erkennt sie?</p></div>`;
  return FAM.items.map((it) => famItemHTML(it, names)).join("");
}
function famNamesHTML() {
  const team = new Set(); for (const t of setup.teams) String(t.members || "").split(/\s*(?:,|;|\/| und | & )\s*/).map((x) => x.trim().toLowerCase()).filter(Boolean).forEach((x) => team.add(x));
  return famNames().map((n) => team.has(n.toLowerCase()) ? `<span class="fam-name">${esc(n)}</span>` : `<span class="fam-name own">${esc(n)}<button data-act="famDelName" data-n="${esc(n)}" aria-label="${esc(n)} entfernen">${I.cross}</button></span>`).join("") || `<span class="hint">Noch keine Namen – tragt bei den Seilschaften ein, wer mitspielt, oder fügt hier Namen hinzu.</span>`;
}
function famCountText() { const ok = famBuild().length; return `${ok} von ${FAM.items.length} ${FAM.items.length === 1 ? "Frage" : "Fragen"} spielbereit`; }
function famModal() {
  openModal(`<div class="modal-head"><h3>${I.camera} Familienrunde</h3>${closeBtn}</div>
    <p class="hint">Eure eigene Runde zum Schluss: Kinderfotos raten, „Wer von uns …?“-Fragen und Fragen über die Familie. Alles bleibt nur in diesem Browser auf diesem Gerät gespeichert – also hier vorbereiten, wo ihr auch spielt.</p>
    <div class="fam-names"><b>Namen für die Antworten</b><div class="fam-chips" id="famnames">${famNamesHTML()}</div>
      <div class="fam-addname"><input id="famname" maxlength="30" placeholder="Weiteren Namen hinzufügen, z. B. Uroma" autocomplete="off"><button class="btn small" data-act="famAddName">${I.plus} Name</button></div></div>
    <div class="fam-add">
      <label class="btn primary">${I.camera} Kinderfotos hinzufügen<input type="file" accept="image/*" multiple data-fam-files hidden></label>
      <button class="btn" data-act="famAdd" data-t="wer">${I.users} Wer von uns …?</button>
      <button class="btn" data-act="famAdd" data-t="frage">${I.bulb} Eigene Frage</button>
      <button class="btn" data-act="famAdd" data-t="schaetz">${I.plus} Schätzfrage</button>
    </div>
    <div class="fam-list" id="famlist">${famListHTML()}</div>
    <div class="fam-foot"><span id="famcount" class="fam-count">${famCountText()}</span><span id="famsaved" class="hint"></span><span class="spacer"></span>
      <button class="btn ghost small" data-act="famExport">${I.down} Sicherung speichern</button>
      <label class="btn ghost small">${I.up} Sicherung laden<input type="file" accept=".json,application/json" data-fam-import hidden></label>
      <button class="btn primary" data-act="famDone">Fertig</button></div>`, true);
  $("#modal .modal")?.classList.add("fam-modal");
}
function famRerender() { const l = $("#famlist"); if (l) l.innerHTML = famListHTML(); const n = $("#famnames"); if (n) n.innerHTML = famNamesHTML(); famUpdateCount(); }
function famUpdateCount() { const c = $("#famcount"); if (c) c.textContent = famCountText(); }
async function famPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const s = Math.min(1, 960 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  } finally { URL.revokeObjectURL(url); }
}
function famEnable() { if (!setup.rounds.includes("familie") && famBuild().length) { setup.rounds.push("familie"); saveSetup(); } }
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.matches && el.matches("[data-fam-files]")) {
    const files = [...(el.files || [])].slice(0, 30); el.value = "";
    let bad = 0;
    for (const f of files) {
      try { const img = await famPhoto(f); const it = famNormalize({ items: [{ t: "foto", img }] }).items[0]; FAM.items.push(it); IMG["fam_" + it.id] = img; }
      catch { bad++; }
    }
    if (bad) toast(`${I.camera} ${bad} ${bad === 1 ? "Bild ließ" : "Bilder ließen"} sich nicht öffnen. iPhone-Fotos am besten vorher als JPG speichern.`, 6500);
    famSave(); famRerender(); famEnable();
  } else if (el.matches && el.matches("[data-fam-import]")) {
    const f = el.files && el.files[0]; el.value = ""; if (!f) return;
    try {
      const d = JSON.parse(await f.text()); if (!d || d.app !== "gipfelquiz-familie") throw new Error("format");
      const add = famNormalize(d); const have = new Set(FAM.items.map((x) => x.id));
      add.items.forEach((it) => { if (have.has(it.id)) it.id = famUid(); FAM.items.push(it); });
      add.names.forEach((n) => { if (!FAM.names.includes(n)) FAM.names.push(n); });
      famImages(); famSave(); famRerender(); famEnable(); toast(`${I.check} ${add.items.length} Fragen geladen.`);
    } catch { toast(`${I.cross} Diese Datei ist keine Sicherung der Familienrunde.`, 5000); }
  } else if (el.matches && el.matches(".fam-item [data-fam]")) famField(el);
});
document.addEventListener("input", (e) => { const el = e.target; if (el.matches && el.matches(".fam-item [data-fam]") && el.tagName !== "SELECT") famField(el); });
function famField(el) {
  const box = el.closest(".fam-item"); const it = box && FAM.items.find((x) => x.id === box.dataset.id); if (!it) return;
  const k = el.dataset.fam; const v = el.value;
  if (k.startsWith("alt")) it.alt[Number(k.slice(3))] = v; else it[k] = v;
  famSave();
  const prob = famProblem(it, famNames()); box.classList.toggle("bad", !!prob);
  const st = $(".fam-st", box); if (st) st.innerHTML = prob ? esc(prob) : `${I.check} bereit`;
  famUpdateCount(); if (!prob) famEnable();
}
async function famExport() {
  const data = JSON.stringify({ app: "gipfelquiz-familie", v: 1, names: FAM.names, items: FAM.items });
  const filename = "Gipfelquiz-Familienrunde.json";
  try {
    const d = window.claude && typeof window.claude.use === "function" ? await window.claude.use("downloads") : null;
    if (d) { await d.save({ filename, data }); toast(`${I.check} Sicherung gespeichert.`); return; }
  } catch (err) { if (err && err.code === "declined") return; }
  try {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = filename;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
  } catch { toast(`${I.cross} Speichern geht hier leider nicht.`); }
}

/* ---------- Setup: the family card and the show options ---------- */
function famCardHTML() {
  const ok = (window.__FAMQ || []).length; const on = setup.rounds.includes("familie");
  if (!ok) return "";   // nothing prepared: the round stays out of the way (see famLinkHTML)
  return `<div class="famcard ${ok ? "" : "empty"}"><span class="famcard-ic">${I.camera}</span>
    <div class="famcard-t"><b>Familienrunde <em>Neu</em></b><span>${ok ? `${ok} ${ok === 1 ? "Frage" : "Fragen"} über eure Familie – als große letzte Runde vor dem Finale.` : "Kinderfotos raten und Fragen über euch selbst – so wird es euer ganz eigenes Quiz."}</span></div>
    ${ok ? `<button class="famtoggle" data-act="famToggle" aria-pressed="${on}">${on ? `${I.check} im Spiel` : "nicht im Spiel"}</button>` : ""}
    <button class="btn ${ok ? "" : "primary"} small" data-act="famOpen">${ok ? "Bearbeiten" : "Jetzt vorbereiten"}</button></div>`;
}
// without own photos or questions only a small link at the bottom, for preparing the round some other day
function famLinkHTML() {
  if ((window.__FAMQ || []).length) return "";
  return `<p class="famlink"><button class="btn ghost small" data-act="famOpen">${I.camera} Eigene Familienrunde mit Kinderfotos (freiwillig)</button></p>`;
}
function showOptsHTML() {
  const chip = (k, icon, label, on) => `<button class="xchip" data-act="xopt" data-k="${k}" aria-pressed="${on}">${icon}<span>${label}</span></button>`;
  const vs = Voice.list;
  const pickName = (v) => esc(v.name.replace(/^(Microsoft|Google|Apple)\s*/i, "").replace(/\s*[-–(]\s*German.*$/i, "").replace(/\s*Online\s*\(Natural\)/i, " (natürlich)").slice(0, 40));
  return `<div class="opt xopts"><span>Show</span><div class="xchips">${chip("opening", I.spark, "Show-Eröffnung", setup.opening !== false)}${chip("wheel", I.wheel, "Glücksrad", setup.wheel !== false)}${Voice.available ? chip("voice", I.mic, "Moderator-Stimme", setup.voice === true) : ""}</div></div>
    ${setup.voice === true && vs.length ? `<div class="opt xvoice"><span>Stimme</span><div class="xchips"><select id="voicepick" aria-label="Stimme wählen">${vs.map((v) => `<option value="${esc(v.name)}" ${v.name === Voice.name ? "selected" : ""}>${pickName(v)}</option>`).join("")}</select><button class="btn ghost small" data-act="voiceTest">${I.play} Probe</button></div></div>` : ""}`;
}
// voices arrive late in some browsers: show the switch once they are there
if ("speechSynthesis" in window) { try { speechSynthesis.addEventListener("voiceschanged", () => { const a = document.activeElement; if (view === "setup" && !modalOpen && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) && !$(".xchip[data-k=voice]") && Voice.available) render(); }); } catch { /* ignore */ } }

/* ---------- Opening show: every team gets its big entrance ---------- */
function viewOpening() {
  setScene("title"); Sky.snow(true);
  const n = game.teams.length; const year = new Date(game.startedAt || Date.now()).getFullYear();
  mount(`<section class="screen opening">
    <header class="topbar" style="justify-content:flex-end">${ctrls()}</header>
    <div class="op-title" id="optitle"><p class="eyebrow">Weihnachten ${year} · Live vom Kilimandscharo</p><h2 class="gtitle">Die große Gipfelquiz-Show</h2></div>
    <div class="op-cards" style="--cols:${n <= 4 ? n : 3}">${game.teams.map((t, i) => `<div class="op-card" id="op-${t.id}" style="--tc:${teamColor(t)}"><span class="op-av"><img src="${avatarSrc(t)}" alt="">${hatHTML}</span><span class="op-k">Seilschaft ${i + 1}</span><b class="op-n">${esc(t.name)}</b><span class="op-m">${esc(t.members || animal(t.animal).de)}</span></div>`).join("")}</div>
    <div class="op-foot"><button class="btn ghost" data-act="opSkip" id="opskip" data-primary>Überspringen</button><button class="btn primary big hidden" data-act="opGo" id="opgo">Los geht’s! ${I.arrow}</button></div>
  </section>`);
  if (reduced || game.opDone) { opShowAll(true); return; }
  opRun();
}
function opShowAll(quiet) {
  $("#optitle")?.classList.add("small");
  $$(".op-card").forEach((c) => c.classList.add("show")); $$(".op-card").forEach((c) => c.classList.remove("lit"));
  const s = $("#opskip"), g = $("#opgo");
  if (s) { s.removeAttribute("data-primary"); s.classList.add("hidden"); }
  if (g) { g.classList.remove("hidden"); g.setAttribute("data-primary", ""); }
  if (game) { game.opDone = true; game.opTeam = null; save(); broadcast(); }
  if (!quiet) Voice.stop();
}
async function opRun() {
  const token = renderToken; const alive = () => token === renderToken && game && game.phase === "opening";
  const title = $("#optitle"); const n = game.teams.length;
  SFX.riser(1.5); Sound.drumroll(1.5);
  title?.animate([{ transform: "scale(2.6)", opacity: 0, filter: "blur(14px)" }, { transform: "scale(.96)", opacity: 1, filter: "blur(0px)", offset: 0.7 }, { transform: "none", opacity: 1, filter: "blur(0px)" }], { duration: 900, delay: 700, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "backwards" });
  setTimeout(() => { if (alive()) { SFX.boom(); FX.shake(14, 460); FX.flash("#FFF3D6", 300, 0.4); FX.burstEl(title, { n: 70, speed: 11 }); } }, 1300);
  const words = say(`Herzlich willkommen zur großen Gipfelquiz-Show! Heute Abend klettern ${n} Seilschaften auf den Kilimandscharo. Begrüßt mit mir die Teams!`);
  await Promise.all([sleep(3000), Promise.race([words, sleep(9000)])]); if (!alive()) return;
  title?.classList.add("small");
  for (const [i, t] of game.teams.entries()) {
    if (!alive()) return;
    game.opTeam = t.id; broadcast();
    const card = $("#op-" + t.id);
    $$(".op-card").forEach((c) => c.classList.remove("lit"));
    card?.classList.add("show", "lit");
    SFX.boom(); FX.shake(10, 420);
    setTimeout(() => { if (alive() && card) { FX.burstEl($(".op-av", card), { n: 80, speed: 12, colors: [teamColor(t), "#FFFFFF", PAL.safran] }); FX.ringEl($(".op-av", card), teamColor(t), 160); SFX.applause(1.6); } }, 160);
    const m = spokenList(t.members);
    const v = say(`Seilschaft ${i + 1}: ${t.name}!${m ? ` Mit ${m}.` : ""}`);
    await Promise.all([sleep(2300), Promise.race([v, sleep(7000)])]);
  }
  if (!alive()) return;
  $$(".op-card").forEach((c) => c.classList.remove("lit"));
  game.opTeam = null; broadcast();
  FX.fireworksShow(4);
  await FX.callout("Möge die beste Seilschaft gewinnen!", { cls: "co-gold", sound: SFX.sting, hold: 1300, burst: true });
  say("Möge die beste Seilschaft gewinnen!");
  if (alive()) opShowAll(true);
}

/* ---------- Wheel of fortune: a second chance for the team at the back ---------- */
const WHEEL = [
  { id: "seilbahn", t: "Seilbahn", c: PAL.bahari },
  { id: "alle", t: "Geschenke für alle", c: PAL.safran, ink: "#241600" },
  { id: "lawine", t: "Lawine!", c: PAL.anga },
  { id: "tausch", t: "Wichteltausch", c: PAL.hibiskus },
  { id: "wind", t: "Rückenwind", c: PAL.majani },
  { id: "pole", t: "Pole pole", c: "#2E3A72" },
  { id: "joker", t: "Joker zurück", c: PAL.udongo },
  { id: "gipfel", t: "Gipfelglück", c: "#8E6BF0" }
];
let wheelAngle = 0;
function wheelTeam() {
  const r = game.r; game.wheelTeam = game.wheelTeam || {};
  const known = game.wheelTeam[r] && teamById(game.wheelTeam[r]);
  if (known) return known;
  const low = Math.min(...game.teams.map((t) => t.score)); const last = game.teams.filter((t) => t.score === low);
  const t = last[r % last.length]; game.wheelTeam[r] = t.id; save(); return t;
}
function wheelAvailable() {
  if (!game || !optOn("wheel") || game.teams.length < 2) return false;
  const p = game.plan[game.r]; const nextP = game.plan[game.r + 1];
  return p.round !== "final" && !!nextP && !(game.wheelDone && game.wheelDone[game.r]);
}
function wheelSVG() {
  const n = WHEEL.length, seg = 360 / n, R = 280;
  const pt = (a, r) => { const rad = ((a - 90) * Math.PI) / 180; return [(Math.cos(rad) * r).toFixed(1), (Math.sin(rad) * r).toFixed(1)]; };
  const segs = WHEEL.map((w, i) => {
    const a0 = i * seg, a1 = (i + 1) * seg; const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R);
    const mid = a0 + seg / 2; const words = w.t.split(" ");
    const label = words.length > 1 && w.t.length > 11 ? `<tspan x="0" dy="-.55em">${esc(words.slice(0, -1).join(" "))}</tspan><tspan x="0" dy="1.1em">${esc(words[words.length - 1])}</tspan>` : esc(w.t);
    return `<path d="M0 0 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z" fill="${w.c}" stroke="#0D1330" stroke-width="4"/>
      <g transform="rotate(${mid}) translate(0 -${R * 0.6}) rotate(${mid > 180 ? 90 : -90})"><text class="wh-t" text-anchor="middle" dominant-baseline="middle" fill="${w.ink || "#FFFFFF"}">${label}</text></g>`;
  }).join("");
  const lights = Array.from({ length: 24 }, (_, k) => { const [x, y] = pt(k * 15, R + 14); return `<circle cx="${x}" cy="${y}" r="6" class="wh-l ${k % 2 ? "b" : ""}"/>`; }).join("");
  return `<svg class="wh" viewBox="-320 -320 640 640" aria-hidden="true"><circle r="306" fill="#0D1330"/><circle r="300" fill="none" stroke="${PAL.safran}" stroke-width="10"/>${lights}
    <g id="whrot" transform="rotate(${wheelAngle.toFixed(2)})">${segs}</g>
    <circle r="62" fill="#0D1330" stroke="${PAL.safran}" stroke-width="8"/><path d="M0 -30 L26 18 L-26 18 Z" fill="${PAL.theluji}"/><path d="M0 -30 L9 -13 L0 -16 L-9 -13 Z" fill="${PAL.anga}"/></svg>`;
}
function wheelOpen() {
  if (!wheelAvailable()) return;
  const t = wheelTeam();
  game.wheelOpen = { r: game.r, team: t.id, stage: "ready", res: "" }; save(); broadcast();
  document.getElementById("wheelov")?.remove();
  const ov = document.createElement("div"); ov.className = "wheelov"; ov.id = "wheelov";
  ov.innerHTML = `<div class="wh-in">
    <div class="wh-head"><p class="eyebrow">Zweite Chance für die letzte Seilschaft</p><h2 class="gtitle">Das Glücksrad</h2>
      <div class="wh-team" style="--tc:${teamColor(t)}"><span class="av"><img src="${avatarSrc(t)}" alt="">${hatHTML}</span><b>${esc(t.name)}</b><span>${game.mode === "live" ? "dreht – auch vom Handy aus!" : "darf drehen!"}</span></div></div>
    <div class="wh-wrap"><span class="wh-pointer" id="whptr"></span>${wheelSVG()}</div>
    <p class="wh-res" id="whres" aria-live="polite"></p>
    <div class="wh-foot" id="whfoot"><button class="btn primary big" data-act="wheelSpin" data-primary>${I.wheel} Drehen!</button><button class="btn ghost" data-act="wheelClose">Lieber nicht</button></div></div>`;
  document.body.appendChild(ov);
  ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
  $(".wh", ov)?.animate([{ transform: "scale(.4) rotate(-120deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 750, easing: "cubic-bezier(.2,.9,.3,1.2)" });
  SFX.whip(); setTimeout(() => SFX.sting(), 300);
  say(`Das Glücksrad! ${t.name} darf drehen.`);
}
/* applies one wheel result to the given teams (the live ones, or a copy for the preview) */
function wheelEffect(id, tid, teams) {
  const u = game.unit; const t = teams.find((x) => x.id === tid); const others = teams.filter((x) => x.id !== tid);
  const out = { moves: {}, text: "" }; const add = (x, d) => { const to = Math.max(BASE, x.score + d); if (to !== x.score) out.moves[x.id] = to - x.score; x.score = to; };
  if (!t) return out;
  if (id === "seilbahn") { const next = CAMPS.find((c) => c.a > t.score); const to = next ? Math.max(next.a, t.score + u) : t.score + u; const d = to - t.score; add(t, d); out.text = `${t.name} fährt mit der Seilbahn${next ? ` bis ${next.n}` : ""} hinauf: +${fmt(d)} m!`; }
  else if (id === "alle") { const d = round10(u / 2); teams.forEach((x) => add(x, d)); out.text = `Frohe Weihnachten: Alle Seilschaften klettern ${fmt(d)} m höher!`; }
  else if (id === "lawine") { const top = Math.max(...others.map((x) => x.score)); const hit = others.filter((x) => x.score === top && x.score > BASE); hit.forEach((x) => add(x, -u)); out.text = hit.length ? `Eine Lawine! ${hit.map((x) => x.name).join(" und ")} ${hit.length > 1 ? "rutschen" : "rutscht"} ${fmt(u)} m ab.` : "Eine Lawine – aber sie trifft zum Glück niemanden."; }
  else if (id === "tausch") { const above = others.filter((x) => x.score > t.score).sort((a, b) => a.score - b.score)[0]; if (above) { const a = above.score, b = t.score; add(above, b - a); add(t, a - b); out.text = `Wichteltausch! ${t.name} und ${above.name} tauschen die Höhe.`; } else out.text = "Wichteltausch – aber niemand steht höher. Nichts passiert."; }
  else if (id === "wind") { add(t, 2 * u); out.text = `Kräftiger Rückenwind: ${t.name} klettert ${fmt(2 * u)} m!`; }
  else if (id === "pole") out.text = "Pole pole – langsam, aber sicher. Diesmal passiert nichts.";
  else if (id === "joker") { if (t.joker) { add(t, u); out.text = `${t.name} hat den Joker noch – dafür gibt es +${fmt(u)} m!`; } else { t.joker = true; out.text = `${t.name} bekommt den Rückenwind-Joker zurück!`; } }
  else if (id === "gipfel") { add(t, u); out.text = `Gipfelglück: ${t.name} klettert ${fmt(u)} m!`; }
  return out;
}
async function wheelSpin() {
  const st = game && game.wheelOpen; if (!st || st.stage !== "ready") return;
  const t = teamById(st.team); if (!t) return;
  const n = WHEEL.length, seg = 360 / n; const k = Math.floor(Math.random() * n);
  st.stage = "spin"; st.res = WHEEL[k].id; save(); broadcast();
  const foot = $("#whfoot"); if (foot) foot.innerHTML = "";
  const rot = $("#whrot"), ptr = $("#whptr"); const token = renderToken;
  const from = wheelAngle; const norm = ((from % 360) + 360) % 360;
  const target = from + 360 * 6 + ((((360 - (k * seg + seg / 2)) - norm) % 360) + 360) % 360 + (Math.random() - 0.5) * seg * 0.55;
  const dur = reduced ? 400 : 5600; const t0 = performance.now();
  const ease = (x) => 1 - Math.pow(1 - x, 4);
  let lastSeg = -1;
  SFX.riser(1.2);
  await new Promise((done) => {
    const step = (now) => {
      const x = clamp((now - t0) / dur, 0, 1); const a = from + (target - from) * ease(x); wheelAngle = a;
      if (rot) rot.setAttribute("transform", `rotate(${a.toFixed(2)})`);
      const under = Math.floor((((360 - (a % 360)) % 360) + 360) % 360 / seg);
      if (under !== lastSeg) { lastSeg = under; wheelTick(); if (ptr && !reduced) ptr.animate([{ transform: "translateX(-50%) rotate(-24deg)" }, { transform: "translateX(-50%) rotate(0deg)" }], { duration: 160, easing: "ease-out" }); }
      if (x < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  if (!game || game.wheelOpen !== st) return;
  const w = WHEEL[k];
  st.stage = "done"; save(); broadcast();
  SFX.stamp(); FX.flash("#fff", 300, 0.4); FX.burstEl($(".wh"), { n: 110, speed: 13 }); FX.shake(12, 420);
  const eff = wheelEffect(w.id, t.id, JSON.parse(JSON.stringify(game.teams)));
  const res = $("#whres"); if (res) { res.innerHTML = `<b>${esc(w.t)}</b><span>${esc(eff.text)}</span>`; res.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.2,.9,.3,1.4)" }); }
  const f2 = $("#whfoot"); if (f2 && token === renderToken) f2.innerHTML = `<button class="btn primary big" data-act="wheelApply" data-primary>Weiter zum Höhenprofil ${I.arrow}</button>`;
  say(`${w.t}! ${eff.text}`);
}
function wheelTick() { const x = Sound._x(); if (!x.ok()) return; const t = x.ctx.currentTime; x.pluck(2093, t, 0.12, x.master, 0.08); x.noise(t, 0.02, 0.12, "highpass", 5000, 0.8); }
function wheelApply() {
  const st = game && game.wheelOpen; if (!st || st.stage !== "done") return;
  const t = teamById(st.team); const w = WHEEL.find((x) => x.id === st.res);
  game.prevScores = Object.fromEntries(game.teams.map((x) => [x.id, x.score]));
  const eff = wheelEffect(w.id, t.id, game.teams);
  game.wheelDone = game.wheelDone || {}; game.wheelDone[game.r] = { id: w.id, team: t.id, text: eff.text };
  game.wheelOpen = null; save();
  document.getElementById("wheelov")?.remove();
  FX.wipe(() => render(), [PAL.safran, PAL.hibiskus]);
}
function wheelClose() {
  if (!game) return; if (game.wheelOpen && game.wheelOpen.stage === "spin") return;
  if (game.wheelOpen && game.wheelOpen.stage === "done") return wheelApply();
  game.wheelOpen = null; game.wheelDone = game.wheelDone || {}; game.wheelDone[game.r] = { id: "skip" }; save();
  document.getElementById("wheelov")?.remove(); render();
}

/* ---------- Phones: opening, wheel, music box ---------- */
{
  const pf = phoneFX;
  phoneFX = function (st) {
    pf(st);
    if (st.ph === "opening" && st.op && st.op === P.team && PS.opf !== st.gid + st.op) {
      PS.opf = st.gid + st.op; const h = myHost(); const tm = h && h.presence.teams.find((x) => x.id === P.team);
      FX.flash(tm ? animal(tm.a).color : PAL.safran, 650, 0.6); FX.burst(innerWidth / 2, innerHeight * 0.4, { n: 90, speed: 11 }); vibrate([80, 60, 80, 60, 260]);
    }
    if (st.wh && st.wh.s === "done" && PS.whf !== st.gid + ":" + st.r) {
      PS.whf = st.gid + ":" + st.r;
      if (st.wh.t === P.team) { FX.flash(PAL.safran, 500, 0.5); FX.burst(innerWidth / 2, innerHeight * 0.35, { n: 70 }); vibrate([50, 40, 50, 40, 180]); }
    }
  };
}
{
  const olp = onLivePeers;
  onLivePeers = function () {
    olp();
    const st = game && game.wheelOpen;
    if (view === "game" && st && st.stage === "ready" && game.mode === "live") {
      const want = game.id + ":" + game.r;
      if (livePlayers().some((p) => p.presence.team === st.team && p.presence.whs === want)) wheelSpin();
    }
  };
}

/* ---------- New actions ---------- */
Object.assign(A, {
  famOpen() { famModal(); },
  famDone() { closeModal(); famEnable(); if (view === "setup") render(); },
  famAdd(b) { const it = famNormalize({ items: [{ t: b.dataset.t }] }).items[0]; FAM.items.push(it); famSave(); famRerender(); const box = $(`.fam-item[data-id="${it.id}"] textarea`); box?.focus(); box?.scrollIntoView({ block: "nearest" }); },
  famDel(b) { const id = b.dataset.id; FAM.items = FAM.items.filter((x) => x.id !== id); delete IMG["fam_" + id]; famSave(); famRerender(); },
  famAddName() { const i = $("#famname"); const v = (i && i.value || "").trim().slice(0, 30); if (!v) return; if (!famNames().some((n) => n.toLowerCase() === v.toLowerCase())) FAM.names.push(v); i.value = ""; famSave(); famRerender(); i.focus(); },
  famDelName(b) { const n = b.dataset.n; FAM.names = FAM.names.filter((x) => x !== n); famSave(); famRerender(); },
  famExport() { famExport(); },
  famToggle() { setup.rounds = setup.rounds.includes("familie") ? setup.rounds.filter((x) => x !== "familie") : [...setup.rounds, "familie"]; saveSetup(); render(); },
  xopt(b) { const k = b.dataset.k; if (k === "voice") { setup.voice = !(setup.voice === true); if (setup.voice) Voice.say("Hallo! Ich bin heute eure Moderator-Stimme.", { force: true }); } else setup[k] = setup[k] === false; saveSetup(); render(); },
  voiceTest() { Voice.say("Willkommen zur großen Gipfelquiz-Show! Frage eins: Wie hoch ist der Kilimandscharo?", { force: true }); },
  voicePick(b) { Voice.choose(b.value); Voice.say("So klinge ich.", { force: true }); },
  opSkip() { opShowAll(); },
  opGo() { if (!game) return; game.opTeam = null; FX.wipe(() => { game.phase = "intro"; save(); render(); }, [PAL.safran, PAL.udongo]); },
  wheel() { wheelOpen(); },
  wheelSpin() { wheelSpin(); },
  wheelApply() { wheelApply(); },
  wheelClose() { wheelClose(); },
  melPlay() { const { Q } = current(); playMelodyQ(Q); },
  pSpin() { const h = myHost(); const st = h && h.presence.st; if (!st || !st.wh || st.wh.t !== P.team || st.wh.s !== "ready") return; PS.whs = st.gid + ":" + (st.r - 1); playerPresence(); vibrate(60); PS.key = ""; render(); }
});
// the voice picker is a <select>: its change event carries the choice
document.addEventListener("change", (e) => { if (e.target && e.target.id === "voicepick") A.voicePick(e.target); });
