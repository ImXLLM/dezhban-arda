// دسته‌های زنده: وقتی کاروان، گشت، سپاه یا پادگانی نزدیک بازیکن است، آدم‌های واقعی می‌شود؛ تلفاتش به شبیه‌ساز برمی‌گردد.
import * as THREE from 'three';
import { GEAR } from '../config/war.js';
import { count } from '../core/sim.js';
import { steed, wagon, COATS } from '../core/steed.js';
import { rng, TAU } from '../core/math.js';
import { fa } from '../core/fa.js';
const IN = 185, OUT = 250, hyp = Math.hypot, CLOTH = [[0.62, 0.28, 0.2], [0.3, 0.42, 0.55], [0.62, 0.52, 0.32], [0.36, 0.46, 0.3], [0.5, 0.4, 0.5], [0.75, 0.68, 0.55]];
const TINT = { dezh: [0.85, 1, 1.1], bisheh: [0.55, 1.35, 0.5], marjan: [2.6, 0.85, 0.5], khor: [2.8, 1.5, 0.35], kuch: [1, 1, 1] };
export default {
  id: 'bands', label: 'راه انداختن کاروان‌ها',
  ready(ctx) {
    this.ctx = ctx; this.sim = ctx.services.sim; this.C = ctx.services.combat; if (!this.sim || !this.C) return; const E = ctx.events; this.on = new Map(); this.pl = new Map(); this.bags = []; this.r = rng(404); ctx.services.bands = this;
    E.on('bands:park', () => this.park()); E.on('siege:start', () => this.park()); E.on('realm:set', () => this.park()); E.on('place:free', (P) => this._leave(P.s.id)); E.on('player:teleport', () => { this.t = 0; });
    E.on('realm:owner', (id) => this._leave(id)); E.on('combat:kill', (o) => this._kill(o)); E.on('loot:take', (it) => this._take(it));
  },
  park() { for (const id of [...this.on.keys()]) this._off(id); for (const id of [...this.pl.keys()]) this._leave(id); this.t = 0.4; },
  // ---- ساختن آدم‌ها
  _man(f, k, x, z, extra) {
    const C = this.C, W = this.ctx.world, foe = this.sim.hostile(f), side = foe ? 1 : 0, y = W.groundAt(x, z, W.heightAt(x, z) + 1), T = { ember: 'ember', pike: 'pike', emberBow: 'archer', brute: 'brute', hill: 'hill' }[k];
    if (T) return C.foe(T, x, z, y, { side, k, aggro: k === 'emberBow' ? undefined : 21, yields: false, ...extra }); const w = GEAR[k.replace('S', '')] || GEAR.spear, bow = k === 'bow'; return C.spawn({ side, k, kind: k, name: this.sim.faction(f)?.name, bow, hp: 72, max: 72, dmg: w.dmg * 0.85, range: w.range, cd: w.cd * 1.1, block: k.endsWith('S') ? 0.3 : 0, speed: 4, aggro: 18, x, y, z, tint: TINT[f] || [1, 1, 1], ...extra });
  },
  _form(b, i) { const c = b.kind === 'caravan', p = this.sim.at(b, (c ? 3 : 1) + Math.floor(i / 2) * (c ? 2.2 : 1.7)), o = (i % 2 ? 1 : -1) * (c ? 1.9 : 0.85); return [p.x + p.tz * o, p.z - p.tx * o, Math.atan2(p.tx, p.tz)]; },
  _spawn(b) {
    const o = { b, us: [] }; let i = 0; b.live = true; b.hold = 0; for (const k in b.units) for (let n = 0; n < b.units[k]; n++) { const [x, z, a] = this._form(b, i), u = this._man(b.f, k, x, z, { band: b.id, yaw: a, look: a }); u.bi = i++; u.act = (u, dt) => this._march(b, u, dt); o.us.push(u); }
    if (b.kind === 'caravan') { o.st = steed([COATS.bay, COATS.dun, COATS.dark][b.id.length % 3]); o.wg = wagon(); o.ph = 0; this.ctx.scene.add(o.st.mesh, o.wg); } this.on.set(b.id, o);
  },
  _off(id) { const o = this.on.get(id); if (!o) return; this.C.clear((u) => u.band === id); o.st?.dispose(); o.wg?.removeFromParent(); o.b.live = false; o.b.hold = 0; this.on.delete(id); },
  _march(b, u, dt) {
    const C = this.C, S = this.sim; if (b.siege) { const s = S.R.byId.get(b.to), a = u.bi * 2.4, r = 3 + (u.bi % 5) * 1.5; u.aggro = u.bow ? undefined : 26; if (C.walkTo(u, s.x + Math.cos(a) * r, s.z + Math.sin(a) * r, dt, u.speed) < 1) u.want = 0; return; }
    const [x, z, a] = this._form(b, u.bi), d = hyp(x - u.x, z - u.z), sp = b.wait > 0 ? 1.6 : { caravan: 2.1, patrol: 2.5, warband: 2.7, relief: 3.1 }[b.kind]; if (d < 0.5) { u.look = a; return; } C.walkTo(u, x, z, dt, Math.min(u.speed * 1.25, sp + Math.max(0, d - 0.7) * 1.1));
  },
  // ---- آبادی: پادگان و مردم
  _enter(P) {
    const { s } = P, S = this.sim, st = S.S.places[s.id], K = this.ctx.collision, W = this.ctx.world, r = rng(s.id.length * 77 + 5), foe = S.hostile(st.owner), us = [], spot = (R0, R1, i) => { for (let q = 0; q < 14; q++) { const a = i * 2.39996 + q * 0.7, R = R0 + (R1 - R0) * ((i * 0.37 + q * 0.21) % 1), x = s.x + Math.cos(a) * R, z = s.z + Math.sin(a) * R, y = W.groundAt(x, z, W.heightAt(x, z) + 1.2); if (!K.occupied(x, z, 0.4, y + 0.4, y + 1.7) && Math.abs(y - W.heightAt(x, z)) < 0.8) return [x, y, z, a]; } return [s.x + 5, W.heightAt(s.x + 5, s.z + 5), s.z + 5, 0]; };
    if (st.owner) { let i = 0; for (const k in st.gar) for (let n = 0; n < Math.min(26, st.gar[k]); n++) { const q = spot(foe ? 7 : 8, s.r * (foe ? 0.72 : 0.85), i++), u = this._man(st.owner, k, q[0], q[2], { place: s.id, aggro: k === 'emberBow' ? undefined : foe ? 24 : 26 }); u.yaw = u.look = Math.PI / 2 - q[3]; u.post = q; u.leash = [q[0], q[1], q[2]]; if (foe) u.leash = null; u.act = (u, dt) => { if (this.C.walkTo(u, u.post[0], u.post[2], dt, 2.4) < 0.6) u.look = Math.PI / 2 - u.post[3]; }; us.push(u); } }
    if (!foe && st.pop) { const n = Math.min(this.ctx.quality.name === 'low' ? 8 : 16, Math.ceil(st.pop / 9)), D = P.spots; for (let i = 0; i < n; i++) { const d = D[(r() * D.length) | 0], x = d[0] + (r() - 0.5) * 3, z = d[1] + (r() - 0.5) * 3, u = this.C.spawn({ side: 0, civ: true, place: s.id, kind: r() < 0.5 ? 'folk' : 'folkw', name: 'رهگذر', hp: 30, max: 30, aggro: 0, speed: 1.3 + r() * 0.5, x, z, y: W.groundAt(x, z, W.heightAt(x, z) + 1), tint: CLOTH[(r() * CLOTH.length) | 0], scale: 0.94 + r() * 0.08 }); u.idle = r() * 9; u.act = (u, dt) => this._stroll(P, u, dt); us.push(u); } }
    this.pl.set(s.id, { P, us, foe });
  },
  _stroll(P, u, dt) { if (u.scare > 0) u.scare -= dt; if (u.idle > 0) { u.idle -= dt; return; } if (!u.go) { const D = P.spots, d = this.r() < 0.45 ? [P.s.x + (this.r() - 0.5) * 16, P.s.z + (this.r() - 0.5) * 16] : D[(this.r() * D.length) | 0]; u.go = [d[0] + (this.r() - 0.5) * 2.4, d[1] + (this.r() - 0.5) * 2.4]; u.gt = 0; } u.gt += dt; if (this.C.walkTo(u, u.go[0], u.go[1], dt, u.scare > 0 ? 3.6 : u.speed) < 0.8 || u.gt > 40) { u.go = null; u.idle = 2 + this.r() * 11; } },
  _leave(id) { if (!this.pl.has(id)) return; this.C.clear((u) => u.place === id); this.pl.delete(id); },
  // ---- نتیجهٔ نبرد
  _kill({ u, by }) {
    const S = this.sim, mine = !!(by?.me || by?.p); if (u.band) { const o = this.on.get(u.band); if (!o) return; const b = o.b; if (b.units[u.k] > 0 && --b.units[u.k] === 0) delete b.units[u.k]; o.mine ||= mine; o.dead = (o.dead || 0) + 1; o.kills = { ...o.kills, [u.k]: (o.kills?.[u.k] || 0) + 1 }; if (count(b.units) === 0) { this._drop(u, o, b.cargo, b.coin); if (S.hostile(b.f) && o.mine) this.ctx.events.emit('toast', b.kind === 'warband' ? 'سپاه اخگری از هم پاشید' : 'دستهٔ اخگری از پا افتاد'); const p = this.ctx.player, near = p && hyp(p.x - u.x, p.z - u.z) < 160; if (b.siege) S.repelled(b, near); S.wiped(b, o.mine); this._off(b.id); this.ctx.events.emit('band:gone', b); } }
    else if (u.place) { const st = S.S.places[u.place], o = this.pl.get(u.place); if (!st) return; if (u.civ) { st.pop = Math.max(0, st.pop - 1); return; } if (st.gar[u.k] > 0 && --st.gar[u.k] === 0) delete st.gar[u.k]; if (o) { o.mine ||= mine; o.kills = { ...o.kills, [u.k]: (o.kills?.[u.k] || 0) + 1 }; } if (count(st.gar) === 0) { const sg = S.S.bands.find((b) => b.siege && b.to === u.place); if (sg) { S.fallen(sg); if (sg.gone) this._occupy(sg); } else if (S.hostile(st.owner)) { this._drop(u, o || {}, {}, 30); this.ctx.events.emit('toast', `«${S.name(u.place)}» دیگر مدافعی ندارد. برو کنار پرچمش`); this.ctx.events.emit('place:clear', u.place); } } }
  },
  /** مهاجم‌هایی که شهر را گرفتند همان‌جا پادگان می‌شوند */
  _occupy(b) { this._leave(b.to); this._off(b.id); this.t = 0; },
  _drop(u, o, cargo = {}, coin = 0) {
    const K = o.kills || {}, g = {}, add = (k, n) => { const q = Math.floor(n) + (this.r() < n % 1 ? 1 : 0); if (q > 0) g[k] = (g[k] || 0) + q; }; if (this.sim.hostile(u.side ? 'akhgar' : null)) { add('sword', (K.ember || 0) * 0.16 + (K.brute || 0) * 0.5); add('spear', (K.pike || 0) * 0.4); add('bow', (K.emberBow || 0) * 0.35); add('shield', (K.ember || 0) * 0.08 + (K.brute || 0) * 0.35); add('mail', (K.brute || 0) * 0.4); coin = (coin || 0) + count(K) * 3; }
    if (!count(g) && !count(cargo) && !coin) return; const W = this.ctx.world, y = W.groundAt(u.x, u.z, u.y + 0.8), m = new THREE.Mesh((this.sg ??= new THREE.SphereGeometry(0.42, 12, 8).scale(1.15, 0.75, 1)), (this.sm ??= new THREE.MeshStandardMaterial({ color: 0xa8865a, roughness: 1 }))); m.position.set(u.x, y + 0.24, u.z); m.castShadow = true; m.userData.global = true; this.ctx.scene.add(m); const it = W.addInteractable({ id: 'loot' + u.id, x: u.x, y: y + 1, z: u.z, r: 2.6, text: 'برداشتن غنیمت', event: 'loot:take', cooldown: 0.4, g, cargo: { ...cargo, coin: (cargo.coin || 0) + coin }, m, t: 900 }); this.bags.push(it); while (this.bags.length > 12) this._bag(this.bags[0]);
  },
  _bag(it) { it.m.removeFromParent(); this.bags = this.bags.filter((q) => q !== it); const I = this.ctx.world.interactables, i = I.indexOf(it); if (i >= 0) I.splice(i, 1); },
  _take(it) { if (!this.bags.includes(it)) return; const R = this.ctx.services.roster, V = this.ctx.services.inventory, t = []; for (const k in it.g) { if (R) R.d.stock[k] += it.g[k]; t.push(`${fa(it.g[k])} ${GEAR[k].name}`); } for (const k in it.cargo) if (it.cargo[k]) V?.add(k, it.cargo[k]); R?._ch(); if (t.length) this.ctx.events.emit('toast', `به اسلحه‌خانه رفت: ${t.join('، ')}`); this._bag(it); },
  update(dt, ctx) {
    if (!this.on) return; const S = ctx.state, p = ctx.player, C = this.C, M = this.sim; if (!p || S.siege || S.paused || S.cine) return; if (S.flags?.horde) { if (this.on.size || this.pl.size) this.park(); return; }
    if ((this.t = (this.t || 0) - dt) <= 0) {
      this.t = 0.5; for (const b of M.S.bands) { const q = M.at(b), d = hyp(q.x - p.x, q.z - p.z), o = this.on.has(b.id); if (!o && d < IN && !ctx.services.realmMap.inHome(q.x, q.z, -6)) this._spawn(b); else if (o && d > OUT) this._off(b.id); } for (const id of [...this.on.keys()]) if (!M.S.bands.some((b) => b.id === id)) this._off(id);
      const PL = ctx.services.places?.on; if (PL) for (const P of PL.values()) { const d = hyp(P.s.x - p.x, P.s.z - p.z) - P.s.r * 0.6, o = this.pl.has(P.s.id); if (!o && P.ready && d < IN - 25) this._enter(P); else if (o && d > OUT) this._leave(P.s.id); }
      let foe = false; for (const o of this.on.values()) { let f = false; for (const u of o.us) if (u.alive && u.foe?.alive && hyp(u.foe.x - u.x, u.foe.z - u.z) < (o.b.kind === 'warband' ? 8 : 30)) f = true; if (f) o.b.hold = 2.5; o.fight = f; } let near = 1e9; for (const u of C.units) if (u.side === 1 && u.alive) { foe = true; near = Math.min(near, hyp(u.x - p.x, u.z - p.z)); if (u.foe?.alive) for (const id of this.pl.keys()) for (const v of this.pl.get(id).us) if (v.civ && v.alive && hyp(v.x - u.x, v.z - u.z) < 14) { v.scare = 4; if (!v.go || v.idle > 0) { v.idle = 0; v.go = [v.x + (v.x - u.x) * 2, v.z + (v.z - u.z) * 2]; v.gt = 0; } } }
      C.me.on = foe; C.me.alive = S.hp > 0; S.danger = near; for (const b of [...this.bags]) { b.t -= 0.5; if (b.t <= 0) this._bag(b); }
    }
    for (const o of this.on.values()) if (o.st) { const b = o.b, mv = !(b.wait > 0 || b.hold > 0), q = M.at(b), w = M.at(b, 3), W = ctx.world, y = W.groundAt(q.x, q.z, W.heightAt(q.x, q.z) + 1.5), yw = W.groundAt(w.x, w.z, W.heightAt(w.x, w.z) + 1.5), a = Math.atan2(q.x - w.x, q.z - w.z) || 0, t = Math.atan2(yw - y, 3); o.ph += dt * (mv ? 4.6 : 0.4); o.st.u.uPh.value = o.ph; o.st.u.uGait.value += ((mv ? 0.5 : 0) - o.st.u.uGait.value) * Math.min(1, dt * 3); o.st.mesh.position.set(q.x, y, q.z); o.st.mesh.rotation.set(t, a, 0, 'YXZ'); o.wg.position.set(w.x, yw, w.z); o.wg.rotation.set(t, a, 0, 'YXZ'); }
  },
  dispose() { this.park?.(); },
};
