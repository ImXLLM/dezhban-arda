// هستهٔ نبرد: واحدها، هدف‌گیری، راه رفتن، ضربه، تیر، مرگ. سناریو (siege) و فرمان (command) فقط مقصد و وظیفه می‌دهند.
import * as THREE from 'three';
import { Crowd } from '../core/troops.js';
import { Nav } from '../core/nav.js';
import { navDef, GEAR, FIST, FOES, RANKS, DIFFICULTY } from '../config/war.js';
import { rng, TAU, clamp } from '../core/math.js';
const HB = 206, field = (u) => u.x > HB || u.x < -HB || u.z > HB || u.z < -HB, hyp = Math.hypot, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), SW = 0.6;
export default {
  id: 'combat', label: 'تیز کردن شمشیرها',
  ready(ctx) {
    this.ctx = ctx; this.r = rng(909); this.units = []; this.corpses = []; this.arrows = []; this.stuck = []; this.n = 0; this.nav = new Nav(navDef(ctx.layout), ctx.world); this.crowd = new Crowd(ctx);
    const g = new THREE.CylinderGeometry(0.012, 0.012, 0.8, 4).rotateX(Math.PI / 2), m = new THREE.MeshStandardMaterial({ color: 0xc9b58c, roughness: 0.9, emissive: 0x3a2c16 }); this.am = new THREE.InstancedMesh(g, m, 260); this.am.frustumCulled = false; this.am.count = 0; ctx.scene.add(this.am); this.O = new THREE.Object3D();
    this.bits = Array.from({ length: 90 }, () => ({ l: 0 })); this.bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 1 }), 90); this.bm.frustumCulled = false; this.bm.count = 0; for (let i = 0; i < 90; i++) this.bm.setColorAt(i, new THREE.Color(0x777777)); ctx.scene.add(this.bm); this.bi = 0;
    this.me = { side: 0, me: true, x: 0, y: 0, z: 0, hp: 1, alive: true, r: 0.35, zone: '' }; ctx.services.combat = this;
  },
  // ---- واحدها
  spawn(o) { const u = { id: ++this.n, side: 1, kind: 'ember', x: 0, y: 0, z: 0, yaw: 0, hp: 50, max: 50, dmg: 10, range: 1.9, cd: 1.3, speed: 3.6, dr: 0, block: 0, scale: 1, alive: true, t: this.r() * 0.6, wait: 0, atk: 0, ph: this.r() * TAU, walk: 0, look: this.r() * TAU, tint: [1, 1, 1], ghost: 0, slow: 0, vy: 0, zone: '', ...o }; u.scale *= 0.96 + this.r() * 0.08; this.units.push(u); return u; },
  foe(type, x, z, y, extra) { const f = FOES[type]; return this.spawn({ side: 1, type, name: f.name, kind: f.kind, hp: f.hp, max: f.hp, dmg: f.dmg, range: f.range, cd: f.cd, speed: f.speed * (0.92 + this.r() * 0.16), dr: f.dr || 0, block: f.block || 0, scale: f.scale, bow: type === 'archer', x, z, y: y ?? this.ctx.world.groundAt(x, z, this.ctx.world.heightAt(x, z) + 0.8), yaw: Math.PI, ...extra }); },
  /** نوع پیکره و آمار یک سرباز از روی تجهیزاتش */
  outfit(u, p) { const w = GEAR[p.gear.w] || FIST, k = p.gear.w; u.kind = !k ? 'bare' : k === 'bow' ? 'bow' : k + (p.gear.s ? 'S' : ''); u.dmg = w.dmg * (1 + p.rank * 0.18 + Math.min(0.25, p.xp / 400)); u.range = w.range; u.cd = w.cd; u.bow = k === 'bow'; u.dr = p.gear.a ? GEAR.mail.dr : 0; u.block = p.gear.s ? GEAR.shield.block : 0; const max = RANKS[p.rank].hp; if (u.max !== max) { u.hp = (u.hp / u.max) * max; u.max = max; } u.name = p.name; u.tint = p.rank ? [1.9, 1.25, 0.35] : p.to === 'me' ? [0.7, 1.5, 0.9] : [0.85 + (p.id % 5) * 0.08, 0.9 + (p.id % 3) * 0.1, 0.85]; },
  clear(f = () => true) { this.units = this.units.filter((u) => !f(u)); this.corpses = this.corpses.filter((u) => !f(u)); },
  // ---- کجاست؟ برای این‌که تیر از میان دیوار رد نشود
  zoneOf(u) { if (field(u)) return 'field'; const L = this.ctx.layout, H = L.citadel, r = hyp(u.x - H.x, u.z - H.z); if (r < 30.6 && u.y > 10) return u.y > 18 ? 'high' : 'keep'; if (r < 34.5 && u.y > 18) return 'high'; if (L.causeway.path.nearest(u.x, u.z).dist < 3.6 && u.z > 16) return 'out'; const w = L.wallZ(u.x); return u.y > 10.4 ? 'high' : u.z > w ? 'out' : 'in'; },
  sees(a, b) { return a.zone === b.zone || (a.zone === 'high' && b.zone !== 'keep') || (b.zone === 'high' && a.zone !== 'keep'); },
  // ---- آسیب
  hurt(u, d, by, o = {}) {
    if (!u.alive) return 0; const E = this.ctx.events; if (u.me) { E.emit('player:hurt', { d, by, ...o }); return d; }
    if (u.block && !o.pierce && this.r() < u.block) { E.emit('sfx', { id: 'shield', at: u }); this.puff(u.x, u.y + 1.2, u.z, 0x9a8a6a, 2); return 0; }
    d *= 1 - u.dr; if (u.side === 0) d *= DIFFICULTY[this.ctx.services.roster?.d.diff ?? 1].k; u.hp -= d; u.flinch = 0.2; if (by) { const l = hyp(u.x - by.x, u.z - by.z) || 1, k = o.push ?? 0.25; if (!u.climb && !u.mt) { u.kx = ((u.x - by.x) / l) * k * 6; u.kz = ((u.z - by.z) / l) * k * 6; } if (!u.foe?.alive || (by.me && this.r() < 0.6)) u.foe = by; }
    E.emit('sfx', { id: 'hit', at: u }); this.puff(u.x, u.y + 1.2, u.z, u.side ? 0x2a2320 : 0x6b4a3a, 3);
    if (u.hp <= 0) this.kill(u, by); return d;
  },
  kill(u, by) { if (!u.alive) return; u.alive = false; u.dead = 0; u.fall = this.r() < 0.5 ? 1 : -1; u.vy = u.climb ? 1 : 0; this.corpses.push(u); E: { const E = this.ctx.events; E.emit('sfx', { id: 'die', at: u }); E.emit('combat:kill', { u, by }); if (by?.p) by.p.kills++; } if (this.corpses.length > 70) this.corpses.shift(); },
  puff(x, y, z, c, n) { const col = (this.col ??= new THREE.Color()).set(c); for (let i = 0; i < n; i++) { const b = this.bits[(this.bi = (this.bi + 1) % 90)]; Object.assign(b, { x, y, z, vx: (this.r() - 0.5) * 2.4, vy: 1 + this.r() * 1.8, vz: (this.r() - 0.5) * 2.4, l: 0.5 + this.r() * 0.3, s: 0.03 + this.r() * 0.05 }); this.bm.setColorAt(this.bi, col); } this.bm.instanceColor.needsUpdate = true; },
  // ---- تیر
  /** تیر نشانه‌گیری‌شدهٔ سرباز: نتیجه با شانس تعیین می‌شود */
  shoot(a, b) { const d = hyp(b.x - a.x, b.y - a.y, b.z - a.z), T = clamp(d / 38, 0.15, 2.2), p = clamp(0.82 - d * 0.0105 - (b.zone === 'high' && a.zone !== 'high' ? 0.24 : 0) - (b.walk > 0.5 ? 0.16 : 0) - (b.climb ? 0.12 : 0), 0.12, 0.95), hit = this.r() < p, e = hit ? 0.12 : 1.1, vx = b.vxs || 0, vz = b.vzs || 0; const q = { t: 0, T, x0: a.x, y0: a.y + 1.45, z0: a.z, x1: b.x + vx * T + (this.r() - 0.5) * e, y1: b.y + (hit ? 1.15 : 0.1), z1: b.z + vz * T + (this.r() - 0.5) * e, h: 0.6 * T * T * 4, b: hit ? b : null, d: a.dmg, a }; this.arrows.push(q); this.ctx.events.emit('sfx', { id: 'bow', at: a }); },
  /** تیر بازیکن: پرتابهٔ واقعی */
  loose(p, v, d) { this.arrows.push({ free: true, x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, d, t: 0 }); },
  _arrows(dt) {
    const O = this.O, W = this.ctx.world, K = this.ctx.collision; let n = 0; const put = (x, y, z, dx, dy, dz) => { if (n >= 260) return; O.position.set(x, y, z); O.lookAt(x + dx, y + dy, z + dz); O.updateMatrix(); this.am.setMatrixAt(n++, O.matrix); };
    this.arrows = this.arrows.filter((q) => { q.t += dt;
      if (q.free) { const s = 4, h = dt / s; for (let i = 0; i < s; i++) { q.vy -= 12 * h; q.x += q.vx * h; q.y += q.vy * h; q.z += q.vz * h; for (const u of this.units) { if (!u.alive || u.side === 0) continue; const dy = q.y - u.y; if (dy > 0 && dy < 1.95 * u.scale && hyp(q.x - u.x, q.z - u.z) < 0.42 * u.scale) { const head = dy > 1.5 * u.scale; this.hurt(u, q.d * (head ? 1.8 : 1), this.me, { push: 0.15 }); this.ctx.events.emit('player:hit', { u, head }); return false; } } const g = W.heightAt(q.x, q.z); if (q.y < g || K.occupied(q.x, q.z, 0, q.y - 0.05, q.y + 0.05)) { this.stuck.push([q.x, Math.max(q.y, g), q.z, q.vx, q.vy, q.vz, 9]); this.ctx.events.emit('sfx', { id: 'thud', at: q }); return false; } } if (q.t > 6) return false; put(q.x, q.y, q.z, q.vx, q.vy, q.vz); return true; }
      const k = q.t / q.T; if (k >= 1) { const b = q.b; if (b?.alive && hyp(b.x - q.x1, b.z - q.z1) < 1.3) this.hurt(b, q.d, q.a, { push: 0.08, arrow: true }); else this.stuck.push([q.x1, Math.max(q.y1, W.groundAt(q.x1, q.z1, q.y1 + 1)), q.z1, q.x1 - q.x0, -Math.abs(q.y1 - q.y0) - 8, q.z1 - q.z0, 6]); return false; } const f = (k) => q.y0 + (q.y1 - q.y0) * k + q.h * k * (1 - k); put(q.x0 + (q.x1 - q.x0) * k, f(k), q.z0 + (q.z1 - q.z0) * k, q.x1 - q.x0, (f(k + 0.02) - f(k)) * 50, q.z1 - q.z0); return true; });
    if (this.stuck.length > 90) this.stuck.splice(0, this.stuck.length - 90); this.stuck = this.stuck.filter((s) => { s[6] -= dt; put(s[0], s[1], s[2], s[3], s[4], s[5]); return s[6] > 0; }); this.am.count = n; if (n) this.am.instanceMatrix.needsUpdate = true;
  },
  // ---- حرکت
  walkTo(u, x, z, dt, sp) {
    const dx = x - u.x, dz = z - u.z, d = hyp(dx, dz); if (d < 0.08) { u.want = 0; return d; } const s = Math.min(sp, d / dt) , vx = (dx / d) * s, vz = (dz / d) * s; u.want = s; u.look = Math.atan2(dx, dz); u.vxs = vx; u.vzs = vz; const K = this.ctx.collision, W = this.ctx.world, q = { x: u.x + vx * dt, z: u.z + vz * dt }; if (u.ghost > 0) u.ghost -= dt; else K.resolve(q, 0.26, u.y, 1.7, 0.6);
    const g = W.groundAt(q.x, q.z, u.y + 0.95); if (g < u.y - 0.8 && u.y > 9.5 && !field(u)) { u.slow += dt; if (u.slow > 1.2) { u.slow = 0; u.route = null; } return d; } // لبهٔ دیوار: نیفت
    const moved = hyp(q.x - u.x, q.z - u.z); if (moved < s * dt * 0.35) { u.slow += dt; if (u.slow > 0.8) { u.ghost = 1.4; u.slow = 0; } } else u.slow = Math.max(0, u.slow - dt); u.x = q.x; u.z = q.z; u.y += (g - u.y) * Math.min(1, dt * 14); return d;
  },
  /** رفتن به یک نقطه، در صورت لزوم از راه پله‌ها و درها */
  goTo(u, X, Y, Z, dt, sp = u.speed) {
    if (field(u) || Math.abs(X) > HB || Math.abs(Z) > HB) { u.route = null; return this.walkTo(u, X, Z, dt, sp); } // دشت باز: مستقیم
    const d = hyp(X - u.x, Z - u.z), near = Math.abs(Y - u.y) < 1.1 && d < 7; if (near) { u.route = null; const r = this.walkTo(u, X, Z, dt, d < 1.2 ? Math.min(sp, 2.2) : sp); return r; }
    if (!u.route || hyp(u.dx - X, u.dz - Z) > 2.5 || Math.abs(u.dy - Y) > 1) { u.route = this.nav.route(u.x, u.y, u.z, X, Y, Z); u.ri = 0; u.dx = X; u.dy = Y; u.dz = Z; if (!u.route) { u.want = 0; return d; } } const p = u.route[u.ri]; const e = this.walkTo(u, p[0], p[2], dt, sp); if (e < 0.55 && u.ri < u.route.length - 1) u.ri++; return d;
  },
  // ---- تصمیم
  _pick(u) { // نزدیک‌ترین دشمن
    let b = null, m = u.bow ? u.range : u.aggro ?? 9; if (u.vol) m = 5; const test = (v) => { if (!v.alive || v.side === u.side || v.yield || v.civ) return; const d = hyp(v.x - u.x, v.z - u.z); if (d >= m) return; if (u.bow ? !(d < 3.5 && Math.abs(v.y - u.y) < 1.6) && !this.sees(u, v) : Math.abs(v.y - u.y) > 1.7 || v.climb) return; m = d; b = v; }; for (const v of this.units) test(v); if (u.side === 1 && this.me.alive && this.me.on) test(this.me); u.foe = b;
  },
  _think(u, dt) {
    if (u.yield || u.climb || u.civ || u.job === 'ram') return u.act?.(u, dt); if (u.down > 0) { u.down -= dt; u.want = 0; return; } const V = this.ctx.services.cavalry; if (u.mt) return V.think(u, dt); if (u.brace > 0) u.brace -= dt; if (u.scared > 0) { u.scared -= dt; const l = hyp(u.x - u.sx, u.z - u.sz) || 1; this.walkTo(u, u.x + ((u.x - u.sx) / l) * 8, u.z + ((u.z - u.sz) / l) * 8, dt, u.speed * 1.3); return; }
    if (u.kind === 'pike' && V?.fast.length && u.atk <= 0) { const t = V.threat(u); if (t) { u.brace = 0.6; u.look = Math.atan2(t.x - u.x, t.z - u.z); u.want = 0; return; } } if ((u.t -= dt) <= 0) { u.t = 0.35 + this.r() * 0.2; u.zone = this.zoneOf(u); this._pick(u); } u.wait -= dt; const f = u.foe?.alive && !u.foe.yield ? u.foe : null; u.want = 0;
    if (f) { const d = hyp(f.x - u.x, f.z - u.z), dy = Math.abs(f.y - u.y), R = u.bow ? (d < 2.4 && dy < 1.6 ? 1.8 : u.range) : u.range;
      if (d <= R && (u.bow || dy < 1.7)) { u.look = Math.atan2(f.x - u.x, f.z - u.z); if (u.wait <= 0 && u.atk <= 0) { u.atk = 0.001; u.struck = false; u.at = f; u.wait = u.cd * (0.85 + this.r() * 0.4); } return; }
      if (!u.bow && dy < 1.7 && u.atk <= 0) { const lim = u.leash; if (!lim || hyp(f.x - lim[0], f.z - lim[2]) < (u.aggro ?? 9) + 1.5) { this.walkTo(u, f.x, f.z, dt, u.speed); return; } } }
    if (u.atk <= 0) u.act?.(u, dt);
  },
  _strike(u) { const f = u.at; if (!f?.alive) return; const d = hyp(f.x - u.x, f.z - u.z); if (u.bow && !(d < 2.4 && Math.abs(f.y - u.y) < 1.6)) { if (u.arrow && !u.arrow()) return; return this.shoot(u, f); } if (d < u.range + 0.7 && Math.abs(f.y - u.y) < 1.9) { this.hurt(f, (u.bow ? u.dmg * 0.4 : u.dmg) * (0.8 + this.r() * 0.4), u); } else this.ctx.events.emit('sfx', { id: 'miss', at: u }); },
  update(dt, ctx) {
    const S = ctx.state, C = this.crowd; C.begin(); if (!(S.paused || S.hold)) this._step(Math.min(dt, 0.05), ctx); const cp = ctx.camera.position;
    ctx.services.cavalry?.draw(C); for (const u of this.units) { if (!u.alive || u.mt || (u.side === 0 && (u.x - cp.x) ** 2 + (u.z - cp.z) ** 2 < 0.8 && Math.abs(u.y - cp.y) < 2.2)) continue; /* هم‌رزمی که توی صورت دوربین است رسم نمی‌شود */ const mode = u.civ ? (u.scare > 0 ? 3 : 0) : u.yield ? 3 : u.climb ? 2 : u.foe?.alive || u.fightT > 0 || u.brace > 0 ? 1 : 0; C.add(u.kind, u.x, u.y, u.z, u.yaw, u.scale, u.down > 0 ? -1.4 * Math.min(1, (u.down0 - u.down) / 0.22, u.down / 0.4) : u.flinch > 0 ? -0.12 : 0, u.ph, u.walk, u.atk, mode, u.tint); }
    for (const u of this.corpses) { const k = clamp(u.dead / 0.55), sink = Math.max(0, u.dead - 24) * 0.12; C.add(u.kind, u.x, u.y + 0.06 - sink, u.z, u.yaw, u.scale, u.fall * k * k * 1.5, u.ph, 0, 0, 0, u.tint); } C.end();
  },
  _step(dt, ctx) {
    const U = this.units, p = ctx.player, M = this.me; if (p) { M.vxs = p.vx; M.vzs = p.vz; M.x = p.x; M.y = p.y; M.z = p.z; if ((this.mz = (this.mz || 0) - dt) <= 0) { this.mz = 0.4; M.zone = this.zoneOf(M); } }
    for (const u of U) { if (!u.alive) continue; const live = !u.climb;
      this._think(u, dt); if (u.atk > 0) { u.atk += dt / SW; if (!u.struck && u.atk > 0.46) { u.struck = true; this._strike(u); } if (u.atk >= 1) u.atk = 0; }
      if (u.kx || u.kz) { const q = { x: u.x + u.kx * dt, z: u.z + u.kz * dt }; if (live && ctx.world.groundAt(q.x, q.z, u.y + 0.9) > u.y - 0.7) { ctx.collision.resolve(q, 0.26, u.y, 1.7, 0.6); u.x = q.x; u.z = q.z; } u.kx *= 0.86; u.kz *= 0.86; if (Math.abs(u.kx) + Math.abs(u.kz) < 0.05) u.kx = u.kz = 0; }
      if (u.flinch > 0) u.flinch -= dt; u.fightT = u.foe?.alive ? 1.5 : Math.max(0, (u.fightT || 0) - dt); if (!u.want && !u.mt) u.vxs = u.vzs = 0; const w = clamp((u.want || 0) / 3.4); u.walk += (w - u.walk) * Math.min(1, dt * 9); u.ph += (u.climb ? 5 : (u.want || 0) * 2.35) * dt + (u.walk < 0.05 ? dt * 0.6 : 0); u.yaw += wrap(u.look - u.yaw) * Math.min(1, dt * (u.brace > 0 ? 1.4 : 8)); }
    // جا باز کردن برای هم
    for (let i = 0; i < U.length; i++) { const a = U[i]; if (!a.alive || a.climb || a.mt) continue; for (let j = i + 1; j < U.length; j++) { const b = U[j]; if (!b.alive || b.climb || b.mt) continue; const dx = b.x - a.x; if (dx > 0.62 || dx < -0.62) continue; const dz = b.z - a.z; if (dz > 0.62 || dz < -0.62 || Math.abs(a.y - b.y) > 1) continue; const d = hyp(dx, dz) || 0.01; if (d < 0.62) { const k = ((0.62 - d) / d) * 0.5 * Math.min(1, dt * 10), nx = dx * k, nz = dz * k; if (!a.want || b.want) this._nudge(b, nx, nz); if (!b.want || a.want) this._nudge(a, -nx, -nz); } }
      if (!a.want && a.side === 0 && p) { const dx = a.x - p.x, dz = a.z - p.z, d = hyp(dx, dz); const f = d < 1.5 && (-dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)) / d > 0.6 && a.fi >= 0; if ((d < 0.8 || f) && d > 0.01 && Math.abs(a.y - p.y) < 1) { const s = f ? Math.sign(dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) || 1 : 0; this._nudge(a, (f ? Math.cos(p.yaw) * s : dx / d) * dt * 2, (f ? -Math.sin(p.yaw) * s : dz / d) * dt * 2); } } }
    this.units = U.filter((u) => u.alive); this.corpses = this.corpses.filter((u) => { u.dead += dt; const g = ctx.world.groundAt(u.x, u.z, u.y + 0.5); if (u.y > g + 0.05) { u.vy -= 14 * dt; u.y = Math.max(g, u.y + u.vy * dt); if (u.push) { u.z += u.push * dt; } } return u.dead < 30; });
    this._arrows(dt); const O = this.O; let n = 0; for (const b of this.bits) { if (b.l <= 0) continue; b.l -= dt; b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } this.bits.forEach((b, i) => { O.position.set(b.x || 0, b.y || 0, b.z || 0); O.rotation.set(i, b.l * 6, 0); O.scale.setScalar(b.l > 0 ? b.s : 0); O.updateMatrix(); this.bm.setMatrixAt(i, O.matrix); if (b.l > 0) n = 90; }); O.scale.setScalar(1); this.bm.count = n; if (n) this.bm.instanceMatrix.needsUpdate = true;
  },
  _nudge(u, x, z) { const g = this.ctx.world.groundAt(u.x + x, u.z + z, u.y + 0.9); if (Math.abs(g - u.y) < 0.6) { u.x += x; u.z += z; } },
  dispose() { this.crowd.dispose(); this.am.removeFromParent(); this.bm.removeFromParent(); },
};
