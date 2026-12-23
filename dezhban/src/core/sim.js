// شبیه‌سازی دنیا بدون هیچ گرافیکی: مالکیت، جمعیت، انبار، پادگان، کاروان، گشت و سپاه. واحد زمان: ثانیهٔ بازی.
// سه سطح دارد: دسته‌های نزدیک بازیکن (live) را ماژول bands با نبرد واقعی پیش می‌برد، بقیه این‌جا با عدد جلو می‌روند،
// و تصمیم‌های بزرگ (تجارت، حمله، نیروی کمکی، رشد) روزانه گرفته می‌شوند. هیچ چیز با دور شدن بازیکن گم نمی‌شود.
import { clamp, rng } from './math.js';
export const HOUR = 62.5, DAY = HOUR * 24;
export const POWER = { spear: 1, spearS: 1.25, sword: 1.1, swordS: 1.4, bow: 1.1, ember: 1, pike: 1.05, emberBow: 1, brute: 2.3, hill: 1.1 };
export const SPEED = { caravan: 2.1, patrol: 2.5, warband: 2.7, relief: 3.1 };
export const power = (u) => Object.entries(u || {}).reduce((s, [k, n]) => s + n * (POWER[k] || 1), 0);
export const count = (u) => Object.values(u || {}).reduce((s, n) => s + n, 0);
const sum = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; }, clone = (o) => JSON.parse(JSON.stringify(o));
const GUARD = { dezh: ['spearS', 'bow'], bisheh: ['bow', 'spear'], marjan: ['swordS', 'bow'], khor: ['swordS', 'bow'], kuch: ['hill', 'hill'], akhgar: ['ember', 'pike'] };
const MAKES = { village: { wood: 7, stone: 2 }, town: { wood: 3, stone: 6, crystal: 1 }, port: { wood: 4, stone: 3, crystal: 1 }, inn: { wood: 2, stone: 1 }, camp: { wood: 2, crystal: 1 }, fort: { stone: 4 }, home: {} };

