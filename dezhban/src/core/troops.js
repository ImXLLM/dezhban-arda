// پیکره‌های سربازها، سوارها و اخگری‌ها، و «Crowd» برای رسم صدها سرباز متحرک با چند draw call
import * as THREE from 'three';
import { TAU } from './math.js';
import { loft, Fig, sphere, boxG, setDetail } from './shapes.js';
export const C = { green: 0x2a4468, dgreen: 0x1f3d2a, leather: 0x5b3820, dark: 0x2e2118, gold: 0xb08a3e, steel: 0x8b8d8a, skin: 0xc99a78, hair: 0xb8935a, trouser: 0x6a5a3e, wood: 0x6b4a2c, mail: 0x6d6c64, white: 0xe4dcc6 };

export function human(f, { dy = 0, dz = 0, seated = false, archer = false, crest = true, sword = false, shield = true, bare = false, wl = 4 }) {
  const m = (g, c, l = 0, p = [0, 0, 0], ...a) => f.add(g, c, l, [p[0], p[1] + dy, p[2] + dz], ...a);
  for (const s of [1, -1]) { const L = s > 0 ? 1 : 2;
    if (seated) { m(loft([[0.12 * s, 0.98, 0], [0.3 * s, 0.9, 0.26], [0.35 * s, 0.68, 0.24], [0.35 * s, 0.35, 0.1]], [0.12, 0.105, 0.085, 0.07], 7), C.trouser, 20); m(loft([[0.35 * s, 0.66, 0.24], [0.355 * s, 0.32, 0.09]], [0.1, 0.085], 7), C.dark, 20); m(boxG(0.1, 0.09, 0.28), C.dark, 20, [0.36 * s, 0.28, 0.17]); }
    else { m(loft([[0.11 * s, 0.38, 0], [0.115 * s, 0.7, 0.01], [0.1 * s, 1, 0]], [0.075, 0.095, 0.115], 7), C.trouser, L); m(loft([[0.115 * s, 0.03, -0.01], [0.115 * s, 0.25, -0.02], [0.112 * s, 0.47, 0]], [0.062, 0.082, 0.1], 7), C.dark, L); m(boxG(0.105, 0.09, 0.28), C.dark, L, [0.12 * s, 0.045, 0.06]); }
    m(sphere(0.115, 9, 6), C.leather, 0, [0.25 * s, 1.43, 0], [0, 0, s * -0.4], [1.15, 0.8, 1.15]); m(new THREE.TorusGeometry(0.115, 0.013, 4, 12), C.gold, 0, [0.27 * s, 1.4, 0], [Math.PI / 2, s * 0.45, 0]); }
  m(loft(seated ? [[0, 0.88, 0.02], [0, 1.02, 0]] : [[0, 0.6, 0], [0, 0.85, 0], [0, 1.02, 0]], seated ? [[0.27, 0.22], [0.19, 0.14]] : [[0.25, 0.185], [0.225, 0.165], [0.185, 0.135]], 12), archer ? 0x4b4a2a : C.dgreen);
  m(loft([[0, 0.98, 0], [0, 1.15, 0.01], [0, 1.32, 0.012], [0, 1.44, 0], [0, 1.52, -0.005]], [[0.185, 0.138], [0.195, 0.145], [0.222, 0.155], [0.19, 0.125], [0.07, 0.07]], 12), archer ? C.leather : C.mail);
  if (!archer) { m(loft([[0, 1.08, 0.012], [0, 1.25, 0.02], [0, 1.4, 0.012]], [[0.165, 0.158], [0.18, 0.17], [0.13, 0.14]], 12), C.leather); m(new THREE.TorusGeometry(0.05, 0.014, 4, 10), C.gold, 0, [0, 1.3, 0.188]); }
  m(loft([[0, 0.985, 0], [0, 1.035, 0]], [[0.197, 0.15], [0.197, 0.15]], 12, false), C.gold);
  // سر
  m(loft([[0, 1.46, 0], [0, 1.56, 0.01]], [0.06, 0.055], 7), C.skin); m(sphere(0.11, 12, 9), C.skin, 0, [0, 1.655, 0.012], null, [0.86, 1.14, 1]); m(boxG(0.026, 0.05, 0.035), C.skin, 0, [0, 1.65, 0.122]); for (const s of [1, -1]) m(boxG(0.026, 0.014, 0.012), 0x1a1410, 0, [0.036 * s, 1.678, 0.11]);
  m(loft([[0, 1.61, 0.075], [0, 1.555, 0.085], [0, 1.47, 0.07]], [[0.066, 0.045], [0.058, 0.045], [0.018, 0.018]], 8), C.hair); m(loft([[0, 1.7, -0.05], [0, 1.55, -0.085], [0, 1.38, -0.105]], [[0.1, 0.06], [0.115, 0.05], [0.07, 0.025]], 8), C.hair);
  // کلاه‌خود
  const prof = [[0.128, 0], [0.127, 0.05], [0.112, 0.115], [0.075, 0.172], [0.03, 0.205], [0.001, 0.215]].map((q) => new THREE.Vector2(...q)); m(new THREE.LatheGeometry(prof, 14), archer ? 0x6b4630 : C.steel, 0, [0, 1.695, 0.006], null, [0.94, 1, 1.05]);
  m(loft([[0, 1.69, 0.006], [0, 1.722, 0.006]], [[0.127, 0.141], [0.127, 0.141]], 14, false), C.gold); m(boxG(0.022, 0.085, 0.018), C.gold, 0, [0, 1.672, 0.137]); m(new THREE.TorusGeometry(0.125, 0.014, 5, 12, Math.PI), C.gold, 0, [0, 1.76, 0.006], [0, Math.PI / 2, 0], [1.05, 1.2, 1]);
  for (const s of [1, -1]) m(boxG(0.016, 0.13, 0.085), archer ? 0x6b4630 : C.steel, 0, [0.104 * s, 1.635, 0.035], [0, 0, s * 0.08]);
  if (crest && !archer) m(loft([[0, 1.9, 0.02], [0, 1.985, -0.045], [0, 1.95, -0.15], [0, 1.78, -0.22], [0, 1.55, -0.215]], [0.012, [0.02, 0.035], [0.024, 0.04], [0.026, 0.035], 0.008], 6), C.white, 0);
  // شنل
  const g = new THREE.PlaneGeometry(1, 1, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = 0.5 - p.getY(i), a = u * (1.25 - v * 0.25), w = 0.235 + v * 0.13, bot = seated ? 0.72 : 0.4; p.setXYZ(i, Math.sin(a) * w * 1.08, 1.5 - v * (1.5 - bot) - Math.abs(u) * 0.05 * (1 - v), -Math.cos(a) * (0.13 + v * 0.17) - v * (seated ? 0.24 : 0.05) - Math.sin(u * 9) * 0.018 * v); } g.computeVertexNormals(); m(g, archer ? 0x3d4527 : C.green, 5);
  m(sphere(0.026, 6, 5), C.gold, 0, [0.12, 1.47, 0.115]);
  // شمشیر
  m(boxG(0.035, 0.62, 0.06), C.dark, seated ? 20 : 1, [0.235, 0.72, -0.06], [0.35, 0, 0.1]); m(boxG(0.03, 0.15, 0.035), C.gold, 0, [0.215, 1.07, 0.06], [0.35, 0, 0.1]); m(boxG(0.035, 0.03, 0.15), C.gold, 0, [0.22, 1, 0.035], [0.35, 0, 0.1]);
  const arm = (s, el, ha, l) => { m(loft([[0.26 * s, 1.42, 0], el, ha], [0.07, 0.058, 0.044], 7), C.dgreen, l); m(loft([[(el[0] * 0.6 + ha[0] * 0.4), el[1] * 0.6 + ha[1] * 0.4, el[2] * 0.6 + ha[2] * 0.4], ha], [0.063, 0.052], 7), C.leather, l); m(sphere(0.05, 7, 5), C.skin, l, ha); };
  if (archer) { arm(1, [0.37, 1.17, 0.06], [0.33, 1.08, 0.32], 3); arm(-1, [-0.34, 1.15, -0.02], [-0.31, 0.93, 0.12], 4); const pts = [], rd = []; for (let i = 0; i <= 12; i++) { const t = i / 6 - 1; pts.push([0.33, 1.08 + t * 0.82, 0.38 - t * t * 0.2 + Math.pow(Math.abs(t), 8) * 0.05]); rd.push(0.021 - Math.abs(t) * 0.01); } m(loft(pts, rd, 5), C.wood, 3); m(boxG(0.006, 1.62, 0.006), C.white, 3, [0.33, 1.08, 0.215]);
    m(new THREE.CylinderGeometry(0.075, 0.06, 0.55, 8), C.leather, 0, [-0.08, 1.24, -0.23], [0.1, 0, 0.35]); for (let i = 0; i < 5; i++) m(boxG(0.02, 0.18, 0.02), i % 2 ? C.white : 0x7a2a1c, 0, [-0.2 + (i % 3) * 0.035, 1.58, -0.24 + (i % 2) * 0.04], [0.1, 0, 0.35]); }
  else { const hx = -0.36, hz = 0.27; arm(-1, [-0.36, 1.17, 0.02], [hx, 1.12, hz], 4); const tilt = seated ? 0.14 : 0, b = seated ? 0.35 : 0.02, sp = (y) => [hx, y, hz + (y - 1.12) * tilt]; if (bare); else if (sword) { m(loft([[hx, 1.2, hz + 0.02], [hx, 1.6, hz + 0.1], [hx, 2.0, hz + 0.18], [hx, 2.1, hz + 0.2]], [[0.03, 0.007], [0.028, 0.007], [0.022, 0.006], [0.003, 0.002]], 6), 0xc4c8c6, 7); m(boxG(0.17, 0.028, 0.035), C.gold, 7, [hx, 1.19, hz + 0.02]); m(boxG(0.026, 0.16, 0.03), C.dark, 7, [hx, 1.11, hz]); m(sphere(0.026, 6, 5), C.gold, 7, [hx, 1.03, hz - 0.01]); } else { m(loft([sp(b), sp(2.55)], [0.018, 0.016], 6), C.wood, wl); m(loft([sp(2.5), sp(2.62), sp(2.7), sp(2.95)], [[0.022, 0.022], [0.02, 0.02], [0.05, 0.012], [0.002, 0.002]], 6), 0xb9bcb8, wl); m(loft([sp(2.38), sp(2.5)], [[0.022, 0.022], [0.075, 0.075]], 7), C.white, wl); }
    arm(1, [0.38, 1.18, 0.04], [0.33, 1.12, 0.26], 3); if (!shield) return; const sc = seated ? [0.4, 1.05, 0.2] : [0.33, 1.08, 0.34], ry = seated ? 1.1 : 0.12, sm = (g2, c2, q = 0) => m(g2, c2, 3, [sc[0] + Math.sin(ry) * q, sc[1], sc[2] + Math.cos(ry) * q], [0, ry, 0]);
    const lens = (r0, r1, d0, d1, n = 18) => { const g3 = new THREE.LatheGeometry([new THREE.Vector2(r1, d1), new THREE.Vector2(r0, d0)], n); g3.rotateX(Math.PI / 2); return g3; }; sm(lens(0.33, 0.39, 0.035, 0), C.gold); sm(lens(0.2, 0.33, 0.07, 0.035), C.green); sm(lens(0.165, 0.2, 0.078, 0.07), C.gold); sm(lens(0.07, 0.165, 0.09, 0.078), C.dgreen); sm(lens(0.001, 0.07, 0.15, 0.09), C.gold); sm(lens(0.39, 0.001, 0, 0.012), C.wood);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, g4 = new THREE.ConeGeometry(0.026, 0.12, 4); g4.translate(0, 0.262, 0); g4.rotateZ(a); g4.scale(1, 1, 0.4); sm(g4, C.white, 0.058); } }
}
export function horse(f) {
  const coat = 0xffffff, L = 10, m = (g, c, l = L, ...a) => f.add(g, c, l, ...a), dark = 0x4a3a2c;
  m(loft([[0, 1.24, -0.92], [0, 1.27, -0.84], [0, 1.26, -0.62], [0, 1.2, -0.3], [0, 1.17, 0.05], [0, 1.2, 0.4], [0, 1.25, 0.62], [0, 1.26, 0.78]], [[0.06, 0.08], [0.2, 0.24], [0.285, 0.33], [0.29, 0.335], [0.3, 0.345], [0.27, 0.345], [0.21, 0.3], [0.1, 0.16]], 12), coat);
  m(loft([[0, 1.28, 0.5], [0, 1.55, 0.78], [0, 1.82, 0.98], [0, 2.02, 1.1]], [[0.17, 0.27], [0.125, 0.2], [0.09, 0.15], [0.08, 0.12]], 10), coat, 15);
  m(loft([[0, 2.1, 1.04], [0, 2.05, 1.17], [0, 1.9, 1.34], [0, 1.74, 1.5], [0, 1.69, 1.55]], [[0.06, 0.07], [0.095, 0.13], [0.075, 0.1], [0.055, 0.068], [0.03, 0.035]], 10), coat, 15); for (const s of [1, -1]) { m(new THREE.ConeGeometry(0.035, 0.13, 5), coat, 15, [0.055 * s, 2.19, 1.06], [-0.2, 0, -s * 0.2]); m(sphere(0.017, 6, 5), 0x120c08, 22, [0.08 * s, 2.03, 1.21]); }
  m(loft([[0, 2.2, 1.06], [0, 2.04, 0.93], [0, 1.78, 0.75], [0, 1.52, 0.5]], [[0.03, 0.04], [0.035, 0.09], [0.04, 0.1], [0.025, 0.05]], 6), dark, 17); m(loft([[0, 2.17, 1.1], [0, 2.08, 1.22]], [0.03, 0.012], 5), dark, 17);
  m(loft([[0, 1.36, -0.88], [0, 1.28, -1.04], [0, 0.95, -1.12], [0, 0.55, -1.08]], [[0.045, 0.045], [0.06, 0.065], [0.075, 0.085], [0.02, 0.03]], 7), dark, 16);
  for (const s of [1, -1]) { m(loft([[0.155 * s, 1.2, 0.55], [0.16 * s, 0.86, 0.57], [0.155 * s, 0.6, 0.56], [0.155 * s, 0.52, 0.565], [0.15 * s, 0.17, 0.55], [0.15 * s, 0.08, 0.58]], [[0.1, 0.16], [0.07, 0.09], [0.052, 0.058], [0.05, 0.056], [0.034, 0.038], [0.045, 0.05]], 7), coat, s > 0 ? 11 : 12); m(new THREE.CylinderGeometry(0.05, 0.065, 0.09, 8), 0x2a211a, s > 0 ? 23 : 24, [0.15 * s, 0.045, 0.6]);
    m(loft([[0.16 * s, 1.22, -0.62], [0.175 * s, 0.92, -0.58], [0.16 * s, 0.66, -0.74], [0.155 * s, 0.56, -0.76], [0.15 * s, 0.17, -0.69], [0.15 * s, 0.08, -0.65]], [[0.13, 0.24], [0.095, 0.15], [0.055, 0.07], [0.05, 0.06], [0.036, 0.042], [0.046, 0.05]], 7), coat, s > 0 ? 13 : 14); m(new THREE.CylinderGeometry(0.05, 0.065, 0.09, 8), 0x2a211a, s > 0 ? 25 : 26, [0.15 * s, 0.045, -0.63]); }
  // زین و یراق
  m(loft([[0, 1.2, -0.42], [0, 1.19, 0], [0, 1.2, 0.3]], [[0.315, 0.36], [0.32, 0.37], [0.3, 0.36]], 14, false), C.green, 20); m(loft([[0, 1.5, -0.3], [0, 1.545, -0.05], [0, 1.54, 0.24]], [[0.19, 0.09], [0.15, 0.05], [0.13, 0.09]], 8), C.leather, 20); m(loft([[0, 1.2, 0.3], [0, 1.2, 0.33]], [[0.31, 0.37], [0.31, 0.37]], 14, false), C.gold, 20);
  m(loft([[0, 1.89, 1.35], [0, 1.865, 1.38]], [[0.083, 0.106], [0.081, 0.103]], 8, false), C.leather, 22); m(loft([[0, 2.06, 1.13], [0, 2.02, 1.165]], [[0.1, 0.138], [0.1, 0.138]], 8, false), C.leather, 22); for (const s of [1, -1]) m(loft([[0.08 * s, 1.88, 1.37], [0.12 * s, 1.72, 0.9], [0.08 * s, 1.72, 0.3]], [0.011, 0.011, 0.011], 4), C.leather, 22);
}
export function ember() {
  const f = new Fig(), sk = 0x57524e, ir = 0x3b3a38, lt = 0x241a13;
  for (const s of [1, -1]) { f.add(loft([[0.13 * s, 0.03, 0], [0.16 * s, 0.45, 0.04], [0.11 * s, 0.95, 0]], [0.075, 0.085, 0.12], 6), lt, s > 0 ? 1 : 2); f.add(loft([[0.27 * s, 1.36, 0], [0.4 * s, 1.08, 0.05], [0.36 * s, 0.88, 0.24]], [0.09, 0.065, 0.05], 6), sk, 3); f.add(sphere(0.14, 7, 5), ir, 0, [0.27 * s, 1.42, -0.01], null, [1.15, 0.75, 1.1]); f.add(new THREE.ConeGeometry(0.035, 0.16, 4), ir, 0, [0.32 * s, 1.54, 0], [0, 0, -s * 0.5]); }
  f.add(loft([[0, 0.72, 0], [0, 1, 0.02], [0, 1.3, 0.06], [0, 1.48, 0.03]], [[0.25, 0.19], [0.2, 0.16], [0.28, 0.2], [0.12, 0.1]], 8), ir); f.add(sphere(0.115, 8, 6), sk, 0, [0, 1.56, 0.13], null, [0.95, 1.05, 1.1]); f.add(loft([[0, 1.56, 0.1], [0, 1.68, 0.09], [0, 1.77, 0.05]], [[0.135, 0.15], [0.11, 0.13], [0.012, 0.012]], 8), ir); f.add(boxG(0.02, 0.18, 0.2), ir, 0, [0, 1.73, 0.06]); for (const s of [1, -1]) f.add(sphere(0.012, 5, 4), 0xffb347, 6, [0.045 * s, 1.58, 0.235]);
  return f;
}

