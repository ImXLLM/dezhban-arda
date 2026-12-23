// کاج‌ها، بوته‌ها، صخره‌ها و چمن (چمن فقط دور دوربین رسم می‌شود)
import * as THREE from 'three';
import { rng, TAU, smooth, noise2, clamp, lerp } from '../core/math.js';
import { Fig } from '../core/shapes.js';

function pine(seed) {
  const r = rng(seed), f = new Fig(), H = 7.5 + r() * 2.5, n = 8; f.add(new THREE.CylinderGeometry(0.05, 0.24, H * 0.95, 7).translate(0, H * 0.47, 0), 0x4d3a28);
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = lerp(1.5, H * 0.93, t), R = lerp(2.15, 0.42, Math.pow(t, 0.85)) * (0.88 + r() * 0.24), h = lerp(1.7, 1.15, t), k = 11, p = [], off = r() * 6;
    for (let j = 0; j < k; j++) { const a = off + (j / k) * TAU, b = off + ((j + 1) / k) * TAU, m = (a + b) / 2, q = R * (0.78 + r() * 0.35), d = 0.32 * R, v = (rr, an, yy) => [Math.cos(an) * rr, yy, Math.sin(an) * rr], A = [0, y + h, 0], B = v(R * 0.52, a, y - 0.02), C = v(q, m, y - d), D = v(R * 0.52, b, y - 0.02);
      p.push(...A, ...C, ...B, ...A, ...D, ...C, ...B, ...C, 0, y + 0.1, 0, ...C, ...D, 0, y + 0.1, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); const N = g.attributes.normal, P = g.attributes.position; for (let j = 0; j < N.count; j++) { const v = new THREE.Vector3(P.getX(j), 0.8, P.getZ(j)).normalize().multiplyScalar(0.9).add(new THREE.Vector3(N.getX(j), N.getY(j), N.getZ(j)).multiplyScalar(0.55)).normalize(); N.setXYZ(j, v.x, v.y, v.z); }
    f.add(g, new THREE.Color().setHSL(0.235 + r() * 0.035, 0.3, 0.1 + t * 0.05), 1); }
  return f.build();
}
function bush(seed) { const r = rng(seed), f = new Fig(); for (let i = 0; i < 44; i++) { const a = r() * TAU, t = 0.15 + r() * 0.85, L = 0.35 + r() * 0.4, w = 0.03, d = [Math.cos(a) * Math.sin(t) * L, Math.cos(t) * L, Math.sin(a) * Math.sin(t) * L], s = [-Math.sin(a) * w, 0, Math.cos(a) * w]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-s[0] * 0.4, 0, -s[2] * 0.4, s[0] * 0.4, 0, s[2] * 0.4, d[0] * 0.6 + s[0], d[1] * 0.75, d[2] * 0.6 + s[2], -s[0] * 0.4, 0, -s[2] * 0.4, d[0] * 0.6 + s[0], d[1] * 0.75, d[2] * 0.6 + s[2], d[0] * 1.1, d[1], d[2] * 1.1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([d[0] * 0.6, 0.8, d[2] * 0.6]).flat(), 3)); f.add(g, new THREE.Color().setHSL(0.17 + r() * 0.08, 0.32, 0.17 + r() * 0.09), 1); } return f.build(); }
function boulder(seed) { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, o = seed * 13.7, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.82 + noise2(v.x * 1.3 + o, v.y * 1.3 + v.z * 1.7 + o) * 0.34 + noise2(v.x * 3 + o, v.z * 3 - v.y * 2.4) * 0.12; v.multiplyScalar(k); v.y = Math.max(v.y * 0.78, -0.45); for (const [a, b, c, d] of [[0.8, 0.5, 0.33, 0.62], [-0.6, 0.62, 0.5, 0.6], [0.1, 0.35, -0.93, 0.66]]) { const q = v.x * a + v.y * b + v.z * c - d; if (q > 0) v.addScaledVector(new THREE.Vector3(a, b, c), -q * 0.85); } p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const c = new Float32Array(p.count * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 2.6 + p.getY(i), p.getZ(i) * 2.6 + p.getY(i) * 1.4); return g; }

