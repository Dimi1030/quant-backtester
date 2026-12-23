/* =====================================================================
   Version 5: Die Gipfelquiz-App – spielen ohne Claude-Anmeldung.
   Fernseher: Lobby mit großem QR-Code und Spiel-PIN, Namen erscheinen live.
   Handys: QR-Code scannen, Namen eingeben, Seilschaft wählen – fertig.
   Spielleitung: auf Wunsch ein Handy als Fernbedienung.
   Im Artifact bei claude.ai bleibt alles beim `room`; die Lobby gibt es dort auch.
   ===================================================================== */
I.qr = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h3M21 18v3M17.5 17.5h.01"/></svg>';
I.remote = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="3"/><circle cx="12" cy="8" r="2"/><path d="M10 13.5h.01M14 13.5h.01M10 17h.01M14 17h.01"/></svg>';
I.install = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';

/* ---------- Spiel-PIN and links ---------- */
const PIN_RE = /^\d{6}$/;
const cleanPin = (s) => String(s || "").replace(/\D/g, "").slice(0, 6);
function randomPin() { const r = new Uint8Array(6); try { crypto.getRandomValues(r); } catch { for (let i = 0; i < 6; i++) r[i] = Math.random() * 256; } let s = String(1 + (r[0] % 9)); for (let i = 1; i < 6; i++) s += String(r[i] % 10); return s; }
const fmtPin = (s) => String(s || "").replace(/^(\d{3})(\d{3})$/, "$1 $2");
const HOST_SID = Math.random().toString(36).slice(2, 10);
function appBase() {
  if (GQ_TARGET === "app") { try { if (/^https?:$/.test(location.protocol)) return location.origin + location.pathname.replace(/[^/]*$/, ""); } catch { /* fall back */ } }
  return GQ.appUrl || "https://dimi1030.github.io/quant-backtester/";
}
function joinUrl(extra = "") { const r = Relay.custom && Relay.brokerParam() ? "&relay=" + encodeURIComponent(Relay.brokerParam()) : ""; return `${appBase()}?c=${setup.code}${extra}${r}`; }
const shortUrl = () => appBase().replace(/^https?:\/\//, "").replace(/\/$/, "");
function qrSVG(text) {
  if (typeof qrcode !== "function") return "";
  let q; try { q = qrcode(0, "M"); q.addData(text); q.make(); } catch { return ""; }
  const n = q.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) { let c = 0; while (c < n) { if (q.isDark(r, c)) { let e = c; while (e < n && q.isDark(r, e)) e++; d += `M${c} ${r}h${e - c}v1h${c - e}z`; c = e; } else c++; } }
  return `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR-Code zum Mitspielen"><rect x="-4" y="-4" width="${n + 8}" height="${n + 8}" fill="#fff"/><path d="${d}" fill="#0D1330"/></svg>`;
}

/* ---------- setup defaults for the app ---------- */
if (APP_MODE) {
  let dirty = false;
  if (!PIN_RE.test(String(setup.code || ""))) { setup.code = randomPin(); dirty = true; }
  if (!savedSetup) { setup.mode = "live"; dirty = true; }
  if (dirty) saveSetup();
}
if (!setup.remoteKey || !/^[a-z0-9]{10}$/.test(setup.remoteKey)) { setup.remoteKey = Array.from({ length: 10 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]).join(""); saveSetup(); }

/* ---------- arriving via QR code (?c=PIN, remote: &fb=KEY) ---------- */
const URLQ = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(""); } })();
if (APP_MODE) {
  const c = cleanPin(URLQ.get("c"));
  if (PIN_RE.test(c)) {
    if (P.code !== c) P.team = null;                               // another game: choose the team again
    P.code = c; savePlayer(); view = "player"; PS.since = Date.now(); PS.key = "";
    const fb = String(URLQ.get("fb") || "").replace(/[^a-z0-9]/g, "").slice(0, 16);
    PS.mode = fb ? "remote" : "search"; PS.rk = fb;
    Net.ensure(c);
  }
}

