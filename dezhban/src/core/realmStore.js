// نسخهٔ ویرایش‌شدهٔ سرزمین در مرورگر نگه داشته می‌شود؛ اگر نبود، دادهٔ اصلی.
// انتخاب دنیا با ?world=<id>: پیش‌فرض همان هفت‌آتش است؛ arda یعنی قارهٔ آردا.
import { REALM } from '../config/realm.js';
import { ARDA } from '../config/arda.js';
const WORLDS = { [REALM.id]: REALM, [ARDA.id]: ARDA };
const clone = (o) => JSON.parse(JSON.stringify(o));
let mem = null, cur = null;
const pick = () => { const w = new URLSearchParams(location.search).get('world'); return (w && WORLDS[w]) || REALM; };
export const currentWorld = () => (cur ??= pick()).id;
const KEY = (id) => `dezhban.realm.${id}.v${(WORLDS[id] || REALM).version}`;
export const originalRealm = (id = currentWorld()) => clone(WORLDS[id] || REALM);
export function loadRealm() {
  const W = cur ??= pick(), k = KEY(W.id);
  if (mem?.id === W.id) return clone(mem);
  try { const d = JSON.parse(localStorage.getItem(k)); if (d?.version === W.version && d.settlements && d.regions) { mem = clone(d); return clone(d); } } catch {}
  return clone(W);
}
export function saveRealm(d) { mem = d && clone(d); try { d ? localStorage.setItem(KEY(d.id || currentWorld()), JSON.stringify(d)) : localStorage.removeItem(KEY(currentWorld())); return true; } catch { return false; } }
export const isEdited = () => { if (mem) return true; try { return !!localStorage.getItem(KEY(currentWorld())); } catch { return false; } };
