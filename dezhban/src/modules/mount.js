// سواری: H اسب را صدا می‌زند، سوار و پیاده می‌شوی. اسب در دنیا می‌ماند و جایش ذخیره می‌شود
import { steed, COATS } from '../core/steed.js';
import { TAU } from '../core/math.js';
const hyp = Math.hypot, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export default {
  id: 'mount', label: 'زین کردن اسب',
  ready(ctx) {
    this.ctx = ctx; const E = ctx.events; this.S = steed(COATS.gray); this.m = this.S.mesh; ctx.scene.add(this.m); this.h = { x: 0, y: -99, z: 0, yaw: 0, v: 0, st: 'away' }; this.m.visible = false; this.ph = 0; ctx.state.ride = null; ctx.services.mount = this;
    this.it = ctx.world.addInteractable({ id: 'steed', x: 0, y: -99, z: 0, r: 2.5, text: 'سوار شدن', event: 'steed:ride', cooldown: 0.5 }); E.on('steed:ride', () => this._ride(true)); E.on('action:mount', () => this.toggle());
    E.on('player:die', () => this._ride(false)); E.on('siege:start', () => this._ride(false)); E.on('player:teleport', (q) => { if (ctx.state.ride && ctx.services.realmMap?.inHome(q.x, q.z)) this._ride(false, true); }); E.on('siege:hud', () => ctx.state.ride && this._ride(false));
  },
  _clear(x, z, y) { const K = this.ctx.collision, W = this.ctx.world; return !K.occupied(x, z, 0.8, y + 0.7, y + 2) && Math.abs(W.groundAt(x, z, y + 1.2) - y) < 1.2 && K.ceilingAt(x, z, y + 1.5) > y + 2.9; },
  toggle() {
    const c = this.ctx, S = c.state, p = c.player, h = this.h, say = (t) => c.events.emit('toast', t); if (!p || S.scene || S.paused || S.mapOpen) return; if (S.siege) return say('وسط محاصره جای اسب نیست'); if (S.ride) return this._ride(false); if (h.st !== 'away' && hyp(h.x - p.x, h.z - p.z) < 3.2 && Math.abs(h.y - p.y) < 2) return this._ride(true);
    if (c.collision.ceilingAt(p.x, p.z, p.y + 1) < p.y + 6 || (c.services.realmMap?.inHome(p.x, p.z) && p.y > 11)) return say('اسب این‌جا نمی‌آید. برو جای باز');
    if (h.st === 'away' || hyp(h.x - p.x, h.z - p.z) > 60) { let ok = false; for (let i = 0; i < 24 && !ok; i++) { const a = p.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.27, r = 24 - (i % 4) * 5, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, y = c.world.groundAt(x, z, p.y + 9); if (Math.abs(y - p.y) < 7 && this._clear(x, z, y)) { Object.assign(h, { x, y, z, yaw: Math.atan2(p.x - x, p.z - z), v: 0 }); ok = true; } } if (!ok) { const x = p.x + Math.sin(p.yaw + 1) * 3, z = p.z + Math.cos(p.yaw + 1) * 3; Object.assign(h, { x, z, y: c.world.groundAt(x, z, p.y + 1), v: 0 }); } }
    h.st = 'come'; h.t = 0; c.events.emit('sfx', { id: 'order' }); say('اسب صدایت را شنید');
  },
  _ride(on, quiet) {
    const c = this.ctx, S = c.state, p = c.player, h = this.h; if (on === !!S.ride) return; if (on) { if (S.siege || S.scene) return; if (!this._clear(h.x, h.z, h.y)) return c.events.emit('toast', 'این‌جا سقف کوتاه است'); p.x = h.x; p.z = h.z; p.y = h.y; p.yaw = h.yaw + Math.PI; p.vx = p.vz = 0; S.ride = h; h.st = 'ride'; if (S.armed === 'bow') c.events.emit('weapon:set', null); c.services.player && (c.services.player.rad = 0.55); if (!this.told) { this.told = true; c.events.emit('toast', 'با Shift بتاز، با H پیاده شو'); } return; }
    S.ride = null; h.st = 'stand'; if (c.services.player) c.services.player.rad = 0.34; if (quiet) { h.st = 'away'; h.y = -99; return; } h.yaw = p.yaw + Math.PI; h.x = p.x; h.z = p.z; h.y = p.y; for (const s of [1, -1, 2, -2]) { const x = p.x + Math.cos(p.yaw) * -0.95 * s, z = p.z + Math.sin(p.yaw) * 0.95 * s; if (!c.collision.occupied(x, z, 0.36, p.y + 0.6, p.y + 1.7) && Math.abs(c.world.groundAt(x, z, p.y + 0.6) - p.y) < 0.7) { p.x = x; p.z = z; break; } } p.vx = p.vz = 0;
  },
  update(dt, ctx) {
    const h = this.h, p = ctx.player, S = ctx.state, W = ctx.world; if (!p || S.paused) return;
    if (h.st === 'ride') { h.x = p.x; h.y = p.y; h.z = p.z; const y = p.yaw + Math.PI; h.yaw += wrap(y - h.yaw) * Math.min(1, dt * 14); h.v = p.speed || 0; if ((this.ct = (this.ct || 0) - dt) < 0) { this.ct = 0.25; if (ctx.collision.ceilingAt(p.x, p.z, p.y + 1.5) < p.y + 2.65) { this._ride(false); ctx.events.emit('toast', 'سقف کوتاه است، پیاده شدی'); } } }
    else if (h.st === 'come') { h.t += dt; const dx = p.x - h.x, dz = p.z - h.z, d = hyp(dx, dz); if (d < 2.4 || h.t > 14) { h.st = 'stand'; h.v = 0; } else { const want = Math.min(12, d * 1.6); h.v += (want - h.v) * Math.min(1, dt * 3); h.yaw += wrap(Math.atan2(dx, dz) - h.yaw) * Math.min(1, dt * 7); const q = { x: h.x + Math.sin(h.yaw) * h.v * dt, z: h.z + Math.cos(h.yaw) * h.v * dt }; ctx.collision.resolve(q, 0.5, h.y, 1.8, 0.7); h.x = q.x; h.z = q.z; const g = W.groundAt(h.x, h.z, h.y + 1.4); h.y += (g - h.y) * Math.min(1, dt * 12); } }
    else h.v = 0;
    const on = h.st !== 'away' && !S.cine && hyp(h.x - p.x, h.z - p.z) < 260; this.m.visible = on && !(S.scene && h.st === 'ride' && S.scene.cam); Object.assign(this.it, h.st === 'stand' && !S.siege ? { x: h.x, y: h.y + 1, z: h.z } : { y: -99 }); if (!on) return;
    const g = h.v < 0.3 ? 0 : h.v < 9 ? 0.55 + h.v * 0.03 : 1.15; this.S.u.uGait.value += (g - this.S.u.uGait.value) * Math.min(1, dt * 5); this.ph = (this.ph + dt * (h.v < 0.3 ? 0.5 : 3.6 + h.v * 0.62)) % (TAU * 8); this.S.u.uPh.value = this.ph;
    const f = 0.9, sx = Math.sin(h.yaw) * f, sz = Math.cos(h.yaw) * f, a = W.groundAt(h.x + sx, h.z + sz, h.y + 1), b = W.groundAt(h.x - sx, h.z - sz, h.y + 1), t = Math.max(-0.5, Math.min(0.5, Math.atan2(b - a, f * 2))); this.tilt = (this.tilt || 0) + (t - (this.tilt || 0)) * Math.min(1, dt * 6); const back = h.st === 'ride' ? -0.12 : 0; this.m.position.set(h.x + Math.sin(h.yaw) * back, (h.st === 'ride' ? p.eye : h.y), h.z + Math.cos(h.yaw) * back); this.m.rotation.set(p.ground || h.st !== 'ride' ? this.tilt : -0.12, h.yaw, 0, 'YXZ');
  },
  save() { const h = this.h; return h.st === 'away' ? null : { x: +h.x.toFixed(1), y: +h.y.toFixed(1), z: +h.z.toFixed(1), yaw: +h.yaw.toFixed(2), ride: !!this.ctx.state.ride }; },
  load(d) { const c = this.ctx; if (c.state.ride) this._ride(false, true); Object.assign(this.h, { st: 'away', y: -99, v: 0 }); if (d) { Object.assign(this.h, { x: d.x, y: d.y, z: d.z, yaw: d.yaw, st: 'stand' }); if (d.ride) { this.told = true; this._ride(true); } } },
  dispose() { this.S?.dispose(); },
};
