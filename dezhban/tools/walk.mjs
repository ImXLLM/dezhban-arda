// آزمون خودکار: بازیکن مسیرهای اصلی مپ را واقعاً راه می‌رود
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } });
p.on('pageerror', (e) => console.log('PAGEERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto(`http://localhost:8124/${process.env.PAGE || 'index.html'}?test=1&q=low${process.argv[2] || ''}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
console.log(await p.evaluate(() => {
  const { ctx } = game, pl = ctx.player, out = [], I = ctx.input; ctx.state.paused = false; ctx.state.cine = false;
  const mods = game.active.filter((m) => ['player', 'interact'].includes(m.id));
  const run = (name, start, pts, endY) => { if (start) ctx.events.emit('player:teleport', start); const from = [pl.x, pl.y, pl.z].map((v) => +v.toFixed(1)); let fail = null, max = -99;
    for (const [x, z, y] of pts) { let t = 0, stuck = 0, last = 1e9; while (Math.hypot(pl.x - x, pl.z - z) > 0.7) { pl.yaw = Math.atan2(-(x - pl.x), -(z - pl.z)); I.x = 0; I.y = 1; I.dx = I.dy = 0; I.sprint = false; for (const m of mods) m.update(1 / 30, ctx); max = Math.max(max, pl.y); t += 1 / 30; const d = Math.hypot(pl.x - x, pl.z - z); if (d > last - 0.01) stuck += 1 / 30; else stuck = 0; last = d; if (stuck > 1.2 || t > 60) { fail = `گیر در ${pl.x.toFixed(1)},${pl.y.toFixed(1)},${pl.z.toFixed(1)} به سمت ${x.toFixed(1)},${z.toFixed(1)}`; break; } } if (fail) break; if (y !== undefined && Math.abs(pl.y - y) > 0.8) { fail = `ارتفاع ${pl.y.toFixed(1)} به‌جای ${y} در ${x},${z}`; break; } }
    out.push(`${fail ? 'FAIL' : 'ok  '} ${name} ${from} -> ${[pl.x, pl.y, pl.z].map((v) => v.toFixed(1))} ${fail || ''}`); };
  const L = ctx.layout, H = L.citadel, P = (r, a) => H.polar(r, (a * Math.PI) / 180), cw = L.causeway.path, C = []; for (let d = cw.length - 2; d > 0; d -= 4) { const q = cw.at(d); C.push([q.x, q.z]); }
  run('spawn->causeway->yard', null, [[36, 98], ...C, [...P(28, 75), 12]]);
  run('ring stairs->wall walk', { x: P(29, 95)[0], z: P(29, 95)[1], y: 12.1 }, [...[98, 104, 110, 116, 122, 128, 132].map((a) => P(29, a)), [...P(31, 134), 21]]);
  run('walk over gate', null, [134, 125, 115, 105, 95, 85, 75, 65, 55, 45].map((a) => [...P(31, a), 21]));
  run('ring stairs 2', { x: P(29, 25)[0], z: P(29, 25)[1], y: 12.1 }, [...[22, 16, 10, 4, -2, -8, -12].map((a) => P(29, a)), [...P(31, -14), 21]]);
  run('yard->wall door->Curved Wall', { x: P(25, 170)[0], z: P(25, 170)[1], y: 12.1 }, [[...P(36, 170), 12], ...[8, 20, 40, 60, 80, 100].map((d) => { const q = L.wall.path.at(d); return [q.x, q.z, 12]; })]);
  const st = (d) => { const q = L.wall.path.at(d); return [q.x - q.nx * 4, q.z - q.nz * 4]; }; const w0 = L.wall.path.at(86.5);
  run('wall stairs down W', { x: w0.x, z: w0.z, y: 12 }, [[...st(86.5), 12], ...[84, 80, 76, 72, 69, 67].map(st), [-37, -7]]);
  run('wall stairs up E', { x: -20 + 5, z: -8 }, [st(40), st(38), st(34), st(30), st(26), [...st(22.5), 12], [...[L.wall.path.at(22)].map((q) => [q.x, q.z])[0], 12]]);
  run('postern->town->cave', { x: P(26, 205)[0], z: P(26, 205)[1], y: 12.1 }, [[...P(33, 205), 12], P(38, 205), P(45, 205), P(54, 205), [9.5, -46], [10, -58], [8, -78], [4, -98], [5.6, -115], [-2, -136], [-5, -143], [-5, -152], [-5, -164], [-6, -180], [-22, -189]]);
  run('bridge', { x: -8, z: -45 }, [[-16, -43.4], [-21.6, -42.6], [-27, -41.8], [-41, -32]]);
  const t = H.tower, T = (r, a) => [t.x + r * Math.cos(a), t.z + r * Math.sin(a)], s0 = t.door + 0.56, sp = [T(10, t.door), T(6.4, t.door), T(4, t.door), T(4, s0)]; for (let i = 1; i <= 6 * 12 - 1; i++) sp.push(T(4, s0 + (i / 12) * Math.PI * 2)); sp.push(T(4, s0 + 0.05), T(4, s0 + 0.5));
  run('tower spiral', { x: T(12, t.door)[0], z: T(12, t.door)[1], y: 12.1 }, sp.map((q, i) => (i === sp.length - 1 ? [...q, t.top] : q)));
  out.push('interact at top: ' + (game.active.find((m) => m.id === 'interact').cur?.id ?? 'none'));
  run('tower down', null, sp.slice(4, -2).reverse().map((q) => q).concat([T(4, t.door + 0.3), T(6.4, t.door), [...T(10, t.door), 12]]));
  run('hall', { x: 64, z: -14, y: 12.1 }, [[64, -20], [65.4, -24], [65.4, -28]]);
  // دیوار نباید قابل عبور باشد
  for (const [n, s, d] of [['Curved Wall blocks', { x: -45, z: 18 }, [-45, -20]], ['ring blocks', { x: 30, z: 20 }, [55, -5]], ['cliff blocks', { x: -80, z: 60 }, [-160, 60]], ['culvert blocks', { x: -20, z: 16 }, [-20, -15]], ['open road', { x: 0, z: 215 }, [0, 300]]]) { ctx.events.emit('player:teleport', s); for (let i = 0; i < 700; i++) { pl.yaw = Math.atan2(-(d[0] - pl.x), -(d[1] - pl.z)); I.y = 1; I.x = 0; I.jump = i % 40 === 0; for (const m of mods) m.update(1 / 30, ctx); if (Math.hypot(pl.x - d[0], pl.z - d[1]) < 1) break; } const thru = Math.hypot(pl.x - d[0], pl.z - d[1]) < 6; out.push(`${thru === (n === 'open road') ? 'ok  ' : 'FAIL'} ${n} stopped at ${pl.x.toFixed(1)},${pl.y.toFixed(1)},${pl.z.toFixed(1)}`); }
  return out.join('\n');
})); await b.close();
