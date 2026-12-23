// دژ سنگ‌بند: حلقهٔ دیوار، دروازه، تالار بزرگ، برج بلند با پلهٔ مارپیچ و کرنای دژ
import * as THREE from 'three';
import { Builder } from '../core/Builder.js';
import { TAU, lerp } from '../core/math.js';
import { Path } from '../core/math.js';
const deg = Math.PI / 180;
export default {
  id: 'citadel', label: 'بالا بردن دژ سنگ‌بند',
  init(ctx) {
    const H = ctx.layout.citadel, W = ctx.world, P = H.polar, Y = H.y, T = H.walkY, b = (this.b = new Builder(ctx, 'citadel', 21));
    const out = (a) => Math.atan2(Math.cos(a), Math.sin(a)), C = { x: H.x, z: H.z };
    // حلقهٔ بیرونی
    const gG = 9 * deg, gD = 6.3 * deg, arcs = [[H.gate + gG, H.wallDoor - gD], [H.wallDoor + gD, H.postern - gD], [H.postern + gD, H.gate - gG + TAU]];
    for (const [a0, a1] of arcs) b.ring({ ...C, r0: H.r0, r1: H.r1, a0, a1, y0: 5, y1: T, topMat: 'pave', batter: 0.9 });
    const door = (a, w, open, rise, d, yBase = 5) => { const [x, z] = P(32, a); b.arch({ x, z, y: Y, yBase, w, h: T - Y, d, yaw: out(a), open, rise }); };
    door(H.gate, 10.1, 4.3, 5.7, 5); door(H.wallDoor, 7.2, 2.6, 3.7, 4.2); door(H.postern, 7.2, 2.4, 3.4, 4.2);
    b.ring({ ...C, r0: H.r1 - 0.7, r1: H.r1 + 0.05, y0: T, y1: T + 0.75, seg: 90 }); b.ringMerlons({ ...C, r: H.r1 - 0.32, y: T + 0.75, len: 1.9, gap: 0.75, h: 0.65, thick: 0.78 });
    b.ring({ ...C, r0: H.r1 - 0.1, r1: H.r1 + 0.35, y0: T - 0.75, y1: T - 0.35, seg: 90, solid: false, bottom: true });
    // برج‌های نیم‌استوانه روی حلقه
    for (const a of [112, 142, 190, 236, 300, 345, 30]) { const [x, z] = P(34.2, a * deg); b.cylinder({ x, z, y: 3, r: 3.5, rTop: 3, h: 17.2, seg: 18, solid: false }); b.solid(ctx.collision.addCylinder({ x, z, r: 3.3, y0: 3, y1: 20.2 })); b.ring({ x, z, r0: 2.4, r1: 3.16, y0: 17.6, y1: 18.7, mat: 'tile', solid: false, bottom: true }); }
    // دروازه
    const ga = H.gate, tx = -Math.sin(ga), tz = Math.cos(ga);
    for (const s of [1, -1]) { const [gx, gz] = P(36.2, ga), x = gx + tx * 7.7 * s, z = gz + tz * 7.7 * s;
      b.cylinder({ x, z, y: 1, r: 4.6, rTop: 4, h: 24, seg: 24 }); b.ring({ x, z, r0: 3.7, r1: 4.35, y0: 24.3, y1: 25.6, solid: false, bottom: true }); b.ring({ x, z, r0: 3.4, r1: 4.12, y0: 22.4, y1: 23.8, mat: 'tile', solid: false, bottom: true }); b.dome({ x, z, y: 25.4, r: 3.9, drum: 0.7, h: 4.6, seg: 22 });
      for (const y of [15.5, 20]) { const k = ga + s * 0.25; b.box({ x: x + Math.cos(k) * 4.22, z: z + Math.sin(k) * 4.22, y, w: 0.35, h: 1.7, d: 0.5, yaw: out(k), mat: 'window', solid: false }); }
      // لنگهٔ در
      const [hx, hz] = P(29.7, ga), ox = hx + tx * 2.2 * s, oz = hz + tz * 2.2 * s, yaw = out(ga) + s * -0.12;
      const cx = ox - Math.cos(ga) * 1.1, cz = oz - Math.sin(ga) * 1.1; b.box({ x: cx, z: cz, y: Y, w: 0.22, h: 4.9, d: 2.2, yaw, mat: 'wood', col: [0.8, 0.75, 0.7] });
      for (const y of [0.8, 2.4, 4]) b.box({ x: cx, z: cz, y: Y + y, w: 0.3, h: 0.16, d: 2.24, yaw, mat: 'iron', solid: false });
      const [fx, fz] = P(35.2, ga); W.addFire({ x: fx + tx * 3.3 * s, y: 15.6, z: fz + tz * 3.3 * s, size: 0.8, bracket: true });
    }
    { const [x, z] = P(33.6, ga); for (let i = -4; i <= 4; i++) b.box({ x: x + tx * i * 0.48, z: z + tz * i * 0.48, y: 16.1, w: 0.1, h: 1.9, d: 0.1, yaw: out(ga), mat: 'iron', solid: false }); }
    // کف حیاط
    for (let i = 0; i < 48; i++) for (let k = 0; k < 6; k++) { const q = (r, a) => { const [x, z] = P(r, a); return [x, Y + 0.05, z]; }, r0 = k * 5.05, r1 = r0 + 5.05, a = (i / 48) * TAU, c = ((i + 1) / 48) * TAU; b.quad('pave', q(r0, a), q(r1, a), q(r1, c), q(r0, c), [0, 1, 0]); }
    // پلهٔ حلقه‌ای به بالای دیوار
    for (const [s, e] of [[98, 130], [22, -10]]) { const n = 6, q = (t) => { const [x, z] = P(29, lerp(s, e, t) * deg); return [x, lerp(Y, T, t), z]; }; for (let i = 0; i < n; i++) b.stairs({ a: q(i / n), b: q((i + 1) / n), width: 1.9, base: Y - 0.5 });
      const [x, z] = P(29, (e + Math.sign(e - s) * 1.8) * deg); b.box({ x, z, y: Y - 0.5, w: 2, h: T - Y + 0.5, d: 1.9, yaw: out(e * deg) }); }
    // پلهٔ خروجی به شهر پایین
    { const a = H.postern, [x0, z0] = P(34, a), [x1, z1] = P(53, a), g = W.heightAt(x1, z1); b.stairs({ a: [x1, g, z1], b: [x0, Y, z0], width: 3, base: 1 });
      const path = new Path([[x0, Y, z0], [x1, g, z1]], 1); for (const s of [1, -1]) b.parapet({ path, off: 1.6 * s, top: (p) => p.y, low: 0.8, h: 0, len: 2.4, gap: 0, thick: 0.4, d0: 0.5, d1: path.length - 0.6 }); }
    // رواق پشت حلقه
    b.ring({ ...C, r0: 30.4, r1: 33.9, a0: 262 * deg, a1: 338 * deg, y0: 24.6, y1: 25.2, mat: 'slate', bottom: true, solid: false });
    b.ring({ ...C, r0: 30.8, r1: 33.4, a0: 262 * deg, a1: 338 * deg, y0: 25.2, y1: 25.7, mat: 'slate', solid: false });
    for (let a = 263; a <= 337; a += 5.3) for (const r of [30.8, 33.5]) { const [x, z] = P(r, a * deg); b.box({ x, z, y: T, w: 0.7, h: 3.7, d: 0.7, yaw: out(a * deg) }); }
    this._tower(ctx, b); this._hall(ctx, b);
    // انبارهای کنار دیوار
    for (const a of [48, 3, -28]) { const [x, z] = P(a === 48 ? 26.6 : 25.4, a * deg), yaw = out(a * deg) + Math.PI; b.box({ x, z, y: Y, w: 7.5, h: 3.2, d: 4.6, yaw }); b.gable({ x, z, y: Y + 3.2, w: 4.6, d: 7.5, h: 2, yaw: yaw + Math.PI / 2, mat: 'slate', endMat: 'stone', over: 0.4, thick: 0.2 });
      const f = [Math.sin(yaw), Math.cos(yaw)]; b.box({ x: x + f[0] * 2.3, z: z + f[1] * 2.3, y: Y, w: 1.3, h: 2.2, d: 0.16, yaw, mat: 'wood', solid: false }); for (const s of [2.3, -2.3]) b.box({ x: x + f[0] * 2.32 + f[1] * s, z: z + f[1] * 2.32 - f[0] * s, y: Y + 1.3, w: 0.8, h: 0.9, d: 0.1, yaw, mat: 'window', solid: false }); }
    for (const a of [100, 125, 150, 185, 235, 280, 330]) { const [x, z] = P(29.7, a * deg); W.addFire({ x, y: Y + 3.4, z, size: 0.6, bracket: true }); }
    for (const a of [120, 150, 220, 40, 0]) { const [x, z] = P(33.4, a * deg); W.addFire({ x, y: T + 1.7, z, size: 0.7 }); }
    b.commit();
  },
  _tower(ctx, b) {
    const { tower: t, y: Y } = ctx.layout.citadel, { x, z, r, inner, top, door } = t, w = 8.6 * deg, K = ctx.collision, a0 = door + w, a1 = door - w + TAU, seg = 40, newel = 2.5;
    b._tube('stone', x, z, seg, a0, a1, [[7.9, 6], [7.2, 15.4]], 1, [1, 1, 1]); b._tube('stone', x, z, seg, 0, TAU, [[7.2, 15.4], [r, 26], [6.4, top]], 1, [1, 1, 1]);
    b._tube('stone', x, z, seg, a0, a1, [[inner, 11], [inner, 15.4]], -1, [0.8, 0.8, 0.8]); b._tube('stone', x, z, seg, 0, TAU, [[inner, 15.4], [inner, top]], -1, [0.8, 0.8, 0.8]);
    b.solid(K.addRing({ x, z, r0: inner, r1: 7.3, a0, a1, y0: 6, y1: top })); b.solid(K.addRing({ x, z, r0: inner, r1: 7.3, a0: door - w, a1: door + w, y0: 15.4, y1: top }));
    { const dx = Math.cos(door), dz = Math.sin(door), yaw = Math.atan2(dx, dz); b.arch({ x: x + dx * 6.5, z: z + dz * 6.5, y: Y, yBase: 8, w: 3.4, h: 4.6, d: 2.5, yaw, open: 1.9, rise: 3 }); }
    // نوارهای کاشی، پشت‌بندهای کوتاه پلّه‌ای و پنجره‌های باریک
    for (const [y, h] of [[24.6, 1.5], [40, 1.2], [54.2, 1.7]]) b.ring({ x, z, r0: 6.2, r1: y < 30 ? 7.0 : y < 50 ? 6.86 : 6.72, y0: y, y1: y + h, mat: 'tile', seg: 36, solid: false, bottom: true });
    for (let i = 0; i < 8; i++) { const a = door + (i + 0.5) * (TAU / 8), c = Math.cos(a), s = Math.sin(a), yaw = Math.atan2(c, s); b.box({ x: x + c * 7.5, z: z + s * 7.5, y: 6, w: 2.4, h: 9.5, d: 3.6, yaw, top: [0.7, 0.5], shade: 0.12 });
      const q = door + i * (TAU / 8); for (const y of [19, 29, 35, 45, 50]) if ((i + y) % 3) b.box({ x: x + Math.cos(q) * 6.6, z: z + Math.sin(q) * 6.6, y, w: 0.5, h: 1.9, d: 0.7, yaw: Math.atan2(Math.cos(q), Math.sin(q)), mat: 'window', solid: false }); }
    // پلهٔ مارپیچ
    const s0 = door + 32 * deg, turns = 6, pitch = (top - Y) / turns, n = 24;
    b.cylinder({ x, z, y: Y - 1, r: newel, h: top - Y + 1, seg: 20 }); b.solid(K.addHelix({ x, z, r0: newel, r1: inner, a0: s0, y0: Y, y1: top, pitch }));
    const q = (rr, a, y) => [x + Math.cos(a) * rr, y, z + Math.sin(a) * rr];
    for (let i = 0; i < n * turns; i++) { const a = s0 + (i / n) * TAU, c = a + TAU / n, y = Y + ((i + 1) / n) * pitch, y0 = y - pitch / n, col = b.tone(1, 0.16);
      b.quad('pave', q(newel, a, y), q(inner, a, y), q(inner, c, y), q(newel, c, y), [0, 1, 0], { col }); b.quad('pave', q(newel, a, y0 - 0.3), q(inner, a, y0 - 0.3), q(inner, a, y), q(newel, a, y), [Math.sin(a), 0, -Math.cos(a)], { col: col.map((v) => v * 0.75) });
      b.quad('stone', q(newel, a, y0 - 0.3), q(inner, a, y0 - 0.3), q(inner, c, y - 0.3), q(newel, c, y - 0.3), [0, -1, 0], { col: [0.6, 0.6, 0.6] });
      if (i % 11 === 5) { const p = q(inner - 0.2, a, y + 2.3); ctx.world.addFire({ x: p[0], y: p[1], z: p[2], size: 0.5, bracket: true }); } }
    // بام
    b.ring({ x, z, r0: newel, r1: 6.4, a0: s0, a1: s0 + 238 * deg, y0: top - 0.4, y1: top, mat: 'pave', bottom: true }); b.ring({ x, z, r0: 5.5, r1: 6.7, y0: top - 1.2, y1: top - 0.02, solid: false, bottom: true });
    b.ring({ x, z, r0: 5.9, r1: 6.75, y0: top, y1: top + 0.8 }); b.ringMerlons({ x, z, r: 6.3, y: top + 0.8, len: 1.2, gap: 0.6, h: 0.5 });
    // کلاه‌فرنگی فیروزه‌ای بالای برج
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * (TAU / 8); b.cylinder({ x: x + Math.cos(a) * 6.1, z: z + Math.sin(a) * 6.1, y: top + 0.8, r: 0.3, rTop: 0.26, h: 4.4, seg: 8, mat: 'plaster', solid: false }); }
    b.ring({ x, z, r0: 5.5, r1: 6.7, y0: top + 5.2, y1: top + 5.9, mat: 'tile', solid: false, bottom: true }); b.dome({ x, z, y: top + 5.8, r: 6.2, drum: 0.6, h: 7.4, seg: 30 });
    // کرنای دژ
    b.box({ x, z, y: top, w: 1.5, h: 0.9, d: 1.5, yaw: 0.4, top: [0.8, 0.8] }); b.box({ x, z: z - 0.9, y: top + 0.7, w: 0.2, h: 1, d: 0.2, mat: 'iron', solid: false });
    const horn = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = -0.5 + u * 2.3; horn.push([[0, top + 2.75 - Math.sin(a) * 1.75 + u * 0.35, z - 0.2 + (u - 0.45) * 3.6], 0.1 + Math.pow(u, 1.7) * 0.72]); }
    const R = 14; for (let i = 0; i < 22; i++) for (let k = 0; k < R; k++) { const [p, r0] = horn[i], [p2, r1] = horn[i + 1], A = (k / R) * TAU, B = ((k + 1) / R) * TAU, f = (o, rr, a) => [x + Math.cos(a) * rr, o[1] + Math.sin(a) * rr, o[2]];
      const m = (A + B) / 2, band = i % 7 === 6 || i === 21; for (const s of [1, -1]) b.quad(band ? 'gold' : 'iron', f(p, r0, A), f(p, r0, B), f(p2, r1, B), f(p2, r1, A), [Math.cos(m) * s, Math.sin(m) * s, 0], { col: band ? [1.2, 1.2, 1.2] : s > 0 ? [2.6, 2.1, 1.5] : [0.7, 0.6, 0.5] }); }
    ctx.world.addInteractable({ id: 'horn', x, y: top + 1, z, r: 4.8, text: 'کرنای دژ را بنواز', event: 'horn:blow' });
  },
  _hall(ctx, b) {
    const { hall: h, y: Y } = ctx.layout.citadel, { x, z, w, d } = h, t = 0.9, hw = w / 2, hd = d / 2, W = ctx.world;
    b.box({ x, z: z - hd + t / 2, y: Y, w, h: h.h, d: t }); for (const s of [1, -1]) { b.box({ x: x + s * (hw - t / 2), z, y: Y, w: t, h: h.h, d: d - 2 * t });
      for (let i = -1; i <= 1; i++) { b.box({ x: x + s * (hw + 0.3), z: z + i * 4.6, y: Y - 1, w: 1, h: h.h - 0.6, d: 1.2, top: [0.6, 0.8] }); if (i < 1) for (const k of [0.02, t - 0.02]) b.box({ x: x + s * (hw - k), z: z + i * 4.6 + 2.3, y: Y + 3.2, w: 0.12, h: 2.2, d: 0.8, mat: 'window', solid: false }); } }
    b.arch({ x, z: z + hd - t / 2, y: Y, yBase: Y - 0.5, w, h: h.h, d: t, open: 3, rise: 4.4 });
    b.gable({ x, z, y: Y + h.h, w, d, h: 6.4, mat: 'slate', endMat: 'stone', over: 0.7 });
    // سقف: سطح بالای دیوارها تا ایستادن روی بام تصادفی نشود
    const g = new THREE.CircleGeometry(1.15, 24); b.geo('window', g, new THREE.Matrix4().makeTranslation(x, Y + h.h + 2.2, z + hd + 0.04)); b.geo('gold', new THREE.TorusGeometry(1.2, 0.14, 6, 28), new THREE.Matrix4().makeTranslation(x, Y + h.h + 2.2, z + hd + 0.05));
    for (let i = 0; i < 4; i++) b.beam([x + Math.cos(i * 0.785) * 1.2, Y + h.h + 2.2 + Math.sin(i * 0.785) * 1.2, z + hd + 0.06], [x - Math.cos(i * 0.785) * 1.2, Y + h.h + 2.2 - Math.sin(i * 0.785) * 1.2, z + hd + 0.06], 0.08, 'gold');
    for (const e of [1, -1]) for (const s of [1, -1]) b.beam([x - s * 1.1, Y + h.h + 5.6, z + e * (hd + 0.8)], [x + s * 1.3, Y + h.h + 8, z + e * (hd + 0.8)], 0.22, 'gold');
    // داخل تالار
    const G = Y + 0.06; b.box({ x, z: z - 4.3, y: Y, w: 6, h: 0.35, d: 2.6, mat: 'pave' }); b.box({ x, z: z - 4.9, y: G + 0.3, w: 1.3, h: 0.6, d: 1.1, mat: 'wood' }); b.box({ x, z: z - 5.35, y: G + 0.3, w: 1.5, h: 2.5, d: 0.22, mat: 'wood', top: [0.8, 1] }); b.box({ x, z: z - 5.22, y: G + 1.4, w: 1, h: 0.9, d: 0.06, mat: 'cloth', col: [0.1, 0.24, 0.12], solid: false });
    for (const s of [1, -1]) { b.box({ x: x + s * 0.72, z: z - 4.8, y: G + 0.9, w: 0.16, h: 0.3, d: 1, mat: 'gold', solid: false });
      for (const o of [-3, 0.6, 4]) { const px = x + s * 4.6, pz = z + o; b.cylinder({ x: px, z: pz, y: Y, r: 0.34, rTop: 0.28, h: h.h + 2.6, seg: 10, mat: 'wood' }); b.cylinder({ x: px, z: pz, y: Y, r: 0.5, h: 0.4, seg: 10 }); for (const y of [2.2, 5.6]) b.cylinder({ x: px, z: pz, y: Y + y, r: 0.36, h: 0.16, seg: 10, mat: 'gold', solid: false, cap: false }); W.addFire({ x: px - s * 0.42, y: Y + 2.7, z: pz, size: 0.45, bracket: true }); }
      b.box({ x: x + s * 2.7, z: z + 1.8, y: G + 0.72, w: 0.95, h: 0.1, d: 5, mat: 'wood', solid: false }); b.solid(ctx.collision.addBox({ x: x + s * 2.7, z: z + 1.8, w: 0.95, d: 5, y0: Y, y1: G + 0.82 })); for (const o of [-0.4, 4]) b.box({ x: x + s * 2.7, z: z + o, y: G, w: 0.7, h: 0.72, d: 0.12, mat: 'wood', solid: false }); b.box({ x: x + s * 3.55, z: z + 1.8, y: G, w: 0.35, h: 0.45, d: 4.8, mat: 'wood' }); }
    for (const o of [-3, 0.6, 4]) { b.beam([x - hw + 0.5, Y + h.h, z + o], [x + hw - 0.5, Y + h.h, z + o], 0.36); b.beam([x, Y + h.h, z + o], [x, Y + h.h + 6.2, z + o], 0.26); }
    b.box({ x, z: z + 1.6, y: Y, w: 1.5, h: 0.35, d: 3 }); b.box({ x, z: z + 1.6, y: Y + 0.33, w: 1.1, h: 0.08, d: 2.6, mat: 'ember', solid: false }); W.addFire({ x, y: Y + 0.45, z: z + 1.6, size: 1.3, power: 1.8 });
    for (const s of [1, -1]) W.addFire({ x: x + s * 2.6, y: Y + 3.4, z: z + hd + 0.35, size: 0.7, bracket: true });
  },
  dispose() { this.b.dispose(); },
};
