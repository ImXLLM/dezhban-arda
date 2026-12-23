// مأموریت‌ها: مراحل config/story.js را جلو می‌برد. وضعیت در ctx.state.mission / step / flags و پیام‌ها با رویداد quest:*
import { MISSIONS, SCENES, IDLE, RUNES } from '../config/story.js';
import { ITEMS } from '../config/items.js';
import { fa } from '../core/fa.js';
export default {
  id: 'quests', label: 'نوشتن فصل اول',
  init(ctx) { ctx.state.flags ??= {}; Object.assign(this, { i: 0, s: 0, intro: false, poem: false }); },
  ready(ctx) {
    const E = ctx.events; ctx.services.quests = { state: this, get mission() { return MISSIONS[this.state.i]; } };
    E.on('ui:play', () => { if (ctx.state.scene) return; const H = ctx.services.hero; if (!this.intro && H && !H.skip && !H.d && !H.on) { H.pending = true; return; } this._begin(ctx); }); // اول قهرمان ساخته می‌شود، بعد پردهٔ اول
    E.on('quest:progress', () => { const H = ctx.services.hero; if (H?.pending && H.d) { H.pending = false; this.defer = true; } }); // ذخیرهٔ خودکار اول برود، بعد پردهٔ اول
    E.on('npc:talk', ({ npc }) => { const D = ctx.services.dialog, st = this.step; if (!D) return; if (st?.t === 'talk' && st.who === npc) return D.talk(npc, st.lines, () => { if (st.take && ctx.services.storage?.items) ctx.services.storage.use(st.take); if (st.hour !== undefined) { const h = ctx.state.hours; if (h > 5 && h < st.hour) E.emit('time:skip', st.hour - h); } this._advance(ctx); }); if (this.i >= MISSIONS.length && ctx.services.siege?.talk(npc)) return; const o = IDLE[npc] || {}, k = Object.keys(o).map(Number).filter((n) => n <= this.i).pop(); if (o[k]) D.talk(npc, [[npc, o[k]]]); });
    E.on('device:lit', () => { this._goal(ctx); if (this.step?.t === 'use' && this._left(ctx) === 0) setTimeout(() => this._advance(ctx), 900); }); E.on('storage:change', () => this._goal(ctx)); E.on('inventory:change', () => this._goal(ctx)); E.on('story:refresh', () => this._goal(ctx));
    for (const e of new Set(MISSIONS.flatMap((m) => m.steps).filter((q) => q.t === 'event').map((q) => q.e))) E.on(e, () => { if (this.step?.t === 'event' && this.step.e === e && !this.wait) this.wait = this.step.wait || 0.01; });
    E.on('rune:found', ({ n, of }) => { E.emit('quest:side', { title: RUNES.title, text: `${fa(n)} از ${fa(of)} سنگ‌نوشته` }); if (n === of && !this.poem) { this.poem = true; this.wait2 = 3.5; } });
    this._apply(ctx);
  },
  get step() { return this.intro ? MISSIONS[this.i]?.steps[this.s] : null; },
  _scene(ctx, id, end) { const C = ctx.services.cinema; C ? C.play(id, end) : end(); },
  _left(ctx) { const D = ctx.services.devices, st = this.step; return D ? D.list.filter((d) => d.set === st.set && !D.lit.has(d.id)).length : 0; },
  _advance(ctx) {
    const m = MISSIONS[this.i]; if (!m) return; this.s++; this.wait = 0; if (this.s >= m.steps.length) { this.s = 0; this.i++; ctx.events.emit('quest:done', m); } this._apply(ctx); if (this.s === 0 && MISSIONS[this.i]) setTimeout(() => ctx.events.emit('quest:start', MISSIONS[this.i]), 4600); this._enter(ctx); ctx.events.emit('quest:progress');
  },
  /** اثر پیشرفت روی دنیا؛ بعد از بارگذاری هم صدا زده می‌شود */
  _apply(ctx) {
    const S = ctx.state, i = this.i, past = (m, s) => i > m || (i === m && this.s >= s); S.mission = i; S.step = this.step; const night = !!MISSIONS[i]?.night; Object.assign(S.flags, { stakes: past(1, 3) || i > 1, refuge: past(2, 2), horde: night }); S.horde = night ? 1 : 0; if (night) { S.hours = S.hours > 20 || S.hours < 4 ? S.hours : 21.5; S.freezeTime = true; } else if (this.froze) S.freezeTime = false; this.froze = night;
    S.perks = { fast: i > 1, bag: i > 2 }; const inv = ctx.services.inventory; if (inv) { this.cap ??= inv.capacity; inv.capacity = S.perks.bag ? 100 : this.cap; } ctx.events.emit('story:changed'); ctx.events.emit('inventory:change');
  },
  /** رفتن به فصل دوم پیش از تمام شدن داستان، و برگشتن به همان جا */
  jump(ctx, on) { if (on) { this.back = { i: this.i, s: this.s, intro: this.intro }; Object.assign(this, { i: MISSIONS.length, s: 0, intro: true }); } else { Object.assign(this, this.back, { back: null }); if (ctx.services.siege) ctx.state.muster = false; ctx.events.emit('player:teleport', { ...ctx.layout.spawn, pitch: 0 }); } this.wait = 0; this._apply(ctx); this._goal(ctx); },
  /** ورود به مرحله: صحنه‌ها خودکار پخش می‌شوند */
  _enter(ctx) { this._goal(ctx); const st = this.step; if (st?.t === 'scene' && !ctx.state.paused && !ctx.state.scene) this._scene(ctx, st.id, () => this._advance(ctx)); },
  _goal(ctx) {
    const st = this.step, S = ctx.state, W = ctx.world, m = MISSIONS[this.i]; let g = null, text = st?.hint || '', sub = '';
    if (st) { if (st.t === 'talk') { const c = ctx.services.characters?.get(st.who); if (c) g = { x: c.x, y: c.y + 2.1, z: c.z }; } else if (st.x !== undefined) g = { x: st.x, y: st.y + 1.5, z: st.z };
      else if (st.t === 'use') { const D = ctx.services.devices, p = ctx.player, left = D?.list.filter((d) => d.set === st.set && !D.lit.has(d.id)) || []; const d = left.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (d) g = { x: d.x, y: d.y + 2.6, z: d.z }; sub = `${fa(st.n - left.length)} از ${fa(st.n)}`; if (d?.cost && left.length) { const [k, n] = Object.entries(d.cost)[0], have = ctx.services.inventory?.items[k] ?? 0; sub += `، ${ITEMS[k].name} همراهت: ${fa(have)}`; } }
      else if (st.t === 'store') { const a = ctx.services.inventory?.items || {}, b = ctx.services.storage?.items || {}, ks = Object.entries(st.items); sub = ks.map(([k, n]) => `${ITEMS[k].name} ${fa(Math.min(n, (a[k] || 0) + (b[k] || 0)))} از ${fa(n)}`).join('، '); const all = ks.every(([k, n]) => (b[k] || 0) >= n); if (all && !this.wait) this.wait = 0.8; if (ks.every(([k, n]) => (a[k] || 0) + (b[k] || 0) >= n)) { const s = W.interactables.find((q) => q.id === 'storage'); if (s) g = { x: s.x, y: s.y + 1.6, z: s.z }; text = 'بارت را در انبار شهر خالی کن'; } } }
    const X = !m && this.intro ? ctx.services.siege?.goal() : null; S.goal = X ? X.g : g; const q = X ? X.q : { title: m ? m.title : this.intro ? 'فصل اول تمام شد' : '', text: st ? text : m ? '' : 'آزادی. دژ را بگرد و سنگ‌نوشته‌ها را پیدا کن', sub }, k = JSON.stringify(q); if (k !== this.gk) { this.gk = k; ctx.events.emit('quest:goal', q); }
  },
  _begin(ctx) { if (this.intro) return this._enter(ctx); this._scene(ctx, 'prologue', () => { this.intro = true; ctx.events.emit('player:teleport', { ...ctx.layout.spawn, pitch: 0.05 }); ctx.events.emit('quest:start', MISSIONS[this.i]); this._enter(ctx); }); },

  update(dt, ctx) { if (this.defer && !ctx.state.scene) { this.defer = false; this._begin(ctx); }
    const S = ctx.state, p = ctx.player, st = this.step; if (S.paused || S.scene || !p) return; if (this.wait > 0 && (this.wait -= dt) <= 0) { this.wait = 0; return this._advance(ctx); } if (this.wait2 > 0 && (this.wait2 -= dt) <= 0) this._scene(ctx, 'poem');
    if (st?.t === 'goto' && Math.hypot(p.x - st.x, p.z - st.z) < st.r && Math.abs(p.y - st.y) < 4) return this._advance(ctx); if ((this.gt = (this.gt || 0) - dt) <= 0) { this.gt = 1; this._goal(ctx); if (st?.t === 'use' && this._left(ctx) === 0) this.wait ||= 1.2; }
  },
  save() { return { i: this.i, s: this.s, intro: this.intro, poem: this.poem, back: this.back, n: MISSIONS.length }; },
  load(d, ctx) { Object.assign(this, { i: d?.i ?? 0, s: d?.s ?? 0, intro: d?.intro ?? false, poem: d?.poem ?? false, back: d?.back ?? null, wait: 0, wait2: 0 }); this._apply(ctx); this._goal(ctx); },
};
