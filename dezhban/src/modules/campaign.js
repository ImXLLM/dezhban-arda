// فصل سوم: هدف‌های آزاد دنیای بزرگ، بعد از پیروزی روی دیوار یا با «گشت آزاد» از منو
import { CAMPAIGN } from '../config/campaign.js';
import { fa } from '../core/fa.js';
export default {
  id: 'campaign', label: 'باز کردن راه‌ها',
  ready(ctx) {
    this.ctx = ctx; this.M = ctx.services.sim; if (!this.M) return; this.d = { on: false, done: [] }; ctx.services.campaign = this; const E = ctx.events; E.on('siege:off', () => { if (ctx.services.siege?.d.won) setTimeout(() => this.start(), 1500); });
    const b = (this.b = document.createElement('button')); b.className = 'tr'; b.textContent = 'گشت آزاد در سرزمین'; const at = document.querySelector('.menu .edb') || document.querySelector('.menu .tr'); at?.before(b); b.onclick = () => this.free(); E.on('ui:pause', () => this._menu()); E.on('world:ready', () => this._menu()); this._menu();
  },
  _menu() { this.b.hidden = !!this.ctx.state.siege || this.d.on; },
  start() { if (this.d.on || this.ctx.state.siege) return; this.d.on = true; this.ctx.events.emit('chapter', { n: 'فصل سوم', t: 'راه‌های باز', p: 'دیوار ماند. حالا بیرونش هم مال توست. H اسب را صدا می‌زند.' }); this._way(); this.ctx.events.emit('story:refresh'); },
  /** بدون داستان: لشکر داری، بیرون دروازهٔ دشت، کنار اسب */
  free() {
    const c = this.ctx, Q = c.services.quests?.state, S = c.services.siege; if (!Q || !S) return; if (!Q.intro || c.state.mission < 5) Q.jump(c, true); S.d.met = true; S.d.won ||= 1; c.state.muster = true; S._fires?.(c, false); c.state.flags.horde = false; c.state.horde = 0; c.state.freezeTime = false; if (c.state.hours > 18 || c.state.hours < 6) c.state.hours = 9; const R = c.services.roster; if (R && R.army().length < 6) R.auto();
    document.querySelector('.menu .go')?.click(); c.events.emit('player:teleport', { x: 12, z: 262, yaw: Math.PI, pitch: 0, vx: 0, vz: 0 }); const h = c.services.mount?.h, x = 9.8, z = 263.5; if (h) Object.assign(h, { x, z, y: c.world.groundAt(x, z), yaw: 2.6, st: 'stand', v: 0 }); this.start();
  },
  get cur() { return CAMPAIGN.find((s) => !this.d.done.includes(s.id)); },
  _way() { const s = this.cur, p = s?.at && this.M.R.byId.get(s.at); this.ctx.state.way = p ? { x: p.x, z: p.z, name: p.name } : null; },
  goal() { if (!this.d?.on) return null; const s = this.cur; if (!s) return { g: null, q: { title: 'سرزمین هفت‌آتش', text: 'راه‌ها مال توست', sub: '' } }; const p = s.at && this.M.R.byId.get(s.at), W = this.ctx.world; return { g: p ? { x: p.x, y: p.y + 9, z: p.z } : null, q: { title: s.title, text: s.text, sub: typeof s.sub === 'function' ? fa(s.sub(this.M)) : s.sub } }; },
  update(dt, ctx) { if (!this.d?.on || ctx.state.siege || ctx.state.scene || (this.t = (this.t || 0) - dt) > 0) return; this.t = 1.2; const s = this.cur; if (!s || !s.done(this.M)) return; this.d.done.push(s.id); ctx.events.emit('quest:side', { title: s.title, text: s.say }); this._way(); ctx.events.emit('story:refresh'); ctx.events.emit('quest:progress'); },
  save() { return this.d; }, load(d) { this.d = { on: false, done: [], ...(d || {}) }; if (this.d.on) this._way(); this.ctx?.events.emit('story:refresh'); this._menu?.(); },
  dispose() { this.b?.remove(); },
};
