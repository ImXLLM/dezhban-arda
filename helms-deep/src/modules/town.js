// شهر پایین: خانه‌های چوبی روهان، اصطبل، آهنگری و پل
import { Builder } from '../core/Builder.js';
export default {
  id: 'town', label: 'ساختن شهر پایین',
  init(ctx) {
    const W = ctx.world, b = (this.b = new Builder(ctx, 'town', 44));
    for (const [x, z, yaw, w, l, kind] of ctx.layout.town) { if (kind === 'storage') continue; const y = W.heightAt(x, z); (this[kind] || this.house).call(this, b, W, x, y, z, yaw, w, l); }
    this._bridge(ctx, b); b.commit();
  },
  _frame(x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; },
  _horseGable(b, L, y, zf, sgn) { // دو تیر متقاطع با سر اسب
    for (const s of [1, -1]) { const a = L(-s * 0.5, zf), c = L(s * 0.62, zf); b.beam([a[0], y - 0.55, a[1]], [c[0], y + 0.75, c[1]], 0.13, 'wood', [0.75, 0.65, 0.5]);
      const h = L(s * 0.98, zf), k = L(s * 0.5, zf); b.beam([k[0], y + 0.72, k[1]], [h[0], y + 0.62, h[1]], 0.17, 'wood', [0.95, 0.8, 0.55]); }
  },
  house(b, W, x, y, z, yaw, w, l) {
    const L = this._frame(x, z, yaw), H = 2.5, rh = w * 0.62, r = b.rand, plank = r() < 0.4, wall = plank ? 'wood' : 'plaster', col = plank ? b.tone(0.85, 0.2) : b.tone(0.92, 0.16), dark = [0.55, 0.5, 0.45];
    b.box({ x, z, y: y - 0.8, w: w + 0.5, h: 1.15, d: l + 0.5, yaw }); b.box({ x, z, y: y + 0.35, w, h: H, d: l, yaw, mat: wall, col, shade: 0.2 });
    b.gable({ x, z, y: y + 0.35 + H, w, d: l, h: rh, yaw, endMat: wall, over: 0.75, thick: 0.38, sag: 0.16 });
    const post = (lx, lz) => { const [a, c] = L(lx, lz); b.box({ x: a, z: c, y: y + 0.35, w: 0.26, h: H + 0.05, d: 0.26, yaw, mat: 'wood', col: dark, solid: false }); };
    for (const sx of [1, -1]) for (let i = 0; i <= 3; i++) post((sx * w) / 2, l * (i / 3 - 0.5));
    for (const f of [1, -1]) { const zf = f * (l / 2 + 0.03), q = (lx, yy) => { const [a, c] = L(lx, zf); return [a, yy, c]; }, by = y + 0.35 + H;
      b.beam(q(-w / 2, by), q(w / 2, by), 0.24, 'wood', dark); b.beam(q(-w / 2, y + 0.45), q(w / 2, y + 0.45), 0.2, 'wood', dark); b.beam(q(0, by), q(0, by + rh - 0.2), 0.2, 'wood', dark);
      b.beam(q(-w / 4, by), q(0, by + rh * 0.55), 0.15, 'wood', dark); b.beam(q(w / 4, by), q(0, by + rh * 0.55), 0.15, 'wood', dark);
      for (const s of [1, -1]) if (f < 0) b.beam(q((s * w) / 2, y + 0.5), q(s * w * 0.18, by), 0.15, 'wood', dark);
      this._horseGable(b, L, by + rh + 0.42, f * (l / 2 + 0.78)); }
    const face = (lx, lz, ww, hh, yy, mat, t = 0.12, ry = yaw, c) => { const [a, d] = L(lx, lz); b.box({ x: a, z: d, y: yy, w: ww, h: hh, d: t, yaw: ry, mat, solid: false, col: c }); };
    const zf = l / 2; face(0, zf + 0.03, 1.34, 2.16, y + 0.35, 'wood', 0.16, yaw, dark); face(0, zf + 0.07, 1.08, 2, y + 0.35, 'wood', 0.18, yaw, [1.15, 1, 0.8]); face(0, zf + 0.12, 1.1, 0.09, y + 0.85, 'iron', 0.14); face(0, zf + 0.12, 1.1, 0.09, y + 1.8, 'iron', 0.14);
    { const [a, d] = L(0, zf + 0.65); b.box({ x: a, z: d, y: y - 0.3, w: 1.9, h: 0.48, d: 0.9, yaw, mat: 'pave' }); }
    for (const s of [1, -1]) { face(s * w * 0.32, zf + 0.03, 0.86, 0.9, y + 1.42, 'wood', 0.14, yaw, dark); face(s * w * 0.32, zf + 0.06, 0.66, 0.7, y + 1.52, 'window', 0.14);
      for (const o of [-0.22, 0.22]) { face((s * w) / 2 + s * 0.03, o * l, 0.9, 0.95, y + 1.4, 'wood', 0.14, yaw + Math.PI / 2, dark); face((s * w) / 2 + s * 0.06, o * l, 0.7, 0.75, y + 1.5, 'window', 0.14, yaw + Math.PI / 2); } }
    { const [a, d] = L(w * 0.24, -l * 0.2); b.box({ x: a, z: d, y: y + H, w: 0.95, h: rh + 1.2, d: 0.95, yaw, solid: false, top: [0.8, 0.8] }); W.addFire({ x: a, y: y + H + rh + 1.3, z: d, flame: false, smoke: true, power: 0 }); }
    { const [a, d] = L(0.95, zf + 0.35); W.addFire({ x: a, y: y + 2.55, z: d, size: 0.4, bracket: false, power: 0.7 }); b.box({ x: a, z: d, y: y + 2.38, w: 0.12, h: 0.12, d: 0.6, yaw, mat: 'iron', solid: false }); }
  },
  stable(b, W, x, y, z, yaw, w, l) {
    const L = this._frame(x, z, yaw), box = (lx, lz, o) => { const [a, d] = L(lx, lz); b.box({ x: a, z: d, yaw, ...o }); };
    box(0, -l / 2 + 0.1, { y: y - 0.5, w, h: 3.3, d: 0.2, mat: 'wood' }); box(0, l / 2 - 0.1, { y: y - 0.5, w, h: 3.3, d: 0.2, mat: 'wood' }); box(-w / 2 + 0.1, 0, { y: y - 0.5, w: 0.2, h: 3.3, d: l, mat: 'wood' });
    for (let i = 0; i <= 4; i++) { const lz = (i / 4 - 0.5) * (l - 0.4); box(w / 2 - 0.15, lz, { y: y - 0.5, w: 0.28, h: 3.3, d: 0.28, mat: 'wood', col: [0.6, 0.55, 0.5] }); if (i && i < 4) box(-0.4, lz, { y, w: w - 1.2, h: 1.5, d: 0.12, mat: 'wood' }); if (i < 4) box(w / 2 - 0.15, lz + (l - 0.4) / 8, { y: y + 0.95, w: 0.12, h: 0.14, d: (l - 0.4) / 4, mat: 'wood', solid: true }); }
    b.gable({ x, z, y: y + 2.8, w, d: l, h: 3, yaw, endMat: 'wood', over: 0.8, thick: 0.35, sag: 0.2 }); for (const f of [1, -1]) this._horseGable(b, L, y + 6.2, f * (l / 2 + 0.83));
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
