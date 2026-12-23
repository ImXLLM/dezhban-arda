// همهٔ داده‌های ارتش، نبرد و محاصره. برای تنظیم سختی، موج‌ها یا تجهیزات فقط همین فایل را ویرایش کن.
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

/** درجه‌ها: slots یعنی چند نفر زیر فرمانش جا می‌شوند */
export const RANKS = [
  { name: 'سرباز', slots: 0, hp: 70 },
  { name: 'سردسته', slots: 5, hp: 105, xp: 20, banners: 1 },
  { name: 'سرکرده', slots: 8, hp: 130, xp: 90, banners: 2 },
];
export const LIMIT = { free: 5, retinue: 5 }; // سقف نیروی بدون گروه و همراهان شخصی
export const NAMES = ['آرش', 'بهمن', 'پولاد', 'تیرداد', 'جهان', 'خسرو', 'دلاور', 'رستاک', 'زال', 'سیامک', 'شاهین', 'فرهاد', 'کاوه', 'گشتاسب', 'ماهان', 'نوذر', 'هومن', 'مهرک', 'پریسا', 'رودابه', 'تورج', 'گیتی', 'آبتین', 'بانو', 'مزدک', 'یزدان', 'آناهید', 'بیژن', 'آذر', 'کیان', 'ستاره', 'ایرج', 'نگار', 'توس', 'برزو', 'شیرین'];

/** تجهیزات واقعی‌اند: تعدادشان محدود است و فقط جابه‌جا می‌شوند. slot: w سلاح، a زره، s سپر */
export const GEAR = {
  sword: { name: 'شمشیر', slot: 'w', kind: 'sword', dmg: 22, range: 2.0, cd: 1.05, icon: svg('<path fill="#d5d9d6" d="m20.5 2-1 4.2L9.6 16 8 14.4 17.8 4.5z"/><path fill="#b08a3e" d="m5.2 12.6 6.2 6.2-1.3 1.3-2.5-1.6L4.3 21.8 2.2 19.7l3.3-3.3-1.6-2.5z"/>') },
  spear: { name: 'نیزه', slot: 'w', kind: 'spear', dmg: 18, range: 2.9, cd: 1.25, icon: svg('<path fill="#8a5c34" d="m3 22-1-1L15 8l1 1z"/><path fill="#d5d9d6" d="M22 2 19.5 9.5 16 10l-2-2 .5-3.5z"/>') },
  bow: { name: 'کمان', slot: 'w', kind: 'bow', dmg: 15, range: 52, cd: 2.9, icon: svg('<path fill="none" stroke="#a87444" stroke-width="2.2" d="M6 2c10 1 15 6 16 16"/><path stroke="#e4dcc6" stroke-width="1" d="M6 2 22 18"/><path stroke="#d5d9d6" stroke-width="1.6" d="M2 22 16 8"/><path fill="#d5d9d6" d="m19 5-4.5 1.5 3 3z"/>') },
  shield: { name: 'سپر', slot: 's', block: 0.34, icon: svg('<circle cx="12" cy="12" r="10" fill="#b08a3e"/><circle cx="12" cy="12" r="8.2" fill="#2b4a78"/><circle cx="12" cy="12" r="3" fill="#d9b25e"/>') },
  mail: { name: 'زره', slot: 'a', dr: 0.35, icon: svg('<path fill="#8b8d8a" d="M7 3 2 6l2 6 2-1v10h12V11l2 1 2-6-5-3c-1 2-2.5 3-5 3S8 5 7 3z"/><path fill="#6d6c64" d="M6 14h12v2H6zM6 18h12v2H6z"/>') },
  horse: { name: 'اسب', slot: 'h', icon: svg('<path fill="#c9b089" d="M8 22c0-4 1-6 3-8-2 0-4 1-5.5 2.5L3 14.5 8.5 7 9 3l2.5 2.5C17 6 20 10 20 16v6z"/><path fill="#5b3820" d="M11.5 5.5C17 6 20 10 20 16v6h-2.5c.5-7-1-12-6-14z"/>') },
};
/** سواره‌نظام: turn چابکی، min کمترین سرعت ضربهٔ اسب، lance/blade ضریب نیزه و شمشیر، pike آسیب نیزه‌دار، fall احتمال افتادن اسب، panic احتمال فرار اورک‌ها */
export const CAV = { speed: 14.5, turn: 3.4, min: 6, see: 80, lance: 2.3, blade: 1.5, trample: 24, pike: 34, fall: 0.4, brace: 17, panic: 0.3 };
export const FIST = { kind: 'sword', dmg: 9, range: 1.7, cd: 1.2 };
/** موجودی روز اول. چیز تازه فقط از غنیمت نبرد می‌آید */
export const START = { stock: { sword: 6, spear: 14, bow: 10, shield: 7, mail: 4, horse: 5 }, banners: 2, volunteers: 24, arrows: 320, gate: 260 };
export const COSTS = { arrows: { cost: { wood: 5 }, give: 60, text: '۶۰ تیر با ۵ چوب' }, gate: { cost: { wood: 8, stone: 6 }, give: 70, text: 'تعمیر دروازه با ۸ چوب و ۶ سنگ' } };
export const GATE_HP = 320;

