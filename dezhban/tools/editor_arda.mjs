// دروازهٔ پذیرش گام ۲ آردا — ویرایشگر جهان روی مقیاس قاره:
// انتخابگر سرزمین، ساخت کامل یک آبادی تازه (ادوراس‌گونه) با فرم ویرایشگر، راه نو، تهدید نو،
// خروجی JSON نسخه‌دار (schema:2)، اعتبارسنجی گسترش‌یافته (رود/مرز اقلیمی)، ذخیره، بوت دوباره و ورود بدون خطا.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), url = 'http://localhost:8124/index.html?test=1&q=low&world=arda';
let bad = 0; const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300))); p.on('pageerror', (e) => errs.push(e.message));
const ok = (n, v, d = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, typeof d === 'string' ? d : JSON.stringify(d)); };
const boot = async () => { await p.goto(url); await p.waitForFunction('window.ready', null, { timeout: 300000 }); await p.evaluate(() => { game.render = () => {}; const c = game.ctx; c.state.paused = false; c.state.cine = false; window.c = c; window.S = c.state; window.step = (n, dt = 0.05) => { for (let i = 0; i < n; i++) game.step(dt); }; window.tp = (x, z, yaw = 0) => c.events.emit('player:teleport', { x, z, yaw, vx: 0, vz: 0 }); window.E = game.active.find((m) => m.id === 'editor'); }); };
const fld = (k, v, num) => p.evaluate(([k, v, num]) => E._field({ dataset: { f: k }, value: String(v), type: num ? 'number' : undefined }), [k, v, num]);
await boot();
// ۱) انتخابگر سرزمین: دو دنیا، سرزمین فعلی قارهٔ آردا، بازبینی بدون خطا
const w0 = await p.evaluate(() => { E.open(); const s = E.p.querySelector('select[data-w]'); return { opts: [...s.options].map((o) => o.value), cur: s.value, id: E.D.id, name: E.D.name, size: E.D.size, err: E.iss.filter((i) => i.level === 'error').length, warnRood: E.iss.some((i) => i.level === 'warn' && i.text.includes('رود')) }; });
ok('editor opens arda', w0.opts.length === 2 && w0.cur === 'arda' && w0.id === 'arda' && w0.size === 160000 && w0.err === 0, w0);
ok('river-straddle warn (osiliat)', w0.warnRood, w0);
// ۲) سوئیچ سرزمین داخل ویرایشگر: آردا ← هفت‌آتش ← آردا
const sw = await p.evaluate(() => { E._world('haftatash'); const a = { id: E.D.id, size: E.D.size, s: E.A.v.s }; E._world('arda'); return { a, back: E.D.id, sb: E.A.v.s }; });
ok('world switch', sw.a.id === 'haftatash' && sw.a.size === 8192 && sw.back === 'arda' && sw.sb === 163200, sw);
// ۳) اعتبارسنجی گسترش‌یافته: آبادی روی بستر رود = خطا؛ مرز اقلیمی تند = هشدار
const val = await p.evaluate(() => { E.D.settlements.push({ id: 'badriver', name: 'آب روی آب', type: 'village', x: 24000, z: -10000, r: 46, owner: null, population: 10, garrison: {}, resources: {}, module: 'ruin' }); E._apply(); const river = E.iss.some((i) => i.level === 'error' && i.text.includes('رود')); E.D.settlements = E.D.settlements.filter((s) => s.id !== 'badriver'); E.D.regions.push({ id: 'clashland', name: 'بلندی تند', x: 300, z: -300, r: 900, biome: 'rocky', base: 120, hill: 20, rough: 4, ridge: 10, trees: 0.1 }); E._apply(); const border = E.iss.some((i) => i.level === 'warn' && i.text.includes('مرز تند')); E.D.regions = E.D.regions.filter((r) => r.id !== 'clashland'); E._apply(); return { river, border, err: E.iss.filter((i) => i.level === 'error').length }; });
ok('validate river error', val.river, val); ok('validate biome border warn', val.border, val); ok('pristine arda clean again', val.err === 0, val);
// ۴) ساخت کامل آبادی با خود فرم ویرایشگر: برج نگهبان ادوراس (poi با کیت ویرانه، روهان، پادگان و انبار)
await p.evaluate(() => { Object.assign(E.A.v, { x: 9750, z: -6250, s: 8000 }); E.A.fit(); E._mode('town'); E._click(...E.A.p(10500, -8500)); });
ok('town created', await p.evaluate(() => E.sel?.o?.id === 'new1' && E.sel.o.x === 10500 && E.sel.o.z === -8500));
await fld('id', 'watch-edoras'); await fld('name', 'برج نگهبان ادوراس'); await fld('type', 'poi'); await fld('module', 'ruin'); await fld('owner', 'rohan'); await fld('population', 30, 1); await fld('volunteers', 1, 1); await fld('r', 48, 1); await fld('houses', 0, 1); await fld('garrison', 'spear:6, bow:4'); await fld('resources', 'wood:40, stone:12, crystal:2');
const made = await p.evaluate(() => { const s = E.D.settlements.find((q) => q.id === 'watch-edoras'); return s && { type: s.type, module: s.module, owner: s.owner, pop: s.population, gar: s.garrison, res: s.resources, roads: E.p.innerHTML.includes('راه‌های متصل') }; });
ok('full settlement built via editor form', made && made.type === 'poi' && made.module === 'ruin' && made.owner === 'rohan' && made.pop === 30 && made.gar.spear === 6 && made.res.crystal === 2 && made.roads, made);
// ۵) راه نو: ادوراس ← دو نقطهٔ میانی ← برج تازه (همان جریان کلیک ویرایشگر)
await p.evaluate(() => { E._mode('road'); E._click(...E.A.p(9000, -4000)); E._click(...E.A.p(9900, -5600)); E._click(...E.A.p(10200, -7000)); E._click(...E.A.p(10500, -8500)); });
const road = await p.evaluate(() => { const r = E.D.routes.find((q) => q.b === 'watch-edoras' || q.a === 'watch-edoras'); return r && { a: r.a, pts: r.pts.length, slope: E.iss.some((i) => i.level === 'error') }; });
ok('new road wired', road && road.a === 'edoras' && road.pts >= 4 && !road.slope, road);
// ۶) تهدید نو با سازوکار
await p.evaluate(() => { E._mode('threat'); E._click(...E.A.p(11200, -7600)); });
await fld('name', 'گرگینهٔ دشت ادوراس'); await fld('mechanic', 'تعقیب سواره در دشت باز؛ پیاده شکست نمی‌خورد');
const th = await p.evaluate(() => { const t = E.D.threats.find((q) => q.name === 'گرگینهٔ دشت ادوراس'); return t && { region: t.region, m: t.mechanic.length > 20, sel: E.sel.t === 'threat' }; });
ok('threat authored', th && th.region === 'edoras' && th.m && th.sel, th);
// ۷) خروجی JSON نسخه‌دار (schema: 2) با همهٔ ساخت‌های تازه
const exp = await p.evaluate(() => { E._act('exp'); return JSON.parse(E.p.querySelector('textarea').value); });
ok('export schema 2', exp.schema === 2 && exp.id === 'arda', { schema: exp.schema, id: exp.id });
ok('export carries new builds', exp.settlements.some((s) => s.id === 'watch-edoras') && exp.routes.some((r) => r.a === 'edoras' && r.b === 'watch-edoras') && exp.threats.some((t) => t.name === 'گرگینهٔ دشت ادوراس'), '');
// ۸) ذخیره و بردن به بازی: زمین از نو ساخته می‌شود، آبادی واقعاً پا می‌گیرد
await p.evaluate(() => { window.__ls0 = !!localStorage.getItem('dezhban.realm.arda.v2'); E._act('save'); step(120); tp(10500, -8500); step(240); });
const live = await p.evaluate(() => { const pl = c.player, P = c.services.places.on.get('watch-edoras'); return { closed: !E.on, ls: !!localStorage.getItem('dezhban.realm.arda.v2'), was: window.__ls0, ready: P?.ready, type: P?.s?.type, route: c.services.realmMap.route('edoras', 'watch-edoras')?.length, near: Math.round(Math.hypot(pl.x - 10500, pl.z + 8500)), gy: +Math.abs(pl.y - c.world.groundAt(pl.x, pl.z, pl.y + 0.6)).toFixed(2) }; });
ok('saved to world pack', live.closed && live.ls && live.was === false, live);
ok('place built and enterable', live.ready && live.type === 'poi' && live.route >= 1 && live.near < 30 && live.gy < 1.2, live);
// ۹) بوت دوباره: سرزمینِ ذخیره‌شده برمی‌گردد، مالک روهان است
await boot();
const re = await p.evaluate(() => ({ x: c.services.realmMap.byId.get('watch-edoras')?.x, owner: c.services.sim.owner('watch-edoras'), gar: Object.values(c.services.sim.S.places['watch-edoras']?.gar || {}).reduce((a, q) => a + q, 0) }));
ok('reload keeps authored world', re.x === 10500 && re.owner === 'rohan' && re.gar === 10, re);
// ۱۰) پاک‌سازی: برگشت به سرزمین اصلی و ذخیره — کلید ذخیره حذف می‌شود
await p.evaluate(() => { E.open(); E._act('orig'); E._act('save'); });
const clean = await p.evaluate(() => ({ ls: localStorage.getItem('dezhban.realm.arda.v2'), gone: !E.D.settlements.some((s) => s.id === 'watch-edoras') }));
ok('cleanup restores original', clean.ls === null && clean.gone, clean);
ok('no errors', !errs.length, errs.slice(0, 5));
await b.close(); console.log(bad ? `${bad} FAIL` : 'EDITOR GATE PASS'); process.exit(bad ? 1 : 0);