/** اخگری جنگجو. weapon: cleaver | pike | bow ؛ big: زره‌اخگر زره‌پوش. اندام‌ها: ۱،۲ پا، ۳ دست چپ، ۴ دست راست، ۶ نیزه، ۷ شمشیر */
function warEmber({ weapon = 'cleaver', big = false }) {
  const f = new Fig(), sk = big ? 0x2b2828 : 0x5f5953, ir = big ? 0x34373a : 0x42403c, lt = 0x2a1f16, k = big ? 1.1 : 1, hx = -0.36, hz = 0.27;
  for (const s of [1, -1]) { const L = s > 0 ? 1 : 2, A = s > 0 ? 3 : 4;
    f.add(loft([[0.13 * s, 0.03, 0], [0.16 * s, 0.45, 0.04], [0.11 * s, 0.98, 0]], [0.075, 0.09 * k, 0.12 * k], 6), lt, L); f.add(boxG(0.12, 0.08, 0.28), lt, L, [0.14 * s, 0.04, 0.05]); if (big) f.add(loft([[0.155 * s, 0.12, 0.02], [0.165 * s, 0.48, 0.05]], [0.09, 0.105], 6), ir, L);
    const h = s > 0 ? [0.33, 1.1, 0.27] : [hx, 1.12, hz]; f.add(loft([[0.27 * s, 1.38, 0], [0.4 * s, 1.14, 0.05], h], [0.095 * k, 0.068, 0.052], 6), sk, A); f.add(sphere(0.055, 6, 5), sk, A, h);
    f.add(sphere(0.145 * k, 7, 5), ir, 0, [0.28 * s, 1.43, -0.01], null, [1.15, 0.75, 1.1]); f.add(new THREE.ConeGeometry(0.035, 0.17, 4), ir, 0, [0.33 * s, 1.55, 0], [0, 0, -s * 0.5]); }
  f.add(loft([[0, 0.72, 0], [0, 1, 0.02], [0, 1.3, 0.06], [0, 1.48, 0.03]], [[0.25, 0.19], [0.2, 0.16], [0.28 * k, 0.2 * k], [0.12, 0.1]], 8), ir); f.add(loft([[0, 0.62, 0.01], [0, 0.98, 0.02]], [[0.26, 0.2], [0.215, 0.17]], 8), lt);
  f.add(sphere(0.115, 8, 6), sk, 0, [0, 1.57, 0.12], null, [0.95, 1.08, 1.1]); f.add(boxG(0.13, 0.035, 0.05), 0x15130f, 0, [0, 1.515, 0.22]); for (const s of [1, -1]) { f.add(new THREE.ConeGeometry(0.011, 0.045, 4), 0xcfc6a4, 0, [0.04 * s, 1.535, 0.245]); f.add(sphere(0.013, 5, 4), 0xffb347, 9, [0.045 * s, 1.59, 0.225]); }
  if (weapon !== 'bow' || big) { f.add(loft([[0, 1.57, 0.09], [0, 1.69, 0.08], [0, 1.78, 0.045]], [[0.137, 0.152], [0.112, 0.132], [0.012, 0.012]], 8), ir); f.add(boxG(0.022, big ? 0.26 : 0.18, 0.2), big ? 0xc2491a : ir, 0, [0, big ? 1.79 : 1.74, 0.05]); }
  if (weapon === 'cleaver') { f.add(loft([[hx, 1.2, hz + 0.02], [hx, 1.5, hz + 0.1], [hx, 1.85, hz + 0.2], [hx, 1.93, hz + 0.31]], [[0.032, 0.008], [0.045, 0.008], [0.062, 0.008], [0.004, 0.003]], 5), 0x6d6a63, 7); f.add(boxG(0.03, 0.2, 0.035), 0x1c140e, 7, [hx, 1.12, hz]); }
  if (weapon === 'pike') { f.add(loft([[hx, 0.1, hz], [hx, 3.0, hz]], [0.021, 0.017], 5), 0x2a1d13, 6); f.add(loft([[hx, 2.9, hz], [hx, 3.05, hz], [hx, 3.4, hz]], [[0.02, 0.02], [0.075, 0.014], [0.002, 0.002]], 5), 0x77746d, 6); f.add(boxG(0.02, 0.05, 0.22), 0x77746d, 6, [hx, 2.96, hz + 0.08]); }
  if (weapon === 'bow') { const p = [], r = []; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; p.push([0.33, 1.08 + t * 0.62, 0.36 - t * t * 0.2]); r.push(0.022 - Math.abs(t) * 0.01); } f.add(loft(p, r, 4), 0x20160f, 3); f.add(boxG(0.006, 1.22, 0.006), 0x9b927a, 3, [0.33, 1.08, 0.165]); f.add(new THREE.CylinderGeometry(0.07, 0.055, 0.5, 6), lt, 0, [-0.08, 1.24, -0.2], [0.1, 0, 0.35]); }
  else if (big || weapon === 'cleaver') { const w = big ? 0.5 : 0.36, h = big ? 0.86 : 0.42; f.add(boxG(w, h, 0.035), big ? 0x3a3d40 : 0x3b2a1c, 3, [0.34, 1.08, 0.33], [0, 0.12, 0]); f.add(sphere(0.07, 6, 4), ir, 3, [0.34, 1.1, 0.35]); if (big) f.add(boxG(0.1, 0.6, 0.012), 0xc2491a, 3, [0.342, 1.08, 0.355], [0, 0.12, 0]); }
  return f;
}
/** کوچ‌گر: زره ندارد، پوست خز و تبر */
function hillman() {
  const f = new Fig(), sk = 0xb98a68, fur = 0x6b5238, cl = 0x4a3a2a, hx = -0.36, hz = 0.27;
  for (const s of [1, -1]) { const L = s > 0 ? 1 : 2, A = s > 0 ? 3 : 4, h = [0.36 * s, 1.12, hz]; f.add(loft([[0.11 * s, 0.03, 0], [0.12 * s, 0.5, 0.01], [0.1 * s, 1, 0]], [0.07, 0.09, 0.115], 7), cl, L); f.add(loft([[0.12 * s, 0.05, 0], [0.12 * s, 0.4, 0]], [0.085, 0.1], 7), fur, L); f.add(loft([[0.26 * s, 1.42, 0], [0.37 * s, 1.17, 0.03], h], [0.072, 0.058, 0.044], 7), sk, A); f.add(sphere(0.05, 6, 5), sk, A, h); }
  f.add(loft([[0, 0.7, 0], [0, 1, 0], [0, 1.3, 0.012], [0, 1.46, 0], [0, 1.52, 0]], [[0.25, 0.18], [0.19, 0.14], [0.225, 0.16], [0.18, 0.12], [0.07, 0.07]], 10), cl); f.add(loft([[0, 1.28, -0.01], [0, 1.43, -0.01], [0, 1.53, 0]], [[0.3, 0.2], [0.29, 0.19], [0.1, 0.1]], 9), fur);
  f.add(sphere(0.11, 10, 8), sk, 0, [0, 1.655, 0.012], null, [0.86, 1.14, 1]); f.add(boxG(0.026, 0.05, 0.035), sk, 0, [0, 1.65, 0.12]); f.add(sphere(0.122, 9, 6), 0x3a2618, 0, [0, 1.7, -0.02], null, [0.95, 1, 1.02]); f.add(loft([[0, 1.61, 0.075], [0, 1.53, 0.085], [0, 1.42, 0.07]], [[0.066, 0.045], [0.062, 0.045], [0.02, 0.02]], 7), 0x3a2618); f.add(loft([[0, 1.68, -0.07], [0, 1.4, -0.12]], [[0.1, 0.05], [0.05, 0.02]], 7), 0x3a2618); for (const s of [1, -1]) f.add(boxG(0.024, 0.013, 0.012), 0x1a1410, 0, [0.036 * s, 1.678, 0.108]);
  f.add(loft([[hx, 0.85, hz - 0.02], [hx, 1.9, hz + 0.08]], [0.019, 0.017], 5), 0x5a3f26, 7); f.add(boxG(0.03, 0.2, 0.22), 0x8b8d8a, 7, [hx, 1.8, hz + 0.18], [-0.1, 0, 0]);
  return f;
}
/** مردم آبادی: بدون زره. limb 8 رنگ لباس است */
function folk(w) {
  const f = new Fig(), sk = 0xc99a78, cl = 0xffffff, dk = 0x3a2c20;
  for (const s of [1, -1]) { const L = s > 0 ? 1 : 2, A = s > 0 ? 3 : 4, h = [0.31 * s, 0.98, 0.12]; f.add(loft([[0.1 * s, 0.03, 0], [0.11 * s, 0.5, 0.01], [0.1 * s, 1, 0]], [0.055, 0.075, 0.11], 7), w ? 0x5a4a3c : 0x5d5140, L); f.add(boxG(0.1, 0.08, 0.25), dk, L, [0.11 * s, 0.04, 0.05]); f.add(loft([[0.2 * s, 1.41, 0], [0.31 * s, 1.18, 0.0], h], [0.07, 0.062, 0.05], 7), cl, 8); f.add(sphere(0.046, 6, 5), sk, A, h); }
  f.add(loft(w ? [[0, 0.24, 0], [0, 0.6, 0], [0, 1.02, 0], [0, 1.3, 0.012], [0, 1.45, 0], [0, 1.51, 0]] : [[0, 0.62, 0], [0, 0.8, 0], [0, 1.02, 0], [0, 1.3, 0.012], [0, 1.45, 0], [0, 1.51, 0]], w ? [[0.31, 0.27], [0.25, 0.2], [0.165, 0.125], [0.195, 0.145], [0.16, 0.11], [0.065, 0.065]] : [[0.24, 0.18], [0.215, 0.16], [0.18, 0.135], [0.215, 0.15], [0.18, 0.12], [0.07, 0.07]], 11), cl, 8);
  f.add(loft([[0, 0.99, 0], [0, 1.05, 0]], [[0.187, 0.142], [0.187, 0.142]], 11, false), 0x4a3020); f.add(loft([[0, 1.46, 0], [0, 1.56, 0.01]], [0.055, 0.052], 7), sk); f.add(sphere(0.11, 11, 8), sk, 0, [0, 1.65, 0.012], null, [0.86, 1.14, 1]); f.add(boxG(0.024, 0.045, 0.03), sk, 0, [0, 1.645, 0.12]); for (const s of [1, -1]) f.add(boxG(0.024, 0.013, 0.012), 0x1a1410, 0, [0.036 * s, 1.678, 0.108]);
  if (w) { f.add(sphere(0.126, 10, 7), 0xd9c9a4, 0, [0, 1.685, -0.022], null, [0.96, 1.08, 1.0]); f.add(loft([[0, 1.62, -0.05], [0, 1.45, -0.07], [0, 1.18, -0.13]], [[0.115, 0.07], [0.17, 0.09], [0.13, 0.02]], 9), 0xd9c9a4); } else { f.add(sphere(0.12, 9, 6), 0x33241a, 0, [0, 1.71, -0.02], null, [0.95, 0.9, 1.02]); f.add(loft([[0, 1.75, -0.01], [0, 1.83, -0.02]], [[0.122, 0.128], [0.085, 0.09]], 10), 0x7a2f22); f.add(loft([[0, 1.61, 0.075], [0, 1.54, 0.085], [0, 1.48, 0.07]], [[0.062, 0.042], [0.055, 0.04], [0.02, 0.02]], 7), 0x33241a); }
  return f;
}
/** پای تازان اسب: مشترک میان اسب تکی (steed.js) و اسب‌های گروهی. uGait شدت، uPh فاز */
export const HX = `vec3 hx(vec3 p,vec2 c,float a){float s=sin(a),k=cos(a);p.yz-=c;p.yz=vec2(p.y*k-p.z*s,p.y*s+p.z*k);p.yz+=c;return p;}`;
export const GALLOP = `{float L=aLimb>22.5?aLimb-12.:aLimb;float g=uGait;
if(L>10.5&&L<14.5){bool fr=L<12.5;float o=L<11.5?0.:L<12.5?mix(3.14,.9,step(1.,g)):L<13.5?mix(3.14,2.6,step(1.,g)):mix(0.,3.4,step(1.,g));float a=sin(uPh+o),b=max(0.,cos(uPh+o));
vec2 hip=fr?vec2(1.15,.55):vec2(1.2,-.62),kn=fr?vec2(.6,.56):vec2(.62,-.74);
if(position.y<kn.x+.02)transformed=hx(transformed,kn,(fr?1.:1.)*b*.95*min(g,1.3));
transformed=hx(transformed,hip,-a*.5*g*smoothstep(1.35,.95,position.y));}
if(L>14.5&&L<15.5||L>16.5&&L<17.5||L>21.5&&L<22.5){float w=smoothstep(.4,1.1,position.z);transformed=hx(transformed,vec2(1.25,.5),(.05*sin(uPh*2.)*g+.16*max(0.,g-.6))*w);}
if(L>15.5&&L<16.5){float d=clamp(1.36-position.y,0.,1.);transformed.z-=d*d*.7*g;transformed.x+=sin(uPh+d*3.)*.09*d*(.3+g);}
transformed.y+=abs(sin(uPh))*.05*g;}`;
const rider = (o) => human2({ seated: true, wl: 6, ...o });
const KINDS = {
  steed: () => { const f = new Fig(); horse(f); return f; }, rspear: () => rider({ shield: false }), rspearS: () => rider({}), rsword: () => rider({ sword: true, shield: false }), rswordS: () => rider({ sword: true }), rbow: () => rider({ archer: true }), rbare: () => rider({ bare: true, shield: false, crest: false }),
  folk: () => folk(false), folkw: () => folk(true),
  spear: () => human2({ wl: 6, shield: false, crest: false }), spearS: () => human2({ wl: 6 }), sword: () => human2({ sword: true, shield: false, crest: false }), swordS: () => human2({ sword: true }), bow: () => human2({ archer: true }), bare: () => human2({ bare: true, shield: false, crest: false }),
  ember: () => warEmber({}), pike: () => warEmber({ weapon: 'pike' }), emberBow: () => warEmber({ weapon: 'bow' }), brute: () => warEmber({ big: true }), hill: hillman,
};
const human2 = (o) => { const f = new Fig(); human(f, o); return f; };

