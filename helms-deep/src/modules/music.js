// موسیقی: قطعهٔ مناسب هر حال را انتخاب می‌کند و نرم بین آن‌ها جابه‌جا می‌شود. قطعه‌ها در core/score.js هستند.
import { Synth, track } from '../core/score.js';
export default {
  id: 'music', label: 'تمرین نوازنده‌ها',
  init(ctx) {
    ctx.state.music = true; this.play = null; this.old = [];
    ctx.events.on('music', (v) => { ctx.state.music = v; if (this.vol) this.vol.gain.setTargetAtTime(v ? 0.8 : 0, this.ac.currentTime, 0.15); });
    ctx.events.on('music:cue', (id) => { this.cue = id; if (this.ac) this._start(id, 0.05); }); ctx.events.on('music:end', () => { this.cue = null; });
  },
  _start(id, fadeIn = 2) {
    const T = this.ac.currentTime + 0.08, t = track(id); if (this.play) { this.play.bus.fade(0, T, 1.6); this.old.push([T + 2.5, this.play.bus]); this.play = null; } if (!t) return;
    const bus = this.syn.bus(); bus.g.gain.value = bus.w.gain.value = 0; bus.fade(1, T, fadeIn); this.play = { id, t, bus, t0: T, i: 0, n: 0 };
  },
  _want(ctx) { const S = ctx.state, p = ctx.player; if (this.cue) return this.cue; if (S.cine) return 'menu'; if (S.flags?.horde) return 'dread'; if (p && ctx.world.regionAt(p.x, p.y, p.z)?.id === 'cave') return 'cave'; return S.night > 0.6 ? 'night' : 'calm'; },
  update(dt, ctx) {
    const A = ctx.services.audio; if (!A) return; if (!this.syn) { this.ac = A.ac; this.vol = A.ac.createGain(); this.vol.gain.value = ctx.state.music ? 0.8 : 0; this.vol.connect(A.master); this.syn = new Synth(A.ac, this.vol); }
    const now = this.ac.currentTime; this.old = this.old.filter(([t, b]) => now < t || (b.kill(), false));
    const w = this._want(ctx); if (w !== this.play?.id && !(this.gap > now)) { this.gap = now + 2; this._start(w); }
    const P = this.play; if (!P) return; for (let g = 0; g < 400; g++) { if (P.i >= P.t.ev.length) { if (!P.t.loop) return; P.i = 0; P.n++; } const e = P.t.ev[P.i], t = P.t0 + P.n * P.t.len + e[0]; if (t > now + 1.1) return; P.i++; if (t > now - 0.05) this.syn[e[1]](P.bus, Math.max(t, now + 0.01), e[2], e[3], e[4], e[5]); }
  },
};
