// قارهٔ آردا — گام ۱ معماری «ARDA Seamless Modular Open World».
// همان دستگاه مختصات جهانی دژبان: +x شرق، -z شمال، واحد متر، مبدأ (0,0) دژ سنگ‌بند (هلمز دیپ).
// هیچ سرزمینی «مرحله» نیست؛ همه داده و بیوم‌اند و با همان استریم کاشی می‌آیند.
// این فایل فقط داده است؛ موتور (realm.js/ground.js) دست‌نخورده همان قاره را می‌فهمد.
// برای بوت: index.html?world=arda — دنیای مهرشدهٔ هفت‌آتش بدون پارامتر عیناً سرجایش است.
import { REALM } from './realm.js';

// ---- حکومت‌های بزرگ آردا. سرهنگ‌های محلی هفت‌آتش سرجایشان می‌مانند.
const POWERS = {
  gondor: { name: 'گوندور', color: '#c8d4e8', banner: { bg: '#1c2a44', fg: '#f2f5ea', trim: '#c8d4e8', sign: 'leaf' }, rel: 15 },
  rohan: { name: 'روهان', color: '#7a9a4a', banner: { bg: '#23402a', fg: '#f0e6c0', trim: '#d9a53c', sign: 'horse' }, rel: 30 }, // نشان اسب: سواران روهان، پرچم‌های اسب‌سری با drawHorse
  isengard: { name: 'آیزنگارد', color: '#8a8a86', banner: { bg: '#141414', fg: '#e8e4da', trim: '#5a5a5a', sign: 'sun' }, hostile: true },
  mordor: { name: 'موردور', color: '#d43e1e', banner: { bg: '#1a0d0a', fg: '#d43e1e', trim: '#4a1a0c', sign: 'ember' }, hostile: true },
  harad: { name: 'هاراد', color: '#d9a53c', banner: { bg: '#7a2b20', fg: '#f0c04e', trim: '#24565e', sign: 'sun' }, hostile: true },
  rhun: { name: 'رون', color: '#b89ad9', banner: { bg: '#3a2a50', fg: '#d9c04e', trim: '#8a6a3a', sign: 'sun' }, hostile: true },
  lorien: { name: 'لوتلورین', color: '#e6d98a', banner: { bg: '#1d3a2a', fg: '#e6d98a', trim: '#8a6a3a', sign: 'leaf' }, rel: 20 },
  rivendell: { name: 'ریوندل', color: '#cfe2ea', banner: { bg: '#23303a', fg: '#cfe2ea', trim: '#7a8f9a', sign: 'leaf' }, rel: 20 },
  erebor: { name: 'اربور', color: '#d9b43c', banner: { bg: '#3a2f26', fg: '#d9b43c', trim: '#8a6a3a', sign: 'ibex' }, rel: 10 },
  bree: { name: 'بری', color: '#c9b48a', banner: { bg: '#4a3a28', fg: '#e6d8b8', trim: '#8a6a3a', sign: 'leaf' }, rel: 5 },
};

