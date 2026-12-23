// پروب سواری ra: هر ۲۰۰ گام وضعیت کامل چاپ می‌شود تا مانع حرکت پیدا شود
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } });
await p.goto('http://localhost:8124/index.html?test=1&q=low&world=arda');
await p.waitForFunction('window.ready', null, { timeout: 300000 });
await p.evaluate(() => { game.render = () => {}; const c = game.ctx; c.state.paused = false; c.state.cine = false; window.c = c; window.S = c.state; window.step = (n, dt = 0.05) => { for (let i = 0; i < n; i++) game.step(dt); }; window.tp = (x, z, yaw = 0) => c.events.emit('player:teleport', { x, z, yaw, vx: 0, vz: 0 }); });
await p.evaluate(() => step(20));
const out = await p.evaluate(() => {
  const c = window.c, S = window.S, R = c.services.realmMap, r = R.roads.find((q) => q.id === 'ra'), pl = c.player;
  const q = r.path.at(6); c.services.bands.park(); S.hp = 100; tp(q.x, q.z, Math.atan2(-q.tx, -q.tz)); step(6);
  const h = c.services.mount.h; Object.assign(h, { x: pl.x, y: pl.y, z: pl.z, yaw: pl.yaw + Math.PI, st: 'stand' });
  const wasRide = !!S.ride; if (!S.ride) c.services.mount._ride(true);
  const log = []; let px = pl.x, pz = pl.z; c.input.k = 1; c.input.sy = 1;
  for (let i = 0; i < 900; i++) { const tgt = r.path.at(Math.min(r.length, 6 + i * 9 + 9)); pl.yaw = Math.atan2(-(tgt.x - pl.x), -(tgt.z - pl.z)); S.hp = 100; step(1); if (i % 100 === 0 || i === 899) { const sp = Math.hypot(pl.x - px, pl.z - pz) / 0.05 / 100 * 100; px = pl.x; pz = pl.z; const n = r.path.nearest(pl.x, pl.z); log.push({ i, at: [pl.x | 0, pl.z | 0], y: +pl.y.toFixed(1), g: +c.world.groundAt(pl.x, pl.z, pl.y + 0.6).toFixed(1), sp: Math.round(sp), ride: !!S.ride, mst: h.st, mxy: [h.x | 0, h.z | 0], d: Math.round(n.d), gap: +n.dist.toFixed(1), stamina: S.stamina | 0 }); } }
  return { wasRide, len: r.length | 0, d0: Math.round(r.path.nearest(pl.x, pl.z).d), log, input: { ...c.input } };
});
console.log(JSON.stringify(out, null, 1));
await b.close();
