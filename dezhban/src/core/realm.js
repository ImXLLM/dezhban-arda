// هستهٔ سرزمین: ارتفاع، بیوم، راه و رود در هر مختصات جهانی. به three.js و مرورگر وابسته نیست،
// پس بازی، ویرایشگر و آزمون‌های Node همگی دقیقاً یک زمین می‌بینند.
import { clamp, lerp, smooth, noise2, fbm, ridged, Path, table } from './math.js';
const hyp = Math.hypot, CELL = 64;
const BIO = { meadow: [0, 0, 0], forest: [0, 0, 0], coast: [0.35, 0, 0], marsh: [0.05, 0, 0.12], desert: [1, 0, 0], steppe: [0.42, 0, 0], ash: [0, 0, 1], snow: [0, 1, 0], rocky: [0.12, 0, 0.1, 0.62] };

/** شاخص فضایی پاره‌خط‌ها برای پرس‌وجوی سریع نزدیک‌ترین راه/رود */
class Lines {
  constructor(reach) { this.reach = reach; this.g = new Map(); }
  add(pts, o) {
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], s = { a, b, o }, R = this.reach;
      for (let u = Math.floor((Math.min(a.x, b.x) - R) / CELL); u <= Math.floor((Math.max(a.x, b.x) + R) / CELL); u++) for (let v = Math.floor((Math.min(a.z, b.z) - R) / CELL); v <= Math.floor((Math.max(a.z, b.z) + R) / CELL); v++) { const k = u * 4096 + v; this.g.has(k) ? this.g.get(k).push(s) : this.g.set(k, [s]); } }
  }
  /** {dist, y, o} یا null */
  near(x, z) {
    const l = this.g.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)); if (!l) return null; let m = this.reach * this.reach, y = 0, o = null;
    for (const s of l) { const { a, b } = s, ex = b.x - a.x, ez = b.z - a.z, t = clamp(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez || 1)), qx = x - a.x - ex * t, qz = z - a.z - ez * t, d = qx * qx + qz * qz; if (d < m) { m = d; y = lerp(a.y, b.y, t); o = s.o; } }
    return o && { dist: Math.sqrt(m), y, o };
  }
}
const segD = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1)); return hyp(x - a[0] - ex * t, z - a[1] - ez * t); };