/* ---------- Net status texts ---------- */
function netLine() {
  const st = Net.status;
  if (!APP_MODE) return st === "on" ? `<span class="net on"><i></i>Live-Verbindung steht</span>` : st === "off" ? `<span class="net down"><i></i>Live-Verbindung nur bei claude.ai</span>` : `<span class="net wait"><i></i>Verbinde …</span>`;
  const h = Relay.health();
  if (st === "on") return `<span class="net on"><i></i>Live-Verbindung steht${h.ready > 1 ? ` · ${h.ready} Server` : ""}</span>`;
  if (st === "down") return `<span class="net down"><i></i>Keine Verbindung zum Live-Server – ist das Internet an?</span>`;
  return `<span class="net wait"><i></i>Verbinde mit dem Live-Server …</span>`;
}
if (APP_MODE) {
  liveBoxHTML = function () {
    return `<div class="livebox appbox">
      <div class="qr" aria-label="QR-Code zum Mitspielen">${qrSVG(joinUrl())}</div>
      <div class="livebox-text">
        <b>Handys verbinden – ohne Anmeldung</b>
        <ol><li>Handy-Kamera auf den QR-Code richten.</li><li>Namen eingeben und Seilschaft wählen.</li></ol>
        <p class="code">Spiel-PIN <b>${fmtPin(setup.code)}</b></p>
        <p class="hint" id="netstate">${netStateText()}</p>
      </div>
    </div>`;
  };
  netStateText = function (devs) {
    const st = Net.status;
    if (st === "down") return `<span class="warn">Keine Verbindung zum Live-Server. Prüft WLAN und Internet – ohne Verbindung dienen die Handys als Antwortkarte.</span>`;
    if (st !== "on") return "Verbinde mit dem Live-Server …";
    const n = Object.values(devs || devicesByTeam()).reduce((s, a) => s + a.length, 0);
    return n ? `<b>${n} ${n === 1 ? "Handy" : "Handys"} verbunden.</b> Beim Start öffnet sich die Lobby.` : "Live-Verbindung steht. Noch kein Handy verbunden.";
  };
} else if (GQ.appUrl) {
  const liveBoxArtifact = liveBoxHTML;
  liveBoxHTML = function () { return liveBoxArtifact().replace(/<\/div>\s*<\/div>\s*$/, `<p class="hint apphint">${I.phone} Ohne Claude-Anmeldung: die Gipfelquiz-App unter <b>${esc(GQ.appUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</b></p></div></div>`); };
}

/* =====================================================================
   Lobby (TV)
   ===================================================================== */
