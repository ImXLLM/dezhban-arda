// فرماندهی: لشکر داده‌ای (roster) را به واحدهای واقعی (combat) وصل می‌کند؛ پست‌ها، ستون راهپیمایی و فرمان‌ها.
import { POSTS, GRIDS, GARRISON, GEAR, RANKS, LIMIT } from '../config/war.js';
import { TAU } from '../core/math.js';
const hyp = Math.hypot, D2 = Math.PI / 180;
export default {
  id: 'command', label: 'چیدن سربازها روی دیوار',
  ready(ctx) {
    this.ctx = ctx; this.C = ctx.services.combat; this.R = ctx.services.roster; if (!this.C || !this.R) return; this.by = new Map(); this.guard = []; this.trail = []; this.order = 'follow'; this.anchor = null; const E = ctx.events; ctx.services.command = this;
    E.on('roster:change', () => { this.dirty = true; }); E.on('roster:reset', () => { this.C.clear((u) => u.p); this.by.clear(); this.order = 'follow'; this.dirty = true; });
    E.on('combat:kill', ({ u, by }) => { if (u.p) { this.by.delete(u.p.id); this.R.die(u.p); } if (by?.p && u.side === 1) this.R.addXp(by.p, u.type === 'brute' ? 9 : 5); });
    E.on('player:teleport', () => { this.jump = 2; }); E.on('action:order', (n) => this.give(n));
  },
  give(n) {
    const S = this.ctx.state, E = this.ctx.events, p = this.ctx.player; if (!S.muster || S.scene || !p) return; const me = this.R.under('me').length;
    if (n === 4) { let b = null, m = 16; for (const l of this.R.leaders()) { const u = this.by.get(l.id); if (!u) continue; const d = hyp(u.x - p.x, u.z - p.z) + Math.abs(u.y - p.y) * 2; if (l.call || d < m) { m = l.call ? -1 : d; b = l; } } if (!b) return E.emit('toast', 'سردسته‌ای نزدیکت نیست'); b.call = !b.call; this.dirty = true; E.emit('sfx', { id: 'order' }); return E.emit('toast', b.call ? `گروه ${b.name} دنبالت می‌آید` : `گروه ${b.name} به پستش برمی‌گردد: ${POSTS[b.post]?.name || ''}`); }
    if (!me) return E.emit('toast', 'همراه شخصی نداری. با G چند نفر را زیر دست خودت بگذار'); this.order = ['follow', 'hold', 'charge'][n - 1]; this.anchor = n === 2 ? [p.x, p.y, p.z, p.yaw] : null; E.emit('toast', ['همراهانت دنبالت می‌آیند', 'همراهانت همین‌جا می‌مانند', 'همراهانت حمله می‌کنند'][n - 1]); E.emit('sfx', { id: 'order' }); this.dirty = true; E.emit('order', this.order);
  },
  /** جای ایستادن برای هر پست */
  slots(post, bows, mel) {
    const L = this.ctx.layout, W = this.ctx.world, K = this.ctx.collision, P = POSTS[post], out = { b: [], m: [] };
    if (P?.line) { const put = (n, off, arr, k) => { for (let i = 0; i < n; i++) { const d = P.line[0] + ((i + 0.5 + k) / n) * (P.line[1] - P.line[0]), q = L.wall.path.at(d); arr.push([q.x + q.nx * off, 12, q.z + q.nz * off, Math.atan2(q.nx, q.nz)]); } }; put(bows, 1.9, out.b, 0); put(mel, 0.5, out.m, 0.12); return out; }
    if (P?.ring) { const put = (n, r, arr) => { for (let i = 0; i < n; i++) { const a = (P.ring[0] + ((i + 0.5) / n) * (P.ring[1] - P.ring[0])) * D2, [x, z] = L.citadel.polar(r, a); arr.push([x, 21, z, Math.atan2(Math.cos(a), Math.sin(a))]); } }; put(bows, 32.4, out.b); put(mel, 31.2, out.m); return out; }
    const g = GRIDS[P?.grid || post] || GRIDS.yard; let x0, z0, yaw, y; if (g.at) { [x0, z0] = g.at; yaw = g.yaw; y = null; } else { [x0, z0] = L.citadel.polar(g.r, g.a * D2); yaw = Math.atan2(Math.cos(g.a * D2), Math.sin(g.a * D2)); y = g.y; } if (post === 'vol') yaw = 0.9;
    const c = Math.cos(yaw), s = Math.sin(yaw), all = []; for (let i = 0; all.length < bows + mel && i < 160; i++) { const col = (i % g.cols) - (g.cols - 1) / 2, row = Math.floor(i / g.cols), lx = col * 1.35, lz = -row * 1.5, x = x0 + lx * c + lz * s, z = z0 - lx * s + lz * c, Y = W.groundAt(x, z, y === null ? W.heightAt(x, z) + 0.6 : y + 0.7); if (K.occupied(x, z, 0.32, Y + 0.5, Y + 1.6)) continue; all.push([x, Y, z, yaw]); } out.m = all.slice(0, mel); out.b = all.slice(mel); return out;
  },
  _assign() {
    const R = this.R, G = {}, S = this.ctx.state, fol = []; if (!S.muster) return; for (const p of R.people) { const l = p.rank ? p : typeof p.to === 'number' ? R.get(p.to) : null; if (p.to === 'me' && !p.vol && !p.rank) { fol.push(p); continue; } if (l?.call) { fol.push(p); continue; } (G[R.postOf(p)] ??= []).push(p); }
    for (const [post, l] of Object.entries(G)) { const u = l.map((p) => this._unit(p)), gd = this.guard.filter((g) => g.alive && g.post === post), all = [...u, ...gd], b = all.filter((q) => q.bow), m = all.filter((q) => !q.bow).sort((a, c) => (c.p?.rank || 0) - (a.p?.rank || 0)), s = this.slots(post, b.length, m.length); this._near(b, s.b); this._near(m, s.m); }
    for (const post of new Set(this.guard.map((g) => g.post))) if (!G[post]) { const all = this.guard.filter((g) => g.alive && g.post === post), b = all.filter((q) => q.bow), m = all.filter((q) => !q.bow), s = this.slots(post, b.length, m.length); this._near(b, s.b); this._near(m, s.m); }
    fol.sort((a, b) => b.rank - a.rank).forEach((p, i) => { const u = this._unit(p); u.fi = i; u.slot = null; u.leash = null; }); this.fol = fol.length; const ids = new Set(R.people.map((p) => p.id)); for (const [id, u] of this.by) if (!ids.has(id)) { this.by.delete(id); this.C.clear((q) => q === u); }
  },
  /** هر جای خالی به نزدیک‌ترین سرباز؛ تا کسی بی‌خود از این سر به آن سر نرود */
  _near(us, sl) { const left = [...us]; for (const s of sl) { let b = 0, m = 1e9; left.forEach((u, i) => { const d = u.fresh ? 0 : hyp(u.x - s[0], u.z - s[2]) - (u.p?.rank ? 4 : 0); if (d < m) { m = d; b = i; } }); const u = left.splice(b, 1)[0]; if (!u) return; u.slot = s; u.leash = s; u.fi = -1; if (u.fresh) { u.x = s[0]; u.y = this.ctx.world.groundAt(s[0], s[2], s[1] + 0.8); u.z = s[2]; u.yaw = u.look = s[3]; u.fresh = false; } } },
  _unit(p) {
    let u = this.by.get(p.id); if (!u) { u = this.C.spawn({ side: 0, p, pid: p.id, speed: 4.3, aggro: 7, max: 1, hp: 1, fresh: true, act: (u, dt) => this._act(u, dt), arrow: () => { const D = this.R.d; if (D.arrows <= 0) { if (!this.dry) { this.dry = true; this.ctx.events.emit('toast', 'تیرها تمام شد! با G و چوب انبار تیر بساز'); } return false; } this.dry = false; D.arrows--; return true; } }); this.by.set(p.id, u); this.C.outfit(u, p); u.hp = u.max * p.hp; const q = this.ctx.player; if (p.to === 'me' && q) Object.assign(u, { x: q.x, y: q.y, z: q.z, fresh: false }); }
    if (u.p !== p) u.p = p; this.C.outfit(u, p); u.vol = p.vol; return u;
  },
  garrison(on) { this.C.clear((u) => u.guard); this.guard = []; if (!on) return; for (const g of GARRISON) for (const k of ['bow', 'spearS']) for (let i = 0; i < (g[k] || 0); i++) { const w = GEAR[k === 'bow' ? 'bow' : 'spear']; this.guard.push(this.C.spawn({ side: 0, guard: true, name: 'نگهبان دژ', post: g.post, kind: k, bow: k === 'bow', hp: 75, max: 75, dmg: w.dmg * 0.8, range: w.range, cd: w.cd * 1.15, block: k === 'bow' ? 0 : GEAR.shield.block, speed: 4, aggro: 6, fresh: true, tint: [0.6, 0.8, 1.1], act: (u, dt) => this._act(u, dt) })); } this.dirty = true; },
  _act(u, dt) {
    const C = this.C, p = this.ctx.player; if (u.fi >= 0 && p) { const o = u.p?.to === 'me' ? this.order : 'follow'; if (o === 'charge') { u.aggro = 40; u.leash = null; const e = C.units.reduce((b, v) => { if (!v.alive || v.side === 0 || v.climb || v.yield) return b; const d = hyp(v.x - u.x, v.z - u.z) + Math.abs(v.y - u.y) * 3; return d < b[0] ? [d, v] : b; }, [70, null])[1]; if (e && (C.zoneOf(e) !== 'out')) return C.goTo(u, e.x, e.y, e.z, dt); }
      u.aggro = 7; if (o === 'hold' && this.anchor) { const [x, y, z, a] = this.anchor, i = u.fi, r = 1.2 + Math.floor(i / 5) * 1.1, b = a + Math.PI / 2 + ((i % 5) - 2) * 0.75, X = x + Math.cos(b) * r, Z = z - Math.sin(b) * r; u.leash = [X, y, Z]; if (C.goTo(u, X, y, Z, dt) < 0.4) u.look = a + Math.PI; return; }
      u.leash = [p.x, p.y, p.z]; const T = this.trail, k = T.length - 2 - u.fi * 1.3, d = hyp(u.x - p.x, u.z - p.z), q = T[Math.max(0, Math.floor(k))]; if (!q) return; const run = d > 26 ? 10.5 : d > 6 ? 7.4 : p.speed > 5 ? 7 : u.speed; const e = hyp(q[0] - u.x, q[2] - u.z); if (e > 0.6) { // روی رد پای بازیکن
        let b = u.ti === undefined || u.ti > T.length ? -1 : 0; if (e > 5) { let m = 1e9; b = -1; for (let i = 0; i <= k; i++) { const w = T[i], z = hyp(w[0] - u.x, (w[1] - u.y) * 3, w[2] - u.z); if (z <= m) { m = z; b = i; } } const w = T[Math.min(b + 2, Math.max(0, Math.floor(k)))]; if (m > 5) C.goTo(u, w[0], w[1], w[2], dt, run); else C.walkTo(u, w[0], w[2], dt, run); } else C.walkTo(u, q[0], q[2], dt, Math.min(run, 2 + e * 2)); } else u.look = Math.atan2(-Math.sin(p.yaw), -Math.cos(p.yaw)); return; }
    const s = u.slot; if (!s) return; if (C.goTo(u, s[0], s[1], s[2], dt) < 0.35) u.look = s[3];
  },
  update(dt, ctx) {
    if (!this.by) return; const S = ctx.state, p = ctx.player; if (S.muster !== this.on) { this.on = S.muster; this.garrison(this.on); if (!this.on) { this.C.clear((u) => u.p); this.by.clear(); } this.dirty = true; ctx.events.emit('army:muster', !!this.on); } if (!this.on || !p) return; if (this.dirty) { this.dirty = false; this._assign(); }
    const T = this.trail, l = T[T.length - 1]; if (this.jump) { if (--this.jump === 0) { T.length = 0; for (let i = 8; i > 0; i--) T.push([p.x + Math.sin(p.yaw) * i * 0.3, p.y, p.z + Math.cos(p.yaw) * i * 0.3]); for (const u of this.by.values()) if (u.fi >= 0 && (u.p.to !== 'me' || this.order === 'follow')) { const r = 1.7 + Math.floor(u.fi / 3) * 1.25, w = ((u.fi % 3) - 1) * 1.25, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw); u.x = p.x + sn * r + cs * w; u.z = p.z + cs * r - sn * w; /* پشت سر، نه جلوی چشم */ u.y = ctx.world.groundAt(u.x, u.z, p.y + 0.9); if (Math.abs(u.y - p.y) > 1) { u.x = p.x; u.z = p.z; u.y = p.y; } } } } else if (!l || hyp(l[0] - p.x, l[2] - p.z) > 0.9) { if (p.ground) T.push([p.x, p.y, p.z]); if (T.length > 60) T.shift(); }
    if ((Math.abs(p.x) > 230 || Math.abs(p.z) > 230) && T.length > 8) for (const u of this.by.values()) if (u.fi >= 0 && this.order !== 'hold' && hyp(u.x - p.x, u.z - p.z) > 78) { const w = T[Math.min(T.length - 1, u.fi % 4)]; u.x = w[0] + ((u.fi % 3) - 1) * 0.9; u.z = w[2] + (u.fi % 2) * 0.8; u.y = ctx.world.groundAt(u.x, u.z, w[1] + 1); } // جا مانده‌ها دوباره به ستون می‌رسند
    if (!S.paused && !S.hold && (this.ht = (this.ht || 0) + dt) > 1) { this.ht = 0; const calm = !S.siege || S.siege.phase === 'rest'; for (const u of this.by.values()) { if (calm && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * 0.025); u.p.hp = u.hp / u.max; } for (const g of this.guard) if (calm && g.alive) g.hp = Math.min(g.max, g.hp + 2); }
  },
};
