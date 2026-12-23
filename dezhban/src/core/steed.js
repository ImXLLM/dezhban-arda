// اسب متحرک: یک مش با پاهایی که در شیدر تاب می‌خورند. gait شدت گام (۰..۱.۶)، phase فاز آن
import * as THREE from 'three';
import { Fig, loft, boxG } from './shapes.js';
import { horse, HX, GALLOP } from './troops.js';
const cache = new Map();
function geometry(coat) {
  if (cache.has(coat)) return cache.get(coat); const f = new Fig(); horse(f); const c = new THREE.Color(coat); for (let i = 0; i < f.c.length; i += 3) if (f.c[i] === 1 && f.c[i + 1] === 1 && f.c[i + 2] === 1) { const y = f.p[i + 1], k = y < 0.42 ? 0.55 : 1; f.c[i] = c.r * k; f.c[i + 1] = c.g * k; f.c[i + 2] = c.b * k; } const g = f.build(); cache.set(coat, g); return g;
}
export const COATS = { gray: 0xb9b4ab, bay: 0x7a4a2a, dark: 0x3a2a20, dun: 0xb08a58 };
export function steed(coat = COATS.bay) {
  const u = { uGait: { value: 0 }, uPh: { value: 0 } }, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float aLimb;uniform float uGait,uPh;
${HX}`).replace('#include <begin_vertex>', `#include <begin_vertex>
${GALLOP}`); }; mat.customProgramCacheKey = () => 'steed';
  const m = new THREE.Mesh(geometry(coat), mat); m.castShadow = m.receiveShadow = true; m.userData.global = true; m.frustumCulled = true; geometry(coat).computeBoundingSphere(); return { mesh: m, u, dispose() { m.removeFromParent(); mat.dispose(); } };
}
let cg = null;
/** ارابهٔ کاروان؛ جلوی ارابه +z */
export function wagon() {
  if (!cg) { const f = new Fig(), w = 0x7a5636, d = 0x54381f, c = 0xcdbb92; f.add(boxG(1.5, 0.1, 2.5), w, 0, [0, 0.82, 0]); for (const s of [1, -1]) { f.add(boxG(0.07, 0.42, 2.5), w, 0, [0.74 * s, 1.06, 0]); f.add(boxG(0.09, 0.09, 2.2), d, 0, [0.42 * s, 0.86, 2.1], [0.03, 0, 0]); for (const z of [-0.8, 0.8]) { f.add(new THREE.TorusGeometry(0.44, 0.045, 5, 16), d, 0, [0.88 * s, 0.46, z], [0, Math.PI / 2, 0]); for (let i = 0; i < 4; i++) f.add(boxG(0.04, 0.84, 0.05), d, 0, [0.88 * s, 0.46, z], [(i * Math.PI) / 4, 0, 0]); f.add(boxG(0.16, 0.1, 0.1), d, 0, [0.84 * s, 0.46, z]); } }
    f.add(boxG(1.5, 0.42, 0.07), w, 0, [0, 1.06, -1.22]); f.add(loft([[0, 1.12, -1.25], [0, 1.24, -0.6], [0, 1.26, 0.1], [0, 1.1, 0.8]], [[0.72, 0.5], [0.74, 0.62], [0.74, 0.62], [0.7, 0.42]], 10), c); f.add(boxG(0.5, 0.4, 0.45), 0x8d6841, 0, [0.3, 1.1, 1]); f.add(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 10), d, 0, [-0.35, 1.2, 1]); cg = f.build(); }
  const m = new THREE.Mesh(cg, (wagon.mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }))); m.castShadow = m.receiveShadow = true; m.userData.global = true; return m;
}