/** ضریب آسیبی که سربازهای خودی می‌خورند */
export const DIFFICULTY = [{ name: 'نوسرباز', k: 1 }, { name: 'سرباز', k: 1.2 }, { name: 'کارکشته', k: 1.8 }, { name: 'کهنه‌سرباز', k: 2.2 }];

export const FOES = {
  ember: { name: 'اخگری', kind: 'ember', hp: 46, dmg: 13, range: 1.9, cd: 1.3, speed: 3.7, scale: 0.95 },
  pike: { name: 'اخگری نیزه‌دار', kind: 'pike', hp: 44, dmg: 14, range: 3.0, cd: 1.5, speed: 3.4, scale: 0.96 },
  archer: { name: 'کماندار اخگری', kind: 'emberBow', hp: 34, dmg: 11, range: 46, cd: 3.6, speed: 3.6, scale: 0.94 },
  hill: { name: 'کوچ‌گر', kind: 'hill', hp: 50, dmg: 13, range: 2.1, cd: 1.35, speed: 3.6, scale: 1, yields: true },
  brute: { name: 'زره‌اخگر', kind: 'brute', hp: 98, dmg: 19, range: 2.0, cd: 1.35, speed: 3.3, dr: 0.18, block: 0.2, scale: 1.06 },
};
/** موج‌ها: wall با نردبان، archers تیرانداز، ram دروازه‌کوب. hour ساعت شروع موج */
export const WAVES = [
  { name: 'موج اول: نردبان‌ها', hour: 21.8, ladders: 2, wall: { ember: 16, pike: 6 }, archers: 5 },
  { name: 'موج دوم: کوچ‌گران', hour: 23.4, ladders: 3, wall: { hill: 18, ember: 14 }, archers: 7 },
  { name: 'موج سوم: دروازه‌کوب', hour: 25.4, ladders: 3, wall: { ember: 18, pike: 10, brute: 5 }, archers: 8, ram: { brute: 6, ember: 6 } },
  { name: 'موج آخر: تا سپیده', hour: 27.6, ladders: 5, wall: { ember: 18, hill: 12, brute: 10 }, archers: 9, ram: { brute: 7, ember: 5 } },
];
export const SIEGE = { rest: 26, breach: 14, dawn: 29.9, ladderAt: [29, 42.5, 56, 69.5, 82.5], climb: 1.9, gap: 1.1, raise: 3 };
/** پادگان دژ: زیر فرمان بهرام، نه بازیکن */
export const GARRISON = [{ post: 'wallA', bow: 3, spearS: 3 }, { post: 'wallB', bow: 3, spearS: 3 }, { post: 'wallC', bow: 3, spearS: 3 }, { post: 'gatehouse', bow: 8 }, { post: 'gate', spearS: 5 }];

export const POSTS = {
  me: { name: 'همراه من' },
  wallA: { name: 'دیوار، کنار دژ', line: [12, 33] }, wallB: { name: 'دیوار، روی آب‌گذر', line: [36, 60] }, wallC: { name: 'دیوار، کنار صخره', line: [63, 88] },
  gatehouse: { name: 'بالای دروازه', ring: [60, 92] }, gate: { name: 'پشت دروازه', grid: 'gate' }, yard: { name: 'حیاط دژ', grid: 'yard' }, rear: { name: 'پشت دیوار', grid: 'rear' },
};

/** مرکز، جهت و تعداد ستون برای پست‌های شبکه‌ای. xz در core محاسبه نمی‌شود، همین‌جا دستی چیده شده */
export const GRIDS = { gate: { r: 23, a: 75, y: 12, cols: 6 }, yard: { r: 15, a: 112, y: 12, cols: 6 }, vol: { r: 17, a: 150, y: 12, cols: 6 }, rear: { at: [1, -15], yaw: 0, cols: 6 } };

