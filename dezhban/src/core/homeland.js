// ناحیهٔ دست‌ساز دژ: درّه، صخره‌ها، سکوی سنگ‌بند، بستر رود، خاکریز و حفرهٔ غارها (فقط ریاضی)
import { clamp, lerp, smooth, noise2, fbm, ridged } from './math.js';

export function createHeightModel(L) {
  const H = L.citadel, cv = L.cave;
  const inside = (z) => lerp(3.2, 8, smooth(-14, -136, z));
  const caveField = (x, z) => {
    let f = 9; const w = noise2(x * 0.16, z * 0.16) * 0.09;
    for (const h of cv.halls) f = Math.min(f, Math.hypot((x - h.x) / h.rx, (z - h.z) / h.rz) + w);
    return f;
  };
  const caveCeil = (x, z) => {
    let c = 0; for (const h of cv.halls) { const r = Math.hypot((x - h.x) / h.rx, (z - h.z) / h.rz) / 1.14; if (r < 1) c = Math.max(c, h.h * Math.sqrt(1 - r * r)); }
    return cv.floor + 0.8 + c * (0.9 + noise2(x * 0.2, z * 0.2) * 0.14) - Math.pow(Math.max(0, noise2(x * 0.42, z * 0.42)), 2) * 2.4;
  };
  const cliffD = (x, z) => {
    const d = Math.max(L.cliffs.left(z) - x, x - L.cliffs.right(z), L.cliffs.back - z);
    if (d < -14) return d;
    return d - Math.pow(ridged(x * 0.03, z * 0.03, 3), 2) * 11 - Math.pow(ridged(x * 0.085 + 5, z * 0.085, 2), 3) * 6 + 3 + fbm(x * 0.11, z * 0.11, 3) * 3 * smooth(-2, 5, d);
  };
  const orig = (x, z) => {
    const s = z - L.wallZ(x), n = fbm(x * 0.028, z * 0.028, 3), dC = Math.hypot(x - H.x, z - H.z);
    let out = -Math.max(0, z) * 0.008 + n * 1.7 * smooth(4, 30, s) + fbm(x * 0.14, z * 0.14, 2) * 0.22;
    if (z > L.dyke.z - 16) { // خاکریز باستانی با شکاف جاده
      const c = L.dyke.z + noise2(x * 0.02, 4) * 5, gap = smooth(5, 13, Math.abs(x - 3 + (z - 165) * 0.04));
      out += L.dyke.h * (0.8 + noise2(x * 0.06, 9) * 0.35) * gap * Math.exp(-Math.pow((z - c) / 5.2, 2));
    }
    let h = lerp(inside(z) + fbm(x * 0.07, z * 0.07, 3) * 0.7 * smooth(-6, -20, s), out, smooth(-2.4, 2.4, s));
    const d = cliffD(x, z);
    if (d > 0) {
      const t = clamp(d / 36), up = 1 - Math.pow(1 - t, 2.1);
      let c = up * 60 + Math.max(0, d - 30) * 0.42 + (ridged(x * 0.017, z * 0.017, 3) - 0.35) * 80 * smooth(6, 60, d);
      const st = 7.5, o = noise2(x * 0.018, z * 0.018) * 1.6 + 2, k = c / st + o, f = k - Math.floor(k); c = lerp(c, (Math.floor(k) - o + smooth(0.25, 0.8, f)) * st, 0.62 * smooth(3, 12, c));
      h += c + (fbm(x * 0.17, z * 0.17, 3) * 3.4 + ridged(x * 0.06, z * 0.06, 2) * 5 - 3) * smooth(0, 14, d);
    }
    const nd = dC + (dC > H.r1 ? fbm(x * 0.13, z * 0.13, 3) * 3.6 * smooth(H.r1, H.r1 + 3, dC) : 0), p = 1 - smooth(H.rockR, H.rockR + 6, nd);
    if (p > 0) h = lerp(h, H.y, p);
    for (const [px, pz, , w, l] of L.town) { const r = Math.hypot(px - x, pz - z), R = Math.hypot(w, l) / 2; if (r < R + 4) h = lerp(inside(pz) + 0.05, h, smooth(R, R + 4, r)); }
    if (z > L.cliffs.back - 9 && d < 7) {
      const q = L.stream.nearest(x, z);
      if (q.dist < 9) h = Math.min(h, lerp(q.y - 0.75, Math.max(h, q.y - 0.7), smooth(1.4, 5.6 + noise2(x * 0.2, z * 0.2) * 1.6, q.dist)));
    }
    return h;
  };
  const height = (x, z) => {
    const h = orig(x, z); if (z > cv.mouthZ + 6) return h;
    const m = 1 - smooth(0.94, 1.07, caveField(x, z)); if (m <= 0) return h;
    const fl = cv.floor + fbm(x * 0.12, z * 0.12, 3) * 0.9 * smooth(-150, -165, z);
    return h > fl ? lerp(h, fl, m) : h;
  };
  return { orig, height, caveField, caveCeil, inside };
}

