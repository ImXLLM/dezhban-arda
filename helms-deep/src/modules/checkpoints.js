// چک‌پوینت‌ها: سنگ‌های نشان با آتشدان. با نزدیک شدن روشن می‌شوند، بازی ذخیره می‌شود،
// بعد از سقوط به آخرین چک‌پوینت برمی‌گردی و از روی نقشه می‌توانی به هرکدام سفر کنی.
import { CHECKPOINTS } from '../config/story.js';
import { RESPAWN } from '../config/war.js';
import { Builder } from '../core/Builder.js';
const FALL = 15; // متر؛ سقوط بیشتر از این کشنده است
export default {
  id: 'checkpoints', label: 'کاشتن سنگ‌های نشان',
  init(ctx) {
    const W = ctx.world, b = (this.b = new Builder(ctx, 'marks', 33)), E = ctx.events; this.on = new Set(); this.last = null;
    this.list = CHECKPOINTS.map((c) => { const y = W.groundAt(c.x, c.z, c.y !== undefined ? c.y + 0.8 : W.heightAt(c.x, c.z) + 0.8), { x, z } = c; b.cylinder({ x, z, y: y - 0.4, r: 0.62, rTop: 0.52, h: 0.6, seg: 8, mat: 'stone' }); b.box({ x, z, y: y + 0.2, w: 0.5, h: 1.05, d: 0.5, yaw: 0.4, mat: 'stone', col: [0.86, 0.86, 0.82] }); b.box({ x, z, y: y + 1.22, w: 0.66, h: 0.12, d: 0.66, yaw: 0.4, mat: 'stone', solid: false }); b.cylinder({ x, z, y: y + 1.34, r: 0.17, rTop: 0.3, h: 0.2, seg: 10, mat: 'iron', solid: false }); b.box({ x, z, y: y + 0.62, w: 0.52, h: 0.05, d: 0.52, yaw: 0.4, mat: 'gold', solid: false });
      return { ...c, y, fire: W.addFire({ x, y: y + 1.68, z, size: 0.62, power: 1, lit: false }) }; }); b.commit(); ctx.services.checkpoints = { list: this.list, on: this.on };
    E.on('checkpoint:travel', (id) => { const c = this.list.find((q) => q.id === id); if (!c || !this.on.has(id) || ctx.state.scene) return; if (ctx.state.siege) return ctx.events.emit('toast', 'وسط محاصره نمی‌شود سفر کرد'); this._fade(ctx, c.name, () => this._go(ctx, c)); this.last = id; });
    E.on('player:die', (why) => { if (this.busy || ctx.state.scene) return; const c = this.list.find((q) => q.id === this.last) || this.list[0]; this._fade(ctx, why, () => (ctx.state.siege ? ctx.events.emit('player:teleport', { ...RESPAWN, vx: 0, vz: 0 }) : this._go(ctx, c)), 1.5); });
    E.on('player:teleport', () => { this.top = null; });
  },
  ready(ctx) { const d = (this.d = document.createElement('div')); d.className = 'blackout'; document.getElementById('ui').append(d); },
  _go(ctx, c) { const [x, z, yaw] = c.to; ctx.events.emit('player:teleport', { x, z, yaw, pitch: 0, y: ctx.world.groundAt(x, z, c.y + 1), vx: 0, vz: 0 }); },
  _fade(ctx, text, mid, hold = 0.5) { this.busy = { t: 0, mid, hold }; this.d.textContent = text; ctx.state.scene = { fade: true }; },
  _light(ctx, c, on) { c.fire.lit = on; ctx.events.emit('fire:set', c.fire); },
  update(dt, ctx) {
    const p = ctx.player, S = ctx.state; if (!p || S.paused) return; const B = this.busy;
    if (B) { B.t += dt; const h = 0.45 + B.hold; if (B.mid && B.t > 0.45) { B.mid(); B.mid = null; } this.d.style.opacity = B.t < 0.45 ? B.t / 0.45 : B.t < h ? 1 : Math.max(0, 1 - (B.t - h) / 0.6); if (B.t > h + 0.6) { this.busy = null; this.d.style.opacity = 0; S.scene = null; } return; }
    if (S.scene) return; if (p.ground) { if (this.top !== null && this.top - p.y > FALL) { this.top = null; ctx.events.emit('player:die', 'سقوط کردی'); return; } this.top = p.y; } else this.top = Math.max(this.top ?? p.y, p.y);
    if (S.flags?.horde && p.z > 184) ctx.events.emit('player:die', 'تیر کماندارهای دشمن به تو رسید');
    for (const c of this.list) if (c.id !== this.last && Math.hypot(c.x - p.x, c.z - p.z) < 4.6 && Math.abs(c.y - p.y) < 3) { const fresh = !this.on.has(c.id); this.last = c.id; this.on.add(c.id); this._light(ctx, c, true); if (fresh) ctx.events.emit('toast', `چک‌پوینت: ${c.name}`); ctx.events.emit('checkpoint:reached', { id: c.id, fresh }); }
  },
  save() { return { on: [...this.on], last: this.last }; },
  load(d, ctx) { this.on.clear(); (d?.on || []).forEach((i) => this.on.add(i)); this.last = d?.last ?? null; this.top = null; this.list.forEach((c) => this._light(ctx, c, this.on.has(c.id))); },
  dispose() { this.b.dispose(); this.d?.remove(); },
};