let lobbySeen = new Set(), lobbyKey = "", lobbySaidAt = 0;
function lobbyPlayers() { return Net.peers().filter((p) => !p.sameTab && p.presence && p.presence.role === "player" && p.presence.code === setup.code); }
const lobbyName = (p) => String(p.presence.name || "").trim().slice(0, 18) || "Handy";
function lobbyTeamsHTML() {
  const pl = lobbyPlayers();
  const teams = setup.teams.map((t) => {
    const mine = pl.filter((p) => p.presence.team === t.id);
    const tn = esc(t.name || animal(t.animal).name);
    const chips = mine.map((p, k) => `<span class="lname ${lobbySeen.has(p.peer) ? "" : "new"}" style="--d:${k * 70}ms">${esc(lobbyName(p))}</span>`).join("");
    return `<div class="lteam ${mine.length ? "has" : ""}" style="--tc:${teamColor(t)}">
      <div class="lteam-head"><span class="av"><img src="${avatarSrc(t)}" alt="">${hatHTML}</span><span><b>${tn}</b><em>${mine.length ? `${mine.length} ${mine.length === 1 ? "Handy" : "Handys"}` : "noch frei"}</em></span></div>
      <div class="lteam-names">${chips || `<span class="lteam-empty">Wer klettert mit ${tn}?</span>`}</div>
    </div>`;
  }).join("");
  const waiting = pl.filter((p) => !p.presence.team || !setup.teams.some((t) => t.id === p.presence.team));
  const named = waiting.map(lobbyName).filter((n) => n !== "Handy"), anon = waiting.length - named.length;
  const parts = named.map((n) => `<b>${esc(n)}</b>`);
  if (anon) parts.push(named.length ? (anon === 1 ? "ein weiteres Handy" : `${anon} weitere Handys`) : (anon === 1 ? "ein Handy" : `${anon} Handys`));
  return `<div class="lteams n${setup.teams.length}">${teams}</div>${waiting.length ? `<p class="lobby-wait">${I.phone} Verbinden sich gerade: ${parts.join(", ")} …</p>` : ""}`;
}
function lobbyGoHTML() {
  const n = lobbyPlayers().filter((p) => p.presence.team).length;
  return `Los geht’s!${n ? ` <small>${n} ${n === 1 ? "Handy" : "Handys"}</small>` : ""} ${I.arrow}`;
}
function viewLobby() {
  setScene("title");
  const qr = APP_MODE ? qrSVG(joinUrl()) : QR_SVG;
  const steps = APP_MODE
    ? [["Handy-Kamera auf den QR-Code richten", I.qr], ["Namen eingeben und Seilschaft wählen", I.users], ["Getippt wird am Handy – ohne Anmeldung, ohne App", I.phone]]
    : [["QR-Code scannen – bei claude.ai angemeldet", I.qr], ["„Am Handy mitspielen“ tippen", I.phone], ["Seilschaft wählen – fertig", I.users]];
  mount(`<section class="screen lobby">
    <header class="lobby-head">
      <button class="icon-btn" data-act="lobbyBack" aria-label="Zurück zur Planung">${I.back}</button>
      <div><p class="eyebrow">Lobby · Mitspielen mit dem Handy</p><h2>Wer klettert mit?</h2></div>
      <div class="lobby-ctrls">${ctrls()}</div>
    </header>
    <div class="lobby-grid">
      <div class="join-card">
        <div class="join-qr">${qr || `<span class="join-noqr">${I.phone}</span>`}</div>
        <ol class="join-steps">${steps.map(([t, ic], k) => `<li style="--d:${120 + k * 90}ms"><i>${k + 1}</i><span>${t}</span></li>`).join("")}</ol>
        <div class="join-pin">${APP_MODE ? `<div class="jp-url"><span>Kein QR-Scanner? Im Browser öffnen:</span><b>${esc(shortUrl())}</b></div>` : ""}<div class="jp-pin"><span>${APP_MODE ? "Spiel-PIN" : "Spiel-Code"}</span><b>${APP_MODE ? fmtPin(setup.code) : esc(setup.code)}</b></div></div>
      </div>
      <div class="lobby-side">
        <div class="lobby-teams" id="lobbyteams">${lobbyTeamsHTML()}</div>
      </div>
    </div>
    <footer class="lobby-foot">
      <span id="lobbynet" class="lobby-net">${netLine()}</span>
      ${APP_MODE ? `<button class="btn ghost" data-act="remoteQR">${I.remote} Fernbedienung</button>` : ""}
      <button class="btn" data-act="lobbyBack">Zurück zur Planung</button>
      <button class="btn primary big" data-act="lobbyGo" data-primary id="lobbygo">${lobbyGoHTML()}</button>
    </footer>
  </section>`);
  const pl = lobbyPlayers(); pl.forEach((p) => { if (p.presence.team) lobbySeen.add(p.peer); });
  lobbyKey = lobbySig(pl);
}
const lobbySig = (pl) => pl.map((p) => `${p.peer}:${p.presence.team}:${p.presence.name}`).sort().join("|") + "#" + Net.status;
function updateLobby() {
  if (view !== "lobby") return;
  const box = $("#lobbyteams"); if (!box) return;
  const pl = lobbyPlayers(); const sig = lobbySig(pl);
  const net = $("#lobbynet"); if (net) net.innerHTML = netLine();
  if (sig === lobbyKey) return;
  lobbyKey = sig;
  const fresh = pl.filter((p) => p.presence.team && !lobbySeen.has(p.peer));
  box.innerHTML = lobbyTeamsHTML();
  fresh.forEach((p) => lobbySeen.add(p.peer));
  const go = $("#lobbygo"); if (go) go.innerHTML = lobbyGoHTML();
  if (fresh.length) {
    try { SFX.coin(); } catch { /* sound optional */ }
    const now = Date.now();
    if (fresh.length === 1 && now - lobbySaidAt > 2500 && lobbyName(fresh[0]) !== "Handy") { lobbySaidAt = now; say(`Hallo ${lobbyName(fresh[0])}!`); }
  }
}

/* =====================================================================
   Phone: PIN, joining, waiting
   ===================================================================== */
