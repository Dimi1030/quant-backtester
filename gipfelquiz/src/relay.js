/* =====================================================================
   Version 5: Live-Verbindung ohne Claude-Anmeldung („Relay“).
   Fernseher und Handys tauschen ihre „presence“ über mehrere öffentliche
   MQTT-Server gleichzeitig aus (MQTT 3.1.1 über WebSocket). Was ein Gerät
   schickt, geht an alle Server; was ankommt, wird zusammengeführt. Fällt
   ein Server aus, tragen die anderen weiter. Die Inhalte sind mit einem
   Schlüssel aus der Spiel-PIN verschlüsselt (AES-GCM), die Themen gehasht.
   ===================================================================== */
const GQ = window.__GQ || {};
const GQ_TARGET = GQ.target || (window.claude && typeof window.claude.use === "function" ? "artifact" : "offline");
const APP_MODE = GQ_TARGET !== "artifact";

const Relay = (() => {
  const KEEPALIVE = 20;                // seconds, sent to the broker
  const HEARTBEAT = 15000;             // re-send own presence (same bytes)
  const EXPIRE = 50000;                // forget an entry nobody refreshed
  const GRACE = 9000;                  // keep a vanished peer this long (reloads, reconnects)
  const DOWN_AFTER = 12000;            // "down" once no server answered for this long
  const te = new TextEncoder(), td = new TextDecoder();
  const subtle = (() => { try { return (window.isSecureContext !== false && window.crypto && crypto.subtle) || null; } catch { return null; } })();

  /* ---------- small helpers ---------- */
  const rid = (n) => { const a = "abcdefghijkmnpqrstuvwxyz23456789"; const r = new Uint8Array(n); try { crypto.getRandomValues(r); } catch { for (let i = 0; i < n; i++) r[i] = Math.random() * 256; } let s = ""; for (let i = 0; i < n; i++) s += a[r[i] % a.length]; return s; };
  function concat(parts) { let n = 0; for (const p of parts) n += p.length; const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; }
  const s16 = (s) => { const b = te.encode(s); return concat([Uint8Array.of(b.length >> 8, b.length & 255), b]); };
  function remLen(n) { const out = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; out.push(d); } while (n > 0); return Uint8Array.from(out); }
  const pkt = (first, parts) => { const body = concat(parts); return concat([Uint8Array.of(first), remLen(body.length), body]); };
  const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  function tabKey() {
    try { let k = sessionStorage.getItem("gipfelquiz.tab"); if (!k || !/^[a-z0-9]{8,16}$/.test(k)) { k = rid(10); sessionStorage.setItem("gipfelquiz.tab", k); } return k; }
    catch { return rid(10); }
  }

  /* ---------- servers ---------- */
  const DEFAULT_BROKERS = [
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://broker.emqx.io:8084/mqtt",
    "wss://public:public@public.cloud.shiftr.io",
    "wss://test.mosquitto.org:8081/mqtt",
    "wss://mqtt.eclipseprojects.io:443/mqtt"
  ];
  function parseBroker(s) {
    const m = /^(wss?:\/\/)(?:([^:@/]+)(?::([^@/]*))?@)?(.+)$/.exec(String(s).trim());
    if (!m) return null;
    return { url: m[1] + m[4], user: m[2] ? decodeURIComponent(m[2]) : null, pass: m[3] !== undefined ? decodeURIComponent(m[3]) : null, label: m[4].split(/[:/]/)[0] };
  }
  function brokerList() {
    let list = null;
    try { const q = new URLSearchParams(location.search).get("relay"); if (q) { list = q.split(",").filter(Boolean); sessionStorage.setItem("gipfelquiz.relay", list.join(",")); } } catch { /* no URL access */ }
    if (!list) { try { const s = sessionStorage.getItem("gipfelquiz.relay") || localStorage.getItem("gipfelquiz.relay"); if (s) list = s.split(",").filter(Boolean); } catch { /* storage off */ } }
    return (list && list.length ? list : DEFAULT_BROKERS).map(parseBroker).filter(Boolean);
  }
  const brokers = brokerList();
  const customBrokers = (() => { try { return !!(new URLSearchParams(location.search).get("relay") || sessionStorage.getItem("gipfelquiz.relay")); } catch { return false; } })();

  /* ---------- crypto ---------- */
  // SHA-256 in plain JS for pages without WebCrypto (e.g. some file:// pages), so every device finds the same topic
  function sha256js(bytes) {
    const K = [], H = [];
    for (let c = 2, n = 0; n < 64; c++) {
      let prime = true; for (let d = 2; d * d <= c; d++) if (c % d === 0) { prime = false; break; }
      if (!prime) continue;
      if (n < 8) H[n] = ((Math.pow(c, 1 / 2) % 1) * 4294967296) | 0;
      K[n++] = ((Math.pow(c, 1 / 3) % 1) * 4294967296) | 0;
    }
    const l = bytes.length, m = new Uint8Array(((l + 9 + 63) >> 6) << 6); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer); dv.setUint32(m.length - 4, (l * 8) >>> 0); dv.setUint32(m.length - 8, Math.floor((l * 8) / 4294967296));
    const W = new Int32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < m.length; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getInt32(o + i * 4);
      for (let i = 16; i < 64; i++) W[i] = (W[i - 16] + (r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3)) + W[i - 7] + (r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10))) | 0;
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    const out = new Uint8Array(32), odv = new DataView(out.buffer); H.forEach((v, i) => odv.setInt32(i * 4, v)); return out;
  }
  async function topicBase(code) {
    const msg = te.encode("gipfelquiz-room|" + code); let d = null;
    if (subtle) { try { d = new Uint8Array(await subtle.digest("SHA-256", msg)); } catch { d = null; } }
    if (!d) d = sha256js(msg);
    return "gipfelquiz/v5/" + Array.from(d.slice(0, 12), (x) => x.toString(16).padStart(2, "0")).join("");
  }
  async function deriveKey(code) {
    if (!subtle) return null;
    try {
      const base = await subtle.importKey("raw", te.encode(String(code)), "PBKDF2", false, ["deriveKey"]);
      return await subtle.deriveKey({ name: "PBKDF2", salt: te.encode("gipfelquiz-relay-v5"), iterations: 60000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    } catch { return null; }
  }
  async function seal(key, obj) {
    const data = te.encode(JSON.stringify(obj));
    if (!key) return concat([Uint8Array.of(0), data]);
    const iv = new Uint8Array(12); crypto.getRandomValues(iv);
    const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, key, data));
    return concat([Uint8Array.of(1), iv, ct]);
  }
  async function unseal(key, bytes) {
    if (bytes[0] === 0) return JSON.parse(td.decode(bytes.subarray(1)));
    if (bytes[0] !== 1 || !key || bytes.length < 30) return null;
    const pt = await subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(1, 13) }, key, bytes.subarray(13));
    return JSON.parse(td.decode(new Uint8Array(pt)));
  }

  /* ---------- one MQTT connection ---------- */
  class Link {
    constructor(broker, idx, hooks) {
      Object.assign(this, { b: broker, idx, hooks, ws: null, state: "idle", buf: new Uint8Array(0), retry: 0, rt: null, ct: null, pt: null,
        lastRx: 0, lastTx: 0, pid: 1, conn: "", topic: "", liveTopic: "", stopped: true, fails: 0, okAt: 0, echoAt: 0, authFail: false });
    }
    start() { this.stopped = false; this.connect(); }
    connect() {
      clearTimeout(this.rt); this.rt = null;
      if (this.stopped) return;
      this.drop();
      this.state = "connecting"; this.buf = new Uint8Array(0);
      this.conn = rid(6); this.topic = this.hooks.topicFor(this.conn);
      let ws;
      try { ws = new WebSocket(this.b.url, ["mqtt"]); } catch { this.fail(); return; }
      this.ws = ws; ws.binaryType = "arraybuffer";
      clearTimeout(this.ct);
      this.ct = setTimeout(() => { if (this.ws === ws && this.state !== "ready") this.fail(); }, 9000);
      ws.onopen = () => {
        if (this.ws !== ws) return;
        let flags = 0x02 | 0x04 | 0x20;                        // clean session, will, will retain (QoS 0)
        if (this.b.user != null) flags |= 0x80;
        if (this.b.pass != null) flags |= 0x40;
        const parts = [s16("MQTT"), Uint8Array.of(4, flags, KEEPALIVE >> 8, KEEPALIVE & 255), s16("gq" + rid(14)), s16(this.topic), Uint8Array.of(0, 0)];
        if (this.b.user != null) parts.push(s16(this.b.user));
        if (this.b.pass != null) parts.push(s16(this.b.pass));
        this.send(pkt(0x10, parts));
      };
      ws.onmessage = (ev) => { if (this.ws !== ws) return; this.lastRx = Date.now(); if (ev.data instanceof ArrayBuffer) this.feed(new Uint8Array(ev.data)); };
      ws.onerror = () => { /* onclose follows */ };
      ws.onclose = () => { if (this.ws === ws) this.fail(); };
    }
    send(bytes) { const ws = this.ws; if (!ws || ws.readyState !== 1) return false; try { ws.send(bytes); this.lastTx = Date.now(); return true; } catch { return false; } }
    publish(topic, payload, retain) { return this.send(pkt(0x30 | (retain ? 1 : 0), [s16(topic), payload || new Uint8Array(0)])); }
    feed(chunk) {
      const buf = this.buf.length ? concat([this.buf, chunk]) : chunk;
      let o = 0;
      while (buf.length - o >= 2) {
        let mul = 1, len = 0, i = o + 1, d, ok = true;
        do { if (i >= buf.length) { ok = false; break; } d = buf[i++]; len += (d & 127) * mul; mul *= 128; } while ((d & 128) && mul <= 2097152);
        if (!ok || buf.length - i < len) break;
        const ws = this.ws;
        try { this.handle(buf[o], buf.subarray(i, i + len)); } catch (e) { console.warn("relay packet", e); }
        if (this.ws !== ws || !ws) return;                      // dropped while handling
        o = i + len;
      }
      this.buf = buf.slice(o);
    }
    handle(first, body) {
      const type = first >> 4;
      if (type === 2) {                                          // CONNACK
        if (body[1] !== 0) { this.authFail = true; this.fail(); return; }
        this.state = "subscribing"; this.authFail = false;
        this.send(pkt(0x82, [Uint8Array.of(0, this.pid), s16(this.hooks.filter()), Uint8Array.of(0)]));
        this.pid = (this.pid % 250) + 1;
        if (this.liveTopic && this.liveTopic !== this.topic) this.publish(this.liveTopic, null, true);   // our presence from the dropped connection
        this.liveTopic = this.topic;
        this.hooks.connected(this);
      } else if (type === 9) {                                   // SUBACK
        if (body[2] === 0x80) { this.fail(); return; }
        this.state = "ready"; this.retry = 0; this.fails = 0; this.okAt = Date.now(); clearTimeout(this.ct);
        this.hooks.changed();
      } else if (type === 3) {                                   // PUBLISH
        const qos = (first >> 1) & 3; const tl = (body[0] << 8) | body[1];
        const topic = td.decode(body.subarray(2, 2 + tl)); let p = 2 + tl;
        if (qos > 0) { const a = body[p], b = body[p + 1]; p += 2; this.send(Uint8Array.of(qos === 1 ? 0x40 : 0x50, 2, a, b)); }
        this.hooks.message(this, topic, body.slice(p));
      } else if (type === 6) {                                   // PUBREL
        this.send(Uint8Array.of(0x70, 2, body[0], body[1]));
      }
    }
    tick(now) {
      if (this.state !== "ready" && this.state !== "subscribing") return;
      if (now - this.lastRx > KEEPALIVE * 1600) { this.fail(); return; }
      if (now - this.lastTx > KEEPALIVE * 500) this.send(Uint8Array.of(0xC0, 0));
    }
    poke() {                                                     // the page woke up or came online
      if (this.stopped) return;
      if (this.state === "down" || this.state === "idle") { this.retry = 0; this.connect(); return; }
      if (this.state === "ready" && Date.now() - this.lastRx > 6000) {
        const mark = this.lastRx; this.send(Uint8Array.of(0xC0, 0));
        clearTimeout(this.pt); this.pt = setTimeout(() => { if (!this.stopped && this.state === "ready" && this.lastRx === mark) this.fail(); }, 3500);
      }
    }
    drop() {
      const ws = this.ws; this.ws = null; clearTimeout(this.ct); clearTimeout(this.pt);
      if (ws) { ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null; try { ws.close(); } catch { /* already closed */ } }
    }
    fail() {
      const was = this.state; this.drop(); this.state = "down"; this.fails++;
      if (was === "ready" || was === "subscribing") this.hooks.lost(this);
      if (this.stopped) return;
      const base = this.authFail ? 30000 : Math.min(15000, 600 * Math.pow(2, this.retry));
      this.retry = Math.min(this.retry + 1, 8);
      clearTimeout(this.rt); this.rt = setTimeout(() => this.connect(), base * (0.7 + Math.random() * 0.6));
    }
    stop(clear) {
      this.stopped = true; clearTimeout(this.rt); this.rt = null;
      if (clear && this.ws && this.ws.readyState === 1) { this.publish(this.topic, null, true); this.send(Uint8Array.of(0xE0, 0)); }
      this.drop(); this.state = "idle";
    }
  }

  /* ---------- room state ---------- */
  const me = tabKey();
  let room = null;                     // { code, base, key }
  let links = [];
  let myPres = null, myStr = "", myBytes = null, mySeq = 0, pubTimer = null, lastSend = 0;
  const entries = new Map();           // link|suffix -> { k, s, p, seen, raw, li, topic }
  const peers = new Map();             // key -> peer object handed to the game
  const subs = new Set();
  let status = "idle", lastOk = 0, noteTimer = null;

  const notify = () => { clearTimeout(noteTimer); noteTimer = null; subs.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }); };
  const notifySoon = () => { if (!noteTimer) noteTimer = setTimeout(notify, 30); };
  function readyCount() { return links.filter((l) => l.state === "ready").length; }
  function computeStatus() {
    const n = readyCount(); if (n) lastOk = Date.now();
    const s = !room ? "idle" : n ? "on" : Date.now() - lastOk > DOWN_AFTER ? "down" : "connecting";
    if (s !== status) { status = s; notifySoon(); }
  }

  const hooks = {
    topicFor: (conn) => `${room.base}/p/${me}_${conn}`,
    filter: () => `${room.base}/p/+`,
    connected(link) { if (myBytes) link.publish(link.topic, myBytes, true); computeStatus(); },
    changed() { computeStatus(); },
    lost(link) {                       // what we only knew through this server can no longer be refreshed or cleared
      const touched = new Set();
      for (const [id, e] of entries) if (e.li === link.idx) { entries.delete(id); touched.add(e.k); }
      touched.forEach(recompute); computeStatus();
    },
    message(link, topic, bytes) { onMessage(link, topic, bytes); }
  };

  async function onMessage(link, topic, bytes) {
    const r = room; if (!r || !r.base) return;
    const pre = r.base + "/p/"; if (!topic.startsWith(pre)) return;
    const suffix = topic.slice(pre.length); const k = suffix.split("_")[0];
    const id = link.idx + "|" + suffix; const now = Date.now();
    if (k === me) {
      if (bytes.length && same(bytes, myBytes)) link.echoAt = now;
      else if (bytes.length && topic !== link.topic && (link.state === "ready" || link.state === "subscribing")) link.publish(topic, null, true);
      return;
    }
    if (!bytes.length) { const e = entries.get(id); if (e) { entries.delete(id); recompute(e.k); } return; }
    const old = entries.get(id);
    if (old && same(old.raw, bytes)) { old.seen = now; refreshSeen(k, now); return; }
    let msg = null;
    try { msg = await unseal(r.key, bytes); } catch { msg = null; }
    if (room !== r || !msg || msg.k !== k || typeof msg.s !== "number" || !msg.p || typeof msg.p !== "object") return;
    if (bytes[0] === 0 && r.key && msg.p.role === "host" && !r.plain) { r.plain = true; if (myPres) publishNow(); }   // the TV cannot encrypt here: talk plainly with it
    const cur = entries.get(id);
    if (cur && cur.s > msg.s) { cur.seen = now; return; }
    entries.set(id, { k, s: msg.s, p: msg.p, seen: now, raw: bytes, li: link.idx, topic });
    recompute(k);
    if (!peers.get(k) || peers.get(k).fresh) announce();
  }
  function refreshSeen(k, now) { const p = peers.get(k); if (p) p.lastSeen = now; }
  function recompute(k) {
    let best = null, seen = 0;
    for (const e of entries.values()) if (e.k === k) { if (!best || e.s > best.s) best = e; if (e.seen > seen) seen = e.seen; }
    const now = Date.now(); const cur = peers.get(k);
    if (!best) { if (cur && !cur.goneAt) { cur.goneAt = now; setTimeout(sweep, GRACE + 50); } return; }
    if (!cur) { peers.set(k, { peer: k, kind: "viewer", sameTab: false, presence: best.p, s: best.s, updatedAt: now, lastSeen: seen, goneAt: 0, fresh: true }); notifySoon(); return; }
    cur.lastSeen = seen; cur.fresh = false;
    if (cur.goneAt) { cur.goneAt = 0; notifySoon(); }
    if (best.s !== cur.s) { cur.presence = best.p; cur.s = best.s; cur.updatedAt = now; notifySoon(); }
  }
  let lastAnnounce = 0, announceTimer = null;
  function announce() {                // somebody new is here: make sure they hear us even without retained messages
    if (announceTimer) return;
    const wait = Math.max(0, 900 - (Date.now() - lastAnnounce));
    announceTimer = setTimeout(() => {
      announceTimer = null; lastAnnounce = Date.now(); if (!myBytes) return;
      links.forEach((l) => { if (l.state === "ready" || l.state === "subscribing") l.publish(l.topic, myBytes, true); });
    }, wait);
  }
  function sweep() {
    const now = Date.now(); const touched = new Set(); const host = !!(myPres && myPres.role === "host");
    for (const [id, e] of entries) if (now - e.seen > EXPIRE) {
      entries.delete(id); touched.add(e.k);
      const l = links[e.li]; if (host && l && l.state === "ready") l.publish(e.topic, null, true);   // tidy up a stale retained presence
    }
    touched.forEach(recompute);
    let gone = false;
    for (const [k, p] of peers) if (p.goneAt && now - p.goneAt >= GRACE) { peers.delete(k); gone = true; }
    if (gone) notifySoon();
  }
  setInterval(() => { const now = Date.now(); links.forEach((l) => l.tick(now)); sweep(); computeStatus(); }, 2000);
  setInterval(() => { if (myBytes) links.forEach((l) => { if (l.state === "ready") l.publish(l.topic, myBytes, true); }); }, HEARTBEAT);

  /* ---------- publishing my presence ---------- */
  function setPresence(obj) {
    const empty = !obj || !Object.keys(obj).length;
    const str = empty ? "" : JSON.stringify(obj);
    if (str === myStr) return;
    myStr = str; myPres = empty ? null : JSON.parse(str);
    notifySoon();
    if (pubTimer) return;
    const wait = Math.max(0, 60 - (Date.now() - lastSend));
    pubTimer = setTimeout(() => { pubTimer = null; publishNow(); }, wait);
  }
  async function publishNow() {
    const r = room; lastSend = Date.now();
    if (!r || !r.base) return;
    if (!myPres) { myBytes = null; links.forEach((l) => { if (l.state === "ready" || l.state === "subscribing") l.publish(l.topic, null, true); }); return; }
    const seq = mySeq = Math.max(mySeq + 1, Date.now());
    let bytes;
    try { bytes = await seal(r.plain ? null : r.key, { k: me, s: seq, p: myPres }); } catch (e) { console.warn("relay seal", e); return; }
    if (room !== r || seq !== mySeq) return;
    myBytes = bytes;
    links.forEach((l) => { if (l.state === "ready" || l.state === "subscribing") l.publish(l.topic, bytes, true); });
  }

  /* ---------- opening and closing a room ---------- */
  async function open(code) {
    code = String(code || "").trim();
    if (room && room.code === code) { pokeAll(); return; }
    close(true);
    if (!code) return;
    const r = { code, base: null, key: null, plain: false }; room = r; lastOk = Date.now(); status = "connecting"; notifySoon();
    const [base, key] = await Promise.all([topicBase(code), deriveKey(code)]);
    if (room !== r) return;
    r.base = base; r.key = key;
    links = brokers.map((b, i) => new Link(b, i, hooks));
    links.forEach((l) => l.start());
    if (myPres) publishNow();
  }
  function close(clear) {
    links.forEach((l) => l.stop(clear)); links = [];
    room = null; myBytes = null; entries.clear(); peers.clear(); status = "idle"; notifySoon();
  }
  function pokeAll() { links.forEach((l) => l.poke()); }
  window.addEventListener("online", pokeAll);
  window.addEventListener("pageshow", (e) => { if (e.persisted) pokeAll(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pokeAll(); });
  window.addEventListener("pagehide", () => { links.forEach((l) => { if (l.ws && l.ws.readyState === 1) { l.publish(l.topic, null, true); l.send(Uint8Array.of(0xE0, 0)); } }); });

  function peerList() {
    const out = [];
    for (const p of peers.values()) out.push(p);
    if (myPres) out.push({ peer: me, kind: "viewer", sameTab: true, presence: myPres, updatedAt: Date.now() });
    return out;
  }
  return {
    open, close, setPresence, pokeAll,
    peers: peerList,
    sub(fn) { subs.add(fn); return () => subs.delete(fn); },
    get status() { return status; },
    get code() { return room ? room.code : ""; },
    get me() { return me; },
    get custom() { return customBrokers; },
    health() { return { ready: readyCount(), total: links.length || brokers.length, links: links.map((l) => ({ host: l.b.label, state: l.state, echo: !!l.echoAt && Date.now() - l.echoAt < HEARTBEAT * 2.5 })) }; },
    brokerParam() { try { return sessionStorage.getItem("gipfelquiz.relay") || ""; } catch { return ""; } },
    _debug: () => ({ entries: [...entries.entries()].map(([id, e]) => ({ id, k: e.k, s: e.s })), peers: [...peers.values()].map((p) => ({ k: p.peer, s: p.s, gone: p.goneAt })) })
  };
})();
