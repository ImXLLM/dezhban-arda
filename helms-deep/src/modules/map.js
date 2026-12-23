// نقشهٔ کاغذی (M): از خود زمین و سازه‌ها رسم می‌شود، پس با تغییر دنیا به‌روز می‌ماند
import { clamp, lerp, noise2, smooth } from '../core/math.js';
export default {
  id: 'map', label: 'کشیدن نقشه',
  ready(ctx) {
    const d = (this.d = document.createElement('div')); d.className = 'map'; this.c = document.createElement('canvas'); this.c.width = this.c.height = 1000; d.append(this.c); document.getElementById('ui').append(d); this.g = this.c.getContext('2d');
    const close = () => { d.classList.remove('on'); ctx.state.mapOpen = false; ctx.events.emit('ui:cursor', false); }; ctx.events.on('action:map', () => { if (ctx.state.scene) return; if (ctx.state.mapOpen) return close(); this.base ??= this._draw(ctx); ctx.state.mapOpen = true; d.classList.add('on'); ctx.events.emit('ui:cursor', true); });
    // کلیک روی سنگ نشانِ روشن = سفر سریع
    const hit = (e) => { const C = ctx.services.checkpoints, r = this.c.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 1000, y = ((e.clientY - r.top) / r.height) * 1000; let b = null, m = 34; for (const c of C?.list || []) { if (!C.on.has(c.id)) continue; const [u, v] = this._p(c.x, c.z), q = Math.hypot(u - x, v - y); if (q < m) { m = q; b = c; } } return b; };
    d.onpointermove = (e) => { this.hov = hit(e); d.style.cursor = this.hov ? 'pointer' : ''; }; d.onclick = (e) => { const c = hit(e); close(); if (c) ctx.events.emit('checkpoint:travel', c.id); }; ctx.events.on('ui:pause', close);
  },
  V: { x: -178, z: -214, s: 404 },
  _p(x, z) { return [((x - this.V.x) / this.V.s) * 1000, ((z - this.V.z) / this.V.s) * 1000]; },
  _draw(ctx) {
    const c = document.createElement('canvas'); c.width = c.height = 1000; const g = c.getContext('2d'), n = 500, t = document.createElement('canvas'); t.width = t.height = n; const q = t.getContext('2d'), im = q.createImageData(n, n), W = ctx.world, V = this.V;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = V.x + (i / n) * V.s, z = V.z + (j / n) * V.s, h = W.heightAt(x, z), sh = clamp(0.5 + ((W.heightAt(x + 1.2, z) - W.heightAt(x - 1.2, z)) * 0.6 + (W.heightAt(x, z + 1.2) - W.heightAt(x, z - 1.2)) * 0.6) * 0.16), hi = smooth(12, 60, h), k = (0.72 + sh * 0.5) * (0.97 + noise2(i * 0.09, j * 0.09) * 0.06), a = [lerp(214, 176, hi), lerp(196, 156, hi), lerp(150, 122, hi)], o = (j * n + i) * 4; for (let m = 0; m < 3; m++) im.data[o + m] = a[m] * k; im.data[o + 3] = 255; }
    q.putImageData(im, 0, 0); g.drawImage(t, 0, 0, 1000, 1000); g.lineJoin = g.lineCap = 'round'; const line = (P, col, w, dash = []) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); P.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...this._p(p.x, p.z))); g.stroke(); g.setLineDash([]); }; line(ctx.layout.stream, '#5d8084', 8); for (const r of ctx.layout.roads) line(r, '#8a6a42', 3, [9, 8]);
    for (const r of W.resources) if (r.type === 'tree') { const [x, y] = this._p(r.x, r.z); g.fillStyle = 'rgba(66,82,46,.75)'; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 4, y + 3); g.lineTo(x - 4, y + 3); g.fill(); }
    const k = 1000 / V.s; for (const o of ctx.collision.list) { if (Math.max(o.y1, o.y1b ?? -99) - W.heightAt(o.x, o.z) < 1.4 || (o.t === 1 && o.r1 < 0.9)) continue; const [x, y] = this._p(o.x, o.z); g.fillStyle = '#4b3a28'; if (o.t === 0) { g.save(); g.translate(x, y); g.rotate(-Math.atan2(o.s, o.c)); g.fillRect(-o.hw * k, -o.hd * k, o.hw * 2 * k, o.hd * 2 * k); g.restore(); } else if (o.t === 1) { g.beginPath(); g.arc(x, y, o.r1 * k, o.a0, o.a0 + o.span); g.arc(x, y, o.r0 * k, o.a0 + o.span, o.a0, true); g.fill(); } }
    g.textAlign = 'center'; g.direction = 'rtl'; for (const [s, x, z] of [...ctx.layout.labels, ...W.markers.map((m) => [m.name, m.x - 13, m.z - 2])]) { const [a, b] = this._p(x, z); g.font = '700 32px "Markazi Text",serif'; g.lineWidth = 6; g.strokeStyle = 'rgba(224,207,164,.9)'; g.strokeText(s, a, b); g.fillStyle = '#2c2013'; g.fillText(s, a, b); }
    const v = g.createRadialGradient(500, 500, 380, 500, 500, 730); v.addColorStop(0, 'rgba(70,45,18,0)'); v.addColorStop(1, 'rgba(70,45,18,.6)'); g.fillStyle = v; g.fillRect(0, 0, 1000, 1000); return c;
  },
  _marks(ctx, g) {
    const C = ctx.services.checkpoints, G = ctx.state.goal, T = ctx.uniforms.uTime.value; g.textAlign = 'center'; g.direction = 'rtl'; g.lineWidth = 3;
    for (const c of C?.list || []) { const [x, y] = this._p(c.x, c.z), on = C.on.has(c.id), h = this.hov === c; g.beginPath(); g.arc(x, y, h ? 14 : 10, 0, 7); g.fillStyle = on ? '#e07b1f' : '#8d7f62'; g.strokeStyle = '#fbf0d0'; g.fill(); g.stroke(); if (h) { g.font = '700 27px Vazirmatn,sans-serif'; g.lineWidth = 7; g.strokeStyle = '#2c2013'; g.strokeText(c.name, x, y - 22); g.fillStyle = '#ffe9b5'; g.fillText(c.name, x, y - 22); g.lineWidth = 3; } }
    if (G) { const [x, y] = this._p(G.x, G.z), k = 11 + Math.sin(T * 4) * 2; g.beginPath(); g.moveTo(x, y - k); g.lineTo(x + k, y); g.lineTo(x, y + k); g.lineTo(x - k, y); g.closePath(); g.fillStyle = '#f4c440'; g.strokeStyle = '#3a2408'; g.fill(); g.stroke(); }
    if (C?.on.size) { g.font = '600 22px Vazirmatn,sans-serif'; g.lineWidth = 6; g.strokeStyle = '#2c2013'; g.strokeText('روی سنگ‌های روشن بزن تا آن‌جا بروی', 500, 36); g.fillStyle = '#ffe9b5'; g.fillText('روی سنگ‌های روشن بزن تا آن‌جا بروی', 500, 36); }
  },
  update(dt, ctx) { if (!ctx.state.mapOpen || !ctx.player) return; const g = this.g, p = ctx.player, [x, y] = this._p(p.x, p.z); g.drawImage(this.base, 0, 0); this._marks(ctx, g); g.save(); g.translate(x, y); g.rotate(-p.yaw); g.fillStyle = '#a32a1a'; g.strokeStyle = '#f3e6c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -17); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath(); g.stroke(); g.fill(); g.restore(); },
  dispose() { this.d.remove(); },
};
