// زمین پیوستهٔ سرزمین: کاشی‌ها در چند سطح جزئیات، نزدیک بازیکن ساخته و دور از او آزاد می‌شوند.
// کاشی درشت تا آماده شدن هر چهار کاشی ریزش روی صحنه می‌ماند، پس هیچ‌وقت سوراخی دیده نمی‌شود.
import * as THREE from 'three';
import { clamp, lerp } from '../core/math.js';
import { Realm } from '../core/realm.js';
import { createHeightModel } from '../core/homeland.js';
import { Builder } from '../core/Builder.js';
import { terrainMaterial } from './terrain.js';
import { waterMaterial } from './stream.js';
import { loadRealm } from '../core/realmStore.js';
const Q = 64, W1 = Q + 3, V1 = Q + 1, S0 = 128, TOP = 4, now = () => performance.now();
const AIR = { desert: ['#e8c68e', 0.5, 1.15], ash: ['#5a3527', 0.72, 1.9], snow: ['#dfe8f0', 0.55, 1.35], marsh: ['#a9b39a', 0.5, 2.1], forest: ['#a3b79f', 0.3, 1.25], coast: ['#c8dbe0', 0.25, 1], steppe: ['#dcc99a', 0.25, 0.95], rocky: ['#b9b4aa', 0.2, 1] };
export default {
  id: 'ground', label: 'گستردن سرزمین',
  init(ctx) {
    this.ctx = ctx; const W = ctx.world; this.homeH = W._height; this.model = ctx.services.terrain?.model || createHeightModel(ctx.layout); this.mat = ctx.services.terrain ? null : terrainMaterial(ctx); ctx.services.ground = this;
    this.tiles = new Map(); this.buildR = 2800; this.root = new THREE.Group(); this.root.name = 'ground'; this.root.userData.global = true; ctx.scene.add(this.root); this._index();
    this.stats = { built: 0, freed: 0, ms: 0, worst: 0 }; this.setRealm(new Realm(loadRealm(), this.model.height));
    const E = this.realm.data.home.half; W.setHeightProvider((x, z) => { if (x >= -E && x <= E && z >= -E && z <= E) return this.homeH(x, z); return this._at(x, z); });
    const inner = W.regionAt.bind(W); W.regionAt = (x, y, z) => { if (this.realm.inHome(x, z)) return inner(x, y, z); const p = this.realm.placeAt(x, z); return p || this.realm.regionAt(x, z); };
    this._skirt(ctx); ctx.state.air = { c: new THREE.Color(0xffffff), k: 0, d: 1 };
    this.prime(ctx.layout.spawn.x, ctx.layout.spawn.z, 420);
    ctx.events.on('player:teleport', (q) => { if (!this.realm.inHome(q.x, q.z, -40)) this.prime(q.x, q.z, 190); });
    ctx.events.on('world:ready', () => this._homeSet(ctx));
  },
  /** جابه‌جا کردن کل سرزمین (ویرایشگر): کاشی‌ها از نو ساخته می‌شوند */
  setRealm(R) {
    const ctx = this.ctx, W = ctx.world; this.realm = R; W.sea = R.sea; W.bound = R.half - 60; ctx.services.realmMap = R; for (const n of this.nodes || []) this._free(n, true); this.tiles.clear(); this.job = null; this.nodes = []; const S = S0 << TOP, k = Math.ceil(R.data.size / S); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) this.nodes.push(this._node(TOP, -R.half + i * S, -R.half + j * S));
    this._water(ctx); ctx.events.emit('realm:set', R);
  },
  _node(lvl, x, z) { return { lvl, x, z, size: S0 << lvl, mesh: null, kids: null, ready: false, H: null, S: null }; },
  _index() { const ix = (this.ix = []); for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const a = j * V1 + i, b = a + 1, c = a + V1; ix.push(a, c, b, b, c, c + 1); } },
  // ---- ارتفاع از روی همان مثلث‌هایی که دیده می‌شوند
  _tile(x, z) { const h = this.realm.half, t = this.last; if (t && x >= t.x && x < t.x + S0 && z >= t.z && z < t.z + S0) return t; const n = this.tiles.get(Math.floor((x + h) / S0) * 4096 + Math.floor((z + h) / S0)); if (n) this.last = n; return n; },
  _at(x, z) { const n = this._tile(x, z); if (!n?.H) return this.realm.height(x, z); const s = S0 / Q, fx = (x - n.x) / s, fz = (z - n.z) / s, i = Math.min(Q - 1, fx | 0), j = Math.min(Q - 1, fz | 0), u = fx - i, v = fz - j, H = n.H, o = (j + 1) * W1 + i + 1, a = H[o], b = H[o + 1], c = H[o + W1], d = H[o + W1 + 1]; return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); },
  surfAt(x, z, out) { const E = this.realm.data.home.half; if (Math.abs(x) < E && Math.abs(z) < E) { const T = this.ctx.services.terrain; out.fill(0); if (T) { const i = clamp(Math.round((x + T.S / 2) / T.C), 0, T.N), j = clamp(Math.round((z + T.S / 2) / T.C), 0, T.N), k = (j * T.W + i) * 3; out[0] = T.surf[k]; out[1] = T.surf[k + 1]; } return out; } const n = this._tile(x, z); if (!n?.S) return this.realm.surf(x, z, this._at(x, z), out); const s = S0 / Q, k = (Math.round((z - n.z) / s) * V1 + Math.round((x - n.x) / s)) * 5; for (let q = 0; q < 5; q++) out[q] = n.S[k + q]; return out; },
  // ---- ساخت یک کاشی، ردیف به ردیف تا فریم نیفتد
  *_build(n) {
    const R = this.realm, st = n.size / Q, H = new Float32Array(W1 * W1), S = new Float32Array(V1 * V1 * 5), E = R.data.home.half, o = [0, 0, 0, 0, 0];
    for (let j = 0; j < W1; j++) { for (let i = 0; i < W1; i++) H[j * W1 + i] = R.height(n.x + (i - 1) * st, n.z + (j - 1) * st); yield; }
    for (let j = 0; j < V1; j++) { for (let i = 0; i < V1; i++) { R.surf(n.x + i * st, n.z + j * st, H[(j + 1) * W1 + i + 1], o); S.set(o, (j * V1 + i) * 5); } yield; }
    const near = n.x < E && n.x + n.size > -E && n.z < E && n.z + n.size > -E, sk = V1 * 4, N = V1 * V1 + sk, P = new Float32Array(N * 3), No = new Float32Array(N * 3), A = new Float32Array(N * 3), B = new Float32Array(N * 3); let ix = this.ix;
    for (let j = 0; j < V1; j++) for (let i = 0; i < V1; i++) { const k = j * V1 + i, h = (j + 1) * W1 + i + 1; let x = n.x + i * st, z = n.z + j * st, y = H[h];
      if (near) { const ax = Math.abs(x), az = Math.abs(z), m = Math.max(ax, az); if (m < E && m > E - st) { if (ax > E - st) x = Math.sign(x) * E; if (az > E - st) z = Math.sign(z) * E; y = R.height(x, z); } }
      const nx = H[h - 1] - H[h + 1], nz = H[h - W1] - H[h + W1], l = Math.hypot(nx, 2 * st, nz); P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; No[k * 3] = nx / l; No[k * 3 + 1] = (2 * st) / l; No[k * 3 + 2] = nz / l; const s = k * 5; A[k * 3] = S[s]; A[k * 3 + 1] = S[s + 1]; A[k * 3 + 2] = 1; B[k * 3] = S[s + 2]; B[k * 3 + 1] = S[s + 3]; B[k * 3 + 2] = S[s + 4]; }
    const inn = (k) => Math.abs(P[k * 3]) <= E && Math.abs(P[k * 3 + 2]) <= E; if (near) { const f = []; for (let t = 0; t < ix.length; t += 3) if (!(inn(ix[t]) && inn(ix[t + 1]) && inn(ix[t + 2]))) f.push(ix[t], ix[t + 1], ix[t + 2]); ix = f; }
    // دامن لبه‌ها: درز بین دو سطح جزئیات پیدا نیست
    const sx = [], drop = st * 1.6 + 1; let v = V1 * V1; const edge = (f, flip) => { for (let i = 0; i < V1; i++) { const k = f(i); P[v * 3] = P[k * 3]; P[v * 3 + 1] = P[k * 3 + 1] - drop; P[v * 3 + 2] = P[k * 3 + 2]; for (const T of [No, A, B]) for (let q = 0; q < 3; q++) T[v * 3 + q] = T[k * 3 + q]; if (i < Q && !(near && inn(k) && inn(f(i + 1)))) flip ? sx.push(k, f(i + 1), v, f(i + 1), v + 1, v) : sx.push(k, v, f(i + 1), f(i + 1), v, v + 1); v++; } };
    edge((i) => i, true); edge((i) => Q * V1 + i, false); edge((i) => i * V1, false); edge((i) => i * V1 + Q, true); yield;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(No, 3)); g.setAttribute('aSurf', new THREE.BufferAttribute(A, 3)); g.setAttribute('aBio', new THREE.BufferAttribute(B, 3)); g.setIndex(ix === this.ix ? [...ix, ...sx] : ix.concat(sx)); g.computeBoundingSphere();
    if (g.index.count) { const m = (n.mesh = new THREE.Mesh(g, this.mat || this.ctx.services.terrain && this._shared())); m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = n.lvl === 0; m.visible = false; m.name = `t${n.lvl}`; this.root.add(m); }
    if (n.lvl === 0) { n.H = H; n.S = S; this.tiles.set(Math.floor((n.x + R.half) / S0) * 4096 + Math.floor((n.z + R.half) / S0), n); } n.ready = true; this.stats.built++;
  },
  _shared() { return (this.mat = terrainMaterial(this.ctx)); },
  _free(n, deep) { if (n.kids && deep) n.kids.forEach((k) => this._free(k, true)); if (n.mesh) { n.mesh.geometry.dispose(); n.mesh.removeFromParent(); n.mesh = null; this.stats.freed++; } if (n.H) { this.tiles.delete(Math.floor((n.x + this.realm.half) / S0) * 4096 + Math.floor((n.z + this.realm.half) / S0)); if (this.last === n) this.last = null; n.H = n.S = null; } n.ready = false; if (this.job?.n === n) this.job = null; },
  _dist(n, x, z) { return Math.hypot(Math.max(n.x - x, 0, x - n.x - n.size), Math.max(n.z - z, 0, z - n.z - n.size)); },
  /** چه کاشی‌هایی لازم است: دوربین و جایی که چند ثانیهٔ دیگر آن‌جاست */
  _select(n, f, eye, want, show) {
    const d = Math.min(this._dist(n, eye.x, eye.z), this._dist(n, eye.px, eye.pz) + 24); if (d > this.buildR) return n.ready; // افق: دورتر از ۲۸۰۰m فقط داده می‌ماند، مش نه
    const E = this.realm.data.home.half, inside = n.x >= -E && n.z >= -E && n.x + n.size <= E && n.z + n.size <= E; if (inside && !n.ready) { n.ready = true; } if (!n.ready) want.push([n, d - n.lvl * 5000]);
    if (n.lvl > 0 && !inside && d < n.size * f * (n.kids ? 1.18 : 1)) { n.kids ??= [0, 1, 2, 3].map((q) => this._node(n.lvl - 1, n.x + (q & 1) * n.size / 2, n.z + (q >> 1) * n.size / 2)); const sub = []; let ok = true; for (const k of n.kids) ok = this._select(k, f, eye, want, sub) && ok; if (ok) { show.push(...sub); return true; } }
    else if (n.kids) { n.kids.forEach((k) => this._free(k, true)); n.kids = null; } if (n.mesh) show.push(n); return n.ready;
  },
  _pass(eye) { const f = this.ctx.quality.name === 'low' ? 0.8 : 1.1, want = [], show = []; for (const n of this.nodes) { if (n.kids && this._dist(n, eye.x, eye.z) > this.buildR + 200) { n.kids.forEach((k) => this._free(k, true)); n.kids = null; } this._select(n, f, eye, want, show); } const s = new Set(show); this.root.children.forEach((m) => (m.visible = false)); for (const n of s) if (n.mesh) n.mesh.visible = true; want.sort((a, b) => a[1] - b[1]); this.want = want; return want; },
  _run(n) { this.job = { n, it: this._build(n) }; },
  /** ساخت بی‌وقفه تا شعاع r (شروع بازی و سفر سریع) */
  prime(x, z, r = 300) { const eye = { x, z, px: x, pz: z }; for (let g = 0; g < 12; g++) { const l = this._pass(eye).filter(([n]) => this._dist(n, x, z) < r); if (!l.length) break; for (const [n] of l) { if (this.job?.n !== n) this._run(n); while (!this.job.it.next().done); this.job = null; } } this._pass(eye); },
  update(dt, ctx) {
    const c = ctx.camera.position, p = ctx.player, v = p && !ctx.state.cine ? p : { vx: 0, vz: 0 }; this.t = (this.t || 0) - dt; if (this.t <= 0) { this.t = 0.2; this._pass({ x: c.x, z: c.z, px: c.x + v.vx * 6, pz: c.z + v.vz * 6 }); this._far(ctx, c); this._air(ctx, c); this.sea.position.set(Math.round(c.x / 40) * 40, this.realm.sea, Math.round(c.z / 40) * 40); }
    const t0 = now(), lim = ctx.state.paused ? 9 : 3; while (now() - t0 < lim) { if (!this.job) { const n = this.want?.find(([q]) => !q.ready)?.[0]; if (!n) break; this._run(n); } if (this.job.it.next().done) { this.job = null; this.t = 0; } } const ms = now() - t0; this.stats.ms += ms; this.stats.worst = Math.max(this.stats.worst, ms);
  },
  _air(ctx, c) { const w = this.realm.weights(c.x, c.z), R = this.realm.data.regions, A = ctx.state.air, col = (this.ac ??= new THREE.Color()); let k = 0, d = 0, r = 0, g = 0, b = 0; for (let i = 0; i < R.length; i++) { const a = AIR[R[i].biome] || ['#ffffff', 0, 1]; col.set(a[0]); const q = w[i] * a[1]; k += q; d += w[i] * a[2]; r += col.r * q; g += col.g * q; b += col.b * q; } const h = this.realm.inHome(c.x, c.z, 60) ? 0 : 1; A.k = k * h; A.d = h ? d : 1; if (k > 0.001) A.c.setRGB(r / k, g / k, b / k); },
  /** از دور، جزئیات دژ رسم نمی‌شود */
  _homeSet(ctx) { const big = /citadel|wall|causeway|terrain/i; this.homes = ctx.scene.children.filter((o) => !o.userData.global && !o.isLight && !o.isCamera && !/^crowd/.test(o.name)).map((o) => ({ o, big: big.test(o.name), on: true })); },
  _far(ctx, c) { const d = Math.hypot(c.x, c.z); for (const h of this.homes || []) { const on = d < (h.big ? 2100 : 850); if (on !== h.on) { h.on = on; h.o.traverse((q) => { if (!q.isLight) q.layers.mask = on ? 1 : 0; }); } } },
  _skirt(ctx) { // نوار زیر لبهٔ ناحیهٔ دست‌ساز
    const E = this.realm.data.home.half, p = [], ix = [], a = [], b = [], n = [], st = 2, N = (E * 2) / st; let v = 0; for (const [ux, uz, ox, oz] of [[1, 0, -E, E], [-1, 0, E, -E], [0, 1, -E, -E], [0, -1, E, E]]) for (let i = 0; i <= N; i++) { const x = ox + ux * i * st, z = oz + uz * i * st, y = this.homeH(clamp(x, -E, E), clamp(z, -E, E)); p.push(x, y, z, x, y - 5, z); n.push(0, 1, 0, 0, 1, 0); a.push(0, 0, 1, 0, 0, 1); b.push(0, 0, 0, 0, 0, 0); if (i < N) ix.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); v += 2; }
    const g = new THREE.BufferGeometry(); for (const [k, q] of [['position', p], ['normal', n], ['aSurf', a], ['aBio', b]]) g.setAttribute(k, new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix); this.mat ??= terrainMaterial(ctx); const m = new THREE.Mesh(g, this.mat.clone()); m.material.side = THREE.DoubleSide; m.material.onBeforeCompile = this.mat.onBeforeCompile; m.material.customProgramCacheKey = this.mat.customProgramCacheKey; m.name = 'terrain-edge'; ctx.scene.add(m); this.edge = m;
  },
  // ---- دریا، رودها و پل‌ها
  _water(ctx) {
    this.wet?.traverse((o) => o.geometry?.dispose()); this.wet?.removeFromParent(); this.bb?.dispose(); const w = (this.wet = new THREE.Group()); w.userData.global = true; ctx.scene.add(w); this.wm ??= waterMaterial(ctx); this.sm ??= waterMaterial(ctx, true); const R = this.realm;
    { const g = new THREE.PlaneGeometry(6400, 6400, 40, 40).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6400 * 0.16, u.getY(i) * 6400 * 0.16); this.sea = new THREE.Mesh(g, this.sm); this.sea.receiveShadow = true; this.sea.position.y = R.sea; w.add(this.sea); }
    for (const r of R.rivers) { const K = 5, hw = r.w + 1.7, P = r.pts, C = 40; for (let s = 0; s < P.length - 1; s += C) { const p = [], u = [], ix = [], e = Math.min(P.length - 1, s + C); for (let i = s; i <= e; i++) { const q = P[i]; for (let k = 0; k <= K; k++) { const o = (k / K) * 2 - 1; p.push(q.x + q.nx * o * hw, q.y + 0.03, q.z + q.nz * o * hw); u.push(o, q.d); if (i < e && k < K) { const a = (i - s) * (K + 1) + k; ix.push(a, a + 1, a + K + 1, a + 1, a + K + 2, a + K + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, this.wm); m.receiveShadow = true; w.add(m); } }
    const b = (this.bb = new Builder(ctx, 'bridges', 12)); for (const g of R.bridges) { const c = Math.cos(g.yaw), s = Math.sin(g.yaw), L = (a, d) => [g.x + a * c + d * s, g.z - a * s + d * c], y = g.y + 0.12, box = (a, d, o) => { const [x, z] = L(a, d); b.box({ x, z, yaw: g.yaw, ...o }); }, n = Math.max(2, Math.round(g.len / 9)); box(0, 0, { y: y - 0.7, w: 5.6, h: 0.7, d: g.len, mat: 'pave', bottom: true }); for (const k of [1, -1]) { box(k * 2.65, 0, { y, w: 0.4, h: 0.85, d: g.len, mat: 'stone' }); box(0, k * (g.len / 2 + 0.6), { y: y - 5, w: 6.6, h: 4.96, d: 3, mat: 'stone' }); for (const q of [1, -1]) box(q * 2.9, k * (g.len / 2), { y: y - 1, w: 1, h: 2.5, d: 1, mat: 'stone', top: [0.8, 0.8] }); }
      for (let i = 1; i < n; i++) { box(0, (i / n - 0.5) * g.len, { y: g.water - 4, w: 4.6, h: y - 0.7 - g.water + 4, d: 1.7, mat: 'stone', top: [1, 0.8] }); } } b.commit().userData.global = true;
  },
  dispose(ctx) { this.root.removeFromParent(); this.wet.removeFromParent(); this.bb.dispose(); this.edge?.removeFromParent(); ctx.services.ground = null; },
};