export class Realm {
  /** home: تابع ارتفاع ناحیهٔ دست‌ساز دژ */
  constructor(data, home) {
    // رشته‌کوه‌ها جعبهٔ محدود می‌گیرند تا ارتفاعِ دور، کار هرس ارزان داشته باشد (مقیاس قاره).
    // روی نسخهٔ خودِ Realm ساخته می‌شود، نه روی دادهٔ صاحب — وگرنه validate() دادهٔ ویرایشگر را آلوده می‌کند
    this.data = { ...data, ranges: data.ranges.map((g) => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [px, pz] of g.pts) { x0 = Math.min(x0, px); z0 = Math.min(z0, pz); x1 = Math.max(x1, px); z1 = Math.max(z1, pz); } return { ...g, bb: [x0 - g.w, z0 - g.w, x1 + g.w, z1 + g.w] }; }) };
    this.home = home; this.half = data.size / 2; this.coast = table(data.coast); this.sea = data.sea; this._w = new Float64Array(data.regions.length);
    this.places = data.settlements.map((s) => ({ ...s })); this.byId = new Map(this.places.map((s) => [s.id, s]));
    for (const s of this.places) if (s.type !== 'home') s.y = Math.max(this.sea + 1.6, this.raw(s.x, s.z)); else s.y = 0;
    // رودها: سطح آب هیچ‌وقت بالا نمی‌رود
    this.rivers = data.rivers.map((r) => { const p = new Path(r.pts.map(([x, z]) => [x, 0, z]), 10); let y = r.y0 ?? this._natural(p.pts[0].x, p.pts[0].z) - 1.2; for (const q of p.pts) { y = Math.max(this.sea, Math.min(y, this._natural(q.x, q.z) - 0.9)); q.y = y; } if (r.y0 !== undefined) p.pts[0].y = r.y0; return { ...r, path: p, pts: p.pts }; });
    this.riverIx = new Lines(60); for (const r of this.rivers) this.riverIx.add(r.pts, r);
    // راه‌ها: نیم‌رخ هموار با شیب محدود، و بالاتر از آب در محل پل
    this.roads = data.routes.map((r) => {
      const p = new Path(r.pts.map(([x, z]) => [x, 0, z]), 10), P = p.pts, n = P.length, A = this.byId.get(r.a), B = this.byId.get(r.b); let h = P.map((q) => Math.max(this.sea + 1.3, this._natural(q.x, q.z)));
      const pin = (i, s) => { if (s?.type === 'home') h[i] = this._natural(P[i].x, P[i].z); else if (s) h[i] = s.y; }; pin(0, A); pin(n - 1, B);
      // تمایل به خط پیوند دو سر: در راه کوتاه محکم‌تر، تا ناهمواری کوه با دو سر آشتی کند
      const W0 = n < 150 ? 0.7 : 0.45;
      for (let i = 1; i < n - 1; i++) h[i] = lerp(h[i], lerp(h[0], h[n - 1], i / (n - 1)), W0);
      const wet = P.map((q) => { const v = this.riverIx.near(q.x, q.z); return v && v.dist < v.o.w + 16 ? v.y + 1.7 : -1e9; });
      for (let k = 0, K = Math.min(220, Math.max(40, Math.round(n * 0.8))); k < K; k++) { const o = h.slice(); for (let i = 1; i < n - 1; i++) h[i] = Math.max(wet[i], lerp(o[i], (o[i - 1] + o[i + 1]) / 2, 0.8)); }
      const S = Math.min(0.24, Math.max(0.15, Math.abs(h[n - 1] - h[0]) / p.length)); // شیب مجاز خودِ راه: ۱۵٪ تا ۲۴٪
      const D = P.map((q, i) => (i ? Math.max(1, Math.hypot(q.x - P[i - 1].x, q.z - P[i - 1].z)) : 1));
      const passes = Math.min(120, Math.max(6, Math.round(n / 4)));
      // گیرهٔ شیب‌محور: اختلاف هر دو نقطهٔ مجاور با فاصلهٔ واقعی‌شان محدود می‌شود، نه با ثابت
      for (let k = 0; k < passes; k++) { for (let i = 1; i < n - 1; i++) h[i] = clamp(h[i], h[i - 1] - S * D[i], h[i - 1] + S * D[i]); for (let i = n - 2; i > 0; i--) h[i] = clamp(h[i], h[i + 1] - S * D[i + 1], h[i + 1] + S * D[i + 1]); }
      P.forEach((q, i) => (q.y = h[i])); return { ...r, path: p, pts: P, length: p.length }; });
    this.roadIx = new Lines(46); for (const r of this.roads) this.roadIx.add(r.pts, r);
    this.bridges = this._bridges();
    // عرشهٔ پل تخت است؛ راه دو سویش هم تخت می‌شود و بعد با شیب ملایم به حالت خودش برمی‌گردد
    for (const b of this.bridges) { const P = this.roads.find((r) => r.id === b.road).pts, d = P.map((q) => hyp(q.x - b.x, q.z - b.z)), F = d.map((v) => v < b.len / 2 + 7), i0 = F.indexOf(true), i1 = F.lastIndexOf(true); if (i0 < 0) continue; for (let i = i0; i <= i1; i++) P[i].y = b.y; for (let i = i1 + 1; i < P.length - 1; i++) P[i].y = clamp(P[i].y, P[i - 1].y - 1.6, P[i - 1].y + 1.6); for (let i = i0 - 1; i > 0; i--) P[i].y = clamp(P[i].y, P[i + 1].y - 1.6, P[i + 1].y + 1.6); }
  }
  /** وزن مناطق در یک نقطه (مرزها با نویز موج‌دار می‌شوند) */
  weights(x, z) {
    const R = this.data.regions, w = this._w, u = x + noise2(x * 0.0017, z * 0.0017) * 330 + noise2(x * 0.0061, z * 0.0061 + 9) * 90 + noise2(x * 0.02, z * 0.02) * 16, v = z + noise2(x * 0.0017 + 40, z * 0.0017) * 330 + noise2(x * 0.0061 + 31, z * 0.0061) * 90 + noise2(x * 0.02 + 5, z * 0.02) * 16; let s = 0;
    // مناطق دور هرس می‌شوند: در ۳ برابر شعاع، وزن زیر e^-25 است و اثری بر نتیجه ندارد (مقیاس قاره)
    let any = false;
    for (let i = 0; i < R.length; i++) { const r = R[i]; if (Math.abs(u - r.x) > r.r * 3.1 || Math.abs(v - r.z) > r.r * 3.1) { w[i] = 0; continue; } any = true; const d = ((u - r.x) ** 2 + (v - r.z) ** 2) / (r.r * r.r); s += w[i] = Math.exp(-2.6 * d) + 1e-9; }
    if (!any) for (let i = 0; i < R.length; i++) { const r = R[i], d = ((u - r.x) ** 2 + (v - r.z) ** 2) / (r.r * r.r); s += w[i] = Math.exp(-2.6 * d) + 1e-9; } // گوشهٔ دور: هیچ منطقه‌ای در برد نبود — محاسبهٔ کامل
    for (let i = 0; i < R.length; i++) w[i] /= s; 
    let t = 0; for (let i = 0; i < R.length; i++) t += w[i] = w[i] * w[i]; for (let i = 0; i < R.length; i++) w[i] /= t; return w;
  }
  coastD(x, z) { return x - this.coast(z) + noise2(x * 0.004, z * 0.004) * 60 + noise2(x * 0.021, z * 0.021) * 12; }
  /** زمین طبیعی، پیش از راه، رود و آبادی */
  raw(x, z) {
    const R = this.data.regions, w = this.weights(x, z), n1 = fbm(x * 0.0024 + 3, z * 0.0024, 3), n2 = fbm(x * 0.013, z * 0.013 + 7, 3); let h = 0, rd = 0, du = 0;
    for (let i = 0; i < R.length; i++) { const r = R[i], k = w[i]; if (k < 0.002) continue; h += k * (r.base + r.hill * n1 + r.rough * n2); rd += k * r.ridge; du += k * (r.dune || 0); }
    if (rd > 0.5) h += rd * Math.pow(ridged(x * 0.0042 + 11, z * 0.0042, 4), 1.6) * 1.5;
    if (du > 0.2) { const a = x * 0.021 + noise2(x * 0.006, z * 0.006) * 3.4, s = 0.5 + 0.5 * Math.sin(a + z * 0.007); h += du * Math.pow(s, 1.8); }
    let m = 0; for (const g of this.data.ranges) { const b = g.bb; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; let d = 1e9; for (let i = 0; i < g.pts.length - 1; i++) d = Math.min(d, segD(x, z, g.pts[i], g.pts[i + 1])); if (d < g.w) m = Math.max(m, g.h * Math.pow(1 - smooth(0, g.w, d), 1.15)); }
    const e = Math.max(Math.abs(x), Math.abs(z)), E0 = this.half - 536, E1 = this.half - 56; if (e > E0) m = Math.max(m, 190 * smooth(E0, E1, e)); // حلقهٔ کوه لبهٔ دنیا (با نیم‌گسترهٔ دنیا مقیاس می‌گیرد)
    if (m > 0.5) { const q = ridged(x * 0.0055, z * 0.0055, 5); h += m * (0.45 + q * 1.05) + fbm(x * 0.03, z * 0.03, 3) * Math.min(9, m * 0.12); }
    const c = this.coastD(x, z); if (c < 420) h = lerp(-30, h * smooth(20, 420, c) + this.sea * (1 - smooth(20, 420, c)) + 2.6 * smooth(-6, 70, c), smooth(-170, 14, c));
    return h;
  }
  _natural(x, z) {
    let h = this.raw(x, z); const H = this.data.home, b = Math.max(Math.abs(x), Math.abs(z)); if (b < H.half + H.blend + 60) { const n = smooth(H.half, H.half + 60, b), c = hyp(x, z + 60) - H.half * 1.05 + (noise2(x * 0.008, z * 0.008) * 70 + noise2(x * 0.027, z * 0.027) * 26) * n, k = n * smooth(30, H.blend - 70, c) + (1 - n) * 0; h = lerp(this.home(x, z), h, k); }
    for (const s of this.places) { if (s.type === 'home') continue; const dx = x - s.x, dz = z - s.z, R = s.r; if (Math.abs(dx) > R * 1.9 || Math.abs(dz) > R * 1.9) continue; const d = hyp(dx, dz); if (d < R * 1.9) h = lerp(s.y + (h - s.y) * 0.04, h, smooth(R * 1.02, R * 1.9, d)); }
    return h;
  }
  /** ارتفاع نهایی زمین */
  height(x, z) {
    const nat = this._natural(x, z), b = Math.max(Math.abs(x), Math.abs(z)), E = this.data.home.half; if (b <= E) return nat; let h = nat; const r = this.roadIx.near(x, z), on = r ? 1 - smooth(4, 9, r.dist) : 0; if (r) h = lerp(r.y, h, smooth(3.4, 6 + Math.min(38, Math.abs(h - r.y) * 2.4 + 6), r.dist));
    const v = this.riverIx.near(x, z); if (v && h > v.y - 4) { const w = v.o.w, bed = v.y - 1.5, bank = v.y + 0.5; h = lerp(bed, Math.max(bank, h), smooth(w * 0.35, w + 2.2, v.dist)); if (v.dist > w && h > bank && on < 1) h = lerp(h, lerp(bank, h, smooth(w + 1, w + 8 + Math.min(40, (h - bank) * 1.8), v.dist)), 1 - on); }
    return b < E + 16 ? lerp(nat, h, smooth(E, E + 16, b)) : h;
  }
  /** [خاک، سنگ، شن، برف، خاکستر] هرکدام ۰..۱ */
  surf(x, z, h, out = [0, 0, 0, 0, 0]) {
    const R = this.data.regions, w = this.weights(x, z); let a = 0, b = 0, c = 0, g = 0; for (let i = 0; i < R.length; i++) { const q = BIO[R[i].biome] || BIO.meadow; a += w[i] * q[0]; b += w[i] * q[1]; c += w[i] * q[2]; g += w[i] * (q[3] || 0); }
    const n = noise2(x * 0.05, z * 0.05) * 0.5 + noise2(x * 0.17, z * 0.17) * 0.25; b = Math.max(b, smooth(120, 175, h + n * 40) * (1 - c)); 
    const cd = this.coastD(x, z); if (cd < 90) a = Math.max(a, 1 - smooth(30, 90, cd + n * 20)); if (h < this.sea + 1.2 && cd > 90) a *= 0.4;
    let d = 0; const r = this.roadIx.near(x, z); if (r) d = 1 - smooth(1.6, 4.4, r.dist + n * 1.4); const v = this.riverIx.near(x, z); if (v) d = Math.max(d, (1 - smooth(v.o.w * 0.7, v.o.w + 3.4, v.dist)) * 0.85);
    for (const s of this.places) { if (s.type === 'home' || Math.abs(x - s.x) > s.r * 1.3 || Math.abs(z - s.z) > s.r * 1.3) continue; const q = hyp(x - s.x, z - s.z); d = Math.max(d, 0.8 * (1 - smooth(s.r * 0.35, s.r * 1.12, q + n * 12)), 0.95 * (1 - smooth(9, 17, q + n * 3))); }
    if (h < this.sea + 0.5) d = Math.max(d, 0.75 * smooth(0.5, -0.4, h - this.sea));
    const k = smooth(0.35, 0.65, a + n * 0.35 * Math.min(1, a * 4) * (1 - a)), s = smooth(0.3, 0.62, b + n * 0.4 * Math.min(1, b * 4) * (1 - b)), e = smooth(0.3, 0.62, c + n * 0.4 * Math.min(1, c * 4) * (1 - c)); out[0] = d; out[1] = g > 0.05 ? smooth(0.35, 0.75, g + n * 0.8) * (1 - d) * 0.75 : 0; out[2] = k; out[3] = s * (1 - d * 0.7); out[4] = e; return out;
  }
  regionAt(x, z) { const w = this.weights(x, z); let b = 0; for (let i = 1; i < w.length; i++) if (w[i] > w[b]) b = i; return this.data.regions[b]; }
  placeAt(x, z, m = 1.15) { for (const s of this.places) if (s.type !== 'home' && hyp(x - s.x, z - s.z) < s.r * m) return s; return null; }
  inHome(x, z, m = 0) { const h = this.data.home.half + m; return Math.abs(x) <= h && Math.abs(z) <= h; }
  /** تراکم درخت در یک نقطه و نوع غالب */
  flora(x, z) { const R = this.data.regions, w = this.weights(x, z); let t = 0, b = 0; for (let i = 0; i < R.length; i++) { t += w[i] * R[i].trees; if (w[i] > w[b]) b = i; } return { dens: t * smooth(-0.35, 0.35, noise2(x * 0.006, z * 0.006) + t - 0.35), biome: R[b].biome }; }
  /** محل برخورد راه و رود: عرشهٔ پل — نامزدها با شاخص فضایی هرس می‌شوند (مقیاس قاره) */
  _bridges() {
    const out = [], cell = 512, g = new Map(); // شاخص پاره‌خط‌های رود در خانه‌های ۵۱۲ متری
    for (const v of this.rivers) for (let j = 0; j < v.pts.length - 1; j++) { const c = v.pts[j], d = v.pts[j + 1], R = v.w + 46;
      for (let u = Math.floor((Math.min(c.x, d.x) - R) / cell); u <= Math.floor((Math.max(c.x, d.x) + R) / cell); u++)
        for (let t = Math.floor((Math.min(c.z, d.z) - R) / cell); t <= Math.floor((Math.max(c.z, d.z) + R) / cell); t++) {
          const k = u * 65536 + t; if (!g.has(k)) g.set(k, []); g.get(k).push({ v, j, c, d });
        } }
    for (const r of this.roads) for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], seen = new Set();
      for (let u = Math.floor((Math.min(a.x, b.x) - 80) / cell); u <= Math.floor((Math.max(a.x, b.x) + 80) / cell); u++)
        for (let t = Math.floor((Math.min(a.z, b.z) - 80) / cell); t <= Math.floor((Math.max(a.z, b.z) + 80) / cell); t++) {
          const bucket = g.get(u * 65536 + t); if (!bucket) continue;
          for (const { v, j, c, d } of bucket) {
            const key = v.id + ':' + j; if (seen.has(key)) continue; seen.add(key);
            if (Math.max(c.x, d.x) < Math.min(a.x, b.x) || Math.min(c.x, d.x) > Math.max(a.x, b.x)) continue;
            const ax = b.x - a.x, az = b.z - a.z, bx = d.x - c.x, bz = d.z - c.z, D = ax * bz - az * bx; if (Math.abs(D) < 1e-6) continue;
            const tt = ((c.x - a.x) * bz - (c.z - a.z) * bx) / D, uu = ((c.x - a.x) * az - (c.z - a.z) * ax) / D; if (tt < 0 || tt >= 1 || uu < 0 || uu >= 1) continue;
            const L = hyp(ax, az), M = hyp(bx, bz), sin = Math.abs(D) / (L * M), len = Math.min(44, (v.w + 6) * 2 / Math.max(0.45, sin) + 4), yaw = Math.atan2(ax, az), x = a.x + ax * tt, z = a.z + az * tt;
            out.push({ id: `${r.id}-${v.id}-${i}`, x, z, yaw, len, water: lerp(c.y, d.y, uu), y: lerp(a.y, b.y, tt), road: r.id });
          }
        } }
    return out;
  }

  /** نقطه روی راه: s متر از سر a */
  onRoad(r, s) { return r.path.at(clamp(s, 0, r.length)); }
  /** کوتاه‌ترین مسیر بین دو آبادی: [{r, dir}] */
  route(a, b, avoid) {
    const D = new Map([[a, 0]]), P = new Map(), Q = new Set(this.places.map((s) => s.id)); while (Q.size) { let c = null; for (const q of Q) if (D.has(q) && (c === null || D.get(q) < D.get(c))) c = q; if (c === null) return null; if (c === b) break; Q.delete(c); for (const r of this.roads) { const n = r.a === c ? r.b : r.b === c ? r.a : null; if (!n || (n !== b && avoid?.(n))) continue; const d = D.get(c) + r.length; if (!(D.get(n) <= d)) { D.set(n, d); P.set(n, { r: r.id, from: c, dir: r.a === c ? 1 : -1 }); } } }
    if (!P.has(b)) return a === b ? [] : null; const out = []; for (let c = b; c !== a; c = P.get(c).from) out.unshift(P.get(c)); return out;
  }
}