// ---- بیوم‌های قاره. ده ناحیهٔ محلی هفت‌آتش بدون هیچ تغییری اول فهرست‌اند (رفتار دژ مهر می‌ماند)
const MACRO = [
  { id: 'westfold', name: 'وست‌فولد', x: -4200, z: 2800, r: 5200, biome: 'meadow', base: 2, hill: 14, rough: 2.5, ridge: 0, trees: 0.18 },
  { id: 'gap-rohan', name: 'درگاه روهان', x: -6200, z: -4200, r: 3400, biome: 'meadow', base: 4, hill: 10, rough: 2.5, ridge: 0, trees: 0.08 },
  { id: 'edoras', name: 'چمنزار ادوراس', x: 9000, z: -4200, r: 6200, biome: 'meadow', base: 3, hill: 18, rough: 2.6, ridge: 0, trees: 0.12 },
  { id: 'eastfold', name: 'ایست‌فولد', x: 14000, z: 1400, r: 5600, biome: 'steppe', base: 8, hill: 16, rough: 3, ridge: 4, trees: 0.05 },
  { id: 'fenmarch', name: 'مرداب‌زار آندوین', x: 16000, z: 9000, r: 5200, biome: 'marsh', base: -9, hill: 2, rough: 2, ridge: 0, trees: 0.12 },
  { id: 'isengard', name: 'حوض سنگی آیزنگارد', x: -16000, z: -8000, r: 4200, biome: 'rocky', base: 30, hill: 18, rough: 7, ridge: 40, trees: 0.1 },
  { id: 'dunland', name: 'دانیلند', x: -14000, z: -12000, r: 5200, biome: 'forest', base: 20, hill: 30, rough: 4, ridge: 16, trees: 0.4 },
  { id: 'enedwaith', name: 'انیدوایت', x: -22000, z: -12000, r: 6800, biome: 'steppe', base: 12, hill: 20, rough: 3, ridge: 8, trees: 0.15 },
  { id: 'misty-foot', name: 'پایه‌های مه‌آلود', x: -12000, z: -22000, r: 8200, biome: 'rocky', base: 42, hill: 30, rough: 7, ridge: 48, trees: 0.2 },
  { id: 'fangorn', name: 'جنگل فانگورن', x: -9000, z: -15000, r: 5200, biome: 'forest', base: 14, hill: 24, rough: 4, ridge: 8, trees: 1 },
  { id: 'moria-door', name: 'درّهٔ دروازهٔ موریا', x: -17500, z: -29500, r: 4200, biome: 'rocky', base: 110, hill: 44, rough: 8, ridge: 66, trees: 0.05 },
  { id: 'hollin', name: 'هُلین ویران', x: -8000, z: -28000, r: 5200, biome: 'steppe', base: 30, hill: 22, rough: 4, ridge: 10, trees: 0.08 },
  { id: 'rivendell', name: 'درّهٔ ریوندل', x: -21000, z: -37000, r: 4400, biome: 'forest', base: 60, hill: 30, rough: 5, ridge: 28, trees: 0.8 },
  { id: 'lorien', name: 'لوتلورین زرین', x: 3000, z: -40000, r: 6200, biome: 'forest', base: 20, hill: 18, rough: 3, ridge: 0, trees: 1 },
  { id: 'anduin-vale', name: 'درهٔ آندوین', x: 9000, z: -33000, r: 7200, biome: 'meadow', base: 8, hill: 14, rough: 2.5, ridge: 0, trees: 0.25 },
  { id: 'mirkwood', name: 'جنگل تاریک', x: 18000, z: -44000, r: 7200, biome: 'forest', base: 22, hill: 20, rough: 3.5, ridge: 10, trees: 0.95 },
  { id: 'erebor', name: 'کوه تنها و دیل', x: 27200, z: -55400, r: 5400, biome: 'rocky', base: 120, hill: 60, rough: 9, ridge: 88, trees: 0.1 },
  { id: 'bree-land', name: 'تپه‌های بری', x: -12000, z: -52000, r: 5200, biome: 'meadow', base: 10, hill: 20, rough: 3, ridge: 6, trees: 0.3 },
  { id: 'forodwaith', name: 'فورودوایت شمالی', x: -20000, z: -66000, r: 12000, biome: 'snow', base: 60, hill: 30, rough: 5, ridge: 30, trees: 0.1 },
  { id: 'anorien', name: 'آنوریان', x: 24000, z: -13000, r: 5600, biome: 'meadow', base: 10, hill: 18, rough: 3, ridge: 6, trees: 0.2 },
  { id: 'ithilien', name: 'ایتیلین', x: 34000, z: -12000, r: 4600, biome: 'forest', base: 14, hill: 22, rough: 4, ridge: 12, trees: 0.7 },
  { id: 'morgul-vale', name: 'درّهٔ مورگول', x: 40500, z: -17500, r: 4000, biome: 'ash', base: 34, hill: 22, rough: 6, ridge: 40, trees: 0.1 },
  { id: 'gorgoroth', name: 'فلات گورگوروت', x: 52000, z: -28000, r: 9200, biome: 'ash', base: 90, hill: 40, rough: 8, ridge: 58, trees: 0.02 },
  { id: 'near-harad', name: 'هاراد نزدیک', x: 20000, z: 26000, r: 8200, biome: 'steppe', base: 10, hill: 16, rough: 2.5, ridge: 0, dune: 4, trees: 0.04 },
  { id: 'harad', name: 'هاراد جنوبی', x: 30000, z: 42000, r: 12000, biome: 'desert', base: 12, hill: 14, rough: 2, ridge: 0, dune: 9, trees: 0.01 },
  { id: 'rhun', name: 'دشت رون', x: 60000, z: -50000, r: 11000, biome: 'steppe', base: 18, hill: 22, rough: 3, ridge: 10, trees: 0.08 },
  { id: 'beleriand', name: 'خرابه‌های بلریاند', x: -60000, z: -40000, r: 12000, biome: 'forest', base: 20, hill: 26, rough: 4, ridge: 14, trees: 0.7 },
];