function viewPin(err = "") {
  setScene("off"); Sky.snow(false);
  const v = cleanPin(PS.pinDraft !== undefined ? PS.pinDraft : P.code);
  mount(phoneShell(`<div class="pin-card">
      <div class="pin-ic">${I.qr}</div>
      <h2 class="pq">Spiel-PIN eingeben</h2>
      <p class="pnote">Die PIN steht am Fernseher neben dem QR-Code. Am schnellsten geht’s, wenn ihr den Code mit der Handy-Kamera scannt.</p>
      <input id="pinin" class="pin-input" type="text" inputmode="numeric" pattern="[0-9 ]*" autocomplete="off" maxlength="7" value="${fmtPin(v) || v}" placeholder="123 456" aria-label="Spiel-PIN">
      <p class="pin-err" id="pinerr" ${err ? "" : "hidden"}>${esc(err)}</p>
      <button class="btn primary big pfull" data-act="pinGo">Mitspielen ${I.arrow}</button>
    </div>
    <div class="pactions"><button class="linkbtn" data-act="useCard">Ohne Verbindung spielen: Antwortkarte</button><button class="linkbtn" data-act="leavePlayer">Zurück zum Start</button></div>`,
    `<header class="phead plain"><b>Gipfel<span>quiz</span></b><em>am Handy</em></header>`));
}
function pinSubmit() {
  const inp = $("#pinin"); const v = cleanPin(inp ? inp.value : "");
  if (!PIN_RE.test(v)) {
    const e = $("#pinerr"); if (e) { e.hidden = false; e.textContent = "Die PIN hat 6 Ziffern."; }
    if (inp) { inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake"); inp.focus(); }
    return;
  }
  if (inp) inp.blur();
  if (P.code !== v) P.team = null;
  P.code = v; savePlayer(); PS.pinDraft = undefined; PS.mode = "search"; PS.since = Date.now(); PS.key = "";
  try { history.replaceState(null, "", `${location.pathname}?c=${v}${Relay.custom && Relay.brokerParam() ? "&relay=" + encodeURIComponent(Relay.brokerParam()) : ""}`); } catch { /* file:// */ }
  Net.ensure(v); vibrate(); render();
}
const viewSearchArtifact = viewSearch;
viewSearch = function () {
  if (!APP_MODE) return viewSearchArtifact();
  if (!P.code) return viewPin();
  const st = Net.status; const waited = Date.now() - PS.since > 9000;
  let inner;
  if (st === "down") inner = `<div class="pmsg"><div class="pbig">Keine Verbindung</div><p>Das Handy erreicht den Live-Server nicht. Ist WLAN oder mobiles Internet an?</p><button class="btn big pfull" data-act="netRetry">Nochmal versuchen</button></div>`;
  else if (waited && st === "on") inner = `<div class="pmsg"><div class="pbig">Kein Spiel gefunden</div><p>Zur PIN <b>${fmtPin(P.code)}</b> läuft gerade kein Spiel.</p><p>Am Fernseher muss „Live mit Handys“ gewählt sein. Stimmt die PIN?</p></div>`;
  else inner = `<div class="pmsg"><div class="spinner" aria-hidden="true"></div><div class="pbig">Verbinde …</div><p>Suche das Spiel mit der PIN <b>${fmtPin(P.code)}</b>.</p></div>`;
  mount(phoneShell(`${inner}<div class="pactions"><button class="btn big pfull" data-act="pinEdit">Andere PIN eingeben</button>${waited ? `<button class="linkbtn" data-act="useCard">Antwortkarte benutzen</button>` : ""}<button class="linkbtn" data-act="leavePlayer">Zurück zum Start</button></div>`,
    `<header class="phead plain"><b>Gipfel<span>quiz</span></b><em>PIN ${fmtPin(P.code)}</em></header>`));
};
const viewPickTeamArtifact = viewPickTeam;
function pickNames() {
  const by = {};
  for (const p of Net.peers()) { const pr = p.presence || {}; if (!p.sameTab && pr.role === "player" && pr.code === P.code && pr.team) (by[pr.team] = by[pr.team] || []).push(String(pr.name || "Handy").trim().slice(0, 14) || "Handy"); }
  return by;
}
const pickNamesText = (names) => (names && names.length ? names.join(", ") : "noch frei");
function pickPresence() { const n = $("#pname"); Net.setPresence({ role: "player", code: P.code, team: "", name: String(n ? n.value : P.name || "").trim().slice(0, 24) }); }
viewPickTeam = function (teams) {
  if (!APP_MODE) return viewPickTeamArtifact(teams);
  const old = $("#pname"); const typed = old ? old.value : P.name || "";
  const keepFocus = old && document.activeElement === old; const caret = keepFocus ? old.selectionStart : null;
  const by = pickNames();
  mount(phoneShell(`<div class="join-name"><label for="pname">Wie heißt du?</label><input id="pname" maxlength="24" autocomplete="nickname" autocapitalize="words" enterkeyhint="done" value="${esc(typed)}" placeholder="Dein Name"><p class="pin-err" id="nameerr" hidden>Bitte gib deinen Namen ein – er erscheint am Fernseher.</p></div>
    <h2 class="pq pq-s">Wähle deine Seilschaft</h2>
    <div class="pteams">${teams.map((t) => `<button class="pteam" data-act="pickTeam" data-team="${esc(t.id)}" style="--tc:${animal(t.a).color}"><span class="av"><img src="${avatarSrc({ animal: t.a })}" alt="">${hatHTML}</span><b>${esc(t.n)}</b><span data-names="${esc(t.id)}">${esc(pickNamesText(by[t.id]))}</span></button>`).join("")}</div>
    <div class="pactions"><button class="linkbtn" data-act="pinEdit">Andere PIN eingeben</button></div>`,
    `<header class="phead plain"><b>Gipfel<span>quiz</span></b><em>PIN ${fmtPin(P.code)}</em></header>`));
  if (keepFocus) { const n = $("#pname"); if (n) { n.focus(); try { n.setSelectionRange(caret, caret); } catch { /* not a text field */ } } }
  pickPresence();
};
function updatePickNames() {
  const spans = document.querySelectorAll(".pteam [data-names]"); if (!spans.length) return;
  const by = pickNames();
  spans.forEach((el) => { const t = pickNamesText(by[el.dataset.names]); if (el.textContent !== t) el.textContent = t; });
}

/* ---------- which host, and when to redraw the phone ---------- */
myHost = function () {
  const hs = liveHosts(); if (!hs.length) return null;
  const mine = P.code ? hs.filter((x) => x.presence.code === P.code) : [];
  const pool = mine.length ? mine : hs.length === 1 && !APP_MODE ? hs : [];
  return pool.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || null;
};
function teammates() {
  return Net.peers().filter((p) => !p.sameTab && p.presence && p.presence.role === "player" && p.presence.code === P.code && p.presence.team && p.presence.team === P.team).map((p) => String(p.presence.name || "").trim().slice(0, 16)).filter(Boolean);
}
const playerKeyBase = playerKey;
playerKey = function () {
  if (PS.mode === "remote") { const h = myHost(); const st = h && h.presence.st; return "remote:" + (h ? `${h.peer}|${h.goneAt ? "gone" : ""}|${JSON.stringify(h.presence.rc || {})}|${st && st.ph}` : `none:${Net.status}:${Date.now() - PS.since > 9000}`); }
  if (APP_MODE && PS.mode !== "card" && (PS.mode === "pin" || !P.code)) return "pin";
  if (APP_MODE && PS.mode === "search" && !myHost()) return `asearch:${P.code}:${Net.status}:${Date.now() - PS.since > 9000}`;
  const h = myHost(); const k = playerKeyBase();
  if (h && P.team && (h.presence.st || {}).ph === "lobby") return k + "|" + teammates().join(",") + "|" + P.name;
  if (h && !P.team) { if (APP_MODE) setTimeout(updatePickNames, 0); return k + "|" + liveHosts().length; }
  return k;
};

/* =====================================================================
   Remote control (phone of the game master)
   ===================================================================== */
let remoteAcc = [], remoteDone = {};
// the button the space bar, a presenter clicker or the remote presses: the wheel overlay first, then the screen
function primaryBtn() {
  const ov = document.getElementById("wheelov");
  return ov ? ov.querySelector("[data-primary]:not([disabled])") : $("[data-primary]:not([disabled])", app);
}
window.addEventListener("keydown", (e) => {
  if (!document.getElementById("wheelov") || modalOpen || e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key; if (!(k === " " || k === "Enter" || k === "ArrowRight" || k === "PageDown")) return;
  const tag = e.target.tagName; if (tag === "INPUT" || tag === "TEXTAREA" || (tag === "BUTTON" && (k === " " || k === "Enter"))) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const b = primaryBtn(); if (b) b.click();
}, true);
function remoteInfo() {
  const btn = primaryBtn();
  const pa = btn && !modalOpen ? btn.textContent.replace(/\s+/g, " ").trim().slice(0, 44) : "";
  let inf = "", an = null;
  if (view === "setup") inf = "Expedition planen";
  else if (view === "lobby") { const n = lobbyPlayers().filter((p) => p.presence.team).length; inf = `Lobby · ${n} ${n === 1 ? "Handy" : "Handys"} verbunden`; }
  else if (view === "game" && game) {
    const { p, R } = current(); const rt = R ? R.title : "";
    inf = { opening: "Show-Eröffnung", intro: `Runde ${game.r + 1} von ${game.plan.length}: ${rt}`, wager: "Finale: Einsätze", board: "Höhenprofil", podium: "Siegerehrung", awards: "Auszeichnungen" }[game.phase] || "";
    if (game.phase === "question") {
      const c = game.cur; const stg = !c ? "" : c.stage === "run" ? " · läuft" : c.stage === "revealed" ? " · aufgelöst" : " · Zeit um";
      inf = p.round === "final" ? (game.tiebreak ? "Stechfrage" : "Finalfrage") + stg : `${rt} · Frage ${game.i + 1} von ${p.qs.length}${stg}`;
      if (c && c.stage !== "revealed") an = [activeTeams().filter(answered).length, activeTeams().length];
    }
  }
  const tp = !!(view === "game" && game && game.phase === "question" && game.cur && game.cur.stage === "run" && timer);
  const pk = btn && !modalOpen ? btn.dataset.act || "" : "";
  return { sid: HOST_SID, pa, pk, inf, an, tp: tp ? 1 : 0, run: tp && timer.running ? 1 : 0, snd: Sound.enabled ? 1 : 0, acc: remoteAcc };
}
function handleRemotes() {
  if (!APP_MODE || view === "player") return;
  const list = Net.peers().filter((p) => !p.sameTab && p.presence && p.presence.role === "remote" && p.presence.code === setup.code);
  const ok = list.filter((p) => p.presence.rk === setup.remoteKey);
  const acc = ok.map((p) => p.peer).sort();
  if (acc.join() !== remoteAcc.join()) { remoteAcc = acc; setTimeout(broadcast, 0); }
  for (const p of ok) {
    const c = p.presence.cmd; if (!c || c.hs !== HOST_SID) continue;
    const n = Number(c.n) || 0; if (n <= (remoteDone[p.peer] || 0)) continue;
    remoteDone[p.peer] = n; runRemote(String(c.a || ""), String(c.pk || ""));
  }
}
function runRemote(a, pk) {
  if (a === "primary") {
    if (modalOpen) { closeModal(); return; }
    // only what the remote showed: if the TV moved on meanwhile (e.g. revealed by itself), the press is dropped
    const b = primaryBtn(); if (b && (!pk || b.dataset.act === pk)) b.click();
  } else if (a === "pause") togglePause();
  else if (a === "time") A.addTime();
  else if (a === "sound") toggleSound();
  setTimeout(broadcast, 60);
}
function remoteModal() {
  openModal(`<div class="modal-head"><h3>${I.remote} Fernbedienung</h3>${closeBtn}</div>
    <div class="remote-modal"><div class="join-qr small">${qrSVG(joinUrl("&fb=" + setup.remoteKey))}</div>
      <div><p>Mit diesem Code wird ein Handy zur Fernbedienung: <b>Weiter</b>, <b>Auflösen</b>, <b>Pause</b> und <b>+10 Sekunden</b>. So kann die Spielleitung mit auf dem Sofa sitzen.</p>
      <p class="hint">Nur für die Spielleitung: Wer diesen Code scannt, steuert das Spiel. Damit der Ton läuft, einmal am Fernseher selbst klicken – das verlangen die Browser.</p></div></div>
    <div><button class="btn primary" data-act="closeModal">Fertig</button></div>`, true);
}
function remotePresence() { Net.setPresence({ role: "remote", code: P.code, rk: PS.rk, name: "Fernbedienung", cmd: PS.rcmd || null }); }
function viewRemote() {
  setScene("off"); Sky.snow(false);
  remotePresence();
  const head = `<header class="phead plain"><b>Fern<span>bedienung</span></b><em>PIN ${fmtPin(P.code)}</em></header>`;
  const h = myHost();
  if (!h) {
    const waited = Date.now() - PS.since > 9000;
    mount(phoneShell(`<div class="pmsg">${waited && Net.status === "on" ? `<div class="pbig">Kein Spiel gefunden</div><p>Am Fernseher muss „Live mit Handys“ laufen.</p>` : Net.status === "down" ? `<div class="pbig">Keine Verbindung</div><p>Ist das Internet an?</p>` : `<div class="spinner" aria-hidden="true"></div><div class="pbig">Verbinde …</div><p>Suche den Fernseher.</p>`}</div>`, head));
    return;
  }
  if (h.goneAt) {                    // the TV just reloaded: its old session answers no more, the new one is on its way
    mount(phoneShell(`<div class="pmsg"><div class="spinner" aria-hidden="true"></div><div class="pbig">Verbinde …</div><p>Der Fernseher meldet sich gerade neu an.</p></div>`, head));
    return;
  }
  const rc = h.presence.rc || {};
  if (!(rc.acc || []).includes(Relay.me)) {
    mount(phoneShell(`<div class="pmsg"><div class="spinner" aria-hidden="true"></div><div class="pbig">Verbinde …</div><p>Der Fernseher prüft die Fernbedienung. Klappt es nicht, den Fernbedienungs-Code in der Lobby neu scannen.</p></div>`, head));
    return;
  }
  const an = rc.an ? `<p class="rm-an"><b>${rc.an[0]}</b> von ${rc.an[1]} Teams haben getippt</p>` : "";
  mount(phoneShell(`<div class="rm-now"><span>Gerade am Fernseher</span><b>${esc(rc.inf || "…")}</b>${an}</div>
    <button class="btn primary big pfull rm-main" data-act="rmt" data-a="primary" ${rc.pa ? "" : "disabled"}>${rc.pa ? esc(rc.pa) : "Gerade nichts zu tun"}${rc.pa ? " " + I.arrow : ""}</button>
    <div class="rm-row">
      ${rc.tp ? `<button class="btn big" data-act="rmt" data-a="pause">${rc.run ? `${I.pause} Pause` : `${I.play} Weiter`}</button><button class="btn big" data-act="rmt" data-a="time">${I.plus} 10 s</button>` : ""}
      <button class="btn big" data-act="rmt" data-a="sound">${rc.snd ? `${I.sound} Ton aus` : `${I.mute} Ton an`}</button>
    </div>
    <p class="pnote">Der große Knopf macht dasselbe wie die Leertaste am Laptop.</p>`, head));
}

/* =====================================================================
   Wiring
   ===================================================================== */
const liveActiveBase = liveActive;
liveActive = function () { return view === "lobby" || liveActiveBase(); };
const renderViewBase = renderView;
renderView = function () {
  if (view !== "lobby") return renderViewBase();
  renderToken++; stopTimer(); Confetti.stop(); document.getElementById("toasts").innerHTML = "";
  document.body.classList.remove("is-player");
  try { screenFX(); } catch { /* effects optional */ }
  return viewLobby();
};
const viewPlayerBase = viewPlayer;
viewPlayer = function () {
  if (PS.mode === "remote") return viewRemote();
  if (APP_MODE && PS.mode !== "card" && (PS.mode === "pin" || !P.code)) return viewPin();
  return viewPlayerBase();
};
const onLivePeersBase = onLivePeers;
onLivePeers = function () {
  handleRemotes();
  if (view === "lobby") { updateLobby(); return; }
  return onLivePeersBase();
};
const startBase = A.start;
Object.assign(A, {
  start(b, e) {
    if (setup.mode !== "live" || !setup.rounds.length) { preloadImages(); return startBase(b, e); }
    Sound.unlock(); saveSetup(); lobbySeen = new Set(); view = "lobby"; render(); preloadImages(); keepAwake();
  },
  lobbyBack() { view = "setup"; render(); },
  lobbyGo() { if (!setup.rounds.length) return; Sound.unlock(); startGame(); },
  remoteQR() { remoteModal(); },
  playerJoin() { view = "player"; PS.key = ""; PS.since = Date.now(); if (APP_MODE) { PS.mode = "pin"; PS.pinDraft = undefined; } else { PS.mode = "search"; Net.ensure(); } render(); },
  pinGo() { pinSubmit(); },
  pinEdit() { PS.mode = "pin"; PS.pinDraft = P.code; P.team = null; savePlayer(); Net.setPresence({}); PS.key = ""; render(); },
  netRetry() { Relay.pokeAll(); PS.since = Date.now(); PS.key = ""; render(); },
  rmt(b) {
    const h = myHost(); if (!h || h.goneAt) return;
    const rc = h.presence.rc || {};
    PS.rcmd = { n: Math.max((PS.rcmd && PS.rcmd.n || 0) + 1, Date.now()), a: b.dataset.a, hs: rc.sid || "", pk: b.dataset.a === "primary" ? rc.pk || "" : "" };
    remotePresence(); vibrate(25);
    b.classList.remove("sent"); void b.offsetWidth; b.classList.add("sent");
  },
  install() { if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; if (view === "title") render(); }); }
});
const pickTeamBase = A.pickTeam;
A.pickTeam = function (b, e) {
  const n = $("#pname");
  if (APP_MODE && n && !n.value.trim()) {
    const er = $("#nameerr"); if (er) er.hidden = false;
    n.classList.remove("shake"); void n.offsetWidth; n.classList.add("shake"); n.focus(); return;
  }
  pickTeamBase(b, e); vibrate(30); keepAwake();
};
const leaveBase = A.leavePlayer;
A.leavePlayer = function (b, e) { PS.mode = "search"; try { if (APP_MODE && URLQ.get("c")) history.replaceState(null, "", location.pathname); } catch { /* file:// */ } leaveBase(b, e); };

