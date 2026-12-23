import { Engine, QUALITY } from './core/Engine.js';
import { layout } from './config/layout.js';
import { modules } from './modules/index.js';

const q = new URLSearchParams(location.search), off = (q.get('off') || '').split(','); // ?off=army,town ماژول‌ها را خاموش می‌کند
const list = modules.filter((m) => !off.includes(m.id)), hud = list.find((m) => m.id === 'hud');
const engine = new Engine({ canvas: document.getElementById('view'), modules: list, layout, quality: QUALITY[q.get('q')] ? q.get('q') : 'medium' });
const { ctx } = engine; window.game = engine;
ctx.autoQuality = !q.get('q');
ctx.setQuality = (name) => { Object.assign(ctx.quality, QUALITY[name], { name }); ctx.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ctx.quality.pixelRatio)); engine.resize(); const s = list.find((m) => m.id === 'sky')?.sun?.shadow; if (s) { s.mapSize.set(ctx.quality.shadow, ctx.quality.shadow); s.map?.dispose(); s.map = null; } ctx.events.emit('quality', ctx.quality); };
await document.fonts?.load('700 32px "Markazi Text"').catch(() => {});
await engine.load((k, l) => hud?.progress(k, l));
if (!hud) ctx.state.paused = false;
if (!q.has('test')) {
  // اگر دستگاه کشش نداشت، کیفیت خودکار یک پله پایین می‌آید
  let n = 0, t = 0; engine.active.push({ id: 'autoQuality', update(dt) { if (!ctx.autoQuality || ctx.state.paused || document.hidden) return; n++; t += dt; if (t > 4) { if (n / t < 27 && ctx.quality.name !== 'low') { ctx.setQuality(ctx.quality.name === 'high' ? 'medium' : 'low'); hud?.paint(); ctx.events.emit('toast', 'کیفیت برای روانی بازی کمتر شد'); } n = t = 0; } } });
  engine.start();
}
window.ready = true;