export class Sim {
  constructor(realm, seed = 11) { this.r = rng(seed); this.on = () => {}; this.R = realm; this.reset(); }
  // ---- حالت
  _place(s) { return { owner: s.owner, pop: s.population || 0, gar: clone(s.garrison || {}), res: { wood: 0, stone: 0, crystal: 0, ...s.resources }, vols: s.volunteers || 0, coin: Math.round((s.population || 0) * 0.6), gear: s.type === 'village' || s.type === 'ruin' ? {} : { sword: 1 + (s.r > 60) * 2, spear: 2, bow: 2, shield: 1 + (s.r > 60), mail: +(s.r > 60) }, seen: s.type === 'home', raid: 0 }; }
  reset() { const D = this.R.data; this.S = { t: 0, day: 0, n: 0, places: {}, rel: {}, bands: [], log: [], threat: 0 }; for (const f in D.factions) this.S.rel[f] = D.factions[f].player ? 100 : D.factions[f].hostile ? -100 : D.factions[f].rel || 0; for (const s of this.R.places) this.S.places[s.id] = this._place(s); this._seedBands(); }
  /** سرزمین ویرایش شده: حالت آبادی‌های باقی‌مانده نگه داشته می‌شود */
  setRealm(R) { this.R = R; const P = this.S.places; for (const s of R.places) if (!P[s.id]) P[s.id] = this._place(s); for (const id in P) if (!R.byId.has(id)) delete P[id]; for (const f in R.data.factions) this.S.rel[f] ??= 0; this._valid(); }
  _valid() { const ok = new Set(this.R.roads.map((r) => r.id)); this.S.bands = this.S.bands.filter((b) => b.legs.every((l) => ok.has(l.r)) && this.R.byId.has(b.home) && this.R.byId.has(b.to)); }
  save() { const o = clone(this.S); for (const b of o.bands) delete b.live; return o; }
  load(d) { this.reset(); if (!d?.places) return; const P = this.S.places; Object.assign(this.S, clone(d)); this.S.places = { ...P, ...this.S.places }; for (const id in this.S.places) if (!this.R.byId.has(id)) delete this.S.places[id]; for (const b of this.S.bands) b.live = false; this._valid(); }
  owner(id) { return this.S.places[id]?.owner ?? null; }
  faction(f) { return this.R.data.factions[f]; }
  hostile(f) { return !!f && (!!this.faction(f)?.hostile || this.S.rel[f] <= -50); }
  enemies(a, b) { return a !== b && !!a && !!b && (!!this.faction(a)?.hostile || !!this.faction(b)?.hostile || (a === 'dezh' && this.S.rel[b] <= -50) || (b === 'dezh' && this.S.rel[a] <= -50)); }
  addRel(f, n) { if (!f || this.faction(f)?.player || this.faction(f)?.hostile) return; this.S.rel[f] = clamp((this.S.rel[f] || 0) + n, -100, 100); this.on('rel', { f, n }); }
  name(id) { return this.R.byId.get(id)?.name || id; }
  news(text, k, x, z) { const e = { t: this.S.t, text, k, x: Math.round(x), z: Math.round(z) }; this.S.log.unshift(e); this.S.log.length = Math.min(this.S.log.length, 24); this.on('news', e); }
  // ---- دسته‌ها
  band(kind, f, home, to, units, extra = {}) { const legs = this.R.route(home, to, kind === 'warband' ? null : (n) => this.enemies(f, this.owner(n))); if (!legs?.length) return null; const b = { id: 'b' + ++this.S.n, kind, f, home, to, units, legs: legs.map((l) => ({ r: l.r, dir: l.dir })), i: 0, s: 0, wait: 0, cargo: {}, ...extra }; this.S.bands.push(b); return b; }
  _road(id) { if (this.rr !== this.R) { this.rr = this.R; this.rx = new Map(this.R.roads.map((r) => [r.id, r])); } return this.rx.get(id); }
  /** نقطهٔ دسته روی راه؛ back متر عقب‌تر از سر ستون */
  at(b, back = 0) { let i = Math.min(b.i, b.legs.length - 1), s = b.s - back; while (s < 0 && i > 0) { i--; s += this._road(b.legs[i].r).length; } const l = b.legs[i], r = this._road(l.r); s = clamp(s, 0, r.length); const p = r.path.at(l.dir > 0 ? s : r.length - s); return { x: p.x, y: p.y, z: p.z, tx: p.tx * l.dir, tz: p.tz * l.dir }; }
  _turn(b) { [b.home, b.to] = [b.to, b.home]; b.legs = b.legs.reverse().map((l) => ({ r: l.r, dir: -l.dir })); b.i = 0; b.s = 0; b.back = !b.back; }
  remove(b) { this.S.bands = this.S.bands.filter((q) => q !== b); }
  _seedBands() {
    const P = this.R.places.filter((s) => this.owner(s.id)), near = (s) => this.R.roads.filter((r) => r.a === s.id || r.b === s.id).map((r) => (r.a === s.id ? r.b : r.a)); let c = 0;
    for (const s of P) { const f = this.owner(s.id), foe = this.faction(f)?.hostile, N = near(s).filter((n) => this.owner(n)); if (!N.length) continue; if (!foe && s.type !== 'home' && c < 6) { const T = N.filter((n) => !this.faction(this.owner(n))?.hostile); if (T.length) { const b = this._caravan(s.id, T[(this.r() * T.length) | 0]); if (b) { b.s = this.r() * this._road(b.legs[0].r).length * 0.8; c++; } } } }
    for (const s of P) this._patrol(s, near(s), true);
  }
  _caravan(a, b) { const f = this.owner(a), [g, h] = GUARD[f] || GUARD.dezh, A = this.S.places[a], B = this.S.places[b], cargo = {}; let k = null, m = 0; for (const q of ['wood', 'stone', 'crystal']) { const v = A.res[q] / (B.res[q] + 6) * (q === 'crystal' ? 3 : 1); if (A.res[q] > 6 && v > m) { m = v; k = q; } } const o = this.band('caravan', f, a, b, sum({ [g]: 2 }, { [h]: 1 }), { cargo, coin: 20 }); if (!o) return null; if (k) { const n = Math.min(30, Math.floor(A.res[k] * 0.3)); A.res[k] -= n; cargo[k] = n; } return o; }
  _patrol(s, N, spread) { const f = this.owner(s.id); if (s.type === 'village' || s.type === 'ruin' || s.type === 'inn' || !N.length) return null; const [g, h] = GUARD[f] || GUARD.dezh, foe = this.faction(f)?.hostile, to = N[(this.r() * N.length) | 0], b = this.band('patrol', f, s.id, to, foe ? { ember: 4, pike: 2, emberBow: 1 } : sum({ [g]: 4 }, { [h]: 2 })); if (b && spread) b.s = this.r() * this._road(b.legs[0].r).length * 0.5; return b; }
  // ---- گام زمان
  step(sec) { let left = sec; while (left > 0) { const dt = Math.min(5, left); left -= dt; this._tick(dt); } }
  _tick(dt) {
    const S = this.S; S.t += dt; const day = Math.floor(S.t / DAY); if (day > S.day) { S.day = day; this._daily(); }
    for (const b of [...S.bands]) {
      if (b.gone) continue; if (b.wait > 0) { b.wait -= dt; continue; } if (b.live && b.hold > 0) { b.hold -= dt; continue; }
      const foe = b.live ? null : S.bands.find((q) => q !== b && !q.gone && !q.live && this.enemies(b.f, q.f) && Math.abs((q.px ?? 1e9) - (b.px ?? 0)) < 45 && Math.abs((q.pz ?? 1e9) - (b.pz ?? 0)) < 45); if (foe) { this._clash(b, foe, dt); continue; }
      if (b.siege) { if (!b.live) this._assault(b, dt); continue; }
      b.s += SPEED[b.kind] * dt; const r = this._road(b.legs[b.i].r); if (b.s >= r.length) { if (b.i < b.legs.length - 1) { b.s -= r.length; b.i++; } else { b.s = r.length; this._arrive(b); } } const p = this.at(b); b.px = p.x; b.pz = p.z;
    }
    S.bands = S.bands.filter((b) => !b.gone);
  }
  _arrive(b) {
    const P = this.S.places[b.to], o = this.owner(b.to); if (!P) { b.gone = true; return; }
    if (b.kind === 'caravan') { if (this.enemies(b.f, o)) return this._turn(b); sum(P.res, b.cargo); b.cargo = {}; let k = null, m = 8; for (const q in P.res) if (P.res[q] > m) { m = P.res[q]; k = q; } if (k) { const n = Math.min(24, Math.floor(P.res[k] * 0.25)); P.res[k] -= n; b.cargo[k] = n; } this._turn(b); b.wait = 70 + this.r() * 80; }
    else if (b.kind === 'patrol') { this._turn(b); b.wait = 30 + this.r() * 50; }
    else if (b.kind === 'relief') { if (b.back) { sum(P.gar, b.units); b.gone = true; } else { b.wait = 260; this._turn(b); } }
    else { if (b.back) { sum(P.res, b.cargo); for (const k in b.units) P.gar[k] = Math.min(40, (P.gar[k] || 0) + b.units[k]); b.gone = true; } else if (!this.enemies(b.f, o)) this._turn(b); else { b.siege = true; b.t0 = this.S.t; P.raid = this.S.t; this.news(`${this.faction(b.f).name} به «${this.name(b.to)}» رسیدند`, 'siege', b.px, b.pz); } }
  }
  _lose(u, n) { let q = n; while (q > 0 && count(u) > 0) { if (this.r() < Math.min(1, q)) { const K = Object.keys(u).filter((k) => u[k] > 0), k = K[(this.r() * K.length) | 0]; if (--u[k] <= 0) delete u[k]; } q -= 1; } }
  _clash(a, b, dt) { const pa = power(a.units) * (0.8 + this.r() * 0.4), pb = power(b.units) * (0.8 + this.r() * 0.4); this._lose(a.units, pb * 0.012 * dt); this._lose(b.units, pa * 0.012 * dt); const da = count(a.units) === 0, db = count(b.units) === 0; if (da || db) { const w = da ? b : a, l = da ? a : b; l.gone = true; if (!(da && db)) { sum(w.cargo, l.cargo); if (l.kind === 'caravan') this.news(`کاروان ${this.faction(l.f)?.name} میان «${this.name(l.home)}» و «${this.name(l.to)}» غارت شد`, 'loss', a.px, a.pz); else if (this.faction(l.f)?.hostile) this.news(`${this.faction(w.f)?.name} یک دستهٔ اخگری را نزدیک «${this.name(w.to)}» شکستند`, 'good', a.px, a.pz); } else w.gone = true; } }
  /** حملهٔ دور از چشم بازیکن: محاسبهٔ عددی */
  _assault(b, dt) { const P = this.S.places[b.to]; if (!this.enemies(b.f, P.owner)) { b.siege = false; return this._turn(b); } const wall = { town: 1.35, fort: 1.35, port: 1.1, home: 4 }[this.R.byId.get(b.to).type] || 1, pd = power(P.gar) * wall, pa = power(b.units); this._lose(P.gar, pa * 0.009 * dt); this._lose(b.units, (pd + P.pop * 0.008) * 0.009 * dt); if (count(b.units) === 0) this.repelled(b); else if (count(P.gar) === 0) this.fallen(b); }
  repelled(b, by) { b.gone = true; const P = this.S.places[b.to]; P.raid = 0; this.news(`«${this.name(b.to)}» حمله را دفع کرد${by ? ' و تو آن‌جا بودی' : ''}`, 'good', b.px, b.pz); if (by) this.addRel(P.owner, 18); }
  /** آبادی سقوط کرد: دژ و شهر اشغال می‌شود، روستا غارت */
  fallen(b) { const P = this.S.places[b.to], s = this.R.byId.get(b.to), hold = s.type !== 'village' && s.type !== 'inn' && s.type !== 'home' && count(b.units) >= 5; for (const k of ['wood', 'stone', 'crystal']) { const n = Math.floor(P.res[k] * 0.5); P.res[k] -= n; b.cargo[k] = (b.cargo[k] || 0) + n; } P.pop = Math.round(P.pop * 0.82); P.vols = 0; P.raid = 0; b.siege = false; if (hold) { P.lost = P.owner; P.owner = b.f; P.gar = b.units; b.gone = true; this.on('owner', s.id); this.news(`«${s.name}» به دست ${this.faction(b.f).name} افتاد`, 'loss', s.x, s.z); } else { this._turn(b); b.wait = 20; this.news(`«${s.name}» غارت شد و مهاجم‌ها با بار برمی‌گردند`, 'loss', s.x, s.z); } }
  capture(id, f, gar = {}) { const P = this.S.places[id]; if (!P) return; P.owner = f; P.gar = gar; P.raid = 0; this.on('owner', id); const s = this.R.byId.get(id); this.news(f ? `پرچم ${this.faction(f).name} بر «${s.name}» بالا رفت` : `«${s.name}» ویران و خالی ماند`, 'good', s.x, s.z); for (const b of this.S.bands) if (b.home === id && this.enemies(b.f, f)) { const alt = this.R.places.find((q) => this.owner(q.id) === b.f); if (!alt && !b.live) b.gone = true; } this.S.bands = this.S.bands.filter((b) => !b.gone); }
  // ---- تصمیم‌های روزانه
  _daily() {
    const S = this.S, R = this.R, near = (id) => R.roads.filter((r) => r.a === id || r.b === id).map((r) => (r.a === id ? r.b : r.a));
    for (const s of R.places) { const P = S.places[s.id]; if (s.type === 'ruin' || !P.owner) continue; const foe = this.faction(P.owner)?.hostile, M = MAKES[s.type] || {}; for (const k in M) P.res[k] = Math.min(260, P.res[k] + M[k]); P.pop = Math.min(Math.round((s.population || 40) * 1.5), Math.round(P.pop * 1.01 + 0.4)); P.coin = Math.min(400, P.coin + Math.round(P.pop * 0.12)); if (!foe && s.volunteers) P.vols = Math.min(s.volunteers + 2, P.vols + (this.r() < 0.6 ? 1 : 0)); for (const k in s.garrison) if ((P.gar[k] || 0) < s.garrison[k] && (!!this.faction(s.owner)?.hostile) === !!foe && this.r() < 0.7) P.gar[k] = (P.gar[k] || 0) + 1; if (S.day % 3 === 0 && s.type !== 'village') for (const g of ['sword', 'spear', 'bow', 'shield', 'mail']) if ((P.gear[g] || 0) < 2 && this.r() < 0.4) P.gear[g] = (P.gear[g] || 0) + 1; }
    const own = (k) => S.bands.filter((b) => b.kind === k); for (const s of R.places) { const f = this.owner(s.id); if (!f || S.places[s.id].pop < 10) continue; const N = near(s.id), foe = this.faction(f)?.hostile; if (!foe && own('caravan').length < 6 && !own('caravan').some((b) => b.home === s.id || b.to === s.id)) { const T = N.filter((n) => this.owner(n) && !this.enemies(f, this.owner(n))); if (T.length) this._caravan(s.id, T[(this.r() * T.length) | 0]); } if (!own('patrol').some((b) => b.home === s.id || b.to === s.id) && count(S.places[s.id].gar) >= 6) this._patrol(s, N); }
    // حمله: هر دو روز، قدرتش با روزها و با لشکر بازیکن بالا می‌رود
    if (S.day >= 2 && S.day % 2 === 0) this.raid();
    // نیروی کمکی به آبادی‌های زیر تهدید
    for (const b of S.bands.filter((q) => q.kind === 'warband' && !q.back)) this._aid(b.to);
  }
  /** سپاه تازه از نزدیک‌ترین دژ دشمن */
  raid(target) {
    const S = this.S, H = this.R.places.filter((s) => this.faction(this.owner(s.id))?.hostile && count(S.places[s.id].gar) >= 8); if (!H.length || S.bands.filter((b) => b.kind === 'warband').length >= 3) return null; const h = H[(this.r() * H.length) | 0], n = Math.round(clamp(9 + S.day * 0.9 + (this.army?.() || 0) * 0.35, 9, 28)), f = this.owner(h.id), T = target ? [target] : this.R.places.filter((s) => s.type !== 'home' && this.owner(s.id) && this.enemies(f, this.owner(s.id))).map((s) => ({ id: s.id, L: (this.R.route(h.id, s.id) || []).reduce((a, l) => a + this._road(l.r).length, 0) })).filter((q) => q.L).sort((a, b) => a.L - b.L).slice(0, 3).map((q) => q.id); if (!T.length) return null;
    const to = T[(this.r() * T.length) | 0], u = { ember: Math.ceil(n * 0.5), pike: Math.round(n * 0.25), emberBow: Math.round(n * 0.17) }; const br = Math.max(0, n - count(u)); if (br) u.brute = br; const b = this.band('warband', f, h.id, to, u); if (!b) return null; const G = S.places[h.id].gar; this._lose(G, Math.min(4, count(G) * 0.2)); this.news(`دیده‌بان‌ها می‌گویند سپاهی از «${h.name}» به سوی «${this.name(to)}» راه افتاده`, 'warn', h.x, h.z); return b;
  }
  _aid(id) { const S = this.S, f = this.owner(id); for (const s of this.R.places) { const P = S.places[s.id], g = P.owner; if (s.id === id || !g || this.faction(g)?.hostile || s.type === 'home' || count(P.gar) < 10 || S.bands.some((b) => b.kind === 'relief' && (b.home === s.id || b.to === id))) continue; if (g !== f && !(f === 'dezh' ? S.rel[g] >= 25 : g === 'dezh' ? S.rel[f] >= 25 : this.r() < 0.4)) continue; const u = {}; for (const k in P.gar) { const n = Math.floor(P.gar[k] * 0.4); if (n) { u[k] = n; P.gar[k] -= n; } } if (count(u) && this.band('relief', g, s.id, id, u)) { this.news(`${this.faction(g).name} از «${s.name}» برای «${this.name(id)}» نیروی کمکی فرستادند`, 'good', s.x, s.z); return; } sum(P.gar, u); } }
  /** دسته‌ای که کاملاً از بین رفت (نبرد واقعی) */
  wiped(b, byMe) { b.gone = true; this.remove(b); if (byMe && this.hostile(b.f)) { const p = b, l = this.R.places.filter((s) => s.owner && !this.faction(this.owner(s.id))?.hostile && this.owner(s.id)).sort((s, q) => Math.hypot(s.x - p.px, s.z - p.pz) - Math.hypot(q.x - p.px, q.z - p.pz))[0]; if (l) this.addRel(this.owner(l.id), 6); } }
}
