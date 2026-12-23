// تعامل با کلید E: هر ماژول می‌تواند با world.addInteractable یک مورد ثبت کند
export default {
  id: 'interact', label: 'وصل کردن تعامل‌ها',
  init(ctx) { ctx.events.on('action:interact', () => { if (this.cur && !(this.cool > 0)) { this.cool = this.cur.cooldown ?? 6; ctx.events.emit(this.cur.event, this.cur); } }); },
  /** نزدیک‌ترین مورد در برد */
  _near(list, p) { let b = null, m = 1e9; for (const i of list) { const d = Math.hypot(i.x - p.x, i.z - p.z); if (d < i.r && Math.abs(i.y - p.y - 1) < 2.6 && d / i.r < m) { m = d / i.r; b = i; } } return b; },
  update(dt, ctx) { this.cool = Math.max(0, (this.cool || 0) - dt); const p = ctx.player; if (!p) return; const c = this.cool > 0 || ctx.state.scene ? null : this._near(ctx.world.interactables, p); if (c !== this.cur) { this.cur = c; ctx.state.prompt = !!c; ctx.events.emit('ui:prompt', c?.text || null); } },
};
