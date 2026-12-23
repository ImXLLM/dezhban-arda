// دود-تست باندل تک‌فایلی: بوت قارهٔ آردا از dezhban.html —  npm run bundle
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } });
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://localhost:8124/dezhban.html?test=1&q=low&world=arda');
await p.waitForFunction('window.ready', null, { timeout: 300000 });
const out = await p.evaluate(() => { const c = game.ctx; return { half: c.services.realmMap.half, size: c.services.realmMap.data.size, places: c.services.realmMap.places.length, at: [c.player.x | 0, c.player.z | 0] }; });
console.log(JSON.stringify(out), 'errors:', errs.length ? errs : 'none');
await b.close(); process.exit(out.half === 80000 && !errs.length ? 0 : 1);
