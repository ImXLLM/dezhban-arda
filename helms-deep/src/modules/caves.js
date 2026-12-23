// غارهای درخشان: سردر، استالاکتیت‌ها، ستون‌ها و کریستال‌ها (گرهٔ منابع)
import * as THREE from 'three';
import { Builder } from '../core/Builder.js';
import { rng, TAU } from '../core/math.js';
import { patchWorld } from '../core/materials.js';
export default {
  id: 'caves', label: 'کندن غارهای درخشان',
  init(ctx) {
    const { cave, stream } = ctx.layout, W = ctx.world, b = (this.b = new Builder(ctx, 'caves', 71)), r = rng(71), T = ctx.services.terrain;
    const g0 = W.heightAt(cave.x, cave.mouthZ);
    b.arch({ x: cave.x, z: cave.mouthZ + 1, y: g0, yBase: g0 - 2, w: 17, h: 12, d: 2.6, open: 6.4, rise: 7.4 });
    for (const s of [1, -1]) { b.box({ x: cave.x + s * 4.6, z: cave.mouthZ + 2.7, y: g0 - 1, w: 1.7, h: 9.6, d: 1.5, top: [0.8, 0.8] }); b.box({ x: cave.x + s * 4.6, z: cave.mouthZ + 2.7, y: g0 + 8.6, w: 1.9, h: 0.5, d: 1.8, solid: false }); b.box({ x: cave.x + s * 7.6, z: cave.mouthZ + 2.2, y: g0 - 1, w: 1.9, h: 13.5, d: 2.4, top: [0.75, 0.7] }); W.addFire({ x: cave.x + s * 3.7, y: g0 + 3.4, z: cave.mouthZ + 3, size: 0.8, bracket: true }); }
    b.box({ x: cave.x, z: cave.mouthZ + 1, y: g0 + 11.8, w: 18, h: 0.8, d: 3.6, solid: false }); b.gable({ x: cave.x, z: cave.mouthZ + 1, y: g0 + 12.6, w: 11, d: 2.6, h: 2.8, mat: 'stone', endMat: 'stone', over: 0.3, thick: 0.3 });
    const field = T?.model.caveField ?? (() => 1), ceil = T?.model.caveCeil ?? (() => 20), cone = (x, y, z, rad, h, seg = 7) => { const g = new THREE.CylinderGeometry(h < 0 ? rad : rad * 0.06, h < 0 ? rad * 0.06 : rad, Math.abs(h), seg, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (r() - 0.5) * 0.18; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } b.geo('rock', g, new THREE.Matrix4().makeTranslation(x, y + h / 2, z), b.tone(0.8, 0.3)); };
    const spots = []; let guard = 0;
    while (spots.length < 78 && guard++ < 3000) { const x = -36 + r() * 62, z = -200 + r() * 44; const f = field(x, z); if (f > 0.9 || (f < 0.45 && r() < 0.7) || (Math.abs(x + 5) < 3.4 && z > -172)) continue; if (spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 2.2)) continue; spots.push([x, z]); }
    spots.forEach(([x, z], i) => { const y = W.heightAt(x, z), c = ceil(x, z); if (i % 11 === 3 && c - y < 24) { const m = (y + c) / 2; cone(x, y - 0.5, z, 1.3, m - y + 1.2, 9); cone(x, c + 0.8, z, 1.5, -(c - m + 1.4), 9); b.solid(ctx.collision.addCylinder({ x, z, r: 1, y0: y - 1, y1: c })); } else { cone(x, c + 0.6, z, 0.3 + r() * 0.6, -(1.5 + r() * 4.5)); if (i % 2) { const h = 0.8 + r() * 2.6; cone(x + 0.4, y - 0.3, z, 0.3 + r() * 0.4, h); if (h > 1.2) b.solid(ctx.collision.addCylinder({ x: x + 0.4, z, r: 0.4, y0: y - 1, y1: y + h * 0.7 })); } } });
    b.commit();
    // خوشه‌های کریستال
    const geo = new THREE.CylinderGeometry(0.16, 0.2, 1, 6, 1).toNonIndexed(), tip = new THREE.ConeGeometry(0.16, 0.34, 6).toNonIndexed().translate(0, 0.67, 0), pos = new Float32Array([...geo.attributes.position.array, ...tip.attributes.position.array]);
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.translate(0, 0.45, 0); cg.computeVertexNormals();
    const nodes = []; const colors = [0x6fd6ff, 0x9a8cff, 0x7dffd0, 0xffb7e0], M = [], O = new THREE.Object3D(); let lights = 0;
    for (let i = 0, n = 0; n < 34 && i < 2000; i++) { const x = -37 + r() * 64, z = -201 + r() * 43, f = field(x, z); if (f < 0.68 || f > 0.93 || W.slopeAt(x, z) > 1.3) continue; const y = W.heightAt(x, z), col = colors[(r() * 4) | 0], k = 4 + ((r() * 5) | 0), big = 0.7 + r() * 1.5; n++; const first = M.length;
      for (let j = 0; j < k; j++) { const a = r() * TAU, t = 0.15 + r() * 0.6, s = big * (0.5 + r() * 0.8); O.position.set(x + Math.cos(a) * 0.3 * big, y - 0.15, z + Math.sin(a) * 0.3 * big); O.rotation.set(Math.sin(a) * t, r() * 3, -Math.cos(a) * t, 'XZY'); O.scale.set(s, s * (1 + r()), s); O.updateMatrix(); M.push([O.matrix.clone(), col]); }
      const node = W.addResource({ type: 'crystal', x, y, z, s: big, amount: Math.round(6 + big * 4), source: 'caves', first, n: M.length - first }); nodes.push(node); if (n % 2 === 0 && lights++ < 14) node.fire = W.addFire({ x, y: y + 1.4, z, color: col, flame: false, power: 4.5 }); }
    const mat = patchWorld(new THREE.MeshStandardMaterial({ roughness: 0.12, metalness: 0.05, flatShading: true, emissive: 0xffffff, emissiveIntensity: 1 }), { key: 'crystal', fragColor: '', lightsFrag: 'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.6); reflectedLight.directDiffuse=min(reflectedLight.directDiffuse,diffuseColor.rgb*.45); reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.5)); totalEmissiveRadiance=diffuseColor.rgb*(.22+fr*.9);' });
    this.cry = new THREE.InstancedMesh(cg, mat, M.length); M.forEach(([m, c], i) => { this.cry.setMatrixAt(i, m); this.cry.setColorAt(i, new THREE.Color(c)); }); ctx.scene.add(this.cry); for (const q of nodes) q.parts = Array.from({ length: q.n }, (_, i) => ({ mesh: this.cry, i: q.first + i }));
  },
  dispose() { this.b.dispose(); this.cry.removeFromParent(); },
};
