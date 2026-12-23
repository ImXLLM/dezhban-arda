// سرزمین: همهٔ داده‌های دنیای بزرگ. یک دستگاه مختصات جهانی، واحد متر. +x شرق، -z شمال، مرکز (0,0) دژ سنگ‌بند.
// ویرایشگر داخل بازی همین ساختار را می‌خواند و خروجی JSON می‌دهد. مناطق «مرحله» نیستند؛ فقط داده و بیوم‌اند.
export const REALM = {
  id: 'haftatash', version: 1, name: 'سرزمین هفت‌آتش', size: 8192, sea: -11, seed: 7,
  home: { half: 230, blend: 390 }, // ناحیهٔ دست‌ساز دژ و پهنای حل شدنش در سرزمین
  coast: [[-4096, -3560], [-2600, -3520], [-1200, -3560], [0, -3260], [1200, -3080], [2000, -2900], [2700, -2560], [3300, -1500], [3750, -500], [4096, 500]], // [z, x]: غرب این خط دریاست

  // ---- حکومت‌ها. hostile با همهٔ حکومت‌های دیگر می‌جنگد
  factions: {
    dezh: { name: 'دژبانان', color: '#3d6cb0', banner: { bg: '#1f3560', fg: '#efe7d2', trim: '#d39a35', sign: 'ibex' }, player: true },
    bisheh: { name: 'بیشه‌نشینان', color: '#5f8f4e', banner: { bg: '#23402a', fg: '#dfe6c4', trim: '#8a6a3a', sign: 'leaf' }, rel: 10 },
    marjan: { name: 'دریابان مرجان', color: '#c96a55', banner: { bg: '#e8dcc0', fg: '#a8412f', trim: '#24565e', sign: 'anchor' }, rel: 0 },
    khor: { name: 'خورشیدیان نمکزار', color: '#d9a53c', banner: { bg: '#7a2b20', fg: '#f0c04e', trim: '#f0c04e', sign: 'sun' }, rel: -5 },
    kuch: { name: 'کوچ‌گران یخ‌گاه', color: '#8fb4c4', banner: { bg: '#39434a', fg: '#dfeaf0', trim: '#7a8f9a', sign: 'sun' }, rel: 0 },
    akhgar: { name: 'اخگریان', color: '#d4551e', banner: { bg: '#17120f', fg: '#e2581a', trim: '#4a1a0c', sign: 'ember' }, hostile: true },
  },

  // ---- مناطق. biome رنگ و گیاه را می‌سازد؛ base/hill/rough/ridge شکل زمین را
  regions: [
    { id: 'sangband', name: 'درّهٔ سنگ‌بند', x: 0, z: -150, r: 620, biome: 'meadow', base: 4, hill: 8, rough: 2, ridge: 10, trees: 0.3 },
    { id: 'ahuan', name: 'دشت آهوان', x: 260, z: 1000, r: 900, biome: 'meadow', base: 0, hill: 17, rough: 2.8, ridge: 0, trees: 0.09 },
    { id: 'siahbarg', name: 'بیشهٔ سیاه‌برگ', x: -1700, z: 760, r: 900, biome: 'forest', base: 7, hill: 26, rough: 4, ridge: 6, trees: 1 },
    { id: 'marjan', name: 'کرانهٔ مرجان', x: -2100, z: 2300, r: 850, biome: 'coast', base: 1, hill: 9, rough: 2, ridge: 0, trees: 0.2 },
    { id: 'neyzar', name: 'نی‌زار خاموش', x: 560, z: 2850, r: 700, biome: 'marsh', base: -10.7, hill: 1.2, rough: 1.5, ridge: 0, trees: 0.16 },
    { id: 'namakzar', name: 'نمکزار', x: 2350, z: 1350, r: 950, biome: 'desert', base: 6, hill: 9, rough: 1.4, ridge: 0, dune: 7, trees: 0.015 },
    { id: 'badha', name: 'دشت بادها', x: 2150, z: 3050, r: 850, biome: 'steppe', base: 14, hill: 22, rough: 2.5, ridge: 8, trees: 0.03 },
    { id: 'khakestar', name: 'خاکستران', x: 2450, z: -1850, r: 1050, biome: 'ash', base: 34, hill: 24, rough: 6, ridge: 52, trees: 0.1 },
    { id: 'yakhgah', name: 'یخ‌گاه', x: -100, z: -2700, r: 1050, biome: 'snow', base: 46, hill: 26, rough: 3, ridge: 34, trees: 0.3 },
    { id: 'sangestan', name: 'سنگستان شکسته', x: -2350, z: -1450, r: 850, biome: 'rocky', base: 24, hill: 22, rough: 6, ridge: 46, trees: 0.12 },
  ],
  ranges: [ // رشته‌کوه‌ها: خط‌الرأس، پهنا، بلندی
    { name: 'کوه‌های کرنا', pts: [[-1700, -500], [-1100, -590], [-300, -640], [700, -600], [1500, -720]], w: 560, h: 215 },
    { name: 'دیوارهٔ تفت', pts: [[1500, -720], [1650, -1500], [1500, -2600]], w: 420, h: 170 },
    { name: 'کوه تفت', pts: [[2950, -2350], [3050, -2450]], w: 620, h: 330 },
  ],
  rivers: [
    { id: 'sangrud', name: 'سنگ‌رود', w: 5, pts: [[-75, 232], [-104, 420], [-190, 700], [-120, 1020], [40, 1350], [120, 1720], [20, 2150], [150, 2520], [120, 2900], [-150, 3200], [-420, 3500], [-900, 3640]], y0: -3.4 },
    { id: 'yakhrud', name: 'یخ‌رود', w: 6, pts: [[-1000, -2150], [-1500, -1660], [-2050, -1080], [-2500, -900], [-3000, -950], [-3540, -900]] },
  ],

  // ---- آبادی‌ها. همان رکوردی که ویرایشگر می‌سازد
  settlements: [
    { id: 'sangband', name: 'دژ سنگ‌بند', type: 'home', x: 0, z: 0, r: 230, owner: 'dezh', population: 340, garrison: { spearS: 26, bow: 14 }, resources: { wood: 40, stone: 60, crystal: 6 }, module: 'home' },
    { id: 'ahudasht', name: 'آهودشت', type: 'village', x: 330, z: 760, r: 62, owner: 'dezh', population: 90, garrison: { spear: 8, bow: 4 }, resources: { wood: 60, stone: 10, crystal: 0 }, module: 'village', houses: 15, volunteers: 4 },
    { id: 'miyanrah', name: 'کاروان‌سرای میان‌راه', type: 'inn', x: 420, z: 1480, r: 78, owner: 'dezh', population: 36, garrison: { spearS: 6, bow: 4 }, resources: { wood: 20, stone: 30, crystal: 2 }, module: 'inn', volunteers: 2 },
    { id: 'talarbarg', name: 'تالار برگ', type: 'town', x: -1650, z: 760, r: 74, owner: 'bisheh', population: 160, garrison: { bow: 18, spear: 10 }, resources: { wood: 160, stone: 10, crystal: 4 }, module: 'grove', houses: 14, volunteers: 5 },
    { id: 'marjanport', name: 'بندر مرجان', type: 'port', x: -2520, z: 2380, r: 74, owner: 'marjan', population: 210, garrison: { swordS: 14, bow: 10 }, resources: { wood: 40, stone: 40, crystal: 12 }, module: 'port', houses: 18, volunteers: 4 },
    { id: 'namakshahr', name: 'نمک‌شهر', type: 'town', x: 2250, z: 1350, r: 88, owner: 'khor', population: 280, garrison: { swordS: 20, bow: 14 }, resources: { wood: 8, stone: 120, crystal: 22 }, module: 'saltcity', houses: 24, volunteers: 4 },
    { id: 'neyabad', name: 'نی‌آباد', type: 'village', x: 640, z: 2640, r: 46, owner: 'marjan', population: 60, garrison: { spear: 6, bow: 2 }, resources: { wood: 30, stone: 4, crystal: 6 }, module: 'reeds', houses: 9, volunteers: 2 },
    { id: 'pasgah', name: 'پاسگاه اخگر', type: 'fort', x: 1240, z: 260, r: 42, owner: 'akhgar', population: 30, garrison: { ember: 9, pike: 5, emberBow: 4, brute: 2 }, resources: { wood: 30, stone: 30, crystal: 6 }, module: 'emberfort' },
    { id: 'taft', name: 'دژ تفت', type: 'fort', x: 2480, z: -1840, r: 64, owner: 'akhgar', population: 240, garrison: { ember: 18, pike: 10, emberBow: 9, brute: 7 }, resources: { wood: 60, stone: 140, crystal: 40 }, module: 'emberfort' },
    { id: 'yakhkhaneh', name: 'اردوی یخ', type: 'camp', x: -220, z: -2480, r: 48, owner: 'kuch', population: 70, garrison: { hill: 14 }, resources: { wood: 16, stone: 20, crystal: 14 }, module: 'yurts', houses: 11, volunteers: 3 },
    { id: 'haftsotun', name: 'ویرانهٔ هفت ستون', type: 'ruin', x: -2280, z: -1420, r: 46, owner: null, population: 0, garrison: {}, resources: { crystal: 30, stone: 40 }, module: 'ruin' },
  ],
  // ---- راه‌ها: گره‌ها شناسهٔ آبادی‌اند. زمین زیر راه خودکار هموار می‌شود
  routes: [
    { id: 'r1', a: 'sangband', b: 'ahudasht', pts: [[0, 230], [30, 420], [170, 610], [330, 760]] },
    { id: 'r2', a: 'ahudasht', b: 'miyanrah', pts: [[330, 760], [440, 1100], [420, 1480]] },
    { id: 'r3', a: 'ahudasht', b: 'talarbarg', pts: [[330, 760], [60, 880], [-400, 880], [-900, 740], [-1300, 680], [-1650, 760]] },
    { id: 'r4', a: 'miyanrah', b: 'namakshahr', pts: [[420, 1480], [1000, 1420], [1650, 1480], [2250, 1350]] },
    { id: 'r5', a: 'miyanrah', b: 'neyabad', pts: [[420, 1480], [520, 1950], [570, 2350], [640, 2640]] },
    { id: 'r6', a: 'neyabad', b: 'marjanport', pts: [[640, 2640], [200, 2420], [-600, 2560], [-1500, 2480], [-2100, 2340], [-2520, 2380]] },
    { id: 'r7', a: 'talarbarg', b: 'marjanport', pts: [[-1650, 760], [-1850, 1300], [-2050, 1850], [-2520, 2380]] },
    { id: 'r8', a: 'ahudasht', b: 'pasgah', pts: [[330, 760], [700, 600], [1000, 420], [1240, 260]] },
    { id: 'r9', a: 'pasgah', b: 'taft', pts: [[1240, 260], [1700, 20], [2080, -420], [2150, -1000], [2350, -1450], [2480, -1840]] },
    { id: 'r10', a: 'talarbarg', b: 'haftsotun', pts: [[-1650, 760], [-1950, 250], [-2150, -300], [-2330, -900], [-2280, -1420]] },
    { id: 'r11', a: 'haftsotun', b: 'yakhkhaneh', pts: [[-2280, -1420], [-1800, -1880], [-1000, -2380], [-220, -2480]] },
    { id: 'r12', a: 'yakhkhaneh', b: 'taft', pts: [[-220, -2480], [600, -2420], [1300, -2180], [1950, -2060], [2480, -1840]] },
    { id: 'r13', a: 'namakshahr', b: 'pasgah', pts: [[2250, 1350], [1900, 900], [1500, 560], [1240, 260]] },
  ],

  // ---- ده تهدید بزرگ: ستون‌های فصل‌های بعد. هرکدام سازوکار خودش را دارد و هنوز وارد بازی نشده (ready: false)
  threats: [
    { id: 'karnay', name: 'سالار کرنا', region: 'sangband', x: 0, z: 170, mechanic: 'محاصرهٔ دیوار؛ همان نبرد فصل دوم', ready: true },
    { id: 'gorgineh', name: 'گرگینه‌سوار', region: 'ahuan', x: 900, z: 1050, mechanic: 'تعقیب سواره در دشت باز؛ پیاده شکست نمی‌خورد', ready: false },
    { id: 'risheh', name: 'ریشهٔ بیدار', region: 'siahbarg', x: -2150, z: 420, mechanic: 'راه‌های جنگل جابه‌جا می‌شوند؛ فقط با مشعل نشان‌دار پیدا می‌شود', ready: false },
    { id: 'mah', name: 'ناخدای مه', region: 'marjan', x: -2900, z: 2750, mechanic: 'نبرد در مه؛ دشمن را از صدا باید شناخت', ready: false },
    { id: 'nafas', name: 'نفس نی‌زار', region: 'neyzar', x: 900, z: 3050, mechanic: 'با هر دروغی که در گفتگوها گفته‌ای قوی‌تر می‌شود', ready: false },
    { id: 'saraab', name: 'ملکهٔ سراب', region: 'namakzar', x: 2900, z: 1750, mechanic: 'سپاه دروغین؛ فقط سایه‌ها راست می‌گویند', ready: false },
    { id: 'toofan', name: 'اسب بی‌سوار', region: 'badha', x: 2300, z: 3200, mechanic: 'رام کردن به‌جای کشتن', ready: false },
    { id: 'taftan', name: 'آهنگر تفت', region: 'khakestar', x: 2950, z: -2300, mechanic: 'از سلاح‌هایی که در نبردها جا گذاشته‌ای زره می‌سازد', ready: false },
    { id: 'bikhab', name: 'نگهبان بی‌خواب', region: 'yakhgah', x: 200, z: -3050, mechanic: 'فقط شب‌ها حرکت می‌کند و با آتش روشن می‌ایستد', ready: false },
    { id: 'haftom', name: 'ستون هفتم', region: 'sangestan', x: -2280, z: -1420, mechanic: 'خاطره‌ای از هزار سال پیش؛ نبردی که نتیجه‌اش را از قبل می‌دانی', ready: false },
  ],
};
