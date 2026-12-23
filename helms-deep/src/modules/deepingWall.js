// دیوار دیپینگ: دیوار بزرگ سدکنندهٔ درّه، آب‌گذر، پشت‌بندها و پله‌ها
import { Builder } from '../core/Builder.js';
export default {
  id: 'deepingWall', label: 'برپا کردن دیوار دیپینگ',
  init(ctx) {
    const { wall } = ctx.layout, P = wall.path, W = ctx.world, b = (this.b = new Builder(ctx, 'deepingWall', 5));
    const top = () => wall.top, lo = (p) => Math.min(W.heightAt(p.x + p.nx * 4, p.z + p.nz * 4), W.heightAt(p.x, p.z), 0) - 2;
    const cul = (p) => { const u = (p.x - wall.culvertX) / 1.75; return Math.abs(u) < 1 ? 1.5 + Math.sqrt(1 - u * u) * 1.5 : null; };
    b.sweep({ path: P, half: wall.half, top, base: lo, soffit: cul, batter: 1.1, batterY: 5 });
    b.parapet({ path: P, off: wall.half - 0.35, top, len: 3.2, gap: 0.75, d0: 1.5, d1: 108 });
    // نوار سنگی زیر جان‌پناه
    for (let d = 2; d < 108; d += 2) { const p = P.at(d); b.box({ x: p.x + p.nx * 3.12, z: p.z + p.nz * 3.12, y: 11.35, w: 2.06, h: 0.32, d: 0.4, yaw: Math.atan2(p.nx, p.nz), solid: false }); }
    for (let d = 9; d < 106; d += 13.4) { const p = P.at(d); if (Math.abs(p.x - wall.culvertX) < 4) continue;
      b.box({ x: p.x + p.nx * 3.7, z: p.z + p.nz * 3.7, y: -3, w: 3, h: 12.6, d: 3.6, yaw: Math.atan2(p.nx, p.nz), top: [0.8, 0.42], shade: 0.2 }); }
    // میله‌های آب‌گذر
    for (let i = -4; i <= 4; i++) b.box({ x: wall.culvertX + i * 0.38, z: ctx.layout.wallZ(wall.culvertX) + 2.4, y: -1.5, w: 0.09, h: 4.5, d: 0.09, mat: 'iron', solid: false });
    b.solid(ctx.collision.addBox({ x: wall.culvertX, z: ctx.layout.wallZ(wall.culvertX) + 2.4, w: 3.8, d: 0.4, y0: -3, y1: 3.5 }));
    // پله‌ها از داخل شهر به بالای دیوار
    for (const [lowD, highD] of [[38, 23], [70, 86]]) {
      const n = 4, off = -(wall.half + 1.0), q = (t) => P.at(lowD + (highD - lowD) * t), p0 = q(0), g = W.heightAt(p0.x + p0.nx * off, p0.z + p0.nz * off);
      const pt = (t) => { const p = q(t); return [p.x + p.nx * off, g + (wall.top - g) * t, p.z + p.nz * off]; };
      for (let i = 0; i < n; i++) b.stairs({ a: pt(i / n), b: pt((i + 1) / n), width: 2.1, base: g - 1.5 });
      const e = q(1), f = P.at(highD + Math.sign(highD - lowD) * 0.9); b.box({ x: f.x + f.nx * off, z: f.z + f.nz * off, y: g - 1.5, w: 2.1, d: 2.1, h: wall.top - g + 1.5, yaw: Math.atan2(e.nx, e.nz) });
    }
    // برج انتهایی چسبیده به صخره
    const t = P.at(112); b.cylinder({ x: t.x, z: t.z, y: -4, r: 6.4, rTop: 5.6, h: 21, seg: 22 }); b.ringMerlons({ x: t.x, z: t.z, r: 5.2, y: 17, len: 1.4 });
    for (let d = 16; d < 106; d += 15) { const p = P.at(d), x = p.x + p.nx * 2.62, z = p.z + p.nz * 2.62; b.box({ x, z, y: 13.35, w: 0.5, h: 0.12, d: 0.5, mat: 'iron', solid: false }); W.addFire({ x, y: 13.6, z, size: 0.7 }); }
    b.commit();
  },
  dispose() { this.b.dispose(); },
};