document.addEventListener("input", (e) => {
  if (e.target.id !== "pinin") return;
  const d = cleanPin(e.target.value); PS.pinDraft = d;
  const f = d.length > 3 ? d.slice(0, 3) + " " + d.slice(3) : d;
  if (e.target.value !== f) e.target.value = f;
  const er = $("#pinerr"); if (er) er.hidden = true;
  if (d.length === 6) setTimeout(() => { if ($("#pinin") === e.target && cleanPin(e.target.value).length === 6) pinSubmit(); }, 250);
});
let nameTimer = null;
document.addEventListener("input", (e) => { if (e.target.id === "pname" && APP_MODE && view === "player") { clearTimeout(nameTimer); nameTimer = setTimeout(() => { if (!P.team && $("#pname")) pickPresence(); }, 500); } });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (e.target.id === "pinin") { e.preventDefault(); pinSubmit(); }
  else if (e.target.id === "pname" && APP_MODE) { e.preventDefault(); e.target.blur(); }
});
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && ((view === "player" && P.team) || view === "lobby")) keepAwake(); });

function joinModal() {
  openModal(`<div class="modal-head"><h3>${I.qr} Handys verbinden</h3>${closeBtn}</div>
    <div class="remote-modal"><div class="join-qr small">${qrSVG(joinUrl())}</div>
      <div><p>Handy-Kamera auf den Code richten, Namen eingeben, Seilschaft wählen. Wer zwischendurch rausfliegt, kommt so auch wieder rein – die Seilschaft bleibt gespeichert.</p>
      <p class="join-modal-pin"><span>Ohne Kamera: <b>${esc(shortUrl())}</b></span><span>Spiel-PIN <b>${fmtPin(setup.code)}</b></span></p></div></div>
    <div><button class="btn primary" data-act="closeModal">Fertig</button></div>`, true);
}
const menuModalBase = menuModal;
menuModal = function () {
  menuModalBase();
  if (!APP_MODE || !game || game.mode !== "live") return;
  const list = document.querySelector("#modal .menu-list");
  if (list) list.insertAdjacentHTML("afterbegin", `<button class="btn ghost" data-act="joinQR">${I.qr} Handys verbinden (QR-Code)</button><button class="btn ghost" data-act="remoteQR">${I.remote} Handy als Fernbedienung</button>`);
};
A.joinQR = function () { joinModal(); };

