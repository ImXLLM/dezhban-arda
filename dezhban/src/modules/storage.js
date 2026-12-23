// انبار شهر: کوله را این‌جا خالی می‌کنی و توده‌های چوب، سنگ و کریستال واقعاً بزرگ می‌شوند
import * as THREE from 'three';
import { ITEMS } from '../config/items.js';
import { Builder } from '../core/Builder.js';
import { rng } from '../core/math.js';
export default {
  id: 'storage', label: 'باز کردن انبار شهر',
  init(ctx) {
    this.ctx = ctx;
    const t = ctx.layout.town.find((q) => q[5] === 'storage'); if (!t) return; const [x, z, yaw, w, l] = t, W = ctx.world, y = W.heightAt(x, z), b = (this.b = new Builder(ctx, 'storage', 52)), c = Math.cos(yaw), s = Math.sin(yaw), L = (a, d) => [x + a * c + d * s, z - a * s + d * c], box = (a, d, o) => { const [X, Z] = L(a, d); b.box({ x: X, z: Z, yaw, ...o }); }, dark = [0.55, 0.5, 0.45];
    this.items = Object.fromEntries(Object.keys(ITEMS).filter((k) => k !== 'coin').map((k) => [k, 0])); ctx.services.storage = this;
    box(0, 0, { y: y - 0.8, w: w + 0.3, h: 0.98, d: l + 0.3, mat: 'pave' }); const f = y + 0.18; box(0, -l / 2 + 0.1, { y: f, w, h: 2.9, d: 0.2, mat: 'wood', col: [0.85, 0.82, 0.78] });
    for (const k of [1, -1]) { box(k * (w / 2 - 0.1), -0.3, { y: f, w: 0.2, h: 2.9, d: l - 0.6, mat: 'wood', col: [0.85, 0.82, 0.78] }); box(k * (w / 2 - 0.14), l / 2 - 0.14, { y: f, w: 0.28, h: 2.95, d: 0.28, mat: 'wood', col: dark }); }
    { const g = L(0, 0); b.gable({ x: g[0], z: g[1], y: f + 2.9, w: l, d: w, h: 2.2, yaw: yaw + Math.PI / 2, endMat: 'wood', over: 0.6, thick: 0.34, sag: 0.12 }); } const beam = (a, h, d, a2, h2, d2, t, mat, col) => { const p = L(a, d), q = L(a2, d2); b.beam([p[0], f + h, p[1]], [q[0], f + h2, q[1]], t, mat, col); }; beam(-w / 2, 2.85, l / 2 - 0.14, w / 2, 2.85, l / 2 - 0.14, 0.26, 'wood', dark);
    for (const k of [-1, 1]) box(k * 1, -0.6, { y: f, w: 0.12, h: 1.25, d: l - 1.5, mat: 'wood', col: dark });
    // تابلو و مشعل‌ها
    beam(-0.7, 2.75, l / 2 + 0.05, -0.7, 2.3, l / 2 + 0.05, 0.04, 'iron'); beam(0.7, 2.75, l / 2 + 0.05, 0.7, 2.3, l / 2 + 0.05, 0.04, 'iron'); box(0, l / 2 + 0.05, { y: f + 1.95, w: 1.8, h: 0.42, d: 0.07, mat: 'wood', solid: false }); { const [X, Z] = L(0, l / 2 + 0.1); b.geo('gold', new THREE.TorusGeometry(0.12, 0.025, 6, 16), new THREE.Matrix4().makeRotationY(yaw).setPosition(X, f + 2.16, Z)); }
    for (const k of [1, -1]) { const [X, Z] = L(k * (w / 2 - 0.14), l / 2 + 0.14); W.addFire({ x: X, y: f + 2.15, z: Z, size: 0.5, bracket: true, power: 0.9 }); } b.commit();
    // توده‌ها
    const r = rng(7), O = new THREE.Object3D(), pile = (geo, mat, n, put, col) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { O.rotation.set(0, 0, 0); O.scale.setScalar(1); const [a, h, d] = put(i); const [X, Z] = L(a, d); O.position.set(X, f + h, Z); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, new THREE.Color(col[i % col.length])); } m.computeBoundingSphere(); m.count = 0; m.castShadow = m.receiveShadow = true; ctx.scene.add(m); return m; };
    const cells = []; for (let h = 0; h < 7; h++) for (let i = 0; i < 6; i++) cells.push([-w / 2 + 0.42 + i * 0.27 + (h % 2) * 0.1, 0.13 + h * 0.225]); const log = new THREE.CylinderGeometry(0.125, 0.125, 1.9, 9).rotateX(Math.PI / 2);
    this.piles = { wood: pile(log, new THREE.MeshStandardMaterial({ roughness: 0.95 }), 42, (i) => { O.rotation.set(0, yaw + (r() - 0.5) * 0.06, 0); return [cells[i][0], cells[i][1], -0.55 + (r() - 0.5) * 0.12]; }, [0x7a5636, 0x8d6841, 0x694829]),
      stone: pile(new THREE.DodecahedronGeometry(0.21, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 60, (i) => { const h = Math.floor(i / 20); O.rotation.set(r() * 6, r() * 6, 0); O.scale.set(1, 0.8, 1); return [-0.68 + (i % 4) * 0.45 + (r() - 0.5) * 0.1, 0.14 + h * 0.28, -1.35 + (Math.floor(i / 4) % 5) * 0.4]; }, [0x9b9c98, 0x7f817f, 0xb0aea6]),
      crystal: pile(new THREE.CylinderGeometry(0.01, 0.075, 0.6, 6).translate(0, 0.3, 0), new THREE.MeshStandardMaterial({ roughness: 0.15, flatShading: true, emissive: 0x5a8fc0, emissiveIntensity: 0.55 }), 36, (i) => { O.rotation.set((r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.7); O.scale.setScalar(0.7 + r() * 0.7); return [1.35 + r() * 1.3, 0.02, -1.4 + r() * 1.9]; }, [0x9fe8ff, 0xb7a6ff, 0xa8ffe0, 0xffcdea]) };
    const [ix, iz] = L(0, l / 2 + 0.5); W.addInteractable({ id: 'storage', x: ix, y: f + 1, z: iz, r: 2.9, cooldown: 0.6, text: 'خالی کردن کوله در انبار', event: 'storage:deposit' }); W.markers.push({ name: 'انبار', x, z });
    ctx.events.on('storage:deposit', () => { const inv = ctx.services.inventory; if (!inv) return; const a = inv.takeAll(), n = Object.values(a).reduce((q, v) => q + v, 0); if (!n) return ctx.events.emit('toast', 'کوله‌ات خالی است'); for (const k in a) this.items[k] += a[k]; this._show(ctx); ctx.events.emit('storage:stored', a); ctx.events.emit('toast', 'بارت به انبار شهر رفت'); });
  },
  use(cost) { for (const k in cost) this.items[k] = Math.max(0, this.items[k] - cost[k]); this._show(this.ctx); },
  _show(ctx) { for (const k in this.piles) this.piles[k].count = Math.min(this.piles[k].instanceMatrix.count, Math.ceil(this.items[k] / (k === 'crystal' ? 2 : 3))); ctx.events.emit('storage:change'); },
  save() { return this.items; },
  load(d, ctx) { if (!this.items) return; for (const k in this.items) this.items[k] = d?.[k] || 0; this._show(ctx); },
  dispose() { this.b?.dispose(); Object.values(this.piles || {}).forEach((m) => m.removeFromParent()); },
};
