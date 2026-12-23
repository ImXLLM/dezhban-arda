// دست اول‌شخص، مشترک بین مشعل و ابزارها. مبدأ: جایی که دسته در مشت است.
import * as THREE from 'three';
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o });
let mats, tone = 0xa9795a;
/** رنگ پوست دست، از ساخت قهرمان */
export function handSkin(c) { tone = c; mats?.skin.color.set(c).multiplyScalar(0.86); }
export function part(parent, geo, mat, p = [0, 0, 0], r = [0, 0, 0]) { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); parent.add(m); return m; }
export function makeHand() {
  mats ??= { skin: M(tone), sleeve: M(0x1d3522), leather: M(0x3d2818) }; const g = new THREE.Group(), { skin, sleeve, leather } = mats;
  part(g, new THREE.SphereGeometry(0.036, 12, 9), skin, [0.02, -0.02, 0.022]).scale.set(0.8, 1.15, 0.85);
  for (let i = 0; i < 4; i++) part(g, new THREE.CapsuleGeometry(0.0105, 0.034, 3, 7), skin, [-0.006, 0.016 - i * 0.021, -0.018], [0, 0.35, Math.PI / 2]);
  part(g, new THREE.CapsuleGeometry(0.011, 0.03, 3, 7), skin, [-0.018, 0.028, 0.012], [0.4, 0, 0.7]);
  part(g, new THREE.CylinderGeometry(0.034, 0.045, 0.13, 10), leather, [0.05, -0.105, 0.07], [-0.65, 0, 0.35]);
  part(g, new THREE.CylinderGeometry(0.047, 0.07, 0.3, 10), sleeve, [0.122, -0.245, 0.195], [-0.65, 0, 0.35]);
  return g;
}
