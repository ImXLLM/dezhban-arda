// سواره‌نظام: اسب همراه‌ها، صف و گوهٔ سواری، تاختن از میان دشمن، و نیزه‌دارهایی که جلوی اسب می‌ایستند. عددها در config/war.js (CAV)
import * as THREE from 'three';
import { CAV } from '../config/war.js';
import { COATS } from '../core/steed.js';
import { clamp, TAU } from '../core/math.js';
const hyp = Math.hypot, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), TINT = Object.values(COATS).map((c) => new THREE.Color(c).toArray());
export default {
  id: 'cavalry', label: 'زین کردن اسب‌های سواران',
  ready(ctx) {
    this.ctx = ctx; this.C = ctx.services.combat; this.K = ctx.services.command; this.R = ctx.services.roster; if (!this.C || !this.K?.by) return; this.fast = []; this.dead = []; this.T = 0; this.fy = 0; ctx.services.cavalry = this;
    ctx.events.on('roster:reset', () => { this.dead = []; this.fast = []; }); ctx.events.on('siege:start', () => this._stable()); ctx.events.on('combat:kill', ({ u }) => { if (u.p && u.hs) { this.R.freeHorse(u.p); this._bolt(u); } });
  },
  get riders() { return this.K?.by ? [...this.K.by.values()].filter((u) => u.mt) : []; },
  _stable() { for (const u of this.K.by.values()) { u.mt = u.hs = null; } this.fast = []; },
  /** اسب بی‌سوار از میدان می‌گریزد و به اسطبل برمی‌گردد */
  _bolt(u) { const h = u.hs; u.mt = u.hs = null; h.x = u.x; h.y = u.y; h.z = u.z; h.yaw = u.yaw; h.loose = 7; this.dead.push(h); },
  _horse(u) { const s = u.p.id % 2 ? 1 : -1, a = u.yaw + Math.PI + s * 0.5; let x = u.x + Math.sin(a) * 4, z = u.z + Math.cos(a) * 4; if (this.ctx.collision.occupied(x, z, 0.8, u.y + 0.7, u.y + 2)) { x = u.x; z = u.z; } return { x, z, y: this.ctx.world.groundAt(x, z, u.y + 1.5), yaw: u.yaw, v: 0, ph: this.C.r() * TAU, g: 0, tilt: 0, l: 0, at: 0, av: 0, slow: 0, ghost: 0, out: 0, coat: u.p.id % TINT.length }; },
  // ---- راندن اسب: چرخش محدود، شتاب تدریجی، دور زدن خانه‌ها
  steer(b, h, X, Z, sp, dt) {
    const K = this.ctx.collision, W = this.ctx.world, D = hyp(X - b.x, Z - b.z); let a = D > 0.05 ? Math.atan2(X - b.x, Z - b.z) : b.yaw;
    if ((h.at -= dt) <= 0) { h.at = 0.12; h.av = 0; if (h.v > 2) { const L = Math.min(D, 3 + h.v * 0.6), free = (q) => { for (const k of [0.4, 1]) if (K.occupied(b.x + Math.sin(q) * L * k, b.z + Math.cos(q) * L * k, 0.8, b.y + 0.8, b.y + 2.2)) return false; return true; }; for (const o of [0, 0.35, -0.35, 0.75, -0.75, 1.2, -1.2]) if (free(a + o)) { h.av = o; break; } } }
    a += h.av; const df = wrap(a - b.yaw), r = CAV.turn / (1 + h.v * 0.11); b.yaw = wrap(b.yaw + clamp(df, -r * dt, r * dt)); if (Math.abs(df) > 0.5) sp *= Math.max(0.3, Math.cos(df)); h.v = Math.max(0, h.v + clamp(sp - h.v, -13 * dt, 7.5 * dt)); if (h.v < 0.02) return D;
    const s = h.v * dt, q = { x: b.x + Math.sin(b.yaw) * s, z: b.z + Math.cos(b.yaw) * s }; if (h.ghost > 0) h.ghost -= dt; else K.resolve(q, 0.5, b.y, 1.9, 0.7); const g = W.groundAt(q.x, q.z, b.y + 1.3), mv = g - b.y > 1.2 ? 0 : hyp(q.x - b.x, q.z - b.z);
    if (mv < s * 0.4) { h.v *= 0.9; if ((h.slow += dt) > 0.9) { h.ghost = 1.2; h.slow = 0; } } else h.slow = Math.max(0, h.slow - dt); if (mv) { b.x = q.x; b.z = q.z; b.y += (g - b.y) * Math.min(1, dt * 13); } return D;
  },
  _move(u, X, Z, sp, dt) { const d = this.steer(u, u.mt, X, Z, sp, dt); u.look = u.yaw; u.want = 0; u.vxs = Math.sin(u.yaw) * u.mt.v; u.vzs = Math.cos(u.yaw) * u.mt.v; return d; },
  _turn(u, a, dt) { u.mt.v = Math.max(0, u.mt.v - 13 * dt); const f = wrap(a - u.yaw); u.yaw = wrap(u.yaw + clamp(f, -1.8 * dt, 1.8 * dt)); u.look = u.yaw; u.vxs = u.vzs = 0; },
  // ---- تصمیم سوار؛ combat به جای _think پیاده صدا می‌زند
  think(u, dt) {
    const C = this.C, h = u.mt; if ((u.t -= dt) <= 0) { u.t = 0.3 + C.r() * 0.2; u.zone = C.zoneOf(u); const a = u.aggro; u.aggro = 3.4; C._pick(u); u.aggro = a; } u.wait -= dt; const f = u.foe?.alive ? u.foe : null;
    if (f && u.wait <= 0 && u.atk <= 0) { const d = hyp(f.x - u.x, f.z - u.z); if (u.bow ? d < u.range * 0.8 : d < u.range + 0.6 && h.v < 6) { u.atk = 0.001; u.struck = false; u.at = f; u.wait = u.cd * (0.85 + C.r() * 0.4); } }
    const o = this.K.order; if (h.off) this._turn(u, u.yaw, dt); else if (o === 'charge' && this._charge(u, dt)); else if (o === 'hold' && this.K.anchor) this._line(u, dt); else this._wedge(u, dt);
    if (h.v > CAV.min) this._contact(u, h.v, Math.sin(u.yaw), Math.cos(u.yaw), dt); const e = h.e?.alive && !h.out ? hyp(h.e.x - u.x, h.e.z - u.z) : 99; h.l += ((o === 'charge' && h.v > 4 && e < 45) || (f && !u.bow) ? 1 : 0) * dt * 3 - dt * 1.4; h.l = clamp(h.l);
  },
  _slot(u) { const i = Math.max(0, u.ci ?? 0); return [(i % 2 ? 1 : -1) * (Math.floor(i / 2) + 1), Math.floor(i / 2) + 1]; },
  /** گوه پشت سر بازیکن */
  _wedge(u, dt) {
    const p = this.ctx.player, [s, r] = this._slot(u), fx = Math.sin(this.fy), fz = Math.cos(this.fy), X = p.x + fz * s * 2.3 - fx * (r * 2.5 + 0.8), Z = p.z - fx * s * 2.3 - fz * (r * 2.5 + 0.8), dx = X - u.x, dz = Z - u.z, d = hyp(dx, dz), v = p.speed || 0;
    if (v < 1.5) { if (d < 1.7 || (d < 3 && u.mt.v < 0.4)) return this._turn(u, this.fy, dt); return this._move(u, X, Z, Math.min(9, 1.2 + d * 0.9), dt); }
    if (d > 13) return this._move(u, X + (p.vx || 0) * 0.6, Z + (p.vz || 0) * 0.6, 17, dt); const al = dx * fx + dz * fz, k = Math.max(4, v * 0.8); this._move(u, X + fx * k, Z + fz * k, clamp(v + al * 1.3, 0, 17.5), dt);
  },
  /** صف شانه‌به‌شانه؛ بازیکن وسط صف است */
  _line(u, dt) { const [x, , z, a] = this.K.anchor, [s] = this._slot(u), X = x + Math.cos(a) * s * 2.2, Z = z - Math.sin(a) * s * 2.2, d = hyp(X - u.x, Z - u.z); if (d < 1.1 || (d < 2.2 && u.mt.v < 0.3)) this._turn(u, a + Math.PI, dt); else this._move(u, X, Z, Math.min(10, 1 + d * 0.8), dt); },
  /** تاختن: از میان دشمن رد شو، فاصله بگیر، برگرد */
  _charge(u, dt) {
    const h = u.mt, C = this.C; if (h.out > 0) { h.out -= dt; this._move(u, h.ox, h.oz, CAV.speed, dt); return true; }
    if ((h.pt = (h.pt || 0) - dt) <= 0 || !h.e?.alive) { h.pt = 0.5; let m = CAV.see, b = null; for (const e of C.units) { if (e.side !== 1 || !e.alive || e.yield || e.climb) continue; let d = hyp(e.x - u.x, e.z - u.z); if (d > CAV.see) continue; for (const r of this.on) if (r !== u && r.mt?.e === e) d += 7; if (e.brace > 0) d += 6; if (d < m) { m = d; b = e; } } h.e = b; }
    const e = h.e; if (!e) return false; const d = hyp(e.x - u.x, e.z - u.z), df = Math.abs(wrap(Math.atan2(e.x - u.x, e.z - u.z) - u.yaw));
    if (u.bow) { const a = Math.atan2(u.x - e.x, u.z - e.z) + (u.p.id % 2 ? 0.5 : -0.5); if (d > 34) this._move(u, e.x, e.z, 13, dt); else this._move(u, e.x + Math.sin(a) * 22, e.z + Math.cos(a) * 22, 9, dt); return true; }
    if (d < 11 && df > 1 && h.v > 3) this._through(u, 1.5); this._move(u, e.x, e.z, CAV.speed, dt); return true;
  },
  _through(u, t) { const h = u.mt; if (h.out > 0) return; h.out = t; h.ox = u.x + Math.sin(u.yaw) * 40; h.oz = u.z + Math.cos(u.yaw) * 40; },
  // ---- برخورد اسب تازان. u.me یعنی خود بازیکن
  _contact(u, v, hx, hz) {
    const C = this.C, E = this.ctx.events, me = !!u.me, k = clamp(v / 14, 0.35, 1.15);
    for (const e of C.units) {
      if (e.side !== 1 || !e.alive || e.yield || e.climb || (e.tr || 0) > this.T) continue; const dx = e.x - u.x, dz = e.z - u.z; if (dx > 2.4 || dx < -2.4 || dz > 2.4 || dz < -2.4 || Math.abs(e.y - u.y) > 1.8) continue; const al = dx * hx + dz * hz, la = Math.abs(dx * hz - dz * hx); if (al < -0.3 || al > 2.3 || la > (me ? 0.95 : 1.25)) continue;
      const face = e.brace > 0 && -(dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)) / (hyp(dx, dz) || 1) > 0.6;
      if (face) { e.tr = this.T + 1.2; E.emit('sfx', { id: 'ram', at: e }); C.hurt(u, CAV.pike * k, e, { pierce: true, push: 0.1 }); C.hurt(e, (me ? 16 : u.dmg) * k, u, { push: 0.5, pierce: true }); if (me) { const p = this.ctx.player; p.vx *= 0.2; p.vz *= 0.2; } else if (u.alive) { u.mt.v *= 0.35; if (C.r() < CAV.fall) this._fall(u); else this._through(u, 1.4); } this._tip(); if (!me && !u.mt) return; continue; }
      const w = me ? CAV.trample : (u.bow ? CAV.trample * 0.8 : u.dmg * (/spear/.test(u.kind) ? CAV.lance : CAV.blade)), big = e.kind === 'brute'; e.tr = this.T + 0.8; C.hurt(e, w * k, u, { pierce: true, push: big ? 0.4 : 1 * k }); E.emit('sfx', { id: 'push', at: e }); if (me) { E.emit('player:hit', { u: e }); const p = this.ctx.player; p.vx *= big ? 0.7 : 0.92; p.vz *= big ? 0.7 : 0.92; } else { u.mt.v *= big ? 0.72 : 0.92; this._through(u, 1.7); }
      if (e.alive) { e.down = e.down0 = big ? 0.7 : 1.5; e.atk = 0; e.brace = 0; } else for (const q of C.units) if (q.side === 1 && q.alive && q.kind !== 'brute' && q.kind !== 'pike' && !q.p && hyp(q.x - e.x, q.z - e.z) < 8 && C.r() < CAV.panic) { q.scared = 2 + C.r() * 1.5; q.sx = u.x; q.sz = u.z; }
    }
  },
  _tip() { if (this.told) return; this.told = true; this.ctx.events.emit('toast', 'نیزه‌دارها جلوی اسب می‌ایستند. از پهلو یا پشت به آن‌ها بزن'); },
  /** اسب زخمی می‌افتد و از دست می‌رود؛ سوارش پیاده ادامه می‌دهد */
  _fall(u) { const h = u.hs; Object.assign(h, { x: u.x, y: u.y, z: u.z, yaw: u.yaw, fell: 0.001, side: this.C.r() < 0.5 ? 1 : -1 }); this.dead.push(h); u.mt = u.hs = null; u.down = u.down0 = 1.5; u.p.gear.h = null; u.x += Math.cos(u.yaw) * 1.3; u.z -= Math.sin(u.yaw) * 1.3; this.ctx.events.emit('toast', `اسب ${u.p.name} افتاد. پیاده می‌جنگد`); this.R._ch(); },
  /** سواری که به سمت این نیزه‌دار می‌تازد */
  threat(e) { let b = null, m = CAV.brace; for (const f of this.fast) { const dx = e.x - f.x, dz = e.z - f.z, d = hyp(dx, dz); if (d < m && (dx * f.hx + dz * f.hz) / (d || 1) > 0.55) { m = d; b = f; } } return b; },
  // ---- سوار و پیاده شدن، اسب بی‌سوار
  _keep(u, dt, S, p) {
    const c = this.ctx, home = S.siege || c.services.realmMap?.inHome(u.x, u.z, 3); if (!u.p.gear.h || home) { if (u.hs) u.mt = u.hs = null; return; } if (!u.hs) u.hs = this._horse(u); const h = u.hs, o = this.K.order, want = u.fi >= 0 && (o === 'follow' ? !!S.ride : !!u.mt || !!S.ride);
    if (u.mt) { h.off = !want; if (h.off && h.v < 0.6) { u.mt = null; h.off = false; Object.assign(h, { x: u.x, y: u.y, z: u.z, yaw: u.yaw, v: 0 }); const s = u.p.id % 2 ? 1.2 : -1.2; u.x += Math.cos(h.yaw) * s; u.z -= Math.sin(h.yaw) * s; u.y = c.world.groundAt(u.x, u.z, u.y + 1); } }
    else { const d = hyp(h.x - u.x, h.z - u.z); if (d > 75) { u.hs = null; return; } if (want && !(u.down > 0)) { if (d < 2.6) { u.x = h.x; u.z = h.z; u.y = h.y; u.yaw = u.look = h.yaw; u.mt = h; h.out = 0; h.e = null; u.route = null; } else this.steer(h, h, u.x, u.z, Math.min(15, 2 + d), dt); } else { if (d > 15) h.go = true; if (d < 5) h.go = false; if (h.go) this.steer(h, h, u.x, u.z, Math.min(11, d), dt); else h.v = Math.max(0, h.v - 12 * dt); } }
    this._gait(h, u.mt ? u : h, dt);
  },
  _gait(h, b, dt) { const v = h.v, g = v < 0.3 ? 0 : v < 9 ? 0.55 + v * 0.03 : 1.15; h.g += (g - h.g) * Math.min(1, dt * 5); h.ph = (h.ph + dt * (v < 0.3 ? 0.5 : 3.6 + v * 0.62)) % (TAU * 8); const W = this.ctx.world, sx = Math.sin(b.yaw) * 0.9, sz = Math.cos(b.yaw) * 0.9, t = clamp(Math.atan2(W.heightAt(b.x - sx, b.z - sz) - W.heightAt(b.x + sx, b.z + sz), 1.8), -0.45, 0.45); h.tilt += (t - h.tilt) * Math.min(1, dt * 6); },
  update(dt, ctx) {
    if (!this.K?.by) return; const S = ctx.state, p = ctx.player; if (S.paused || S.hold || !p) return; dt = Math.min(dt, 0.05); this.T += dt; const v = p.speed || 0; if (v > 2) this.fy += wrap(Math.atan2(p.vx, p.vz) - this.fy) * Math.min(1, dt * 4); else if (S.ride) this.fy += wrap(p.yaw + Math.PI - this.fy) * Math.min(1, dt * 1.2);
    const A = [...this.K.by.values()]; let i = 0; for (const u of A) if (u.p) this._keep(u, dt, S, p); this.on = A.filter((u) => u.mt); this.on.sort((a, b) => a.fi - b.fi).forEach((u) => { u.ci = i++; });
    for (let a = 0; a < this.on.length; a++) for (let b = a + 1; b < this.on.length; b++) { const q = this.on[a], w = this.on[b], dx = w.x - q.x, dz = w.z - q.z, d = hyp(dx, dz); if (d < 1.7 && d > 0.01) { const k = ((1.7 - d) / d) * Math.min(1, dt * 5) * 0.5; this.C._nudge(w, dx * k, dz * k); this.C._nudge(q, -dx * k, -dz * k); } }
    this.fast = this.on.filter((u) => u.mt.v > 6).map((u) => ({ x: u.x, z: u.z, hx: Math.sin(u.yaw), hz: Math.cos(u.yaw), u })); if (S.ride && v > 7) { const hx = p.vx / v, hz = p.vz / v; this.fast.push({ x: p.x, z: p.z, hx, hz, me: true }); if (S.hp > 0) this._contact(this.C.me, v, hx, hz); }
    if ((this.ht = (this.ht || 0) - dt) <= 0) { const m = this.on.filter((u) => u.mt.v > 3); this.ht = m.length ? 0.34 / Math.min(3, m.length) + 0.05 : 0.3; if (m.length) ctx.events.emit('sfx', { id: 'hoof', at: m[(this.C.r() * m.length) | 0] }); }
    this.dead = this.dead.filter((h) => { if (h.loose > 0) { h.loose -= dt; this.steer(h, h, h.x + Math.sin(h.yaw) * 20, h.z + Math.cos(h.yaw) * 20, 13, dt); this._gait(h, h, dt); return h.loose > 0; } h.fell += dt; return h.fell < 40; }); const n = S.ride ? 1 + this.on.length : 0; if (n !== this.n) { this.n = n; ctx.events.emit('order', this.K.order); }
  },
  /** رسم اسب‌ها و سوارها؛ combat میان begin و end صدا می‌زند */
  draw(D) {
    if (!this.K?.by) return; const cp = this.ctx.camera.position, near = (b) => (b.x - cp.x) ** 2 + (b.z - cp.z) ** 2 < 1.3; for (const u of this.K.by.values()) { const h = u.hs; if (!h || !u.alive) continue; const b = u.mt ? u : h; if (near(b)) continue; D.add('steed', b.x, b.y, b.z, b.yaw, 1, h.tilt, h.ph, h.g, 0, 0, TINT[h.coat]); if (u.mt) D.add('r' + u.kind, b.x, b.y, b.z, b.yaw, 1, h.tilt + (u.flinch > 0 ? -0.1 : 0), h.ph * 2, 0.0, u.atk, h.l, u.tint, 0.6 + Math.abs(Math.sin(h.ph)) * 0.05 * h.g); }
    for (const h of this.dead) { const k = h.fell ? Math.min(1, h.fell / 0.5) : 0; D.add('steed', h.x, h.y + k * 0.24 - Math.max(0, (h.fell || 0) - 34) * 0.15, h.z, h.yaw, 1, h.tilt, h.ph, h.fell ? 0 : h.g, 0, 0, TINT[h.coat], 0, k * k * 1.5 * (h.side || 0)); }
  },
};
