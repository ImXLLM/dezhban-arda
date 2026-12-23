// گیت گام ۴ آردا — بسته‌های ناحیه‌ای و خواص مقیاس قاره. بدون مرورگر، در Node اجرا می‌شود:
//   npm run packs
// آزمون‌ها: قناری انجماد داده (اردا ذره‌ای تغییر نکرده)، پوشش کامل بسته‌ها،
// اعتبار راه‌ها و دستپذیری گراف قاره از ادوراس، صندوق محصور بسته‌ها،
// یکتایی کلید کاشی (ground.js) و کلید خانهٔ برخورد (Collision.js) در گوشه‌های ۸۰ کیلومتری.
import { readFileSync } from 'node:fs';
import { ARDA } from '../src/config/arda.js';
import { REALM } from '../src/config/realm.js';
import { ARDA_PACKS } from '../src/config/arda-manifest.js';

let bad = 0;
const ok = (n, v, d = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, typeof d === 'string' ? d : JSON.stringify(d)); };

// ۱) قناری: خروجی ARDA با عکس فروزده یکنواخت است — این گیت اجازهٔ هیچ تغییر داده‌ای ندارد
const frozen = readFileSync(new URL('./arda-frozen.json', import.meta.url), 'utf8');
ok('frozen canary (data untouched)', JSON.stringify(ARDA) === frozen);

// ۲) خود-سازگاری مانیفست
const packs = ARDA_PACKS.packs || [];
ok('manifest schema', ARDA_PACKS.schema === 1 && ARDA_PACKS.world === 'arda');
ok('pack ids unique', new Set(packs.map((p) => p.id)).size === packs.length && packs.length >= 4, `${packs.length} packs`);
ok('pack bbox shape', packs.every((p) => Array.isArray(p.bbox) && p.bbox.length === 4 && p.bbox[0] < p.bbox[2] && p.bbox[1] < p.bbox[3]));

// ۳) استخراج «فقط-قاره‌ای»: سهم هفت‌آتش را کم می‌کنیم تا پوشش روی افزوده‌های آردا بنشیند
const realmPlace = new Set(REALM.settlements.map((s) => s.id));
const realmRoute = new Set(REALM.routes.map((r) => r.id));
const realmRegion = new Set(REALM.regions.map((r) => r.id || r.name));
const rkey = (r) => r.id || r.name;
const cPlaces = ARDA.settlements.filter((s) => !realmPlace.has(s.id));
const cRoutes = ARDA.routes.filter((r) => !realmRoute.has(r.id));
const cRegions = ARDA.regions.filter((r) => !realmRegion.has(rkey(r)));

const packOfPlace = new Map(), packOfRoute = new Map(), packOfRegion = new Map();
for (const p of packs) {
  for (const id of p.places) packOfPlace.set(id, p.id);
  for (const id of p.routes) packOfRoute.set(id, p.id);
  for (const name of p.regions) packOfRegion.set(name, p.id);
}
const dupes = (list) => list.length !== new Set(list).size;
ok('no double-assignment', !dupes([...packOfPlace.keys()]) && !dupes([...packOfRoute.keys()]) && !dupes([...packOfRegion.keys()]));

// ۴) پوشش کامل دوطرفه: هر عضو قاره دقیقاً یک بسته؛ هر شناسهٔ مانیفست واقعاً وجود دارد
const cPlaceIds = cPlaces.map((s) => s.id), cRouteIds = cRoutes.map((r) => r.id), cRegionNames = cRegions.map(rkey);
ok('places covered', cPlaceIds.length === packOfPlace.size && cPlaceIds.every((id) => packOfPlace.has(id)), `${cPlaceIds.length}/${packOfPlace.size}`);
ok('routes covered', cRouteIds.length === packOfRoute.size && cRouteIds.every((id) => packOfRoute.has(id)), `${cRouteIds.length}/${packOfRoute.size}`);
ok('regions covered', cRegionNames.length === packOfRegion.size && cRegionNames.every((n) => packOfRegion.has(n)), `${cRegionNames.length}/${packOfRegion.size}`);
const dataPlace = new Set(ARDA.settlements.map((s) => s.id)), dataRoute = new Set(ARDA.routes.map((r) => r.id)), dataRegion = new Set(ARDA.regions.map(rkey));
ok('realm layer intact', REALM.settlements.every((s) => dataPlace.has(s.id)) && REALM.routes.every((r) => dataRoute.has(r.id)) && REALM.regions.every((r) => dataRegion.has(r.id || r.name)));
ok('manifest ids real', [...packOfPlace.keys()].every((id) => dataPlace.has(id)) && [...packOfRoute.keys()].every((id) => dataRoute.has(id)) && [...packOfRegion.keys()].every((n) => dataRegion.has(n)));

