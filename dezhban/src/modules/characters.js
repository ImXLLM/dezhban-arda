// شخصیت‌های داستان و مردم شهر: ساخت پیکره، جای هرکس در هر مأموریت، نگاه کردن، پلک زدن و حرف زدن
import * as THREE from 'three';
import { person } from '../core/person.js';
import { CHARS, FOLK } from '../config/story.js';
import { clamp, rng } from '../core/math.js';
export default {
  id: 'characters', label: 'بیدار کردن مردم دژ',
  ready(ctx) {
    this.all = []; this.by = {}; const r = rng(77), K = ctx.collision;
    const add = (id, d, folk) => { const p = person(d.look), c = { id, d, folk, p, ph: r() * 9, blink: r() * 3, x: 0, y: 0, z: 0, yaw: 0, turn: 0, col: K.addCylinder({ x: 0, z: 0, r: 0.32, y0: -50, y1: -49 }) }; ctx.scene.add(p.group); this.all.push(c); return c; };
    for (const [id, d] of Object.entries(CHARS)) { const c = (this.by[id] = add(id, d)); c.it = ctx.world.addInteractable({ id: 'npc:' + id, npc: id, x: 0, y: 0, z: 0, r: 2.6, cooldown: 0.7, text: `حرف زدن با ${d.name}`, event: 'npc:talk' }); }
    FOLK.forEach((d, i) => add('folk' + i, d, true)); this.stage = -1; this._place(ctx); ctx.events.on('story:changed', () => this._place(ctx));
    ctx.services.characters = { get: (id) => this.by[id], stageAt: (id, from) => { const c = this.by[id], s = c.d.at.find((q) => q.from === from) || c.d.at[0]; this._put(ctx, c, s); }, reset: () => this._place(ctx) };
  },
  _put(ctx, c, s) {
    const W = ctx.world, K = ctx.collision; if (!c.off) K.remove(c.col); let { x, z } = s, y = W.groundAt(x, z, s.y !== undefined ? s.y + 0.9 : W.heightAt(x, z) + 0.9);
    if (c.folk) for (let i = 0; i < 40 && K.occupied(x, z, 0.4, y + 0.3, y + 1.5); i++) { x = s.x + Math.cos(i * 2.4) * i * 0.16; z = s.z + Math.sin(i * 2.4) * i * 0.16; y = W.groundAt(x, z, W.heightAt(x, z) + 0.9); }
    Object.assign(c, { x, y, z }); c.col.x = x; c.col.z = z; c.col.y0 = y; c.col.y1 = y + 1.8 * c.p.k; K._insert(c.col); c.off = false; c.p.group.position.set(x, y, z); if (c.it) Object.assign(c.it, { x, y: y + 1, z });
    const f = s.yaw ?? { bahram: Math.atan2(-4, 9), golnar: 0, simin: 0.9, narges: 0.3, piruz: 2.2 }[c.id] ?? c.ph; c.yaw = c.turn = f; c.p.group.rotation.y = f;
  },
  _place(ctx) { const m = ctx.state.mission ?? 0, cave = !!ctx.state.flags?.refuge; for (const c of this.all) { const s = c.folk ? { x: (cave ? c.d.c : c.d.t)[0], z: (cave ? c.d.c : c.d.t)[1] } : [...c.d.at].reverse().find((q) => q.from <= m); const k = `${s.x},${s.z}`; this._put(ctx, c, s); c.key = k; } this.cave = cave; },
  update(dt, ctx) {
    const S = ctx.state, T = ctx.uniforms.uTime.value, cam = ctx.camera.position, talkTo = S.scene?.who, speaker = S.scene?.speaker, p = ctx.player; let near = null, nd = 3.2;
    for (const c of this.all) {
      const dx = cam.x - c.x, dz = cam.z - c.z, d = Math.hypot(dx, dz), g = c.p.group; g.visible = d < 95; if (!g.visible) continue; const P = c.p, sp = speaker === c.id;
      // تنه آرام می‌چرخد، سر زودتر
      const watch = d < 7 && Math.abs(cam.y - c.y) < 4 && !(S.scene?.cam && !S.scene.face), want = watch && (talkTo === c.id || d < 3.6 || S.scene?.face === c.id) ? Math.atan2(dx, dz) : c.yaw; let da = want - c.turn; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.35 || talkTo === c.id) c.turn += da * Math.min(1, dt * 2.6); g.rotation.y = c.turn;
      let hy = watch ? Math.atan2(dx, dz) - c.turn : Math.sin(T * 0.31 + c.ph) * 0.3; hy = clamp(Math.atan2(Math.sin(hy), Math.cos(hy)), -0.95, 0.95); const hp = watch ? clamp(-(cam.y - c.y - P.eyeH) * 0.55 / Math.max(0.8, d), -0.3, 0.35) : Math.sin(T * 0.23 + c.ph * 2) * 0.05, H = P.head.rotation, e = Math.min(1, dt * 5); H.y += (hy - H.y) * e; H.x += (hp + (sp ? Math.sin(T * 6.1) * 0.022 + Math.sin(T * 2.3) * 0.03 : 0) - H.x) * e; H.z = Math.sin(T * 0.5 + c.ph) * 0.02;
      const br = Math.sin(T * 1.7 + c.ph); P.body.scale.set(1 + br * 0.004, 1, 1 + br * 0.008); P.armL.rotation.x += ((sp ? -0.55 - Math.sin(T * 2.7) * 0.22 : br * 0.02) - P.armL.rotation.x) * Math.min(1, dt * 4); P.armR.rotation.x += ((sp && Math.sin(T * 0.9) > 0.2 ? -0.4 - Math.sin(T * 3.1) * 0.15 : -br * 0.02) - P.armR.rotation.x) * Math.min(1, dt * 4); P.armL.rotation.z = 0.09 + (sp ? 0.05 : 0);
      c.blink -= dt; if (c.blink < 0) c.blink = 2 + ((c.ph * 7.3 + T) % 3.4); P.eyes.scale.y = c.blink < 0.13 ? 0.12 : 1; P.lip.position.y = P.lipY - (sp ? Math.max(0, Math.sin(T * 15) * 0.6 + Math.sin(T * 9.3) * 0.6) * 0.0085 : 0);
      if (c.folk && !S.scene && p) { const q = Math.hypot(p.x - c.x, p.z - c.z); if (q < nd && Math.abs(p.y - c.y) < 2) { nd = q; near = c; } }
    }
    if (near !== this.near) { this.near = near; if (near && !(near.said > T)) { near.said = T + 25; ctx.events.emit('caption', { text: near.d.say[this.cave ? 1 : 0] }); } }
  },
  dispose() { this.all.forEach((c) => c.p.group.removeFromParent()); },
};