// ---- رشته‌کوه‌های قاره. سه کوه محلی هفت‌آتش سرجایشان‌اند؛ راه‌ها از درگاه‌ها می‌گذرند.
const CONTINENT_RANGES = [
  { name: 'کوه‌های مه‌آلود', pts: [[-26000, -70000], [-24000, -55000], [-21000, -42000], [-18000, -30000], [-16000, -18000], [-14000, -8000]], w: 3200, h: 420 },
  { name: 'اریس نیمرایس', pts: [[-20000, 2000], [-12000, -1000], [-6000, 3000], [2000, 6000], [10000, 9000], [18000, 11000], [26000, 10000]], w: 2600, h: 380 },
  { name: 'افل دوات', pts: [[38000, -12000], [41000, -17000], [44000, -23000]], w: 2200, h: 400 },
  { name: 'ارید لیتیو', pts: [[44000, -38000], [50000, -34000], [56000, -30000]], w: 2200, h: 380 },
  { name: 'کوه تنها', pts: [[27000, -56000], [27400, -55600]], w: 900, h: 520 },
  { name: 'ارید لوین', pts: [[-63000, -52000], [-58000, -42000], [-54000, -32000]], w: 2400, h: 360 },
  { name: 'دیوارهٔ هاراد', pts: [[42000, 50000], [48000, 44000], [52000, 38000]], w: 1800, h: 260 },
];

// ---- رودهای قاره. آندوین بزرگ‌ترین است؛ اوسیلیات روی گذر او ساخته می‌شود (پل‌شهر)
const CONTINENT_RIVERS = [
  { id: 'anduin', name: 'آندوین', w: 14, pts: [[0, -42000], [4000, -38000], [8000, -32000], [14000, -26000], [19000, -20000], [22000, -16000], [24000, -10000], [26000, -4000], [28000, 2000], [30000, 8000]] },
  { id: 'isen', name: 'ایسن', w: 8, pts: [[-16000, -7000], [-13000, -4500], [-9000, -2500], [-5000, -1200], [-2000, -400]] },
  { id: 'greyflood', name: 'گرای‌فلود', w: 10, pts: [[-30000, -30000], [-24000, -24000], [-20000, -18000], [-18000, -10000], [-19000, -2000]] },
  { id: 'brandywine', name: 'برندی‌واین', w: 8, pts: [[-16000, -54000], [-13000, -52000], [-11000, -49000], [-10000, -46000]] },
];