/** سرنوشت کوچ‌گران که تسلیم شده‌اند */
export const FATES = [
  { id: 'free', t: 'آزادشان کن، با این سوگند که برنگردند', d: 'دفعهٔ بعد کوچ‌گران کمتر می‌آیند', out: 'کوچ‌گران سلاحشان را زمین گذاشتند و رفتند. یکی‌شان برگشت و سر تکان داد.' },
  { id: 'work', t: 'بمانند و دیوار را تعمیر کنند، بعد بروند', d: 'دروازه کامل تعمیر می‌شود، با چوب و سنگ برای انبار', out: 'تا ظهر، صدای چکش از دو طرف دروازه می‌آمد.' },
  { id: 'kill', t: 'همه را بکشید', d: 'تجهیزات بیشتر، ولی دفعهٔ بعد بیشتر و خشمگین‌تر می‌آیند', out: 'کسی حرف نزد. گلنار تا شب به تو نگاه نکرد.' },
];

/** نقطه‌های راه. y تهی یعنی روی زمین */
export function navDef(L) {
  const H = L.citadel, P = (r, a, y) => { const [x, z] = H.polar(r, (a * Math.PI) / 180); return [x, y, z]; }, w = L.wall.path, cw = L.causeway.path, nodes = {}, edges = [], at = (d, o = 0) => { const p = w.at(d); return [p.x + p.nx * o, p.z + p.nz * o]; };
  const add = (id, p, ...to) => { nodes[id] = p; for (const t of to) edges.push([id, t]); };
  add('gin', P(26, 75, 12)); add('gout', P(39, 75, 12), 'gin'); let last = 'gout'; for (let d = 12; d < cw.length - 1; d += 5) { const p = cw.at(d), id = 'c' + d; add(id, [p.x, p.y, p.z], last); last = id; } add('foot', [36, null, 98], last);
  add('ya', P(17, 80, 12), 'gin'); add('yb', P(17, 130, 12), 'ya'); add('yc', P(25, 170, 12), 'yb'); add('yd', P(26, 205, 12), 'yc'); add('hd', [64, 12, -16], 'ya');
  add('wd', P(36.5, 170, 12), 'yc'); last = 'wd'; for (const d of [8, 15, 22.5, 29, 36, 43, 50, 56, 63, 70, 77, 86.5, 93]) { const [x, z] = at(d), id = 'w' + d; add(id, [x, 12, z], last); last = id; }
  const st = (d) => at(d, -4);
  add('se0', [st(22.5)[0], 12, st(22.5)[1]], 'w22.5'); add('sw0', [st(86.5)[0], 12, st(86.5)[1]], 'w86.5'); nodes._stairs = { e: [22.5, 38], w: [86.5, 70] };
  for (const [k, top, seq] of [['se', 'se0', [26, 30, 34, 38.5]], ['sw', 'sw0', [82, 78, 74, 69]]]) { let l = top; const [a, b] = nodes._stairs[k[1]], g = 3.6; for (const d of seq) { const [x, z] = st(d), t = Math.min(1, Math.max(0, (d - a) / (b - a))), id = k + d; add(id, [x, 12 - (12 - g) * t, z], l); l = id; } }
  delete nodes._stairs; add('be', [-12, null, -11], 'se38.5'); add('bw', [-37, null, -8], 'sw69'); add('t0', [-6, null, -26], 'be'); add('t1', [2, null, -23], 't0', 'be'); add('bm', [-26, null, -9], 'bw', 'be'); add('t2', [6.4, null, -36.6], 't1'); add('t3', [9.5, null, -46], 't2');
  add('p0', P(33.5, 205, 12), 'yd'); add('p2', P(54.5, 205, null), 'p0', 't3');
  add('r0', P(29, 95, 12), 'gin'); for (const [i, a] of [[1, 101], [2, 107], [3, 113], [4, 119], [5, 125], [6, 131]]) add('r' + i, P(29, a, 12 + (9 * (a - 98)) / 32), 'r' + (i - 1)); add('q0', P(31.3, 134, 21), 'r6'); last = 'q0'; for (const a of [122, 110, 98, 86, 74, 62, 50]) { add('q' + a, P(31.3, a, 21), last); last = 'q' + a; }
  return { nodes, edges };
}
export const BREACH = { wall: 't3', gate: 'hd' };
export const RESPAWN = { x: 33.5, z: -9.2, y: 12.1, yaw: 1.45, pitch: 0 };
