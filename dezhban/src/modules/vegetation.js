// کاج‌ها، بوته‌ها، صخره‌ها و چمن (چمن فقط دور دوربین رسم می‌شود)
import * as THREE from 'three';
import { rng, TAU, smooth, noise2, clamp, lerp } from '../core/math.js';
import { foliageMaterial, pineTree, shrub } from '../core/foliage.js';

export const pine = pineTree, bush = shrub;
export function boulder(seed) { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, o = seed * 13.7, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.82 + noise2(v.x * 1.3 + o, v.y * 1.3 + v.z * 1.7 + o) * 0.34 + noise2(v.x * 3 + o, v.z * 3 - v.y * 2.4) * 0.12; v.multiplyScalar(k); v.y = Math.max(v.y * 0.78, -0.45); for (const [a, b, c, d] of [[0.8, 0.5, 0.33, 0.62], [-0.6, 0.62, 0.5, 0.6], [0.1, 0.35, -0.93, 0.66]]) { const q = v.x * a + v.y * b + v.z * c - d; if (q > 0) v.addScaledVector(new THREE.Vector3(a, b, c), -q * 0.85); } p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const c = new Float32Array(p.count * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 2.6 + p.getY(i), p.getZ(i) * 2.6 + p.getY(i) * 1.4); return g; }