const VERT_HEAD = `#include <common>
attribute float aLimb;attribute vec4 aA;attribute vec3 aT;varying float vEye;
vec3 rx(vec3 p,vec2 c,float a){float s=sin(a),k=cos(a);p.yz-=c;p.yz=vec2(p.y*k-p.z*s,p.y*s+p.z*k);p.yz+=c;return p;}
bool is(float n){return abs(aLimb-n)<.5;}`;
// aA: فاز راه رفتن، شدت راه رفتن، پیشرفت ضربه (۰..۱)، حالت (۰ آرام، ۱ رزم، ۲ بالا رفتن از نردبان، ۳ تسلیم)
const VERT_BODY = `#include <begin_vertex>
vEye=is(9.)?1.:0.;
{float ph=aA.x,wk=aA.y,at=aA.z,st=clamp(aA.w,0.,1.),climb=step(1.5,aA.w)*step(aA.w,2.5),sur=step(2.5,aA.w);st*=1.-climb-sur;
float up=smoothstep(0.,.38,at)*(1.-smoothstep(.38,.55,at)),dn=smoothstep(.38,.55,at)*(1.-smoothstep(.62,1.,at)),s=sin(ph);
if(is(1.))transformed=rx(transformed,vec2(.98,0.),s*(.62*wk+.5*climb)-.55*climb);
else if(is(2.))transformed=rx(transformed,vec2(.98,0.),-s*(.62*wk+.5*climb)-.55*climb);
if(is(6.)){transformed=rx(transformed,vec2(1.12,.27),1.42*st*(1.-sur));transformed.z+=dn*.62-up*.32;}
if(is(4.)&&aT.r>=0.){
#ifdef SPEAR
transformed.z+=(dn*.4-up*.25)*smoothstep(1.42,1.15,position.y);
#endif
}
#ifndef SPEAR
if(is(4.)||is(7.))transformed=rx(transformed,vec2(1.42,0.),-2.1*up+.85*dn-.25*st-climb*(1.6+s*.6)-sur*2.7);
#endif
if(is(3.)){transformed=rx(transformed,vec2(1.42,0.),-.18*st-climb*(1.6-s*.6)-sur*2.7
#ifdef BOW
-.3*step(.01,at)
#endif
);}
#ifdef BOW
if(is(4.)){transformed.z-=.0;transformed.y+=.22*up;}
#endif
if(is(5.)){float d=clamp(1.5-position.y,0.,1.2);transformed.z-=(.05+.16*wk+.05*sin(ph*.7+position.x*6.))*d;transformed.x+=sin(ph*.6+position.y*3.)*.03*d;}
if(aLimb<.5||aLimb>2.5){transformed.y+=abs(cos(ph))*.04*wk;transformed=rx(transformed,vec2(.98,0.),(.07*wk+.1*st+.22*dn));}
}`;

