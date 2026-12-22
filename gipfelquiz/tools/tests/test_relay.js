// Relay unit test: presence exchange over two local brokers, late join, broker failover, room change.
// Usage: NODE_PATH=<deps>/node_modules:/opt/node-tools/node_modules node test_relay.js [--real]
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');
const REAL = process.argv.includes('--real');
const relaySrc = fs.readFileSync(path.join(ROOT, 'src/relay.js'), 'utf8');
const html = `<!doctype html><meta charset="utf-8"><body><script>window.__GQ={target:"app"};</script><script>${relaySrc}\nwindow.Relay=Relay;</script>`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const brokers = REAL ? null : spawn(process.execPath, [path.join(__dirname, 'brokers.js'), '9201', '9202'], { stdio: ['pipe', 'inherit', 'inherit'], env: process.env });
  await sleep(REAL ? 0 : 700);
  const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(html); }).listen(8791, '127.0.0.1');
  const relay = REAL ? '' : '?relay=ws://127.0.0.1:9201,ws://127.0.0.1:9202';
  const browser = await chromium.launch();
  const mk = async () => { const c = await browser.newContext(); const p = await c.newPage(); p.on('pageerror', (e) => { console.log('pageerror', e.message); fails++; }); await p.goto('http://127.0.0.1:8791/' + relay); return p; };
  const code = REAL ? String(100000 + Math.floor(Math.random() * 899999)) : '482913';
  const see = (p, role) => p.evaluate((role) => Relay.peers().filter((x) => !x.sameTab && x.presence.role === role).map((x) => x.presence), role);
  const waitFor = async (fn, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return Date.now() - t0; await sleep(100); } return -1; };

  const A = await mk(), B = await mk();
  await A.evaluate((c) => { Relay.open(c); Relay.setPresence({ role: 'host', n: 1 }); }, code);
  let t = await waitFor(async () => (await A.evaluate(() => Relay.status)) === 'on', 15000);
  ok(t >= 0, `host connected (${t} ms) health=${JSON.stringify(await A.evaluate(() => Relay.health()))}`);
  await B.evaluate((c) => { Relay.open(c); Relay.setPresence({ role: 'player', team: 't1', name: 'Lea' }); }, code);
  t = await waitFor(async () => (await see(B, 'host')).length === 1);
  ok(t >= 0, `player sees host (${t} ms)`);
  t = await waitFor(async () => (await see(A, 'player')).length === 1);
  ok(t >= 0, `host sees player (${t} ms)`);
  await A.evaluate(() => Relay.setPresence({ role: 'host', n: 2 }));
  t = await waitFor(async () => { const h = await see(B, 'host'); return h.length === 1 && h[0].n === 2; });
  ok(t >= 0, `host update reaches player (${t} ms)`);
  const C = await mk();
  await C.evaluate((c) => { Relay.open(c); }, code);
  t = await waitFor(async () => (await see(C, 'host')).length === 1 && (await see(C, 'player')).length === 1);
  ok(t >= 0, `late joiner sees host and player (${t} ms)`);
  if (!REAL) {
    brokers.stdin.write('kill 9201\n'); await sleep(600);
    await A.evaluate(() => Relay.setPresence({ role: 'host', n: 3 }));
    t = await waitFor(async () => { const h = await see(B, 'host'); return h.length === 1 && h[0].n === 3; });
    ok(t >= 0, `update still arrives with one broker down (${t} ms)`);
    await B.evaluate(() => Relay.setPresence({ role: 'player', team: 't2', name: 'Lea' }));
    t = await waitFor(async () => { const p = await see(A, 'player'); return p.length === 1 && p[0].team === 't2'; });
    ok(t >= 0, `player update arrives with one broker down (${t} ms)`);
    brokers.stdin.write('start 9201\n');
    t = await waitFor(async () => (await A.evaluate(() => Relay.health().ready)) === 2, 20000);
    ok(t >= 0, `reconnects to the restarted broker (${t} ms)`);
    brokers.stdin.write('kill 9202\n'); await sleep(600);
    await A.evaluate(() => Relay.setPresence({ role: 'host', n: 4 }));
    t = await waitFor(async () => { const h = await see(C, 'host'); return h.length === 1 && h[0].n === 4; });
    ok(t >= 0, `update arrives via the restarted broker only (${t} ms)`);
    brokers.stdin.write('start 9202\n');
  }
  // graceful leave: player closes the page -> host forgets it after the grace time
  await B.close();
  t = await waitFor(async () => (await see(A, 'player')).length === 0, 16000);
  ok(t >= 0, `closed player disappears on the host (${t} ms)`);
  // another room is separate
  await C.evaluate(() => { Relay.open('999999'); Relay.setPresence({ role: 'player', name: 'X' }); });
  await sleep(2500);
  ok((await see(A, 'player')).length === 0, 'player in another room stays invisible');
  ok((await see(C, 'host')).length === 0, 'other room has no host');
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
  await browser.close(); srv.close(); if (brokers) brokers.kill();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
