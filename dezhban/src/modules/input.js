// ورودی: کیبورد (مستقل از زبان کیبورد)، ماوس با قفل یا کشیدن، و لمسی
const KEY = { KeyE: 'interact', KeyF: 'torch', KeyM: 'map', KeyT: 'time', KeyB: 'bag', KeyI: 'bag', KeyJ: 'journal', KeyQ: 'weapon', KeyG: 'army', KeyH: 'mount' };
export default {
  id: 'input', label: 'آماده کردن کنترل‌ها',
  init(ctx) {
    const k = new Set(), I = (ctx.input = { x: 0, y: 0, dx: 0, dy: 0, sprint: false, jump: false, sens: 1, touch: matchMedia('(pointer: coarse)').matches, locked: false }), cv = ctx.renderer.domElement, S = ctx.state, on = (t, e, f, o) => t.addEventListener(e, f, o); this.k = k; let drag = null;
    on(window, 'keydown', (e) => { if (e.code === 'Escape' && !S.paused && !I.locked) ctx.events.emit('ui:pause'); if (S.paused) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.code === 'Space' && !e.repeat) I.jump = true; if (KEY[e.code] && !e.repeat) ctx.events.emit('action:' + KEY[e.code]); if (/^(Digit|Numpad)[1-4]$/.test(e.code) && !e.repeat && !S.scene) ctx.events.emit('action:order', +e.code.slice(-1)); k.add(e.code); });
    on(window, 'keyup', (e) => k.delete(e.code)); on(window, 'blur', () => { k.clear(); I.mouse = false; });
    const fail = () => { if (I.noLock || I.hadLock) return; I.noLock = true; ctx.events.emit('toast', 'برای نگاه کردن، کلیک را نگه دار و ماوس را بکش'); };
    const lock = () => { if (I.touch || I.noLock) return; try { cv.requestPointerLock()?.catch?.(fail); } catch { fail(); } };
    on(document, 'pointerlockerror', fail);
    // own: خود بازی قفل ماوس را باز کرده؛ فقط باز شدن قفل با Esc باید بازی را متوقف کند
    let own = false; const release = () => { own = true; document.exitPointerLock(); };
    on(document, 'pointerlockchange', () => { const was = I.locked; I.locked = document.pointerLockElement === cv; if (I.locked) { I.hadLock = true; if (I.free) release(); return; } if (!was) return; const mine = own; own = false; if (S.paused) return; if (!mine) ctx.events.emit('ui:pause'); else if (!I.free) lock(); });
    // نقشه، دفتر و انتخاب جواب نشانگر ماوس می‌خواهند؛ بعدش قفل برمی‌گردد
    I.free = false; ctx.events.on('ui:cursor', (v) => { if (v) { I.free = true; if (I.locked) release(); } else if (I.free) { I.free = false; if (!S.paused && I.hadLock && !I.locked) lock(); } });
    ctx.events.on('ui:play', lock); ctx.events.on('ui:pause', () => { k.clear(); I.free = false; I.mouse = false; if (I.locked) release(); });
    on(cv, 'pointerdown', (e) => { if (S.paused) return; if (I.locked) { if (e.button === 0) I.mouse = true; if (e.button === 2) I.rmb = true; return; } if (I.free) return; if (e.pointerType === 'mouse') lock(); this.tap = { t: performance.now(), x: e.clientX, y: e.clientY, first: !I.noLock && !I.touch }; drag ??= { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    on(window, 'pointermove', (e) => { if (S.paused) return; if (I.locked) { I.dx += Math.max(-120, Math.min(120, e.movementX)); I.dy += Math.max(-120, Math.min(120, e.movementY)); } else if (drag?.id === e.pointerId) { const q = I.touch ? 2 : 1.7; I.dx += (e.clientX - drag.x) * q; I.dy += (e.clientY - drag.y) * q; drag.x = e.clientX; drag.y = e.clientY; } });
    for (const n of ['pointerup', 'pointercancel']) on(window, n, (e) => { I.mouse = false; I.rmb = false; if (drag?.id === e.pointerId) { drag = null; const q = this.tap; if (n === 'pointerup' && q && !q.first && performance.now() - q.t < 260 && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 8) I.tap = true; } });
    on(cv, 'contextmenu', (e) => e.preventDefault()); ctx.events.on('stick', (v) => { I.sx = v.x; I.sy = v.y; });
  },
  update(dt, ctx) { const I = ctx.input, k = this.k, h = (...c) => c.some((x) => k.has(x)); I.x = (h('KeyD', 'ArrowRight') ? 1 : 0) - (h('KeyA', 'ArrowLeft') ? 1 : 0) + (I.sx || 0); I.y = (h('KeyW', 'ArrowUp') ? 1 : 0) - (h('KeyS', 'ArrowDown') ? 1 : 0) + (I.sy || 0); I.attack = I.mouse || I.touchHit || (h('KeyE') && !ctx.state.prompt); I.block = I.rmb || I.touchBlock || h('KeyC'); I.sprint = h('ShiftLeft', 'ShiftRight') || Math.hypot(I.sx || 0, I.sy || 0) > 0.95; },
};
