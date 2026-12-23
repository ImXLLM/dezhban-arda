// ساخت قهرمان: نام، زن یا مرد، چهره. پیش از شروع پردهٔ اول باز می‌شود. چهره در گفت‌وگو و دفتر، رنگ پوست در دست‌ها دیده می‌شود
import * as THREE from 'three';
import { person } from '../core/person.js';
import { handSkin } from '../core/hand.js';
import { HERO, DEFAULT, lookOf } from '../config/hero.js';
const css = `
.hero{position:absolute;inset:0;z-index:4;display:none;pointer-events:auto;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);background:radial-gradient(ellipse at 28% 45%,#2c3327,#0d0f0c 70%)}.hero.on{display:grid}.paused .hero{display:none}
.hero form{display:flex;flex-direction:column;justify-content:safe center;overflow:auto;padding:26px clamp(20px,4vw,76px);gap:13px}.hero h2{font:700 clamp(36px,5.6vh,52px)/1.1 "Markazi Text",serif;color:#f8e7bf}.hero form>p{font-size:15px;line-height:1.8;color:#c3bba7;margin-bottom:4px}
.hero .cv{position:relative;min-height:0;min-width:0;cursor:grab;touch-action:none}.hero canvas{position:absolute;inset:0;width:100%;height:100%}
.hero fieldset{border:0;min-width:0;padding:0;display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;flex:none}.hero fieldset:first-of-type{flex-wrap:nowrap}.hero legend{float:right;width:62px;flex:none;font-size:15px;color:#d8d0bc}
#ui .hero button{padding:8px 15px;border-radius:3px;font-size:15px;background:rgba(239,230,207,.09)}#ui .hero button:hover{background:rgba(199,154,65,.3)}#ui .hero button.on{background:#dfb465;color:#1b1408;font-weight:700}
#ui .hero button.sw{width:34px;height:34px;padding:0;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}#ui .hero button.sw.on{box-shadow:0 0 0 2px #0d0f0c,0 0 0 4px #dfb465}
.hero input{font:inherit;font-size:18px;color:#f4ead0;background:rgba(0,0,0,.35);border:1px solid rgba(239,230,207,.25);border-radius:3px;padding:8px 12px;flex:1;min-width:0;max-width:230px;user-select:text;-webkit-user-select:text}.hero input:focus{outline:2px solid #c79a41}
#ui .hero .ok{position:sticky;bottom:0;flex:none;align-self:flex-start;margin-top:8px;box-shadow:0 0 0 6px #10130e;padding:10px 30px;font:700 28px/1.2 "Markazi Text",serif;background:#c79a41;color:#1b1408}#ui .hero .ok:hover{background:#e3bd72}
.dlg.me.pt{padding-right:112px}.dlg .por{display:none;position:absolute;right:16px;top:16px;width:80px;height:80px;border-radius:4px;object-fit:cover}.dlg.me.pt .por{display:block}.jr .por{float:right;width:84px;height:84px;margin:0 0 12px 16px;border-radius:4px}
@media(max-height:640px){.hero form{justify-content:flex-start;gap:8px;padding-block:14px}.hero form>p{display:none}.hero h2{font-size:32px}}
@media(max-width:760px){.hero{grid-template-columns:1fr;grid-template-rows:36vh minmax(0,1fr)}.hero .cv{grid-row:1}.hero form{justify-content:flex-start;gap:10px;padding:12px 20px}.hero form>p{display:none}}`;
export default {
  id: 'hero', label: 'تراشیدن چهرهٔ قهرمان',
  ready(ctx) {
    this.ctx = ctx; this.d = null; this.skip = new URLSearchParams(location.search).has('nohero'); ctx.services.hero = this; const st = document.createElement('style'); st.textContent = css; document.head.append(st); const el = (this.el = document.createElement('div')); el.className = 'hero'; document.getElementById('ui').append(el);
    el.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); if (e.code === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); this._ok(); } }); el.addEventListener('keyup', (e) => e.stopPropagation());
    ctx.events.on('hero:open', () => this.open()); ctx.events.on('ui:play', () => { if (this.on || (!this.d && !ctx.state.hasSave && !this.skip)) this.open(); }); // اولین ورود: چهره را بساز؛ ذخیرهٔ موجود قهرمان خودش را دارد
  },
  get name() { return this.d?.name || 'تو'; },
  open() {
    const c = this.ctx, hold = () => { c.state.scene = { panel: true }; c.events.emit('ui:prompt', null); c.events.emit('ui:cursor', true); }; if (this.on) return hold(); this.on = true; this.w = { ...DEFAULT, name: HERO.names.m[(Math.random() * HERO.names.m.length) | 0] }; hold();
    this.el.innerHTML = '<form></form><div class="cv"><canvas></canvas></div>'; this.f = this.el.firstChild; this.el.classList.add('on'); this.f.onsubmit = (e) => { e.preventDefault(); this._ok(); }; this._stage(this.el.querySelector('canvas')); this._form(); this._loop();
  },
  _form() {
    const w = this.w, b = (k, v, t) => `<button type="button" data-k="${k}" data-v="${v}" class="${w[k] === v ? 'on' : ''}" aria-pressed="${w[k] === v}">${t}</button>`, sw = (k, L) => L.map(([t, c], i) => `<button type="button" data-k="${k}" data-v="${i}" class="sw ${w[k] === i ? 'on' : ''}" aria-pressed="${w[k] === i}" aria-label="${t}" title="${t}" style="--c:#${c.toString(16).padStart(6, '0')}"></button>`).join('');
    this.f.innerHTML = `<h2>تو که هستی؟</h2><p>یکی از سواران جوان سنگ‌بند. دژ و این سرزمین را به تو سپرده‌اند.</p>
      <fieldset><legend>نام</legend><input name="n" maxlength="18" autocomplete="off" aria-label="نام"><button type="button" data-k="rnd">نام دیگر</button></fieldset>
      <fieldset><legend>قهرمان</legend>${b('sex', 'm', 'مرد')}${b('sex', 'f', 'زن')}</fieldset>
      <fieldset><legend>پوست</legend>${sw('skin', HERO.skin)}</fieldset><fieldset><legend>رنگ مو</legend>${sw('hair', HERO.hair)}</fieldset>
      <fieldset><legend>مدل مو</legend>${HERO.style[w.sex].map(([, t], i) => b('style', i, t)).join('')}</fieldset>
      ${w.sex === 'm' ? `<fieldset><legend>ریش</legend>${HERO.beard.map(([, t], i) => b('beard', i, t)).join('')}</fieldset>` : ''}
      <fieldset><legend>زخم</legend>${b('scar', false, 'ندارد')}${b('scar', true, 'روی گونه')}</fieldset><button class="ok" type="submit">سوار شو</button>`;
    const n = this.f.elements.n; n.value = w.name; n.oninput = () => (w.name = n.value);
    this.f.onclick = (e) => { const q = e.target.closest('button[data-k]'); if (!q) return; const { k, v } = q.dataset, L = HERO.names; if (k === 'rnd' || (k === 'sex' && v !== w.sex && L[w.sex].includes(w.name))) { const l = L[k === 'sex' ? v : w.sex].filter((x) => x !== w.name); w.name = l[(Math.random() * l.length) | 0]; } if (k === 'sex' && v !== w.sex) w.style = 0; if (k !== 'rnd') w[k] = k === 'sex' ? v : k === 'scar' ? v === 'true' : +v; this._form(); if (k !== 'rnd') this._body(); this.f.querySelector(`[data-k="${k}"][data-v="${v}"]`)?.focus(); };
  },
  // ---- صحنهٔ کوچک چهره
  _stage(canvas) {
    const R = (this.R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })); R.toneMapping = THREE.ACESFilmicToneMapping; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); const S = (this.S = new THREE.Scene()); this.cam = new THREE.PerspectiveCamera(26, 1, 0.1, 20);
    const k = new THREE.DirectionalLight(0xfff0d8, 3.4), r = new THREE.DirectionalLight(0x9fc0e8, 2.2); k.position.set(1.4, 2.6, 2.4); r.position.set(-2, 2.2, -2); S.add(k, r, new THREE.HemisphereLight(0xdfe6ea, 0x5a4a34, 1.5)); this.yaw = 0.35; this.drag = null;
    canvas.onpointerdown = (e) => { this.drag = e.clientX; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = (e) => { if (this.drag === null) return; this.yaw += (e.clientX - this.drag) * 0.01; this.drag = e.clientX; }; canvas.onpointerup = canvas.onpointercancel = () => (this.drag = null); this._body();
  },
  _body() { if (this.p) { this.S.remove(this.p.group); this.p.group.traverse((o) => o.geometry?.dispose()); } this.p = person(lookOf(this.w)); this.S.add(this.p.group); },
  _loop() { if (!this.on || !this.R) return; const c = this.R.domElement.parentElement, w = c.clientWidth, h = c.clientHeight; if (w && h) { if (w !== this.sw || h !== this.sh) { this.sw = w; this.sh = h; this.R.setSize(w, h, false); } const T = performance.now() / 1000; this.p.group.rotation.y = this.yaw; this.p.head.rotation.y = Math.sin(T * 0.5) * 0.12; this.p.eyes.scale.y = T % 3.7 < 0.12 ? 0.12 : 1; this.cam.aspect = w / h; const D = w / h < 0.75 ? 2.9 : 2.35; this.cam.position.set(0, 1.55, D); this.cam.lookAt(0, 1.42, 0); this.cam.updateProjectionMatrix(); this.R.render(this.S, this.cam); } requestAnimationFrame(() => this._loop()); },
  _portrait() { const R = this.R; R.setPixelRatio(1); R.setSize(192, 192, false); R.setClearColor(0x2a3226, 1); this.p.group.rotation.y = 0.35; this.p.head.rotation.y = 0; this.p.eyes.scale.y = 1; this.cam.aspect = 1; this.cam.position.set(0, 1.64, 1.05); this.cam.lookAt(0, 1.6, 0); this.cam.updateProjectionMatrix(); R.render(this.S, this.cam); return R.domElement.toDataURL('image/jpeg', 0.85); },
  _end() { this.on = false; this.el.classList.remove('on'); if (this.R) { this.S.remove(this.p.group); this.p.group.traverse((o) => o.geometry?.dispose()); this.R.dispose(); this.R.forceContextLoss(); } this.R = this.p = null; this.sw = 0; this.el.innerHTML = ''; },
  _ok() { if (!this.on) return; const c = this.ctx, w = this.w, n = w.name.replace(/[<>&"]/g, '').trim(); w.name = n || HERO.names[w.sex][0]; const pic = this._portrait(); this._end(); this.d = { ...w, pic }; this._apply(); c.state.scene = null; c.events.emit('ui:cursor', false); if (!c.services.campaign?.d.on) c.events.emit('rohan:begin'); c.events.emit('quest:progress'); },
  _apply() { handSkin(HERO.skin[this.d?.skin ?? 0][1]); },
  save() { return this.d; }, load(d) { if (this.on) { this._end(); this.ctx.state.scene = null; } this.d = d || null; this._apply(); },
  dispose() { this.el?.remove(); },
};
