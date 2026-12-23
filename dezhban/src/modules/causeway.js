// گذرگاه سنگی طاق‌دار تا دروازهٔ سنگ‌بند
import { Builder } from '../core/Builder.js';
export default {
  id: 'causeway', label: 'ساختن گذرگاه سنگی',
  init(ctx) {
    const { path, half } = ctx.layout.causeway, W = ctx.world, b = (this.b = new Builder(ctx, 'causeway', 9)), top = (p) => p.y;
    const g = (p) => Math.min(W.heightAt(p.x, p.z), W.heightAt(p.x + p.nx * half, p.z + p.nz * half), W.heightAt(p.x - p.nx * half, p.z - p.nz * half));
    const soffit = (p) => { const u = (((p.d - 17) / 9.6) % 1) * 2 - 1; if (p.d < 17 || Math.abs(u) > 0.76) return null;
      const y = p.y - 1.3 - 3 * (1 - Math.sqrt(1 - (u / 0.76) ** 2)), k = p.y - 1.3 - 3; return k < g(p) + 1.4 ? null : y; };
    b.sweep({ path, half, top, base: (p) => g(p) - 1.5, soffit });
    for (const s of [1, -1]) { b.parapet({ path, off: s * (half - 0.3), top, low: 0.95, h: 0.22, len: 2.6, gap: 0.5, thick: 0.6, d0: 3, d1: path.length - 1.5 });
      for (const d of [26, 52, path.length - 1]) { const p = path.at(d), x = p.x + p.nx * s * (half - 0.2), z = p.z + p.nz * s * (half - 0.2), yaw = Math.atan2(p.tx, p.tz);
        b.box({ x, z, y: p.y - 1, w: 1.1, d: 1.1, h: 2.9, yaw, top: [0.86, 0.86] }); b.box({ x, z, y: p.y + 1.9, w: 1.25, d: 1.25, h: 0.25, yaw, solid: false });
        b.cylinder({ x, z, y: p.y + 2.15, r: 0.22, rTop: 0.45, h: 0.35, mat: 'iron', solid: false, seg: 8 }); W.addFire({ x, y: p.y + 2.5, z, size: 1 }); } }
    b.commit();
  },
  dispose() { this.b.dispose(); },
};