export default {
  id: 'vegetation', label: 'رویاندن جنگل و چمن',
  ready(ctx) {
    const { world: W, layout: L, quality, scene } = ctx, r = rng(404), root = (this.root = new THREE.Group()), O = new THREE.Object3D(); scene.add(root);
    const wind = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
    wind.onBeforeCompile = (s) => { s.uniforms.uTime = ctx.uniforms.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLimb;uniform float uTime;varying float vLimb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.23;float wk=aLimb*position.y*.012;transformed.x+=sin(uTime*1.3+ph+position.y*.4)*wk;vLimb=aLimb*step(.72,position.y);transformed.z+=cos(uTime*1.1+ph+position.x)*wk;');
      // شاخه‌های چسبیده به دوربین محو می‌شوند تا جلوی دید را نگیرند
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLimb;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vLimb>.5&&smoothstep(2.3,3.8,length(vViewPosition))<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))+.001)discard;'); };
    const place = (list, geos, mat, cast = true) => { // تقسیم به خانه‌های ۱۱۵ متری برای حذف خارج از دید
      const cells = new Map(); for (const it of list) { const k = `${it.v}|${Math.floor(it.x / 115)}|${Math.floor(it.z / 115)}`; cells.has(k) ? cells.get(k).push(it) : cells.set(k, [it]); }
      for (const [k, a] of cells) { const m = new THREE.InstancedMesh(geos[+k.split('|')[0]], mat, a.length); a.forEach((it, i) => { if (it.node) it.node.parts = [{ mesh: m, i }]; O.position.set(it.x, it.y, it.z); O.rotation.set(it.tx || 0, it.a, it.tz || 0); O.scale.set(it.s, it.s * (it.sy || 1), it.s * (it.sz || 1)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, new THREE.Color(it.c, it.c * (it.g || 1), it.c)); }); m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); root.add(m); } };
    // کاج
    const trees = [], maxT = Math.round(520 * quality.trees);
    for (let i = 0; i < 9000 && trees.length < maxT; i++) { const x = (r() - 0.5) * 380, z = -205 + r() * 425, h = W.heightAt(x, z), inTown = z < L.wallZ(x) && h < 14, edge = Math.min(x - L.cliffs.left(z), L.cliffs.right(z) - x);
      if (h > 74 || W.slopeAt(x, z, 1.2) > 0.72 || !L.isFree(x, z, 1)) continue; const dens = noise2(x * 0.025, z * 0.025) * 0.5 + 0.5, want = h > 14 ? 0.75 * dens : inTown ? 0.12 : edge < 34 ? smooth(0.35, 0.7, dens) * 0.8 : 0.003; if (r() > want) continue;
      if (trees.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < 6)) continue; const s = 0.7 + r() * 0.85; trees.push({ x, y: h - 0.2, z, s, sy: 0.9 + r() * 0.35, a: r() * TAU, v: (r() * 3) | 0, c: 0.8 + r() * 0.5, g: 0.95 + r() * 0.12 });
      const collider = ctx.collision.addCylinder({ x, z, r: 0.3 * s, y0: h - 1, y1: h + 6 * s }); trees[trees.length - 1].node = W.addResource({ type: 'tree', x, y: h, z, s, amount: Math.round(10 * s), source: 'vegetation', collider }); }
    place(trees, [pine(1), pine(2), pine(3)], wind);
    // صخره
    const rocks = []; for (let i = 0; i < 6000 && rocks.length < 330; i++) { const x = (r() - 0.5) * 330, z = -138 + r() * 355, edge = Math.min(x - L.cliffs.left(z), L.cliffs.right(z) - x), h = W.heightAt(x, z); if (edge < -8 || h > 13 || !L.isFree(x, z, 0.5)) continue; if (r() > (edge < 16 ? 0.7 : 0.035)) continue; const s = 0.3 + Math.pow(r(), 3) * (edge < 16 ? 3.2 : 1.6); rocks.push({ x, y: h + s * 0.1, z, s, sy: 0.7 + r() * 0.6, sz: 0.75 + r() * 0.5, a: r() * TAU, tx: (r() - 0.5) * 0.5, tz: (r() - 0.5) * 0.5, v: (r() * 3) | 0, c: 0.85 + r() * 0.35 }); if (s > 0.6) { const collider = ctx.collision.addCylinder({ x, z, r: s * 0.78, y0: h - 1, y1: h + s * 0.62 }); rocks[rocks.length - 1].node = W.addResource({ type: 'stone', x, y: h, z, s, amount: Math.round(4 + s * 9), source: 'vegetation', collider }); } }
    place(rocks, [boulder(1), boulder(2), boulder(3)], ctx.materials.rock);
    // بوته
    const bushes = []; for (let i = 0; i < 5000 && bushes.length < 420; i++) { const x = (r() - 0.5) * 300, z = -130 + r() * 345, h = W.heightAt(x, z); if (h > 40 || W.slopeAt(x, z) > 0.8 || !L.isFree(x, z, -0.5) || noise2(x * 0.05 + 7, z * 0.05) < 0) continue; bushes.push({ x, y: h - 0.05, z, s: 0.6 + r() * 1.1, a: r() * TAU, v: (r() * 2) | 0, c: 0.9 + r() * 0.5 }); }
    place(bushes, [bush(1), bush(2)], wind, false);
    if (ctx.services.terrain) this._grass(ctx);
  },
  _grass(ctx) {
    const { h, surf, N, W: n, C, S } = ctx.services.terrain, W = ctx.world, half = THREE.DataUtils.toHalfFloat, data = new Uint16Array(n * n * 4), R = (this.R = 46);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = i * C - S / 2, z = j * C - S / 2, sl = Math.hypot(h[j * n + Math.min(i + 1, N)] - h[j * n + Math.max(i - 1, 0)], h[Math.min(j + 1, N) * n + i] - h[Math.max(j - 1, 0) * n + i]) / (2 * C);
      const d = clamp(1 - surf[k * 3] * 1.35) * (1 - surf[k * 3 + 1] * 1.3) * (1 - smooth(0.4, 0.75, sl)) * (ctx.collision.occupied(x, z, 0.5, h[k] - 0.2, h[k] + 2.5) ? 0 : 1) * smooth(-0.55, 0.15, noise2(x * 0.06, z * 0.06)); data[k * 4] = half(h[k]); data[k * 4 + 1] = half(Math.max(0, d)); data[k * 4 + 3] = half(1); }
    const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.HalfFloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const r = rng(9), p = [], t = [], ix = []; for (let b = 0; b < 8; b++) { const a = r() * TAU, ox = (r() - 0.5) * 0.7, oz = (r() - 0.5) * 0.7, w = 0.013 + r() * 0.011, H = 0.2 + r() * 0.3, l = 0.08 + r() * 0.2, c = Math.cos(a), s = Math.sin(a), e = p.length / 3; p.push(ox - c * w, 0, oz - s * w, ox + c * w, 0, oz + s * w, ox + c * w * 0.7 - s * l * 0.35, H * 0.55, oz + s * w * 0.7 + c * l * 0.35, ox - c * w * 0.7 - s * l * 0.35, H * 0.55, oz - s * w * 0.7 + c * l * 0.35, ox - s * l, H, oz + c * l); t.push(0, 0, 0.55, 0.55, 1); ix.push(e, e + 1, e + 2, e, e + 2, e + 3, e + 3, e + 2, e + 4); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(t, 1)); g.setIndex(ix);
    const max = 48000, o = new Float32Array(max * 4); for (let i = 0; i < max * 4; i++) o[i] = r(); g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = ctx.quality.grass;
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 }), u = (this.gu = { uCam: { value: new THREE.Vector3() } });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u, { uTime: ctx.uniforms.uTime, tH: { value: tex } }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aT;attribute vec4 aO;uniform vec3 uCam;uniform float uTime;uniform sampler2D tH;varying vec3 vG;`)
      .replace('#include <begin_vertex>', `const float D=${(2 * R).toFixed(1)}; vec2 q=mod(aO.xy*D-uCam.xz,D)-D*.5; vec2 wp=uCam.xz+q; float an=aO.z*6.283,ca=cos(an),sa=sin(an);
        vec4 hh=texture2D(tH,(wp+${(S / 2).toFixed(1)})/${C.toFixed(6)}/${n.toFixed(1)}+.5/${n.toFixed(1)}); float ds=length(q)/${R.toFixed(1)}; float k=step(aO.w*.85+.05,hh.g)*(1.-smoothstep(.72,1.,ds))*(.65+aO.z*.75);
        vec3 b=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca)*k; b.xz*=1.+ds*1.1; float wv=sin(uTime*1.9+wp.x*.22+wp.y*.17)+.5*sin(uTime*3.7+wp.x*.9); b.x+=wv*.075*aT*aT*k; b.z+=wv*.04*aT*aT*k;
        vec3 transformed=vec3(wp.x,hh.r-.03,wp.y)+b; float mm=fract(aO.w*7.3); vG=mix(vec3(.13,.13,.045),mix(vec3(.36,.30,.12),vec3(.2,.235,.08),mm),aT*.9+.05);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <color_fragment>', 'diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); };
    this.grass = new THREE.Mesh(g, m); this.grass.frustumCulled = false; this.grass.receiveShadow = true; this.root.add(this.grass); ctx.events.on('quality', (q) => { g.instanceCount = q.grass; });
  },
  update(dt, ctx) { this.gu?.uCam.value.copy(ctx.camera.position); },
  dispose() { this.root.removeFromParent(); },
};
