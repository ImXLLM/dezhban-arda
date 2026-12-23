// پل میان شبیه‌ساز دنیا (core/sim.js) و بازی: ساعت، ذخیره، خبرها. ماژول‌های دیگر از ctx.services.sim می‌خوانند
import { Sim, HOUR } from '../core/sim.js';
export default {
  id: 'sim', label: 'بیدار کردن سرزمین',
  ready(ctx) {
    const R = ctx.services.realmMap; if (!R) return; this.ctx = ctx; const s = (this.s = new Sim(R, 23)), E = ctx.events; ctx.services.sim = s; s.army = () => ctx.services.roster?.army().length || 0; s.on = (k, v) => E.emit(k === 'owner' ? 'realm:owner' : 'realm:' + k, v); this.skip = 0;
    E.on('realm:set', (r) => s.setRealm(r)); E.on('time:skip', (h) => { this.skip += h * HOUR; E.emit('bands:park'); }); E.on('realm:news', (e) => { const p = ctx.player, d = p ? Math.hypot(e.x - p.x, e.z - p.z) : 1e9, f = ctx.state; if (f.siege || f.flags?.horde || f.mission === undefined) return; if (e.k === 'warn' || e.k === 'siege' || (e.k === 'loss' && s.owner) || d < 1500) E.emit('toast', e.text); });
  },
  update(dt, ctx) { const S = ctx.state; if (!this.s || S.siege || S.cine) return; if (this.skip > 0) { const q = Math.min(this.skip, HOUR); this.skip -= q; this.s.step(q); } else if (!S.paused && !S.hold) this.s.step(Math.min(dt, 0.2)); },
  save() { return this.s?.save(); },
  load(d) { if (!this.s) return; this.ctx.events.emit('bands:park'); this.s.load(d); for (const id in this.s.S.places) this.ctx.events.emit('realm:owner', id); },
};