/** بازبینی داده‌ها؛ ویرایشگر و آزمون‌ها همین را صدا می‌زنند. خروجی: فهرست {level, text, x, z} */
export function validate(data, home) {
  const out = [], add = (level, text, x, z) => out.push({ level, text, x, z }), half = data.size / 2, ids = new Set(); let R;
  for (const s of data.settlements) { if (!s.id || ids.has(s.id)) add('error', `شناسهٔ تکراری یا خالی: ${s.id || s.name}`, s.x, s.z); ids.add(s.id); if (Math.abs(s.x) > half - 200 || Math.abs(s.z) > half - 200) add('error', `«${s.name}» بیرون از مرز دنیاست`, s.x, s.z); if (s.owner && !data.factions[s.owner]) add('error', `حکومت ناشناخته برای «${s.name}»`, s.x, s.z); }
  if (!data.settlements.some((s) => s.type === 'home')) add('error', 'ناحیهٔ شروع (home) حذف شده'); for (const r of data.routes) for (const k of ['a', 'b']) if (!ids.has(r[k])) add('error', `راه ${r.id} به آبادی ناموجود می‌رسد: ${r[k]}`, r.pts[0]?.[0], r.pts[0]?.[1]);
  if (out.some((o) => o.level === 'error')) return { issues: out, realm: null };
  R = new Realm(data, home); for (const s of R.places) { if (s.type === 'home') continue; if (R.raw(s.x, s.z) < data.sea + 0.3) add('warn', `زمین «${s.name}» زیر سطح دریاست و خودکار بالا آورده شد`, s.x, s.z); for (const q of R.places) if (q !== s && q.id > s.id && hyp(q.x - s.x, q.z - s.z) < (s.r + q.r) * 1.2) add('warn', `«${s.name}» و «${q.name}» روی هم افتاده‌اند`, s.x, s.z); if (hyp(s.x, s.z) < 230 + s.r) add('error', `«${s.name}» داخل ناحیهٔ دژ افتاده`, s.x, s.z); if (!data.routes.some((r) => r.a === s.id || r.b === s.id)) add('warn', `«${s.name}» به هیچ راهی وصل نیست`, s.x, s.z);
    // برخورد با رود: مرکز آبادی در بستر خیس یعنی ساختمان‌ها زیر آب (ویرانه/بندر می‌تواند روی گذر رود باشد، مثل اوسیلیات)
    const rv = R.riverIx.near(s.x, s.z); if (rv && rv.dist < rv.o.w && s.type !== 'ruin' && s.type !== 'port') add('error', `«${s.name}» روی بستر رود افتاده — جایش را عوض کن`, s.x, s.z); else if (rv && rv.dist < rv.o.w + 12) add('warn', `«${s.name}» تنگ با رود افتاده؛ سیل ساختمان‌ها را می‌گیرد`, s.x, s.z); }
  // مرز تند اقلیمی: دو منطقه با بلندی پایهٔ ناسازگار که زیادی روی هم افتاده‌اند — پرتگاه مصنوعی می‌سازند
  for (let i = 0; i < data.regions.length; i++) for (let j = i + 1; j < data.regions.length; j++) { const a = data.regions[i], b = data.regions[j]; if (Math.abs(a.base - b.base) > 45 && hyp(a.x - b.x, a.z - b.z) < (a.r + b.r) * 0.5) add('warn', `مرز تند اقلیمی میان «${a.name}» و «${b.name}» — زمین ناگهان دیوار می‌شود`, (a.x + b.x) / 2, (a.z + b.z) / 2); }
  for (const r of R.roads) { let m = 0, at = null; for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], g = Math.abs(b.y - a.y) / hyp(b.x - a.x, b.z - a.z); if (g > m) { m = g; at = b; } } if (m > 0.3) add('warn', `شیب راه ${r.id} زیاد است (${Math.round(m * 100)}٪)`, at.x, at.z); }
  return { issues: out, realm: R };
}
