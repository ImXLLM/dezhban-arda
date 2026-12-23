// گفت‌وگو: دوربین روبه‌روی شخصیت، متن حرف‌به‌حرف، و انتخاب جواب با کلیک، عدد یا W/S
import { CHARS } from '../config/story.js';
import { smooth, lerp } from '../core/math.js';
const css = `
.dlg{position:absolute;left:50%;bottom:5.5%;transform:translateX(-50%);width:min(720px,92vw);z-index:3;display:none;pointer-events:auto;cursor:pointer;padding:17px 24px 18px;background:rgba(13,19,12,.88);border-radius:5px;text-shadow:0 1px 3px #000}.dlg.on{display:block}.paused .dlg{display:none}
.dlg h3{font-size:16px;color:#f0cf86;font-weight:700}.dlg h3 small{font-weight:400;font-size:12.5px;color:#a9a48a;margin-right:9px}.dlg p{font-size:18px;line-height:1.85;min-height:67px;margin-top:3px;color:#f6efdc}.dlg.me h3{color:#a9cfae}.dlg .nx{position:absolute;left:18px;bottom:12px;font-size:12px;color:#a9a48a}
.dlg .ch{display:none;flex-direction:column;gap:6px;margin-top:6px}.dlg .ch.on{display:flex}#ui .dlg .ch button{text-align:right;padding:10px 14px;border-radius:4px;background:rgba(239,230,207,.08);font-size:17px;line-height:1.6}#ui .dlg .ch button.on{background:rgba(199,154,65,.34);color:#ffe9b5}.dlg .ch kbd{margin-left:9px}.is-touch .dlg kbd{display:none}.is-touch .dlg{bottom:3%;padding:12px 18px}.is-touch .dlg p{font-size:16px;min-height:58px}`;
export default {
  id: 'dialog', label: 'یاد دادن حرف زدن',
  init(ctx) { ctx.events.on('action:interact', () => { if (this.L && this.age > 0.25) this._go(ctx); }); },
  ready(ctx) {
    const s = document.createElement('style'); s.textContent = css; document.head.append(s); const d = (this.d = document.createElement('div')); d.className = 'dlg'; d.innerHTML = '<img class="por" alt=""><h3></h3><p></p><div class="ch"></div><span class="nx"><kbd>E</kbd> ادامه</span>'; document.getElementById('ui').append(d); this.$ = (q) => d.querySelector(q); d.onclick = (e) => { const b = e.target.closest?.('button'); if (b) { this.sel = +b.dataset.i; this._pick(ctx); } else this._go(ctx); };
    addEventListener('keydown', (e) => { if (this.opt && !ctx.state.paused) { const n = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (n < this.opt.length) { this.sel = n; this._pick(ctx); } } });
    ctx.services.dialog = { talk: (who, lines, end) => { this.who = who; this.L = [...lines]; this.end = end; this.age = 0; const c = ctx.camera; this.from = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov }; ctx.state.scene = { talk: true, who }; ctx.events.emit('ui:prompt', null); this.d.classList.add('on'); document.getElementById('ui').classList.add('scene'); this._next(ctx); } };
  },
  _next(ctx) {
    const l = this.L.shift(); this.opt = null; this.$('.ch').classList.remove('on'); if (!l) return this._end(ctx);
    if (l.choice) { this.opt = l.choice; this.sel = 0; this.d.classList.add('me'); this._me(ctx); this.$('h3').textContent = ctx.services.hero?.name || 'تو'; this.$('p').style.display = 'none'; const h = this.$('.ch'); h.innerHTML = l.choice.map((c, i) => `<button data-i="${i}"><kbd>${i + 1}</kbd>${c.t}</button>`).join(''); h.classList.add('on'); this._mark(); ctx.events.emit('ui:cursor', true); this.$('.nx').style.display = 'none'; ctx.state.scene.speaker = null; return; }
    const [w, t] = l, c = CHARS[w]; this.$('p').style.display = ''; this.$('.nx').style.display = ''; this.d.classList.toggle('me', !c); this.$('h3').innerHTML = c ? `${c.name}<small>${c.role}</small>` : ctx.services.hero?.name || 'تو'; this._me(ctx); this.txt = t; this.n = 0; this.$('p').textContent = ''; ctx.state.scene.speaker = c ? w : null;
  },
  _me(ctx) { const p = ctx.services.hero?.d?.pic; this.d.classList.toggle('pt', !!p); if (p) this.$('.por').src = p; },
  _mark() { this.d.querySelectorAll('.ch button').forEach((b, i) => b.classList.toggle('on', i === this.sel)); },
  _pick(ctx) { const o = this.opt[this.sel]; this.L.unshift(...(o.r || [])); ctx.events.emit('ui:tick'); ctx.events.emit('ui:cursor', false); this._next(ctx); },
  _go(ctx) { if (this.opt) return this._pick(ctx); if (this.n < this.txt.length) { this.n = this.txt.length; this.$('p').textContent = this.txt; ctx.state.scene.speaker = null; return; } this._next(ctx); },
  _end(ctx) { this.L = null; this.d.classList.remove('on'); document.getElementById('ui').classList.remove('scene'); ctx.state.scene = null; ctx.camera.fov = this.from.f; ctx.camera.updateProjectionMatrix(); const e = this.end; this.end = null; e?.(); },
  update(dt, ctx) {
    const S = ctx.state, I = ctx.input; if (!this.L || S.paused) return; this.age += dt; const click = I && ((I.mouse && !this.pm) || I.tap || I.jump) && (!this.opt || I.jump); this.pm = I?.mouse; if (I) I.tap = I.jump = false; if (click && this.age > 0.3) { this._go(ctx); if (!this.L) return; }
    if (this.opt && I) { const y = Math.sign(I.y); if (y && y !== this.py) { this.sel = (this.sel - y + this.opt.length) % this.opt.length; this._mark(); } this.py = y; }
    if (!this.opt && this.n < this.txt.length) { this.n = Math.min(this.txt.length, this.n + dt * 46); this.$('p').textContent = this.txt.slice(0, Math.floor(this.n)); if (this.n >= this.txt.length) S.scene.speaker = null; }
    const c = ctx.services.characters?.get(this.who), p = ctx.player, cam = ctx.camera; if (!c || !p) return; const h = c.y + c.p.eyeH, a = (this.ang ??= 0, Math.atan2(p.x - c.x, p.z - c.z)) + 0.3, D = 1.5, k = smooth(0, 0.8, this.age), X = c.x + Math.sin(a) * D, Z = c.z + Math.cos(a) * D, tx = c.x + Math.cos(a) * 0.14, tz = c.z - Math.sin(a) * 0.14; // شخصیت کمی کنار قاب
    cam.position.set(X + Math.sin(this.age * 0.6) * 0.012, h + 0.03 + Math.sin(this.age * 0.8) * 0.008, Z); cam.lookAt(tx, h - 0.12, tz); cam.position.lerp(this.from.p, 1 - k); cam.quaternion.slerp(this.from.q, 1 - k); cam.fov = lerp(this.from.f, 40, k); cam.updateProjectionMatrix();
  },
};