// ---- آبادی‌های قاره. کیت‌ها همان کیت‌های موجودند (شهر گنبددار، دژ اخگری، بیشه، خرابه...)
const CONTINENT_SETTLEMENTS = [
  { id: 'edoras', name: 'ادوراس', type: 'town', x: 9000, z: -4000, r: 110, owner: 'rohan', population: 300, garrison: { swordS: 18, bow: 12, spear: 10 }, resources: { wood: 80, stone: 60, crystal: 10 }, module: 'grove', houses: 22, volunteers: 6 },
  { id: 'labadal', name: 'کاروان‌سرای لابادال', type: 'inn', x: 15500, z: -9500, r: 62, owner: 'rohan', population: 26, garrison: { spearS: 4, bow: 4 }, resources: { wood: 20, stone: 20 }, module: 'inn', volunteers: 2 },
  { id: 'osiliat', name: 'ویرانهٔ اوسیلیات', type: 'ruin', x: 22000, z: -16000, r: 70, owner: 'gondor', population: 0, garrison: { bow: 10, swordS: 6 }, resources: { stone: 80, crystal: 6 }, module: 'ruin' },
  { id: 'minastirith', name: 'میناس تیریت', type: 'town', x: 30000, z: -20000, r: 120, owner: 'gondor', population: 800, garrison: { swordS: 40, bow: 24, spear: 16 }, resources: { wood: 60, stone: 200, crystal: 40 }, module: 'saltcity', houses: 30, volunteers: 8 },
  { id: 'morgul', name: 'میناس مورگول', type: 'fort', x: 41000, z: -18500, r: 70, owner: 'mordor', population: 150, garrison: { ember: 24, brute: 6, pike: 12 }, resources: { stone: 100, crystal: 20 }, module: 'emberfort' },
  { id: 'baraddur', name: 'باراد-دور', type: 'fort', x: 50000, z: -28000, r: 80, owner: 'mordor', population: 400, garrison: { ember: 44, brute: 16, pike: 24, emberBow: 16 }, resources: { stone: 200, crystal: 60 }, module: 'emberfort' },
  { id: 'isengard', name: 'حوض آیزنگارد', type: 'fort', x: -16000, z: -8000, r: 80, owner: 'isengard', population: 260, garrison: { ember: 30, pike: 16, brute: 8, emberBow: 10 }, resources: { wood: 40, stone: 160, crystal: 30 }, module: 'emberfort' },
  { id: 'moria-west', name: 'دروازهٔ غربی موریا', type: 'ruin', x: -18500, z: -29500, r: 46, owner: 'mordor', population: 0, garrison: { ember: 14, brute: 4 }, resources: { stone: 60, crystal: 24 }, module: 'ruin' },
  { id: 'moria-east', name: 'دروازهٔ شرقی موریا', type: 'ruin', x: -15500, z: -30500, r: 46, owner: 'mordor', population: 0, garrison: { ember: 12, brute: 4 }, resources: { stone: 60, crystal: 24 }, module: 'ruin' },
  { id: 'fangorn-edge', name: 'پایهٔ فانگورن', type: 'camp', x: -6500, z: -16500, r: 48, owner: null, population: 24, garrison: {}, resources: { wood: 80 }, module: 'yurts', houses: 7 },
  { id: 'hollin-inn', name: 'کاروان‌سرای هُلین', type: 'inn', x: -10500, z: -23200, r: 56, owner: null, population: 18, garrison: {}, resources: { wood: 20, stone: 20 }, module: 'inn', volunteers: 1 },
  { id: 'lorien', name: 'لوتلورین', type: 'town', x: 3000, z: -40000, r: 100, owner: 'lorien', population: 180, garrison: { bow: 16, spear: 10 }, resources: { wood: 120, crystal: 16 }, module: 'grove', houses: 16, volunteers: 5 },
  { id: 'rivendell', name: 'ریوندل', type: 'town', x: -21000, z: -37000, r: 90, owner: 'rivendell', population: 120, garrison: { swordS: 10, bow: 12 }, resources: { wood: 60, stone: 40, crystal: 30 }, module: 'grove', houses: 12, volunteers: 4 },
  { id: 'bree', name: 'بری', type: 'town', x: -12000, z: -52000, r: 90, owner: 'bree', population: 140, garrison: { spear: 8, bow: 8 }, resources: { wood: 60, stone: 20 }, module: 'village', houses: 18, volunteers: 3 },
  { id: 'erebor', name: 'اربور', type: 'fort', x: 27000, z: -56000, r: 80, owner: 'erebor', population: 260, garrison: { swordS: 24, bow: 14, spear: 10 }, resources: { stone: 140, crystal: 50 }, module: 'emberfort' },
  { id: 'dale', name: 'دیل', type: 'village', x: 28800, z: -54300, r: 56, owner: 'erebor', population: 110, garrison: { spear: 6, bow: 4 }, resources: { wood: 70 }, module: 'village', houses: 12, volunteers: 3 },
  { id: 'harad-city', name: 'شهر هاراد', type: 'town', x: 30000, z: 34000, r: 100, owner: 'harad', population: 420, garrison: { spearS: 16, bow: 10, brute: 6 }, resources: { wood: 40, stone: 80, crystal: 20 }, module: 'saltcity', houses: 24, volunteers: 5 },
  { id: 'rhun-shore', name: 'کرانهٔ رون', type: 'town', x: 60000, z: -50000, r: 90, owner: 'rhun', population: 300, garrison: { spearS: 12, bow: 8 }, resources: { wood: 50, stone: 60 }, module: 'saltcity', houses: 20, volunteers: 4 },
  { id: 'beleriand-ruin', name: 'خرابه‌های بلریاند', type: 'ruin', x: -60000, z: -40000, r: 60, owner: null, population: 0, garrison: {}, resources: { stone: 80, crystal: 40 }, module: 'ruin' },
];

