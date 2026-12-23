// گیاه و سنگ سرزمین: خانه‌های ۶۴ متری با چیدمان ثابت (بذر از مختصات)، نزدیک با جزئیات و قابل برداشت، دور سبک.
// چیزی که بریده‌ای بعد از دور شدن و برگشتن هم بریده می‌ماند.
import * as THREE from 'three';
import { rng, TAU, clamp } from '../core/math.js';
import { NODES } from '../config/items.js';
import { oakTree as oak, pineTree, foliageMaterial } from '../core/foliage.js';
import { dead, palm, reeds, far as farGeo } from '../core/flora.js';
import { pine, bush, boulder } from './vegetation.js';
const CELL = 64, NEAR = 128, CAP = 9000, SP = ['pine', 'oak', 'dead', 'palm'];
const MIX = { meadow: ['oak', 'oak', 'pine'], forest: ['pine', 'pine', 'oak'], coast: ['palm', 'oak'], marsh: ['dead', 'oak'], desert: ['palm', 'dead'], steppe: ['oak'], ash: ['dead'], snow: ['pine'], rocky: ['pine', 'pine', 'dead'] };
const ROCKS = { meadow: 1, forest: 2, coast: 1.5, marsh: 0.4, desert: 1.6, steppe: 1.2, ash: 5, snow: 2.5, rocky: 7 }, BUSH = { meadow: 5, forest: 6, coast: 3, marsh: 16, desert: 1.2, steppe: 7, ash: 0, snow: 0, rocky: 3 };
export default {
  id: 'wilds', label: 'کاشتن بیشه‌ها',
  ready(ctx) {
    this.ctx = ctx; this.G = ctx.services.ground; if (!this.G) return; this.cells = new Map(); this.cut = new Map(); this.clock = 0; this.root = new THREE.Group(); this.root.name = 'wilds'; this.root.userData.global = true; ctx.scene.add(this.root); this.O = new THREE.Object3D();
    const wind = ctx.services.windMat || foliageMaterial(ctx), flat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide }); this.wind = wind;
    this.geo = { pine: [pine(1), pine(2), pine(3)], oak: [oak(4), oak(5)], dead: [dead(6), dead(7)], palm: [palm(8), palm(9)], rock: [boulder(1), boulder(2), boulder(3)], bush: [bush(1), bush(2)], reeds: [reeds(3), reeds(4)] };
    this.far = {}; for (const s of SP) { const card = s === 'oak' ? oak(4, 1) : s === 'pine' ? pineTree(2, 1) : null, m = new THREE.InstancedMesh(card || farGeo[s](), card ? wind : flat, CAP); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3), 3); m.count = 0; m.frustumCulled = false; m.name = 'far:' + s; this.root.add(m); this.far[s] = m; }
    ctx.services.wilds = this; ctx.events.on('realm:set', () => this.reset());
    ctx.events.on('player:teleport', (q) => { if (!this.G.realm.inHome(q.x, q.z)) { this.scan(q.x, q.z, 0, 0); this._work(1e9, 260); } });
  },
  reset() { for (const c of this.cells.values()) this._near(c, false); this.cells.clear(); this.dirty = true; this.sx = null; },
  _key: (i, j) => i * 4096 + j,
  /** چیدمان یک خانه؛ همیشه همان نتیجه برای همان مختصات */
  _gen(i, j) {
    const R = this.G.realm, r = rng(((i * 73856093) ^ (j * 19349663)) >>> 0), x0 = i * CELL, z0 = j * CELL, cx = x0 + CELL / 2, cz = z0 + CELL / 2, F = R.flora(cx, cz), c = { i, j, x: cx, z: cz, trees: [], rocks: [], bush: [], near: null, mats: {} }, mix = MIX[F.biome] || MIX.meadow; if (Math.max(Math.abs(cx), Math.abs(cz)) > R.half - 40) return c;
    const ok = (x, z, m) => { if (R.inHome(x, z, 3)) return null; const h = R.height(x, z); if (h < R.sea + (F.biome === 'marsh' ? -0.5 : 0.7) || h > 185) return null; const a = R.roadIx.near(x, z); if (a && a.dist < 3.6 + m) return null; const v = R.riverIx.near(x, z); if (v && v.dist < v.o.w + 2 + m) return null; if (R.placeAt(x, z, 1.12)) return null; for (const b of R.bridges) if (Math.hypot(b.x - x, b.z - z) < b.len * 0.7 + m) return null; return h; }, slope = (x, z, h) => Math.hypot(R.height(x + 1.5, z) - h, R.height(x, z + 1.5) - h) / 1.5;
    const n = Math.round(clamp(F.dens, 0, 1) * 34 + r() * 0.9); for (let k = 0; k < n; k++) { const x = x0 + r() * CELL, z = z0 + r() * CELL, s = 0.75 + r() * 0.7, a = r() * TAU, sp = mix[(r() * mix.length) | 0], v = (r() * 3) | 0, t = 0.8 + r() * 0.45, sy = 0.9 + r() * 0.3, h = ok(x, z, 0.6); if (h === null || slope(x, z, h) > 0.7) continue; const snow = F.biome === 'snow' ? 2.1 : 1; c.trees.push({ sp, v: v % this.geo[sp].length, x, y: h - 0.15, z, s, sy, a, c: [t * snow, t * snow * (snow > 1 ? 1.12 : 1), t * snow * (snow > 1 ? 1.5 : 1)], id: `w:${x.toFixed(1)}:${z.toFixed(1)}` }); }
    const m = Math.round((ROCKS[F.biome] || 1) * (0.4 + r())); for (let k = 0; k < m; k++) { const x = x0 + r() * CELL, z = z0 + r() * CELL, s = 0.35 + Math.pow(r(), 2.4) * 1.9, a = r() * TAU, v = (r() * 3) | 0, t = (F.biome === 'ash' ? 0.35 : 0.85) + r() * 0.3, h = ok(x, z, s); if (h === null) continue; c.rocks.push({ sp: 'rock', v, x, y: h + s * 0.1, z, s, sy: 0.75 + r() * 0.4, a, c: F.biome === 'desert' ? [t * 1.3, t * 1.05, t * 0.75] : [t, t, t], id: `w:${x.toFixed(1)}:${z.toFixed(1)}` }); }
    const q = Math.round((BUSH[F.biome] ?? 2) * r() * 1.6); for (let k = 0; k < q; k++) { const x = x0 + r() * CELL, z = z0 + r() * CELL, h = ok(x, z, 0); if (h === null) continue; const wet = F.biome === 'marsh', t = 0.9 + r() * 0.5; c.bush.push({ sp: wet ? 'reeds' : 'bush', v: (r() * 2) | 0, x, y: h - 0.05, z, s: 0.7 + r() * 0.9, sy: 1, a: r() * TAU, c: F.biome === 'steppe' || F.biome === 'desert' ? [t * 1.7, t * 1.35, t] : [t, t, t] }); }
    for (const t of c.trees) { const M = (c.mats[t.sp] ??= { m: [], c: [] }), O = this._pose(t); M.m.push(...O.matrix.elements); M.c.push(...t.c); } return c;
  },
  _pose(t) { const O = this.O; O.position.set(t.x, t.y, t.z); O.rotation.set(0, t.a, 0); O.scale.set(t.s, t.s * t.sy, t.s); O.updateMatrix(); return O; },
  /** ساخت یا برچیدن نسخهٔ نزدیک: برخورد، گرهٔ منبع و مش کامل */
  _near(c, on) {
    const G = this.ctx.services.gather; if (!on) { if (!c.near) return; for (const n of c.near.nodes) { if (n.hp <= 0) this.cut.set(n.id, this.clock + (n.gone || 600)); if (n.collider && !n.off) this.ctx.collision.remove(n.collider); } if (G) { const s = new Set(c.near.nodes); for (const n of s) { G.active?.delete(n); G.byId.delete(n.id); } G.nodes = G.nodes.filter((n) => !s.has(n)); } for (const m of c.near.meshes) { m.removeFromParent(); m.dispose(); } c.near = null; return; }
    if (c.near) return; const N = (c.near = { nodes: [], meshes: [] }), K = this.ctx.collision, by = {}; const live = (t) => { const e = this.cut.get(t.id); if (e === undefined) return true; if (e > this.clock) return false; this.cut.delete(t.id); return true; };
    for (const t of [...c.trees, ...c.rocks, ...c.bush]) if (!t.id || live(t)) (by[t.sp + '|' + t.v] ??= []).push(t);
    for (const [k, l] of Object.entries(by)) { const [sp, v] = k.split('|'), m = new THREE.InstancedMesh(this.geo[sp][v], sp === 'rock' ? this.ctx.materials.rock : this.wind, l.length); l.forEach((t, i) => { m.setMatrixAt(i, this._pose(t).matrix); m.setColorAt(i, new THREE.Color(...t.c)); if (!t.id) return; const rock = sp === 'rock'; if (rock && t.s < 0.55) return; const y = t.y + (rock ? -t.s * 0.1 : 0.15), col = rock ? K.addCylinder({ x: t.x, z: t.z, r: t.s * 0.78, y0: y - 1, y1: y + t.s * 0.62 }) : K.addCylinder({ x: t.x, z: t.z, r: 0.3 * t.s, y0: y - 1, y1: y + 5 * t.s }); const type = rock ? 'stone' : 'tree', n = { type, wild: true, x: t.x, y, z: t.z, s: t.s, amount: rock ? Math.round(4 + t.s * 9) : Math.round((sp === 'dead' ? 6 : 10) * t.s), collider: col, id: t.id, gone: 0, parts: [{ mesh: m, i }] }; n.maxHp = n.hp = NODES[type].hp(n); N.nodes.push(n); }); m.castShadow = !/bush|reeds/.test(sp); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'near:' + sp; this.root.add(m); N.meshes.push(m); }
    if (G) for (const n of N.nodes) { G.nodes.push(n); G.byId.set(n.id, n); }
  },
  scan(x, z, px, pz) { // فهرست خانه‌های لازم، نزدیک‌تر اول
    const R = Math.round((this.ctx.quality.name === 'low' ? 420 : 740) / CELL), ci = Math.floor(x / CELL), cj = Math.floor(z / CELL), want = []; this.at = [x, z]; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { if (i * i + j * j > R * R) continue; const k = this._key(ci + i, cj + j); if (!this.cells.has(k)) want.push([i * i + j * j - (i * px + j * pz) * 0.6, ci + i, cj + j]); }
    this.want = want.sort((a, b) => b[0] - a[0]); for (const [k, c] of this.cells) { const d = Math.max(Math.abs(c.i - ci), Math.abs(c.j - cj)); if (d > R + 2) { this._near(c, false); this.cells.delete(k); this.dirty = true; } }
    for (const c of this.cells.values()) this._zone(c);
  },
  _zone(c) { const d = Math.hypot(c.x - this.at[0], c.z - this.at[1]); if (d < NEAR && !c.near) { this._near(c, true); this.dirty = true; } else if (d > NEAR + 30 && c.near) { this._near(c, false); this.dirty = true; } },
  _work(ms, r = 1e9) { const t = performance.now(); let n = 0; while (this.want?.length && performance.now() - t < ms) { const [, i, j] = this.want[this.want.length - 1]; if (r < 1e9 && Math.hypot((i + 0.5) * CELL - this.at[0], (j + 0.5) * CELL - this.at[1]) > r) break; this.want.pop(); const c = this._gen(i, j); this.cells.set(this._key(i, j), c); this._zone(c); n++; } if (n) this.dirty = true; },
  _fill() { const n = Object.fromEntries(SP.map((s) => [s, 0])); for (const c of this.cells.values()) { if (c.near) continue; for (const s in c.mats) { const M = c.mats[s], k = M.c.length / 3, f = this.far[s]; if (n[s] + k > CAP) continue; M.fm ??= new Float32Array(M.m); M.fc ??= new Float32Array(M.c); f.instanceMatrix.array.set(M.fm, n[s] * 16); f.instanceColor.array.set(M.fc, n[s] * 3); n[s] += k; } } for (const s of SP) { const f = this.far[s]; f.count = n[s]; f.visible = n[s] > 0; f.instanceMatrix.needsUpdate = f.instanceColor.needsUpdate = true; } },
  update(dt, ctx) {
    if (!this.G) return; if (!ctx.state.paused) this.clock += dt; const c = ctx.camera.position, p = ctx.player || { vx: 0, vz: 0 }; if (!this.sx || Math.hypot(c.x - this.sx[0], c.z - this.sx[1]) > 16) { this.sx = [c.x, c.z]; const v = Math.hypot(p.vx, p.vz) || 1; this.scan(c.x, c.z, p.vx / v, p.vz / v); }
    this._work(ctx.state.paused ? 5 : 1.6); if (this.dirty && (this.ft = (this.ft || 0) - dt) <= 0) { this.ft = 0.35; this.dirty = false; this._fill(); }
  },
  save() { const o = {}; for (const [k, v] of this.cut || []) if (v > this.clock) o[k] = Math.round(v - this.clock); for (const c of this.cells?.values() || []) if (c.near) for (const n of c.near.nodes) if (n.hp <= 0) o[n.id] = Math.round(n.gone || 600); return o; },
  load(d) { if (!this.G) return; for (const c of this.cells.values()) this._near(c, false); this.cut = new Map(Object.entries(d || {}).map(([k, v]) => [k, this.clock + v])); this.sx = null; this.dirty = true; },
  dispose() { this.root?.removeFromParent(); },
};
