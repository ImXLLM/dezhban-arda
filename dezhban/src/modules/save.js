// ذخیرهٔ خودکار. هر ماژولی که save()/load(data) داشته باشد، خودکار ذخیره می‌شود.
// باید آخرین ماژول فهرست باشد تا بقیه آماده باشند.
const KEY = 'dezhban.save.v1';
export default {
  id: 'save', label: 'باز کردن دفتر خاطرات',
  ready(ctx) {
    const mods = () => ctx.engine.active.filter((m) => m.save && m.load && m !== this), read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
    const snap = () => { const d = { v: 1 }; for (const m of mods()) d[m.id] = JSON.parse(JSON.stringify(m.save(ctx) ?? null)); return d; }, put = (d) => { for (const m of mods()) if (d[m.id] !== undefined) m.load(d[m.id], ctx); }; ctx.services.save = { snapshot: snap, restore: (d) => d && put(d) };
    this.write = () => { if (this.off || ctx.state.cine || ctx.state.scene) return; const d = snap(); try { localStorage.setItem(KEY, JSON.stringify(d)); ctx.state.hasSave = true; } catch { this.off = true; } };
    const d = read(); if (d?.v === 1) { ctx.state.hasSave = true; for (const m of mods()) if (d[m.id] !== undefined) try { m.load(d[m.id], ctx); } catch (e) { console.warn('save', m.id, e); } }
    ctx.events.on('ui:pause', this.write); for (const e of ['storage:stored', 'checkpoint:reached', 'quest:progress', 'rune:found', 'device:lit']) ctx.events.on(e, () => this.write()); addEventListener('pagehide', this.write); document.addEventListener('visibilitychange', () => document.hidden && this.write());
    ctx.events.on('game:reset', () => { for (const m of mods()) m.load(undefined, ctx); try { localStorage.removeItem(KEY); } catch {} ctx.state.hasSave = false; });
  },
  update(dt, ctx) { if (ctx.state.paused) return; if ((this.t = (this.t || 0) + dt) > 10) { this.t = 0; this.write(); } },
};
