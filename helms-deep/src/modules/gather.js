// جمع‌آوری منابع: نشانه‌گیری، تبر و کلنگ، افتادن درخت، خرد شدن سنگ و رویش دوباره
import * as THREE from 'three';
import { NODES } from '../config/items.js';
import { makeHand, part } from '../core/hand.js';
import { clamp, lerp, smooth } from '../core/math.js';
const REACH = 3.3, SWING = 0.62, HIT_AT = 0.4, UP = new THREE.Vector3(0, 1, 0);
const CHIP = { tree: [0xc99a5e, 0x8a5c34], stone: [0xa9aaa5, 0x77797a], crystal: [0x9fe8ff, 0xc3b5ff] };
export default {
  id: 'gather', label: 'تیز کردن تبر و کلنگ',
  ready(ctx) {
    this.nodes = ctx.world.resources.filter((r) => NODES[r.type] && r.parts?.length); this.byId = new Map();
    for (const r of this.nodes) { r.id = `${r.type}:${r.x.toFixed(1)}:${r.z.toFixed(1)}`; r.maxHp = r.hp = NODES[r.type].hp(r); r.gone = 0; this.byId.set(r.id, r); }
    this.active = new Set(); this.swing = 0; this.show = 0; this.linger = 0;
    this._tools(ctx); this._chips(ctx);
    const trees = this.nodes.filter((r) => r.type === 'tree'); trees.forEach((r, i) => (r.stump = i));
    this.stumps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 0.5, 9), [ctx.materials.wood, new THREE.MeshStandardMaterial({ color: 0xc79d63, roughness: 0.9 }), ctx.materials.wood], Math.max(1, trees.length));
    const g = this.stumps.geometry; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.75), 3)); const zero = (this.zero = new THREE.Matrix4().makeScale(0, 0, 0)); for (let i = 0; i < this.stumps.count; i++) this.stumps.setMatrixAt(i, zero); this.stumps.frustumCulled = false; this.stumps.castShadow = this.stumps.receiveShadow = true; ctx.scene.add(this.stumps);
    ctx.services.gather = { nodes: this.nodes };
  },
  _tools(ctx) {
    const T = (this.tools = new THREE.Group()), wood = new THREE.MeshStandardMaterial({ color: 0x6a4a2e, roughness: 0.85 }), steel = new THREE.MeshStandardMaterial({ color: 0x9a9d9c, roughness: 0.38, metalness: 0.55 }), edge = new THREE.MeshStandardMaterial({ color: 0xd9dcda, roughness: 0.25, metalness: 0.5 }), wrap = new THREE.MeshStandardMaterial({ color: 0x2c4a2c, roughness: 1 });
    const handle = (g, L) => { part(g, new THREE.CylinderGeometry(0.014, 0.017, L, 9), wood, [0, L / 2 - 0.13, 0]); for (let i = 0; i < 3; i++) part(g, new THREE.CylinderGeometry(0.019, 0.019, 0.016, 9), wrap, [0, -0.075 + i * 0.105, 0]); };
    const axe = new THREE.Group(); handle(axe, 0.62); { const s = new THREE.Shape(); s.moveTo(-0.028, 0.03); s.lineTo(0.03, 0.034); s.quadraticCurveTo(0.075, 0.045, 0.115, 0.088); s.quadraticCurveTo(0.135, 0, 0.112, -0.085); s.quadraticCurveTo(0.07, -0.035, 0.03, -0.028); s.lineTo(-0.028, -0.026); const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.004, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, -0.006).rotateY(Math.PI / 2); part(axe, g, steel, [0, 0.42, 0]); const e = new THREE.Shape(); e.moveTo(0.108, 0.082); e.lineTo(0.12, 0.092); e.quadraticCurveTo(0.142, 0, 0.117, -0.09); e.lineTo(0.106, -0.08); e.quadraticCurveTo(0.127, 0, 0.108, 0.082); part(axe, new THREE.ExtrudeGeometry(e, { depth: 0.008, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.004).rotateY(Math.PI / 2), edge, [0, 0.42, 0]); }
    const pick = new THREE.Group(); handle(pick, 0.62); { const n = 9, geo = []; for (const k of [1, -1]) { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector3(0, 0.45 - t * t * 0.075, k * t * 0.21)); } const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 10, 0.017, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 7) / 10, q = c.getPoint(t), s = 1 - t * 0.86; p.setXYZ(i, q.x + (p.getX(i) - q.x) * s, q.y + (p.getY(i) - q.y) * s, q.z + (p.getZ(i) - q.z) * s); } g.computeVertexNormals(); geo.push(g); } geo.forEach((g) => part(pick, g, steel)); part(pick, new THREE.BoxGeometry(0.045, 0.055, 0.06), steel, [0, 0.45, 0]); }
    this.tool = { axe, pick }; T.add(axe, pick, makeHand()); T.visible = false; pick.visible = false; this.cur = 'axe'; ctx.camera.add(T);
  },
  _chips(ctx) { const n = 110; this.chips = Array.from({ length: n }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), s: 0 })); const m = (this.cm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.35, 0.6), new THREE.MeshStandardMaterial({ roughness: 0.8 }), n)); const z = new THREE.Matrix4().makeScale(0, 0, 0), c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) { m.setMatrixAt(i, z); m.setColorAt(i, c); } m.frustumCulled = false; ctx.scene.add(m); this.ci = 0; this.O = new THREE.Object3D(); },
  _burst(type, x, y, z, n, spread = 1, dir) { for (let i = 0; i < n; i++) { const k = this.ci++ % this.chips.length, c = this.chips[k]; c.life = 0.7 + Math.random() * 0.6; c.p.set(x + (Math.random() - 0.5) * 0.2 * spread, y + (Math.random() - 0.5) * 0.2, z + (Math.random() - 0.5) * 0.2 * spread); c.v.set((Math.random() - 0.5) * 3.4 + (dir?.x || 0) * -1.6, 1.4 + Math.random() * 2.4, (Math.random() - 0.5) * 3.4 + (dir?.z || 0) * -1.6); c.s = (type === 'tree' ? 0.055 : 0.045) + Math.random() * 0.045; this.cm.setColorAt(k, new THREE.Color(CHIP[type][i % 2])); } this.cm.instanceColor.needsUpdate = true; },
  /** نزدیک‌ترین گره زیر نشانه */
  _aim(ctx) {
    const o = ctx.camera.position, d = ctx.camera.getWorldDirection((this.dir ??= new THREE.Vector3())), h2 = d.x * d.x + d.z * d.z || 1e-6; let best = null, bt = 1e9;
    for (const r of this.nodes) { if (r.hp <= 0) continue; const ex = r.x - o.x, ez = r.z - o.z; if (ex * ex + ez * ez > 49) continue; let t, miss;
      if (r.type === 'tree') { t = (ex * d.x + ez * d.z) / h2; const y = o.y + d.y * t; miss = Math.hypot(ex - d.x * t, ez - d.z * t) - 0.5 * r.s - 0.22; if (y < r.y - 0.5 || y > r.y + 5 || t * Math.sqrt(h2) > REACH) continue; }
      else { const R = r.type === 'stone' ? r.s : 0.85, ey = r.y + R * 0.35 - o.y; t = ex * d.x + ey * d.y + ez * d.z; miss = Math.hypot(ex - d.x * t, ey - d.y * t, ez - d.z * t) - R; t -= R * 0.7; if (t > REACH - 0.4) continue; }
      if (t < -0.5 || miss > 0 || t >= bt) continue; bt = t; best = r; }
    return best;
  },
  _base(r) { return (r.m0 ??= r.parts.map((p) => { const m = new THREE.Matrix4(); p.mesh.getMatrixAt(p.i, m); return m; })); },
  /** چرخش، مقیاس و تعداد تکه‌های نمایان یک گره */
  _pose(r, { angle = 0, ax = 1, az = 0, scale = 1, shards = 1e9 } = {}) {
    const M0 = this._base(r), b = r.y - 0.1, A = (this.A ??= new THREE.Matrix4()).makeTranslation(r.x, b, r.z), B = (this.B ??= new THREE.Matrix4()), dirty = new Set();
    if (angle) A.multiply(B.makeRotationAxis(new THREE.Vector3(ax, 0, az).normalize(), angle)); A.multiply(B.makeScale(scale, scale, scale)).multiply(B.makeTranslation(-r.x, -b, -r.z));
    r.parts.forEach((p, i) => { const m = i < shards ? B.multiplyMatrices(A, M0[i]) : this.zero; p.mesh.setMatrixAt(p.i, m); dirty.add(p.mesh); }); dirty.forEach((m) => (m.instanceMatrix.needsUpdate = true));
  },
  _damaged(r) { const k = r.hp / r.maxHp; if (r.type === 'stone') return { scale: 0.62 + 0.38 * k }; if (r.type === 'crystal') return { shards: Math.max(1, Math.ceil(r.parts.length * k)), scale: r.hp <= 0 ? 0.3 : 1 }; return {}; },
  _solid(ctx, r, on) { if (!r.collider || r.off === !on) return; r.off = !on; on ? ctx.collision._insert(r.collider) : ctx.collision.remove(r.collider); },
  _light(ctx, r, on) { if (!r.fire) return; const F = ctx.world.fires, i = F.indexOf(r.fire); if (on && i < 0) F.push(r.fire); else if (!on && i >= 0) F.splice(i, 1); },
  _stump(r, on) { const O = this.O; if (r.stump === undefined) return; O.position.set(r.x, r.y + 0.08, r.z); O.rotation.set(0, r.x, 0); O.scale.setScalar(r.s); O.updateMatrix(); this.stumps.setMatrixAt(r.stump, on ? O.matrix : this.zero); this.stumps.instanceMatrix.needsUpdate = true; },
  /** حالت «تمام‌شده» بدون پویانمایی (برای بارگذاری ذخیره) */
  _deplete(ctx, r) { r.hp = 0; r.gone ||= NODES[r.type].regrow; this._solid(ctx, r, false); this._light(ctx, r, false); r.type === 'crystal' ? this._pose(r, this._damaged(r)) : this._pose(r, { scale: 0 }); this._stump(r, r.type === 'tree'); },
  _restore(ctx, r) { r.hp = r.maxHp; r.gone = 0; r.anim = null; this.active.delete(r); this._solid(ctx, r, true); this._light(ctx, r, true); this._stump(r, false); this._pose(r); },
  _hit(ctx, r) {
    const inv = ctx.services.inventory, N = NODES[r.type], p = ctx.player, E = ctx.events; if (inv?.full) { E.emit('gather:blocked'); return; }
    const before = r.hp; r.hp--; const last = r.hp === 0, done = (h) => Math.floor((r.amount * (r.maxHp - h)) / r.maxHp); let n = r.type === 'tree' ? 1 : done(r.hp) - done(before);
    const o = ctx.camera.position, d = this.dir, t = clamp(Math.hypot(r.x - o.x, r.z - o.z) - (r.type === 'stone' ? r.s * 0.75 : 0.3), 0.6, REACH), hx = o.x + d.x * t, hy = Math.max(r.y + 0.15, o.y + d.y * t), hz = o.z + d.z * t; this._burst(r.type, hx, hy, hz, last ? 22 : 9, last ? 2.5 : 1, d); E.emit('gather:hit', { type: r.type, last });
    if (last && r.type === 'tree') { const dx = r.x - p.x, dz = r.z - p.z, l = Math.hypot(dx, dz) || 1; r.anim = { k: 'fall', t: 0, ax: dz / l, az: -dx / l, dx: dx / l, dz: dz / l }; this._solid(ctx, r, false); this._stump(r, true); r.gone = N.regrow; this.active.add(r); E.emit('gather:fall', r); inv?.add(N.item, 1); return; }
    if (last) { this._deplete(ctx, r); } else { this._pose(r, this._damaged(r)); r.anim = { k: 'shake', t: 0, ax: d.z, az: -d.x }; this.active.add(r); } inv?.add(N.item, n);
  },
  update(dt, ctx) {
    const S = ctx.state, I = ctx.input || {}, r = S.paused || S.armed || S.hold || S.cine || (S.scene && !S.scene.fp) ? null : this._aim(ctx); this.target = r; const key = r ? `${r.id}|${r.hp}` : ''; if (key !== this.tk) { this.tk = key; ctx.events.emit('ui:target', r && { name: NODES[r.type].name, k: r.hp / r.maxHp }); }
    if (r && this.swing <= 0 && NODES[r.type].tool !== this.cur) { this.cur = NODES[r.type].tool; this.tool.axe.visible = this.cur === 'axe'; this.tool.pick.visible = this.cur === 'pick'; this.show = Math.min(this.show, 0.35); }
    const hid = S.cine || (S.scene && !S.scene.fp), want = !S.paused && !S.armed && !S.hold && !hid && !S.mapOpen && (I.attack || this.tapT > 0); if (I.tap && !S.armed) this.tapT = 0.7; else this.tapT = Math.max(0, (this.tapT || 0) - dt); if (!S.armed) I.tap = false; if (want && this.swing <= 0 && this.show > 0.6) { this.swing = 1e-4; this.struck = false; this.tapT = 0; } if (want || r) this.linger = 2.2; else this.linger -= dt;
    if (this.swing > 0) { const a = this.swing; this.swing += dt / (S.perks?.fast ? SWING * 0.68 : SWING); if (!this.struck && this.swing >= HIT_AT) { this.struck = true; const q = this._aim(ctx); if (q) this._hit(ctx, q); else ctx.events.emit('gather:miss'); } if (this.swing >= 1) this.swing = 0; }
    this.show = clamp(this.show + (this.linger > 0 && !hid && !S.armed ? dt * 5 : -dt * 3)); this._view(ctx, dt);
    for (const n of [...this.active]) { const a = n.anim; if (!a) { this.active.delete(n); continue; } a.t += dt;
      if (a.k === 'shake') { const e = Math.exp(-a.t * 9); this._pose(n, { ...this._damaged(n), angle: Math.sin(a.t * 38) * 0.03 * e * (n.type === 'tree' ? 0.6 : 1.4), ax: a.ax, az: a.az }); if (a.t > 0.5) { this._pose(n, this._damaged(n)); n.anim = null; } }
      else if (a.k === 'fall') { const f = clamp(a.t / 1.55), k = f * f * f * 0.92 + f * 0.08, bounce = a.t > 1.55 ? Math.sin(clamp((a.t - 1.55) / 0.3) * Math.PI) * 0.03 : 0; const sc = 1 - smooth(2.3, 2.9, a.t); this._pose(n, { angle: k * 1.5 - bounce, ax: a.ax, az: a.az, scale: Math.max(sc, 0) });
        if (f === 1 && !a.land) { a.land = true; for (let i = 1; i < 5; i++) { const x = n.x + a.dx * i * 1.7 * n.s, z = n.z + a.dz * i * 1.7 * n.s; this._burst('tree', x, ctx.world.heightAt(x, z) + 0.3, z, 6, 4); } ctx.events.emit('gather:land', n); ctx.services.inventory?.add('wood', Math.max(2, n.amount - n.maxHp)); }
        if (a.t > 2.95) { n.anim = null; this._pose(n, { scale: 0 }); } }
      else if (a.k === 'grow') { const f = smooth(0, 3, a.t); this._pose(n, { scale: Math.max(0.02, f) }); if (a.t > 3) { n.anim = null; this._pose(n); } } }
    if ((this.rt = (this.rt || 0) + dt) > 1) { const step = this.rt, p = ctx.player; this.rt = 0; if (!S.paused && !S.scene && p) for (const n of this.nodes) if (n.gone > 0) { n.gone = Math.max(0.01, n.gone - step); if (n.gone <= 0.01 && Math.hypot(n.x - p.x, n.z - p.z) > 35) { this._restore(ctx, n); n.anim = { k: 'grow', t: 0 }; this.active.add(n); } } }
    const O = this.O; let any = false; this.chips.forEach((c, i) => { if (c.life <= 0) return; any = true; c.life -= dt; c.v.y -= 11 * dt; c.p.addScaledVector(c.v, dt); const g = ctx.world.heightAt(c.p.x, c.p.z) + 0.02; if (c.p.y < g) { c.p.y = g; c.v.multiplyScalar(0.3); c.v.y = Math.abs(c.v.y); } O.position.copy(c.p); O.rotation.set(c.life * 9, c.life * 7, i); O.scale.setScalar(c.life > 0 ? c.s * Math.min(1, c.life * 4) : 0); O.updateMatrix(); this.cm.setMatrixAt(i, O.matrix); }); if (any) this.cm.instanceMatrix.needsUpdate = true;
  },
  _view(ctx) {
    const T = this.tools, s = this.swing, p = ctx.player, b = p?.bob || 0, v = Math.min(1, (p?.speed || 0) / 4); T.visible = this.show > 0.02; if (!T.visible) return;
    const up = smooth(0, 0.24, s) * (1 - smooth(0.24, HIT_AT, s)), dn = smooth(0.24, HIT_AT, s) * (1 - smooth(0.52, 1, s)), e = smooth(0, 1, this.show);
    T.position.set(0.32 - dn * 0.17 + Math.cos(b) * 0.009 * v, -0.36 - (1 - e) * 0.5 + up * 0.1 - dn * 0.02 + Math.sin(b * 2) * 0.008 * v, -0.62 - dn * 0.14 + up * 0.05); T.rotation.set(-0.12 + up * 0.75 - dn * 0.95 - (1 - e) * 0.6, 0.12 + dn * 0.15, 0.1 + dn * 0.42 - up * 0.12);
  },
  save() { const o = {}; for (const r of this.nodes) if (r.hp < r.maxHp) o[r.id] = [r.hp, Math.round(r.gone)]; return o; },
  load(d, ctx) { for (const r of this.nodes) if (r.hp < r.maxHp) this._restore(ctx, r); for (const [id, [hp, gone]] of Object.entries(d || {})) { const r = this.byId.get(id); if (!r) continue; r.hp = hp; r.gone = gone; hp <= 0 ? this._deplete(ctx, r) : this._pose(r, this._damaged(r)); } },
  dispose() { this.tools.removeFromParent(); this.stumps.removeFromParent(); this.cm.removeFromParent(); },
};
