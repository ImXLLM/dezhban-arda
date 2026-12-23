// نسخهٔ ویرایش‌شدهٔ سرزمین در مرورگر نگه داشته می‌شود؛ اگر نبود، دادهٔ اصلی
import { REALM } from '../config/realm.js';
const KEY = 'dezhban.realm.v1', clone = (o) => JSON.parse(JSON.stringify(o)); let mem = null;
export const originalRealm = () => clone(REALM);
export function loadRealm() { if (mem) return clone(mem); try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.version === REALM.version && d.settlements && d.regions) return d; } catch {} return clone(REALM); }
export function saveRealm(d) { mem = d && clone(d); try { d ? localStorage.setItem(KEY, JSON.stringify(d)) : localStorage.removeItem(KEY); return true; } catch { return false; } }
export const isEdited = () => { if (mem) return true; try { return !!localStorage.getItem(KEY); } catch { return false; } };