export default {
  id: 'vegetation', label: 'رویاندن جنگل و چمن',
  ready(ctx) {
    for (const e of ['place:ready', 'place:free', 'realm:set']) ctx.events.on(e, () => { if (this.win) this.win.stale = (this.win.stale || 0) + 1; });
    const { world: W, layout: L, quality, scene } = ctx, r = rng(404), root = (this.root = new THREE.Group()), O = new THREE.Object3D(); scene.add(root);
    const wind = (ctx.services.windMat = foliageMaterial(ctx));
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
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 }), u = (this.gu = { uCam: { value: new THREE.Vector3() }, tH: { value: tex }, uWin: { value: new THREE.Vector4(-S / 2 - C / 2, -S / 2 - C / 2, C * n) } }); this.homeWin = { tex, win: u.uWin.value.clone(), half: S / 2 - R - 6 };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u, { uTime: ctx.uniforms.uTime }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aT;attribute vec4 aO;uniform vec3 uCam;uniform float uTime;uniform sampler2D tH;uniform vec4 uWin;varying vec3 vG;`)
      .replace('#include <begin_vertex>', `const float D=${(2 * R).toFixed(1)}; vec2 q=mod(aO.xy*D-uCam.xz,D)-D*.5; vec2 wp=uCam.xz+q; float an=aO.z*6.283,ca=cos(an),sa=sin(an);
        vec4 hh=texture2D(tH,(wp-uWin.xy)/uWin.z); float ds=length(q)/${R.toFixed(1)}; float k=step(aO.w*.85+.05,hh.g)*(1.-smoothstep(.72,1.,ds))*(.65+aO.z*.75);
        vec3 b=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca)*k; b.xz*=1.+ds*1.1; float wv=sin(uTime*1.9+wp.x*.22+wp.y*.17)+.5*sin(uTime*3.7+wp.x*.9); b.x+=wv*.075*aT*aT*k; b.z+=wv*.04*aT*aT*k;
        vec3 transformed=vec3(wp.x,hh.r-.03,wp.y)+b; float mm=fract(aO.w*7.3); vG=mix(vec3(.075,.095,.03),mix(vec3(.31,.28,.115),vec3(.165,.215,.07),mm),aT*.9+.05); vG=mix(vG,vG*vec3(1.75,1.35,.95),hh.b); if(mm>.965&&aT>.9) vG=mix(vec3(.75,.7,.62),vec3(.72,.5,.12),step(.985,mm));`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <color_fragment>', 'diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*pow(max(dot(-geometryViewDir,directionalLights[0].direction),0.),3.)*.16;\n#endif'); };
    this.grass = new THREE.Mesh(g, m); this.grass.frustumCulled = false; this.grass.receiveShadow = true; this.grass.userData.global = true; ctx.scene.add(this.grass); ctx.events.on('quality', (q) => { g.instanceCount = q.grass; });
  },
  /** بیرون از ناحیهٔ دژ: نقشهٔ ارتفاع و تراکم چمن، تکه‌تکه دور دوربین ساخته و بعد یک‌جا عوض می‌شود */
  _window(ctx) {
    const G = ctx.services.ground, u = this.gu, c = ctx.camera.position, M = this.homeWin; if (!G || !u) return; if (Math.max(Math.abs(c.x), Math.abs(c.z)) < M.half) { if (u.tH.value !== M.tex) { u.tH.value = M.tex; u.uWin.value.copy(M.win); } return; }
    const n = 144, st = 1.1, half = THREE.DataUtils.toHalfFloat, w = (this.win ??= { bufs: [0, 1].map(() => { const t = new THREE.DataTexture(new Uint16Array(n * n * 4), n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; return t; }), cur: 0, at: null, job: null });
    if (!w.job && (!w.at || Math.abs(c.x - w.at.x) > 20 || Math.abs(c.z - w.at.z) > 20 || u.tH.value === M.tex || w.stale)) { const v = ctx.player || { vx: 0, vz: 0 }; w.job = { j: 0, full: w.stale || 0, x: Math.round((c.x + v.vx * 0.8) / st) * st - (n * st) / 2, z: Math.round((c.z + v.vz * 0.8) / st) * st - (n * st) / 2, first: !w.at || Math.hypot(c.x - w.at.x, c.z - w.at.z) > 60 || u.tH.value === M.tex }; }
    const J = w.job; if (!J) return; const t = w.bufs[1 - w.cur], D = t.image.data, W = ctx.world, K = ctx.collision, s = [0, 0, 0, 0, 0]; /* خانه‌هایی که در پنجرهٔ قبلی بوده‌اند کپی می‌شوند، فقط لبهٔ تازه حساب می‌شود */ const t0 = performance.now(), old = !J.first && !J.full && w.org ? w.bufs[w.cur].image.data : null, di = old ? Math.round((J.x - w.org[0]) / st) : 0, dj = old ? Math.round((J.z - w.org[1]) / st) : 0; for (; J.j < n && (J.first || performance.now() - t0 < 1.6); J.j++) for (let i = 0; i < n; i++) { if (old && i + di >= 0 && i + di < n && J.j + dj >= 0 && J.j + dj < n) { const a = ((J.j + dj) * n + i + di) * 4, b = (J.j * n + i) * 4; D[b] = old[a]; D[b + 1] = old[a + 1]; D[b + 2] = old[a + 2]; D[b + 3] = old[a + 3]; continue; } const x = J.x + i * st, z = J.z + J.j * st, h = W.heightAt(x, z), k = (J.j * n + i) * 4; G.surfAt(x, z, s); const sl = Math.hypot(W.heightAt(x + 1.2, z) - h, W.heightAt(x, z + 1.2) - h) / 1.2;
      D[k] = half(h); D[k + 1] = half(Math.max(0, clamp(1 - s[0] * 1.35) * (1 - s[1] * 1.3) * (1 - smooth(0.4, 0.75, sl)) * (1 - s[2] * 0.93) * (1 - s[3]) * (1 - s[4]) * smooth(-0.55, 0.15, noise2(x * 0.06, z * 0.06)) * (h < W.sea + 0.25 || K.occupied(x, z, 0.4, h - 0.2, h + 2.5) ? 0 : 1))); D[k + 2] = half(clamp(s[2] * 2.2)); D[k + 3] = half(1); }
    if (J.j >= n) { t.needsUpdate = true; u.tH.value = t; u.uWin.value.set(J.x - st / 2, J.z - st / 2, n * st, 0); w.cur = 1 - w.cur; w.org = [J.x, J.z]; if (J.full && w.stale === J.full) w.stale = 0; w.at = { x: J.x + (n * st) / 2, z: J.z + (n * st) / 2 }; w.job = null; }
  },
  update(dt, ctx) { this.gu?.uCam.value.copy(ctx.camera.position); this._window(ctx); },
  dispose() { this.root.removeFromParent(); this.grass?.removeFromParent(); },
};
