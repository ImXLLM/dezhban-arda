// لشکر بازیکن به‌صورت داده: آدم‌ها، درجه‌ها، سرگروه و زیردست، تجهیزات محدود. نمایش در armyui، حرکت در combat و command.
import { RANKS, LIMIT, NAMES, GEAR, START, GATE_HP } from '../config/war.js';
import { fa } from '../core/fa.js';
const clone = (o) => JSON.parse(JSON.stringify(o));
export default {
  id: 'roster', label: 'صدا زدن داوطلب‌ها',
  init(ctx) { this.ctx = ctx; ctx.services.roster = this; this._fresh(); },
  _fresh() {
    const r = START; this.d = { people: [], stock: clone(r.stock), banners: r.banners, arrows: r.arrows, gate: r.gate, next: 0, diff: 1, fallen: [] }; for (let i = 0; i < r.volunteers; i++) this.volunteer(i < 4 ? 25 : 0);
  },
  volunteer(xp = 0) { const D = this.d, id = D.next++; const n = NAMES[id % NAMES.length]; D.people.push({ id, name: id < NAMES.length ? n : `${n} دوم`, rank: 0, xp, vol: true, to: null, gear: { w: null, s: null, a: null }, post: null, hp: 1, kills: 0 }); return D.people[D.people.length - 1]; },
  get people() { return this.d.people; },
  get(id) { return this.d.people.find((p) => p.id === id); },
  vols() { return this.d.people.filter((p) => p.vol); },
  under(to) { return this.d.people.filter((p) => !p.vol && p.to === to && p.rank === 0); },
  leaders() { return this.d.people.filter((p) => p.rank > 0); },
  free() { return this.under(null); },
  army() { return this.d.people.filter((p) => !p.vol); },
  /** پست یک نفر از سرگروهش می‌آید */
  postOf(p) { if (p.vol) return 'vol'; if (p.rank > 0) return p.post || 'yard'; if (p.to === 'me') return 'me'; if (p.to === null) return 'yard'; return this.get(p.to)?.post || 'yard'; },
  room(to) { if (to === 'vol') return 99; if (to === null) return LIMIT.free - this.free().length; if (to === 'me') return LIMIT.retinue - this.under('me').length; const l = this.get(to); return l ? RANKS[l.rank].slots - this.under(to).length : 0; },
  _ch() { this.ctx.events.emit('roster:change'); },
  /** جابه‌جا کردن سرباز. to: 'vol' | null (بدون گروه) | 'me' | شناسهٔ سرگروه. خطا = متن فارسی */
  move(p, to) {
    if (!p) return 'کسی انتخاب نشده'; if (p.rank > 0) return 'سردسته زیر دست کسی نمی‌رود. اول درجه‌اش را بگیر'; if (!p.vol && p.to === to && to !== 'vol') return null; if (to === 'vol') { this._strip(p); p.vol = true; p.to = null; this._ch(); return null; }
    if (this.room(to) <= 0) return to === null ? `سقف نیروی بدون گروه ${fa(LIMIT.free)} نفر است. به یک سردسته بسپارشان` : 'این گروه جا ندارد'; p.vol = false; p.to = to; this._ch(); return null;
  },
  canPromote(p) { const n = RANKS[p.rank + 1]; if (!n) return 'بالاتر از این درجه‌ای نیست'; if (p.xp < n.xp) return `${fa(n.xp - p.xp)} تجربهٔ دیگر لازم دارد`; if (this.d.banners < n.banners - (RANKS[p.rank].banners || 0)) return 'پرچم کافی نداری. هر موجی که دفع کنی یک پرچم می‌آورد'; return null; },
  promote(p) { const e = this.canPromote(p); if (e) return e; this.d.banners -= RANKS[p.rank + 1].banners - (RANKS[p.rank].banners || 0); p.rank++; p.vol = false; p.to = null; p.post ??= 'wallB'; this._ch(); return null; },
  demote(p) { if (!p.rank) return null; const u = this.under(p.id); this.d.banners += RANKS[p.rank].banners; p.rank = 0; p.to = null; u.forEach((q) => { q.to = null; if (this.free().length > LIMIT.free) { this._strip(q); q.vol = true; } }); if (this.free().length > LIMIT.free) { this._strip(p); p.vol = true; } this._ch(); return null; },
  equip(p, g) { const G = GEAR[g]; if (!G) return; if (!(this.d.stock[g] > 0)) return `${G.name} در اسلحه‌خانه نیست`; if (G.slot === 's' && p.gear.w === 'bow') return 'با کمان نمی‌شود سپر گرفت'; if (p.vol) return 'اول او را وارد لشکر کن'; if (p.gear[G.slot]) this.d.stock[p.gear[G.slot]]++; if (g === 'bow' && p.gear.s) { this.d.stock.shield++; p.gear.s = null; } this.d.stock[g]--; p.gear[G.slot] = g; this._ch(); return null; },
  unequip(p, slot) { if (p.gear[slot]) { this.d.stock[p.gear[slot]]++; p.gear[slot] = null; this._ch(); } },
  _strip(p) { for (const s in p.gear) if (p.gear[s]) { this.d.stock[p.gear[s]]++; p.gear[s] = null; } },
  /** سوار کشته شد: اسبش به اسطبل برمی‌گردد */
  freeHorse(p) { if (p.gear.h) { p.gear.h = null; this.d.stock.horse++; } },
  setPost(p, post) { p.post = post; this._ch(); },
  /** چینش خودکار: پر کردن گروه‌ها، تقسیم سلاح و پست */
  auto() {
    const D = this.d, em = this._ch; this._ch = () => {}; let c; const best = (l) => l.sort((a, b) => b.xp - a.xp)[0];
    while ((c = best(D.people.filter((p) => p.rank === 0 && !this.canPromote(p))))) this.promote(c); for (const l of this.leaders()) if (l.rank === 1 && !this.canPromote(l) && D.people.every((p) => p.rank || p.xp < RANKS[1].xp)) this.promote(l);
    const L = this.leaders(), P = ['wallB', 'wallC', 'wallA', 'gate']; const used = new Set(); L.forEach((l) => { if (!l.post || used.has(l.post)) l.post = P.find((q) => !used.has(q)) || 'yard'; used.add(l.post); });
    for (const t of [...L.map((l) => l.id), 'me', null]) while (this.room(t) > 0) { const v = best(this.vols()) || (t !== null && best(this.free())); if (!v) break; this.move(v, t); }
    const give = (p, ...gs) => { for (const g of gs) if (D.stock[g] > 0 && !p.gear[GEAR[g].slot] && !(g === 'shield' && p.gear.w === 'bow')) { this.equip(p, g); return; } };
    for (const l of L) give(l, 'sword', 'spear', 'bow'); for (const p of this.under('me')) give(p, 'sword', 'spear', 'bow'); for (const l of L) this.under(l.id).forEach((p, i) => (i % 5 < 3 || l.post === 'gate' ? give(p, 'spear', 'sword', 'bow') : give(p, 'bow', 'spear', 'sword'))); for (const p of this.free()) give(p, 'bow', 'spear', 'sword');
    for (const p of [...L, ...this.under('me')]) { give(p, 'mail'); give(p, 'shield'); } for (const p of [...this.under('me'), ...L]) give(p, 'horse'); for (const l of L) for (const p of this.under(l.id)) { give(p, 'shield'); give(p, 'mail'); } this._ch = em; this._ch();
  },
  addXp(p, n) { const was = this.canPromote(p); p.xp += n; if (p.rank < 2 && was && !this.canPromote(p)) this.ctx.events.emit('toast', `${p.name} آمادهٔ ارتقا به ${RANKS[p.rank + 1].name} است (G)`); },
  /** مرگ: تجهیزاتش روی زمین می‌ماند تا بعد از موج برگردد؛ جای سردسته را بهترین زیردست پر می‌کند */
  die(p) {
    const D = this.d, i = D.people.indexOf(p); if (i < 0) return; D.people.splice(i, 1); D.fallen.push(p.name); this.drop ??= {}; for (const g of Object.values(p.gear)) if (g) this.drop[g] = (this.drop[g] || 0) + 1;
    if (p.rank > 0) { const u = this.under(p.id).sort((a, b) => b.xp - a.xp), h = u[0]; if (h) { h.rank = 1; h.to = null; h.post = p.post; D.banners += RANKS[p.rank].banners - 1; for (const q of u.slice(1)) { if (this.room(h.id) > 0) q.to = h.id; else q.to = null; } this.ctx.events.emit('toast', `${p.name} افتاد. ${h.name} جای او را گرفت`); } else D.banners += RANKS[p.rank].banners; }
    else if (p.to !== null && p.to !== 'me') { const f = this.free().sort((a, b) => b.xp - a.xp)[0]; if (f) f.to = p.to; } this._ch();
  },
  /** برگشتن تجهیزات افتاده بعد از یک موج */
  recover(extra = {}) { const out = {}; for (const src of [this.drop || {}, extra]) for (const g in src) { this.d.stock[g] += src[g]; out[g] = (out[g] || 0) + src[g]; } this.drop = {}; this._ch(); return out; },
  repairGate(n) { this.d.gate = Math.min(GATE_HP, this.d.gate + n); },
  snapshot() { return clone(this.d); }, restore(d) { this.d = clone(d); this.drop = {}; this.ctx.events.emit('roster:reset'); this._ch(); },
  save() { return this.hold || this.d; }, // وسط نبرد، وضعیت پیش از نبرد ذخیره می‌شود
  load(d) { this.hold = null; this.drop = {}; if (d?.people) { this.d = clone(d); this.d.stock.horse ??= START.stock.horse; } else this._fresh(); this.ctx.events.emit('roster:reset'); this._ch(); },
};