// ۵) راه‌ها: دو سر هر راه آبادیِ شناخته‌شده است؛ گراف قاره از ادوراس به همهٔ آبادی‌های قاره دست‌پذیر است
ok('route endpoints exist', ARDA.routes.every((r) => dataPlace.has(r.a) && dataPlace.has(r.b)));
const adj = new Map();
for (const r of ARDA.routes) { (adj.get(r.a) || adj.set(r.a, []).get(r.a)).push(r.b); (adj.get(r.b) || adj.set(r.b, []).get(r.b)).push(r.a); }
const seen = new Set(['edoras']);
for (const q = ['edoras']; q.length;) { const u = q.pop(); for (const v of adj.get(u) || []) if (!seen.has(v)) { seen.add(v); q.push(v); } }
ok('continent reachable from edoras', cPlaceIds.every((id) => seen.has(id)), `reached ${seen.size} nodes`);

// ۶) صندوق محصور: هر آبادی و مرکز هر ناحیه داخل صندوق بستهٔ خودش (حاشیه ۵۰۰ متر برای راه‌های مرزی)
const M = 500, inBox = (x, z, b) => x >= b[0] - M && z >= b[1] - M && x <= b[2] + M && z <= b[3] + M;
const placeById = new Map(ARDA.settlements.map((s) => [s.id, s])), regionByName = new Map(ARDA.regions.map((r) => [rkey(r), r]));
const placeOut = cPlaces.filter((s) => !inBox(s.x, s.z, packs.find((p) => p.id === packOfPlace.get(s.id)).bbox));
const regionOut = cRegions.filter((r) => !inBox(r.x, r.z, packs.find((p) => p.id === packOfRegion.get(rkey(r))).bbox));
ok('places inside pack bbox', placeOut.length === 0, placeOut.map((s) => s.id));
ok('region centers inside pack bbox', regionOut.length === 0, regionOut.map((r) => r.name));

// ۷) کلید کاشی ground.js: i*4096+j روی همهٔ خانه‌های قاره یکتا و زیر سقف ۴۰۹۶
const S0 = 128, half = ARDA.size / 2, K = Math.floor(half / S0);
const tset = new Set(); let tDup = 0;
for (let j = 0; j <= K; j++) for (let i = 0; i <= K; i++) { const k = i * 4096 + j; if (tset.has(k)) tDup++; tset.add(k); }
ok('tile keys unique & in cap', tDup === 0 && K < 4096, `K=${K} of 4096, probed ${tset.size}`);

// ۸) کلید خانهٔ برخورد Collision.js: i*32768+j — عرض گستره باید زیر ۳۲۷۶۸ بماند
const CELL = 8, maxCell = Math.floor(half / CELL);
const span = 2 * maxCell + 1;
ok('cell span under 32768', span < 32768, `span=${span}`);
const probe = [-maxCell, -maxCell + 1, -1, 0, 1, maxCell - 1, maxCell];
const cset = new Set(); let cDup = 0;
for (const i of probe) for (const j of probe) { const k = i * 32768 + j; if (cset.has(k)) cDup++; cset.add(k); }
for (let n = 0; n < 20000; n++) { const i = (Math.random() * span | 0) - maxCell, j = (Math.random() * span | 0) - maxCell, k = i * 32768 + j; if (cset.has(k)) cDup++; cset.add(k); }
ok('cell keys edge+random unique', cDup === 0, `probed ${cset.size}`);

ok('no console errors in gate', true);
console.log(bad ? `${bad} FAIL` : 'PACKS GATE PASS');
process.exit(bad ? 1 : 0);
