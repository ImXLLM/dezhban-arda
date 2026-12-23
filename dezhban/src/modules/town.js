// شهر پایین: خانه‌های چوبی دژ، اصطبل، آهنگری و پل
import { Builder } from '../core/Builder.js';
export default {
  id: 'town', label: 'ساختن شهر پایین',
  init(ctx) {
    const W = ctx.world, b = (this.b = new Builder(ctx, 'town', 44));
    for (const [x, z, yaw, w, l, kind] of ctx.layout.town) { if (kind === 'storage') continue; const y = W.heightAt(x, z); (this[kind] || this.house).call(this, b, W, x, y, z, yaw, w, l); }
    this._bridge(ctx, b); b.commit();
  },
  _frame(x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; },
  /** سر اسب‌های تراشیدهٔ ضربدری روی نوک سقف، نشان خانه‌های روهان. sl شیب سقف (بلندی به نیم‌پهنا) */
  _finial(b, L, y, zf, sl = 1.2, k = 1) {
    const n = Math.hypot(1, sl), ux = 1 / n, uy = sl / n, g = [2.1, 1.5, 0.75], q = (lx, yy, o = 0) => { const [a, c] = L(lx, zf + o); return [a, yy, c]; };
    for (const s of [1, -1]) { const e = 1.05 * k, X = s * ux * e, Y = y + uy * e; b.beam(q(-s * ux * 1.3 * k, y - uy * 1.3 * k, s * 0.06), q(X, Y, s * 0.06), 0.17 * k, 'wood', g, 0.24 * k); b.beam(q(X - s * 0.05 * k, Y - 0.04, s * 0.06), q(X + s * 0.5 * k, Y - 0.2 * k, s * 0.06), 0.15 * k, 'wood', g, 0.2 * k); b.beam(q(X - s * 0.04 * k, Y, s * 0.06), q(X - s * 0.1 * k, Y + 0.24 * k, s * 0.06), 0.07 * k, 'wood', g); }
  },
  /** خانهٔ روهان: دیوار تخته‌ای، سقف کاهی بلند، دودکش چوبی روی خط‌الرأس. hall=true تالار با ستون و نوار زرین */
  house(b, W, x, y, z, yaw, w, l, hall = false) {
    const L = this._frame(x, z, yaw), H = hall ? 4 : 2.3, rh = w * (hall ? 0.56 : 0.68), r = b.rand, plank = hall || r() < 0.75, wall = plank ? 'wood' : 'plaster', col = plank ? b.tone(hall ? 1.75 : 1.4, 0.24) : b.tone(1, 0.12), dark = [1.15, 0.88, 0.62], gold = [1.5, 1.4, 1.2], sl = rh / (w / 2), over = hall ? 1.2 : 0.9, y1 = y + 0.35 + H;
    b.box({ x, z, y: y - 0.8, w: w + 0.6, h: 1.15, d: l + 0.6, yaw }); b.box({ x, z, y: y + 0.35, w, h: H, d: l, yaw, mat: wall, col, shade: 0.2 });
    b.gable({ x, z, y: y1, w, d: l, h: rh, yaw, endMat: wall, over, thick: 0.5, sag: hall ? 0.1 : 0.2, col: b.tone(1.18, 0.14) });
    const at = (lx, lz, yy) => { const [a, c] = L(lx, lz); return [a, yy, c]; }, post = (lx, lz, t = 0.28, h = H + 0.05, c = dark) => { const [a, d] = L(lx, lz); b.box({ x: a, z: d, y: y + 0.35, w: t, h, d: t, yaw, mat: 'wood', col: c, solid: false }); }, n = hall ? 6 : 3;
    for (const s of [1, -1]) { for (let i = 0; i <= n; i++) post((s * w) / 2, l * (i / n - 0.5), hall ? 0.42 : 0.28); b.beam(at((s * w) / 2 + s * 0.06, -l / 2, y1 - 0.12), at((s * w) / 2 + s * 0.06, l / 2, y1 - 0.12), 0.2, 'wood', dark); }
    for (const f of [1, -1]) { const zf = f * (l / 2 + 0.05); b.beam(at(-w / 2, zf, y1), at(w / 2, zf, y1), 0.26, 'wood', dark); b.beam(at(-w / 2, zf + f * 0.1, y1 + 0.02), at(w / 2, zf + f * 0.1, y1 + 0.02), 0.12, 'gold', gold); b.beam(at(0, zf, y1), at(0, zf, y1 + rh - 0.2), 0.22, 'wood', dark); for (const s of [1, -1]) b.beam(at((s * w) / 4, zf, y1), at((s * w) / 4, zf, y1 + rh * 0.48), 0.16, 'wood', dark);
      // تخته‌های لبهٔ سقف، تا سر اسب‌ها بالا می‌روند
      const ze = f * (l / 2 + over + 0.06), ex = w / 2 + over; for (const s of [1, -1]) b.beam(at(s * ex, ze, y1 - over * sl + 0.2), at(0, ze, y1 + rh + 0.25), 0.12, 'wood', dark, 0.42); this._finial(b, L, y1 + rh + 0.32, ze + f * 0.05, sl, hall ? 1.7 : 1); }
    const face = (lx, lz, ww, hh, yy, mat, t = 0.12, ry = yaw, c) => { const [a, d] = L(lx, lz); b.box({ x: a, z: d, y: yy, w: ww, h: hh, d: t, yaw: ry, mat, solid: false, col: c }); }, zf = l / 2, dw = hall ? 2.4 : 1.1, dh = hall ? 2.9 : 1.95;
    face(0, zf + 0.03, dw + 0.34, dh + 0.2, y + 0.35, 'wood', 0.18, yaw, dark); face(0, zf + 0.08, dw, dh, y + 0.35, 'wood', 0.2, yaw, [0.8, 1.35, 0.75]); for (const h of [0.45, dh - 0.5]) face(0, zf + 0.13, dw, 0.09, y + 0.35 + h, 'iron', 0.18); for (const s of [1, -1]) face(s * (dw / 2 + 0.1), zf + 0.1, 0.09, dh + 0.1, y + 0.35, 'gold', 0.2, yaw, gold);
    { const [a, d] = L(0, zf + 0.7); b.box({ x: a, z: d, y: y - 0.3, w: dw + 0.9, h: 0.48, d: 1, yaw, mat: 'pave' }); }
    for (const o of hall ? [-0.34, -0.12, 0.12, 0.34] : [-0.22, 0.22]) for (const s of [1, -1]) { face((s * w) / 2 + s * 0.03, o * l, 0.8, 0.7, y + H * 0.62, 'wood', 0.16, yaw + Math.PI / 2, dark); face((s * w) / 2 + s * 0.06, o * l, 0.58, 0.48, y + H * 0.62 + 0.11, 'window', 0.16, yaw + Math.PI / 2); }
    if (hall) for (const s of [1, -1]) for (const o of [0.22, 0.44]) { const [a, d] = L(s * w * o, zf + 1); b.cylinder({ x: a, z: d, y: y - 0.3, r: 0.26, rTop: 0.2, h: H + 0.6, seg: 10, mat: 'wood', col: [1.9, 1.35, 0.8] }); for (const h of [0.9, H - 0.4]) b.cylinder({ x: a, z: d, y: y + h, r: 0.3, h: 0.16, seg: 10, mat: 'gold', solid: false }); }
    { const [a, d] = L(0, -l * 0.16), t = y1 + rh; b.box({ x: a, z: d, y: t - 0.3, w: 0.8, h: 1, d: 1.5, yaw, mat: 'wood', col: dark, solid: false }); b.gable({ x: a, z: d, y: t + 0.75, w: 0.9, d: 1.6, h: 0.5, yaw, over: 0.25, thick: 0.16 }); W.addFire({ x: a, y: t + 1.3, z: d, flame: false, smoke: true, power: 0 }); }
    for (const s of hall ? [1, -1] : [1]) { const [a, d] = L(s * (dw / 2 + 0.45), zf + 0.35); W.addFire({ x: a, y: y + 2.55, z: d, size: 0.4, bracket: false, power: 0.7 }); b.box({ x: a, z: d, y: y + 2.38, w: 0.12, h: 0.12, d: 0.6, yaw, mat: 'iron', solid: false }); }
  },
  stable(b, W, x, y, z, yaw, w, l) {
    const L = this._frame(x, z, yaw), box = (lx, lz, o) => { const [a, d] = L(lx, lz); b.box({ x: a, z: d, yaw, ...o }); };
    box(0, -l / 2 + 0.1, { y: y - 0.5, w, h: 3.3, d: 0.2, mat: 'wood' }); box(0, l / 2 - 0.1, { y: y - 0.5, w, h: 3.3, d: 0.2, mat: 'wood' }); box(-w / 2 + 0.1, 0, { y: y - 0.5, w: 0.2, h: 3.3, d: l, mat: 'wood' });
    for (let i = 0; i <= 4; i++) { const lz = (i / 4 - 0.5) * (l - 0.4); box(w / 2 - 0.15, lz, { y: y - 0.5, w: 0.28, h: 3.3, d: 0.28, mat: 'wood', col: [0.6, 0.55, 0.5] }); if (i && i < 4) box(-0.4, lz, { y, w: w - 1.2, h: 1.5, d: 0.12, mat: 'wood' }); if (i < 4) box(w / 2 - 0.15, lz + (l - 0.4) / 8, { y: y + 0.95, w: 0.12, h: 0.14, d: (l - 0.4) / 4, mat: 'wood', solid: true }); }
    b.gable({ x, z, y: y + 2.8, w, d: l, h: 3, yaw, endMat: 'wood', over: 0.8, thick: 0.35, sag: 0.2 }); for (const f of [1, -1]) this._finial(b, L, y + 6.2, f * (l / 2 + 0.88), 1, 0.85);
    for (let i = 0; i < 4; i++) box(-w / 2 + 0.8, (i / 4 - 0.375) * l, { y, w: 0.8, h: 0.6, d: 1.4, mat: 'thatch' });
  },
  smithy(b, W, x, y, z, yaw, w, l) {
    const L = this._frame(x, z, yaw), box = (lx, lz, o) => { const [a, d] = L(lx, lz); b.box({ x: a, z: d, yaw, ...o }); };
    box(0, -l / 2 + 0.25, { y: y - 0.5, w, h: 3.5, d: 0.5 }); box(-w / 2 + 0.25, -0.6, { y: y - 0.5, w: 0.5, h: 3.5, d: l - 1.2 }); for (const s of [1, -1]) box((w / 2 - 0.2) * s, l / 2 - 0.2, { y: y - 0.5, w: 0.32, h: 3.5, d: 0.32, mat: 'wood' });
    b.gable({ x, z, y: y + 3, w, d: l, h: 2.6, yaw, mat: 'slate', endMat: 'wood', over: 0.6, thick: 0.2 });
    box(-0.8, -l / 2 + 1.2, { y, w: 2, h: 0.95, d: 1.3 }); box(-0.8, -l / 2 + 1.2, { y: y + 0.93, w: 1.4, h: 0.08, d: 0.8, mat: 'ember', solid: false }); box(-0.8, -l / 2 + 0.7, { y: y + 2.2, w: 1.7, h: 5, d: 1, top: [0.55, 0.7], solid: false });
    const [fx, fz] = L(-0.8, -l / 2 + 1.2); W.addFire({ x: fx, y: y + 1, z: fz, size: 0.9, power: 1.3 });
    box(1, 0.3, { y, w: 0.5, h: 0.55, d: 0.5, mat: 'wood' }); box(1, 0.3, { y: y + 0.55, w: 0.3, h: 0.32, d: 0.85, mat: 'iron', top: [1.25, 1.05] }); box(-w / 2 + 0.9, 1, { y, w: 0.6, h: 0.9, d: 1.6, mat: 'wood' });
  },
  _bridge(ctx, b) {
    const { x, z, yaw } = ctx.layout.bridge, W = ctx.world, L = this._frame(x, z, yaw), y0 = Math.max(...[-6, 6].map((l) => W.heightAt(...L(0, l)))), n = 14, len = 12, hy = (t) => y0 + 0.1 + Math.sin(Math.PI * t) * 0.75;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, [a, d] = L(0, (t - 0.5) * len); b.box({ x: a, z: d, y: hy(t) - 0.14, w: 2.8, h: 0.14, d: (len / n) * 0.94, yaw, mat: 'wood', solid: false, bottom: true }); }
    for (let i = 0; i < 6; i++) { const p = L(0, (i / 6 - 0.5) * len), q = L(0, ((i + 1) / 6 - 0.5) * len); b.solid(ctx.collision.addBox({ x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, w: 2.8, d: len / 6 + 0.05, yaw, y0: y0 - 0.4, y1: hy(i / 6), y1b: hy((i + 1) / 6) }));
      for (const s of [1, -1]) { const m = L(s * 1.3, (i / 6 - 0.5) * len), k = L(s * 1.3, ((i + 1) / 6 - 0.5) * len); b.box({ x: m[0], z: m[1], y: hy(i / 6) - 1, w: 0.16, h: 2, d: 0.16, yaw, mat: 'wood', solid: false }); b.beam([m[0], hy(i / 6) + 0.95, m[1]], [k[0], hy((i + 1) / 6) + 0.95, k[1]], 0.12); b.beam([m[0], hy(i / 6) - 0.25, m[1]], [k[0], hy((i + 1) / 6) - 0.25, k[1]], 0.22); } }
  },
  dispose() { this.b.dispose(); },
};