// ---- راه‌های قاره. نقطه‌گذاری هر ~۶۰۰–۱۵۰۰ متر؛ زمین زیر راه خودکار هموار و پل‌ها خودکار.
const CONTINENT_ROUTES = [
  { id: 'ra', a: 'ahudasht', b: 'edoras', pts: [[330, 760], [800, 640], [1500, 240], [2600, -800], [4000, -2200], [5600, -3200], [7200, -3700], [9000, -4000]] },
  { id: 'rb', a: 'edoras', b: 'labadal', pts: [[9000, -4000], [12000, -7000], [15500, -9500]] },
  { id: 'rb2', a: 'labadal', b: 'osiliat', pts: [[15500, -9500], [19000, -13000], [22000, -16000]] },
  { id: 'rc', a: 'osiliat', b: 'minastirith', pts: [[22000, -16000], [25000, -17500], [28000, -19000], [30000, -20000]] },
  { id: 'rd', a: 'minastirith', b: 'morgul', pts: [[30000, -20000], [34000, -19000], [38000, -18500], [41000, -18500]] },
  { id: 'rd2', a: 'morgul', b: 'baraddur', pts: [[41000, -18500], [44000, -22000], [47000, -25000], [50000, -28000]] },
  { id: 're', a: 'sangband', b: 'isengard', pts: [[0, 230], [-120, 420], [-350, 620], [-800, 820], [-1500, 950], [-2400, 700], [-3400, -100], [-4400, -1400], [-5200, -2900], [-6200, -4600], [-8000, -6000], [-11000, -7000], [-14000, -7500], [-16000, -8000]] },
  { id: 'rf', a: 'isengard', b: 'moria-west', pts: [[-16000, -8000], [-17000, -14000], [-18000, -20000], [-18500, -25000], [-18500, -29500]] },
  { id: 'rg', a: 'moria-west', b: 'moria-east', pts: [[-18500, -29500], [-17000, -30000], [-15500, -30500]] },
  { id: 'rh', a: 'moria-east', b: 'lorien', pts: [[-15500, -30500], [-12000, -34000], [-7000, -37000], [-3000, -39000], [3000, -40000]] },
  { id: 'ri', a: 'lorien', b: 'erebor', pts: [[3000, -40000], [9000, -42000], [15000, -44000], [21000, -48000], [24000, -52000], [27000, -56000]] },
  { id: 'rj', a: 'edoras', b: 'fangorn-edge', pts: [[9000, -4000], [5000, -8000], [1000, -12000], [-3500, -14500], [-6500, -16500]] },
  { id: 'rj2', a: 'fangorn-edge', b: 'hollin-inn', pts: [[-6500, -16500], [-8500, -20000], [-10500, -23200]] },
  { id: 'rj3', a: 'hollin-inn', b: 'bree', pts: [[-10500, -23200], [-11500, -30000], [-11500, -38000], [-11000, -44000], [-12000, -52000]] },
  { id: 'rk', a: 'osiliat', b: 'harad-city', pts: [[22000, -16000], [23000, -6000], [24000, 6000], [26000, 16000], [28000, 24000], [30000, 34000]] },
  { id: 'rm', a: 'erebor', b: 'dale', pts: [[27000, -56000], [27600, -55200], [28800, -54300]] },
  { id: 'ro', a: 'bree', b: 'rivendell', pts: [[-12000, -52000], [-15000, -47000], [-18000, -42000], [-21000, -37000]] },
  { id: 'rp', a: 'moria-west', b: 'rivendell', pts: [[-18500, -29500], [-19500, -32000], [-20000, -34500], [-21000, -37000]] },
  { id: 'rs', a: 'erebor', b: 'rhun-shore', pts: [[27000, -56000], [35000, -55000], [44000, -53000], [52000, -51000], [60000, -50000]] },
  { id: 'rt', a: 'bree', b: 'beleriand-ruin', pts: [[-12000, -52000], [-24000, -50000], [-40000, -46000], [-60000, -40000]] },
];

// ---- کرانهٔ قاره: همان جدول محلی (بدون تغییر) + دنبالهٔ شمال و جنوب؛ غرب خط، دریاست.
const CONTINENT_COAST = [
  [-80000, -72000], [-60000, -69000], [-40000, -62500], [-30000, -58000], [-16000, -45000], [-8000, -20000],
  ...REALM.coast,
  [6000, 600], [10000, 1000], [16000, 2200], [20000, 3800], [24000, 5200], [32000, 7000], [42000, 9000], [56000, 11000], [80000, 13000],
];

export const ARDA = {
  id: 'arda', version: 2, name: 'قارهٔ آردا', size: 160000, sea: REALM.sea, seed: REALM.seed,
  home: REALM.home, // ناحیهٔ دست‌ساز دژ سنگ‌بند عیناً همان است
  coast: CONTINENT_COAST,
  factions: { ...REALM.factions, ...POWERS },
  regions: [...REALM.regions, ...MACRO],
  ranges: [...REALM.ranges, ...CONTINENT_RANGES],
  rivers: [...REALM.rivers, ...CONTINENT_RIVERS],
  settlements: [...REALM.settlements, ...CONTINENT_SETTLEMENTS],
  routes: [...REALM.routes, ...CONTINENT_ROUTES],
};
