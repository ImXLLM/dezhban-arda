// آبادی‌ها: نزدیک که می‌شوی ساخته می‌شوند، دور که شدی آزاد. حالت منطقی‌شان (مالک، جمعیت، پادگان) در سرویس sim می‌ماند.
import * as THREE from 'three';
import { Builder } from '../core/Builder.js';
import { KITS } from '../core/kits.js';
import { rng, TAU } from '../core/math.js';
import { steed, COATS } from '../core/steed.js';
import { bannerTexture } from './banners.js';
const LOAD = 620, FREE = 820;
export default {
  id: 'places', label: 'بنا کردن آبادی‌ها',
  ready(ctx) { this.ctx = ctx; this.G = ctx.services.ground; if (!this.G) return; this.on = new Map(); this.jobs = []; ctx.services.places = this; this.tex = {}; ctx.events.on('realm:set', () => this.reset()); ctx.events.on('realm:owner', (id) => { const p = this.on.get(id); if (p?.ready) { this._flag(p); this._herd(p); } }); ctx.events.on('player:teleport', (q) => { this._scan(q.x, q.z, q.x, q.z); for (const p of this.on.values()) if (!p.ready && Math.hypot(p.s.x - q.x, p.s.z - q.z) < 300) this._finish(p); }); },
  reset() { for (const p of [...this.on.values()]) this._free(p); },
  _seed(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; },
  _load(s) {
    const ctx = this.ctx, seed = this._seed(s.id), b = new Builder(ctx, 'place:' + s.id, seed), P = { s, b, rand: rng(seed ^ 77), used: [], doors: [], fires: [], realm: this.G.realm, ready: false }; P.W = { heightAt: (x, z) => ctx.world.heightAt(x, z), groundAt: (...a) => ctx.world.groundAt(...a), addFire: (f) => P.fire(f) }; P.fire = (f) => { const o = { size: 1, color: 0xff9a42, power: 1, flame: true, ...f }; P.fires.push(o); return o; }; P.it = (KITS[s.module] || KITS.village)(P); this.on.set(s.id, P); this.jobs.push(P);
  },
  _step(P) { let d = true; try { d = P.it.next().done; } catch (e) { console.error('place', P.s.id, e); } if (d) { const g = P.b.commit(); g.userData.global = true; this.ctx.world.fires.push(...P.fires); this.ctx.events.emit('fires:change'); P.ready = true; P.spots = P.doors.length ? P.doors : Array.from({ length: 6 }, (_, i) => [P.s.x + Math.cos(i) * 12, P.s.z + Math.sin(i) * 12]); this._flag(P); this._talk(P); this._herd(P); this.jobs = this.jobs.filter((q) => q !== P); this.ctx.events.emit('place:ready', P); } return d; },
  _finish(P) { while (!this._step(P)); },
  _free(P) { this.jobs = this.jobs.filter((q) => q !== P); P.b.dispose(); P.steeds?.forEach((h) => h.s.dispose()); P.flag?.removeFromParent(); P.pole?.dispose(); if (P.fires.length && P.ready) { const F = new Set(P.fires), W = this.ctx.world; W.fires.splice(0, W.fires.length, ...W.fires.filter((f) => !F.has(f))); this.ctx.events.emit('fires:change'); } if (P.it2) { const I = this.ctx.world.interactables, i = I.indexOf(P.it2); if (i >= 0) I.splice(i, 1); } this.on.delete(P.s.id); this.ctx.events.emit('place:free', P); },
  /** اسب‌های چراگاه؛ روستای ویران و زیر دست اورک‌ها اسب ندارد */
  _herd(P) { P.steeds?.forEach((h) => h.s.dispose()); P.steeds = []; if (this.owner(P.s) !== 'dezh') return; const W = this.ctx.world, C = Object.values(COATS); for (const h of P.herd || []) { const s = steed(C[(h.coat + P.s.id.length) % C.length]); s.mesh.position.set(h.x, W.heightAt(h.x, h.z), h.z); s.mesh.rotation.y = h.yaw; this.ctx.scene.add(s.mesh); P.steeds.push({ s, ph: h.yaw * 3 }); } },
  owner(s) { const S = this.ctx.services.sim; return S ? S.owner(s.id) : s.owner; },
  _mat(f) { if (this.tex[f]) return this.tex[f]; const F = this.G.realm.data.factions[f], m = new THREE.MeshStandardMaterial({ map: bannerTexture(F?.banner), side: THREE.DoubleSide, roughness: 0.95 }); m.onBeforeCompile = (s) => { s.uniforms.uTime = this.ctx.uniforms.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat k0=-position.y;transformed.z+=(sin(uTime*2.6+k0*5.+position.x*2.)*.16+sin(uTime*.8)*.14+.1)*k0;'); }; m.customProgramCacheKey = () => 'flag'; return (this.tex[f] = m); },
  /** پرچم میدان؛ با عوض شدن مالک همان لحظه عوض می‌شود */
  _flag(P) {
    P.flag?.removeFromParent(); P.pole?.dispose(); P.pole = null; const { s } = P, o = this.owner(s); if (!o) return; const g = (P.flag = new THREE.Group()), geo = (this.fg ??= new THREE.PlaneGeometry(1, 1, 6, 14).translate(0, -0.5, 0)), y0 = this.ctx.world.groundAt(s.x, s.z, s.y + 3), fort = s.module === 'emberfort', px = s.x + (fort ? 6 : 0), pz = s.z + (fort ? 6 : 0), y = fort ? this.ctx.world.heightAt(px, pz) : y0, b = (P.pole = new Builder(this.ctx, 'pole', 5)); b.cylinder({ x: px, z: pz, y: y - 0.2, r: 0.12, rTop: 0.07, h: 9, seg: 8, mat: 'wood' }); b.beam([px - 1.3, y + 8.5, pz], [px + 1.3, y + 8.5, pz], 0.1); b.cylinder({ x: px, z: pz, y: y + 8.8, r: 0.14, rTop: 0.01, h: 0.5, seg: 6, mat: 'gold', solid: false }); b.commit().userData.global = true; const m = new THREE.Mesh(geo, this._mat(o)); m.position.set(px, y + 8.45, pz + 0.12); m.scale.set(2.3, 5.4, 1); m.castShadow = true; g.add(m); g.userData.global = true; this.ctx.scene.add(g);
  },
  _talk(P) { const { s } = P, W = this.ctx.world; P.it2 = W.addInteractable({ id: 'place:' + s.id, x: s.x, y: W.heightAt(s.x, s.z) + 1.2, z: s.z, r: s.module === 'emberfort' ? 6.5 : 4.6, text: s.name, event: 'place:talk', place: s.id, cooldown: 0.6 }); },
  _scan(x, z, px, pz) { for (const s of this.G.realm.places) { if (s.type === 'home') continue; const d = Math.min(Math.hypot(s.x - x, s.z - z), Math.hypot(s.x - px, s.z - pz)); const p = this.on.get(s.id); if (!p && d < LOAD) this._load(s); else if (p && d > FREE) this._free(p); } },
  update(dt, ctx) { if (!this.G) return; const c = ctx.camera.position, p = ctx.player || { vx: 0, vz: 0 }; if ((this.t = (this.t || 0) - dt) <= 0) { this.t = 0.5; this._scan(c.x, c.z, c.x + (p.vx || 0) * 7, c.z + (p.vz || 0) * 7); } for (const q of this.on.values()) for (const h of q.steeds || []) h.s.u.uPh.value = Math.sin(performance.now() / 900 + h.ph) * 0.5; const P = this.jobs[0]; if (P) { const t = performance.now(); while (performance.now() - t < 2.5 && !this._step(P)); } },
  dispose() { this.reset?.(); },
};