/* ---------- who answered: update chips one by one (no flicker, no replayed animations) ---------- */
updateLiveStatus = function () {
  const el = $("#livestat"); if (!el) return;
  const tmp = document.createElement("div"); tmp.innerHTML = liveStatusHTML();
  const fresh = [...tmp.children], old = [...el.children];
  if (fresh.length !== old.length) { el.innerHTML = tmp.innerHTML; return; }
  fresh.forEach((c, i) => { if (old[i].outerHTML !== c.outerHTML) old[i].replaceWith(c); });
};

/* ---------- small live badge (phones always, TV only when something is wrong) ---------- */
const netPill = document.createElement("div"); netPill.id = "netpill"; netPill.hidden = true; netPill.setAttribute("aria-live", "polite"); document.body.appendChild(netPill);
let pillState = "";
function updatePill() {
  const st = Net.status;
  const phone = view === "player" && PS.mode !== "card" && !!P.code && (APP_MODE || st === "on");
  // TV: only during the game (setup and lobby show the connection in their own boxes)
  const host = view === "game" && APP_MODE && liveActive() && st !== "on" && st !== "idle";
  const show = phone || host;
  const key = show ? st + (phone ? "p" : "h") : "";
  if (key === pillState) return; pillState = key;
  netPill.hidden = !show; if (!show) return;
  netPill.className = "netpill " + st;
  netPill.innerHTML = st === "on" ? "<i></i>Live" : st === "down" ? "<i></i>Keine Verbindung" : "<i></i>Verbinde …";
}
Net.sub(updatePill);
setInterval(() => {
  updatePill();
  if (view !== "player" && liveActive()) broadcast();              // fresh timer values and remote labels
}, 1000);

