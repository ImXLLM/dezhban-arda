// نسخهٔ ویرایش‌شدهٔ سرزمین در مرورگر نگه داشته می‌شود؛ اگر نبود، دادهٔ اصلی.
// انتخاب دنیا با ?world=<id>: پیش‌فرض همان هفت‌آتش است؛ arda یعنی قارهٔ آردا.
// گام ۲ آردا: فهرست دنیاها و سوئیچ داخل ویرایشگر — هر دنیا حافظه و کلید ذخیرهٔ خودش را دارد.
import { REALM } from '../config/realm.js';
import { ARDA } from '../config/arda.js';
const WORLDS = { [REALM.id]: REALM, [ARDA.id]: ARDA };
const clone = (o) => JSON.parse(JSON.stringify(o));
const mem = new Map();
let cur = null;
const pick = () => { const w = new URLSearchParams(location.search).get('world'); return (w && WORLDS[w]) || REALM; };
export const currentWorld = () => (cur ??= pick()).id;
const KEY = (id) => `dezhban.realm.${id}.v${(WORLDS[id] || REALM).version}`;
export const originalRealm = (id = currentWorld()) => clone(WORLDS[id] || REALM);
/** همهٔ دنیاهای شناخته‌شده برای انتخابگر ویرایشگر: [{id, name, size, version, edited}] */
export const listWorlds = () => Object.values(WORLDS).map((w) => ({ id: w.id, name: w.name, size: w.size, version: w.version, edited: isEdited(w.id) }));
export function loadRealm(id) {
  if (id && WORLDS[id]) cur = WORLDS[id];
  const W = cur ??= pick(), k = KEY(W.id);
  if (mem.has(W.id)) return clone(mem.get(W.id));
  try { const d = JSON.parse(localStorage.getItem(k)); if (d?.version === W.version && d.settlements && d.regions) { mem.set(W.id, clone(d)); return clone(d); } } catch {}
  return clone(W);
}
export function saveRealm(d) {
  const id = d?.id || currentWorld();
  if (d) mem.set(id, clone(d)); else mem.delete(id);
  try { d ? localStorage.setItem(KEY(id), JSON.stringify(d)) : localStorage.removeItem(KEY(id)); return true; } catch { return false; }
}
export const isEdited = (id = currentWorld()) => { if (mem.has(id)) return true; try { return !!localStorage.getItem(KEY(id)); } catch { return false; } };