/** رسم گروهی: هر فریم begin()، برای هر سرباز add()، در پایان end() */
export class Crowd {
  constructor(ctx, cap = 170) {
    this.ctx = ctx; this.cap = cap; this.sets = {}; this.M = new THREE.Object3D(); this.M.rotation.order = 'YXZ'; this.night = { value: 0 }; this.mats = [];
    for (const [k, make] of Object.entries(KINDS)) this.sets[k] = [1, 0.5].map((d, lod) => {
      setDetail(d); const g = make().build(); setDetail(1); const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0.06, side: THREE.DoubleSide, defines: /spear|pike/.test(k) ? { SPEAR: 1 } : /ow$/.test(k) ? { BOW: 1 } : {} }); mat.defines.STANDARD = '';
      const foe = /ember|pike|brute/.test(k); mat.emissive.set(foe ? 0x3a2412 : k === 'hill' ? 0x33220f : 0x1d1a12); mat.emissiveIntensity = 0; mat.userData.foe = foe || k === 'hill'; this.mats.push(mat);
      if (k === 'steed') mat.defines.HORSE = 1; mat.onBeforeCompile = (s) => { if (k === 'steed') { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aLimb;attribute vec4 aA;attribute vec3 aT;\n#define uGait aA.y\n#define uPh aA.x\n${HX}`).replace('#include <color_vertex>', '#include <color_vertex>\nif(vColor.r>.99&&vColor.g>.99&&vColor.b>.99)vColor.rgb=aT*(position.y<.42?.55:1.);').replace('#include <begin_vertex>', `#include <begin_vertex>\n${GALLOP}`); return; } s.vertexShader = s.vertexShader.replace('#include <common>', VERT_HEAD).replace('#include <color_vertex>', '#include <color_vertex>\nif(is(5.)||is(8.))vColor.rgb*=aT;').replace('#include <begin_vertex>', VERT_BODY); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEye;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vEye*vec3(1.9,.5,.06);'); };
      const m = new THREE.InstancedMesh(g, mat, cap), A = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), T = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); A.setUsage(THREE.DynamicDrawUsage); T.setUsage(THREE.DynamicDrawUsage); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('aA', A); g.setAttribute('aT', T); m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = lod === 0; m.receiveShadow = true; m.name = `crowd:${k}:${lod}`; ctx.scene.add(m); return { m, A, T };
    });
  }
  begin() { for (const s of Object.values(this.sets)) for (const l of s) l.m.count = 0; const c = this.ctx.camera; this.c = c.position; c.getWorldDirection((this.d ??= new THREE.Vector3())); this.drawn = 0; const e = this.ctx.state.night; for (const m of this.mats) m.emissiveIntensity = e * (m.userData.foe ? 0.95 : 0.4); }
  add(kind, x, y, z, yaw, scale, pitch, phase, walk, atk, mode, tint, lift = 0, roll = 0) {
    const dx = x - this.c.x, dy = y + 1 - this.c.y, dz = z - this.c.z, d2 = dx * dx + dy * dy + dz * dz; if (dx * this.d.x + dy * this.d.y + dz * this.d.z < -6 && d2 > 100) return; // پشت سر دوربین
    const l = this.sets[kind][d2 > 484 ? 1 : 0], i = l.m.count; if (i >= this.cap) return; l.m.count++; this.drawn++; const O = this.M; O.position.set(x, y, z); O.rotation.set(pitch, yaw, roll); if (lift) O.translateY(lift); O.scale.setScalar(scale); O.updateMatrix(); l.m.setMatrixAt(i, O.matrix); l.A.setXYZW(i, phase, walk, atk, mode); l.T.setXYZ(i, tint[0], tint[1], tint[2]);
  }
  end() { for (const s of Object.values(this.sets)) for (const { m, A, T } of s) { m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = A.needsUpdate = T.needsUpdate = true; } }
  dispose() { for (const s of Object.values(this.sets)) for (const { m } of s) { m.geometry.dispose(); m.removeFromParent(); } }
}