/* ---------- host presence: what the remote control shows ---------- */
decorateHost = function (p) { if (APP_MODE) p.rc = remoteInfo(); return p; };

/* ---------- images (app: separate files) and installing ---------- */
let preloaded = false;
function preloadImages() {
  if (preloaded) return; preloaded = true;
  const urls = [...new Set(Object.values(IMG).filter((u) => typeof u === "string" && u && !u.startsWith("data:")))];
  let i = 0; const next = () => { if (i >= urls.length) return; const img = new Image(); img.decoding = "async"; img.onload = img.onerror = next; img.src = urls[i++]; };
  for (let k = 0; k < 4; k++) next();
}
let installEvt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; if (view === "title") render(); });
const viewTitleBase = viewTitle;
viewTitle = function () {
  viewTitleBase();
  if (!APP_MODE) return;
  const acts = $(".title-actions");
  if (acts && installEvt) acts.insertAdjacentHTML("beforeend", `<button class="btn ghost big" data-act="install">${I.install} Als App installieren</button>`);
  const foot = $(".title-foot");
  if (foot && !isPhone()) foot.insertAdjacentHTML("afterbegin", `<span class="appnote">${I.phone} Mitspielen ohne Anmeldung: Handy-Kamera auf den QR-Code in der Lobby richten.</span> `);
};
if (GQ_TARGET === "app") {
  window.addEventListener("load", () => {
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { /* offline cache is optional */ });
    // the TV loads all pictures in the background: smooth first show, and they are cached for an evening without internet
    setTimeout(() => { if (view !== "player" && !isPhone()) preloadImages(); }, 4000);
  });
}
