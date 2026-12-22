// Local MQTT-over-WebSocket brokers for the relay tests (aedes).
// Usage: node brokers.js 9101 9102 ...   Stop one: send "kill <port>" / "start <port>" on stdin.
const { createServer } = require('aedes-server-factory');
const Aedes = require('aedes');
const servers = {};
function start(port) {
  if (servers[port]) return;
  const aedes = Aedes();
  const srv = createServer(aedes, { ws: true });
  const sockets = new Set();
  srv.on('connection', (s) => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  srv.listen(port, '127.0.0.1', () => console.log('broker up', port));
  servers[port] = { aedes, srv, sockets };
}
function kill(port) {
  const s = servers[port]; if (!s) return;
  for (const so of s.sockets) so.destroy();
  s.srv.close(); s.aedes.close(); delete servers[port];
  console.log('broker down', port);
}
process.argv.slice(2).map(Number).forEach(start);
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => d.split('\n').forEach((line) => {
  const [cmd, p] = line.trim().split(/\s+/); if (!cmd) return;
  if (cmd === 'kill') kill(Number(p)); else if (cmd === 'start') start(Number(p));
}));
