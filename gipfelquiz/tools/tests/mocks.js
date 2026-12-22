// Test doubles injected with page.addInitScript:
//  - window.claude.use("room"): pages of the same origin share presence via BroadcastChannel
//  - a German speech voice that "speaks" silently (so the moderator code paths run headless)
(() => {
  const bc = new BroadcastChannel("mockroom");
  const me = Math.random().toString(36).slice(2, 10);
  let mine = {}; let mineFrozen = Object.freeze({}); let mineAt = Date.now();
  const others = new Map(); const peerSubs = new Set();
  const snapshot = () => {
    const list = [{ peer: me, by: null, isMe: true, sameTab: true, kind: "viewer", guest: false, presence: mineFrozen, updatedAt: mineAt }];
    for (const [peer, o] of others) list.push({ peer, by: null, isMe: true, sameTab: false, kind: "viewer", guest: false, presence: o.presence, updatedAt: o.updatedAt });
    return Object.freeze(list);
  };
  let pending = false;
  const emit = () => { if (pending) return; pending = true; setTimeout(() => { pending = false; const peers = snapshot(); peerSubs.forEach((fn) => fn({ peers, joined: [], left: [], updated: [] })); }, 16); };
  bc.onmessage = (e) => {
    const d = e.data;
    if (d.type === "hello") { bc.postMessage({ type: "state", peer: me, presence: mine }); return; }
    if (d.type === "bye") { others.delete(d.peer); emit(); return; }
    if (d.type === "state") { others.set(d.peer, { presence: Object.freeze(Object.assign({}, d.presence)), updatedAt: Date.now() }); emit(); }
  };
  bc.postMessage({ type: "hello" });
  addEventListener("beforeunload", () => bc.postMessage({ type: "bye", peer: me }));
  const room = {
    presence: async (patch) => {
      for (const k of Object.keys(patch)) { if (patch[k] === null) delete mine[k]; else mine[k] = patch[k]; }
      mineFrozen = Object.freeze(Object.assign({}, mine)); mineAt = Date.now();
      bc.postMessage({ type: "state", peer: me, presence: mine }); emit();
    },
    peers: () => snapshot(),
    onPeers: (fn) => { peerSubs.add(fn); setTimeout(() => fn({ peers: snapshot(), joined: snapshot(), left: [], updated: [] }), 0); return () => peerSubs.delete(fn); },
    connected: () => true,
    onConnection: (fn) => { setTimeout(() => fn(true), 0); return () => {}; },
    emit: async () => {}, on: () => () => {}
  };
  window.claude = { use: async (name) => (name === "room" ? room : null) };

  // silent speech
  const voice = { name: "Test Deutsch", lang: "de-DE", default: true, localService: true, voiceURI: "test-de" };
  window.__spoken = [];
  class Utt { constructor(t) { this.text = t; this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onend = null; this.onerror = null; } }
  const syn = {
    getVoices: () => [voice], speaking: false,
    speak(u) { window.__spoken.push(u.text); this.speaking = true; const ms = Math.min(4000, 300 + u.text.length * 25); this._t = setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, ms); },
    cancel() { clearTimeout(this._t); this.speaking = false; },
    addEventListener() {}, removeEventListener() {}
  };
  try { Object.defineProperty(window, "speechSynthesis", { value: syn, configurable: true }); Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utt, configurable: true }); } catch { /* keep the real one */ }
})();
