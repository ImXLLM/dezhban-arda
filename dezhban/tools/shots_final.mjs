// نماهای نهایی بازی تلفیقی: منو، قهرمان، قارهٔ آردا، خانهٔ دژبان، گوهٔ سواره‌نظام، چراگاه روهان، آسمان شب
import { chromium } from 'playwright';
const OUT = process.env.OUT || '/home/z/my-project/download/merged-shots';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
const boot = async (q) => { await p.goto(`http://localhost:8124/index.html?test=1&q=${q || 'medium'}&nohero=1${q ? '&world=arda' : ''}`, { waitUntil: 'commit', timeout: 180000 }); await p.waitForFunction('window.ready', null, { timeout: 300000 }); await p.evaluate(() => { window.c = game.ctx; window.S = c.state; window.step = (n, dt = 0.033) => { for (let i = 0; i < n; i++) game.step(dt); }; window.tp = (x, z, yaw = 0, pitch = 0) => c.events.emit('player:teleport', { x, z, yaw, pitch, vx: 0, vz: 0 }); }); };
const offmenu = async () => await p.evaluate(() => { document.querySelector('.menu')?.classList.add('off'); document.getElementById('ui').classList.remove('paused'); S.paused = false; S.cine = false; });
const shot = async (n) => { await p.screenshot({ path: `${OUT}/${n}.png`, timeout: 180000 }); console.log('shot', n); };
const settle = async (n = 40) => { await p.evaluate((n) => { for (let i = 0; i < n; i++) game.step(0.05); game.step(0.02); game.render(); }, n); };

// ۱) منو
await boot('medium'); await p.evaluate(() => { S.paused = true; S.cine = true; S.menuHours = 17.2; game.render(); }); await p.waitForTimeout(600); await shot('01-menu');
// ۲) قارهٔ آردا — میناس تیریت از دشت
await offmenu(); await p.evaluate(() => { S.menuHours = null; S.hours = 8.5; tp(29800, -19900, Math.atan2(-(30000 - 29800), -(-20000 + 19900)), 0.09); });
await settle(260); await shot('02-arda-minastirith');
// ۳) قارهٔ آردا — ادوراس
await p.evaluate(() => { S.hours = 16.8; tp(8790, -4060, Math.atan2(-(9000 - 8790), -(-4000 + 4060)), 0.12); });
await settle(220); await shot('03-arda-edoras-sunset');
// ۴) خانهٔ دژبان (هفت‌آتش)
await boot(''); await offmenu(); await p.evaluate(() => { S.hours = 9.5; tp(-160, 120, 0.7, 0.1); });
await settle(240); await shot('04-haftatash-fort');
// ۵) دهکدهٔ روهانی با چراگاه
await p.evaluate(() => { S.hours = 10.5; tp(280, 700, 0.9, 0.12); });
await settle(240); await shot('05-rohan-village');
// ۶) گوهٔ سواره‌نظام در دشت باز
await p.evaluate(() => { tp(600, 2200, Math.PI, -0.02); step(80); const R = c.services.roster; R.vols().slice(0, 5).forEach((pp, i) => { R.move(pp, 'me'); R.equip(pp, i === 4 ? 'bow' : i % 2 ? 'spear' : 'sword'); R.equip(pp, 'horse'); }); S.muster = true; step(40); const h = c.services.mount.h; Object.assign(h, { x: c.player.x + 1, z: c.player.z, y: c.player.y, yaw: c.player.yaw + Math.PI, st: 'stand' }); c.services.mount._ride(true); step(30); c.input.sy = 1; step(150); c.input.sy = 0; const q = c.player; q.yaw += 2.9; q.pitch = -0.1; });
await settle(6); await shot('06-cavalry-wedge');
// ۷) آسمان شب با ستاره‌ها
await p.evaluate(() => { S.hours = 23.2; tp(-300, 400, 0.4, 0.12); });
await settle(160); await shot('07-night-stars');
ok: console.log('errors:', errs.slice(0, 3)); await b.close();
