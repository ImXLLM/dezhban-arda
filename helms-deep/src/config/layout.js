// نقشهٔ دادهٔ دنیا. واحد: متر. +z سمت مهاجم‌ها (بیرون درّه)، -z داخل درّه، +x سمت هورنبرگ.
// برای تغییر جای هر چیز، اول این فایل را ببین.
import { Path, table } from '../core/math.js';
import { CHECKPOINTS, DEVICES, RUNES, CHARS } from './story.js';
const deg = Math.PI / 180;

const H = { x: 55, z: -14, y: 12, r0: 30, r1: 34, walkY: 21, rockR: 35.5, gate: 75 * deg, wallDoor: 170 * deg, postern: 205 * deg };
const polar = (r, a) => [H.x + r * Math.cos(a), H.z + r * Math.sin(a)];

export const layout = {
  size: 460,
  cliffs: {
    left: table([[-150, -20], [-110, -36], [-80, -52], [-40, -68], [0, -78], [40, -90], [100, -114], [230, -150]]),
    right: table([[-150, 12], [-110, 22], [-80, 36], [-50, 68], [-30, 90], [0, 95], [40, 108], [100, 126], [230, 150]]),
    back: -141,
  },
  hornburg: { ...H, polar, tower: { x: 44, z: -33, r: 6.8, inner: 5.4, top: 58, door: 60 * deg }, hall: { x: 64, z: -26, w: 17, d: 12.5, h: 7 } },
  wall: { path: new Path([[24.5, 0, -8.6], [8, 0, -1.5], [-16, 0, 3], [-40, 0, 3.2], [-64, 0, -1], [-84, 0, -6], [-98, 0, -10]], 1.0), half: 3, top: 12, culvertX: -20 },
  causeway: { path: new Path([[63.4, 12, 17.6], [66, 11.6, 26], [71.5, 10.6, 38], [73.5, 8, 53], [66, 4.6, 71], [51, 1.8, 85], [38, -1.1, 94]], 0.6), half: 3.1 },
  stream: new Path([[-15, 7.2, -147], [-14, 6.6, -128], [-17, 5.2, -100], [-10, 4, -70], [-22, 2.8, -42], [-20.5, 1.5, -14], [-20, 0.3, 3], [-20, -0.9, 20], [-34, -1.6, 50], [-28, -2, 85], [-52, -2.4, 120], [-60, -2.8, 165], [-75, -3.4, 232]], 3),
  roads: [
    new Path([[38, 0, 94], [26, 0, 108], [12, 0, 135], [3, 0, 165], [0, 0, 230]], 3),
    new Path([[9, 0, -36], [10, 0, -55], [8, 0, -76], [4, 0, -96], [6, 0, -116], [-3, 0, -140]], 3),
    new Path([[10, 0, -46], [-8, 0, -45], [-26, 0, -42], [-42, 0, -32], [-54, 0, -18]], 3),
    new Path([[-3, 0, -9], [2, 0, -22], [9, 0, -38]], 3),
  ],
  cave: { x: -5, mouthZ: -142, floor: 8, halls: [
    { x: -5, z: -152, rx: 6, rz: 15, h: 8 }, { x: -5, z: -180, rx: 22, rz: 20, h: 21 }, { x: -25, z: -190, rx: 11, rz: 10, h: 10 }, { x: 16, z: -190, rx: 10, rz: 12, h: 12 } ] },
  dyke: { z: 168, h: 6.5 },
  spawn: { x: 9, z: 122, yaw: Math.atan2(-(38 - 9), -(-10 - 122)) },
  // ساختمان‌های شهر پایین: [x, z, چرخش, عرض, طول, نوع]
  town: [
    [18, -47, -1.45, 6.5, 9, 'house'], [19, -60, -1.7, 6, 8, 'house'], [17.5, -72, -1.5, 6.5, 9.5, 'house'], [15, -85, -1.4, 6, 8, 'house'], [13, -98, -1.65, 6, 7.5, 'house'],
    [1, -56, 1.5, 6, 8, 'house'], [-1.5, -67, 1.7, 6, 7.5, 'house'], [-4, -82, 1.45, 6.5, 8.5, 'house'], [-6, -97, 1.7, 6, 7.5, 'house'],
    [31, -56, 0.35, 7, 9, 'house'], [30, -71, 0.1, 6, 8, 'house'],
    [-33, -52, 0.25, 7, 11, 'house'], [-46, -46, 0.75, 6, 8.5, 'house'], [-30, -28, 3.0, 6, 8, 'house'], [-57, -34, 1.0, 6.5, 9, 'house'],
    [-36, -66, 0.3, 6, 8, 'house'], [-28, -80, 0.7, 5.5, 7.5, 'house'],
    [-44, -16, 1.62, 6, 13, 'stable'], [-9, -30, 3.1, 6, 6.5, 'smithy'],
    [0, -38.5, 1.571, 6, 4.4, 'storage'],
  ],
  bridge: { x: -21.6, z: -42.6, yaw: 1.7 },
  // ارتش: type نوع سرباز، mode چیدمان
  army: [
    { type: 'rider', mode: 'grid', x: -14, z: 80, yaw: 0.25, rows: 4, cols: 8, dx: 2.6, dz: 4.2 },
    { type: 'rider', mode: 'grid', x: 60, z: 122, yaw: -0.5, rows: 3, cols: 6, dx: 2.6, dz: 4.2 },
    { type: 'spear', mode: 'grid', x: -42, z: 30, yaw: 0, rows: 5, cols: 12, dx: 1.5, dz: 1.8 },
    { type: 'spear', mode: 'grid', x: 16, z: 42, yaw: 0.2, rows: 5, cols: 12, dx: 1.5, dz: 1.8 },
    { type: 'spear', mode: 'path', path: 'causeway', off: 2.1, step: 6.5, d0: 14, sides: 2, face: 'in' },
    { type: 'archer', mode: 'path', path: 'wall', off: 1.9, step: 2.6, d0: 6, face: 'out' },
    { type: 'spear', mode: 'path', path: 'wall', off: -2.1, step: 11, d0: 10, face: 'out' },
    { type: 'archer', mode: 'ring', r: 32.4, a0: 20, a1: 160, step: 6, y: 21, skip: [66, 84] },
    { type: 'spear', mode: 'grid', x: 60, z: -2, yaw: 0.2, rows: 3, cols: 7, dx: 1.5, dz: 1.8 },
    { type: 'spear', mode: 'list', list: [[59.4, 12.6, 0.26], [66.4, 10.8, 0.26], [61, -18.4, 0], [67, -18.4, 0], [48.6, -27.7, 0.52], [50.8, -29, 0.52], [-8.6, -139.5, 0], [-0.8, -139.5, 0]] },
    { type: 'spear', mode: 'grid', x: -4, z: -18, yaw: 0, rows: 3, cols: 6, dx: 1.5, dz: 1.8 },
    { type: 'patrol', mode: 'walk', n: 4, path: [[11, -40], [10, -58], [8, -78], [4, -98], [6, -114]] },
    { type: 'patrol', mode: 'walk', n: 2, path: [[-50, -22], [-40, -34], [-27, -41.8]] },
    { type: 'patrol', mode: 'walk', n: 3, path: [[30, 104], [10, 132], [3, 158]] },
  ],
  props: [
    ['tent', -50, 100, 0.6], ['tent', -61, 108, 0.9], ['tent', -56, 92, 0.3], ['tent', -46, 112, 1.1], ['campfire', -52, 105], ['tent', 86, 100, -0.8], ['tent', 92, 90, -1.1], ['campfire', 84, 92],
    ['cart', 24, 118, 1.1], ['cart', 44, 66, 0.4], ['hay', 47, 68], ['cart', -36, -40, 2.1],
    ['well', 6, -44], ['barrels', 13.5, -42, 0], ['crates', 12.8, -66, 0.3], ['barrels', 0.5, -61.6, 0], ['crates', -40, -56, 0.5], ['hay', -39, -11, 0], ['hay', -39.5, -21, 0.8],
    ['rack', -3, -25, 0], ['rack', 41, -4, 1.3], ['rack', 43, 2, 1.0], ['well', 48, -12], ['crates', 74, -8, 0.4], ['barrels', 77, -12, 0], ['barrels', 71, -16, 0], ['hay', 38, 4, 0], ['anvil', 74, -1, 0], ['campfire', 66, 2],
    ['wood', -52, -40, 0.7], ['wood', 24, -63, 0.2], ['wood', 7, -89, 0], ['tent', -32, -13, 0.4], ['tent', -52, -6, 1.6], ['tent', -13, -8, 1.5], ['campfire', -46, -8],
  ],
  banners: [ // [x, y یا null=روی زمین, z, جهت, نوع]
    [2, null, 108, 0.3, 'pole'], [22, null, 124, 0.3, 'pole'], [-24, null, 66, 0.25, 'pole'], [-4, null, 63, 0.25, 'pole'], [-42, null, 39, 0, 'pole'], [16, null, 50, 0.2, 'pole'],
    [14, 12, -7.3, 0, 'pole'], [-8, 12, -1.4, 0, 'pole'], [-32, 12, 0.6, 0, 'pole'], [-56, 12, -2.4, 0, 'pole'], [54, null, 6, 0.26, 'pole'], [74, null, 1, 0.26, 'pole'], [3.5, null, -50, 0.4, 'pole'],
  ],
  // آویزها روی دیوار: [x, y بالای پارچه, z, جهت, عرض, طول]
  hangings: [[58.05, 23, 27.15, 0.262, 1.7, 4.8], [72.95, 23, 23.15, 0.262, 1.7, 4.8], [59.3, 18.7, -19.62, 0, 1.3, 3.6], [68.7, 18.7, -19.62, 0, 1.3, 3.6], [60.3, 18.4, -31.28, 0, 1.4, 3.8], [67.7, 18.4, -31.28, 0, 1.4, 3.8]],
  markers: [['هورنبرگ', 55, -14], ['غارها', -5, -145]],
  labels: [['دژ هورنبرگ', 55, -10], ['دیوار دیپینگ', -44, 8], ['شهر پایین', 6, -62], ['غارهای درخشان', -5, -176], ['گذرگاه سنگی', 76, 50], ['دشت دیپینگ‌کومب', -10, 104], ['خاکریز هلم', 40, 176]],
  regions: [
    { id: 'cave', name: 'غارهای درخشان', indoor: 0.8, test: (x, y, z) => z < -147 && y < 34 },
    { id: 'towertop', name: 'بام برج هورنبرگ', test: (x, y, z) => Math.hypot(x - 44, z + 33) < 9 && y > 55 },
    { id: 'tower', name: 'درون برج', indoor: 0.4, test: (x, y, z) => Math.hypot(x - 44, z + 33) < 5.6 && y > 11 },
    { id: 'hall', name: 'تالار پادشاه', indoor: 0.45, test: (x, y, z) => Math.abs(x - 64) < 8 && Math.abs(z + 26) < 6 && y > 11 && y < 20 },
    { id: 'hornburg', name: 'دژ هورنبرگ', test: (x, y, z) => Math.hypot(x - 55, z + 14) < 35 && y > 10 },
    { id: 'causeway', name: 'گذرگاه سنگی', test: (x, y, z) => y > 1.6 && layout.causeway.path.nearest(x, z).dist < 3.6 },
    { id: 'wall', name: 'دیوار دیپینگ', test: (x, y, z) => y > 10.5 && layout.wall.path.nearest(x, z).dist < 4 },
    { id: 'town', name: 'شهر پایین', test: (x, y, z) => z < layout.wallZ(x) },
    { id: 'dyke', name: 'خاکریز هلم', test: (x, y, z) => z > 155 },
    { id: 'coomb', name: 'دشت دیپینگ‌کومب', test: () => true },
  ],
};
// جاهایی که باید از درخت و سنگ خالی بماند (چک‌پوینت‌ها، آتشدان‌ها، شخصیت‌ها)
layout.keep = [...CHECKPOINTS, ...DEVICES, ...RUNES.at].map((c) => [c.x, c.z, 4]).concat(Object.values(CHARS).flatMap((c) => c.at.map((q) => [q.x, q.z, 3])));
layout.wallZ = table([...layout.wall.path.pts].reverse().map((p) => [p.x, p.z]));

/** آیا این نقطه برای درخت و سنگ خالی است؟ (جاده، ارتش، ساختمان و وسایل را رد می‌کند) */
layout.isFree = (x, z, m = 0) => {
  const H = layout.hornburg, hyp = Math.hypot;
  if (hyp(x - H.x, z - H.z) < 41 + m || layout.wall.path.nearest(x, z).dist < 7 + m || layout.causeway.path.nearest(x, z).dist < 6 + m) return false;
  if (layout.stream.nearest(x, z).dist < 4 + m || layout.roads.some((r) => r.nearest(x, z).dist < 3 + m)) return false;
  if (layout.town.some(([a, b, , w, l]) => hyp(a - x, b - z) < Math.max(w, l) * 0.6 + 1.5 + m) || layout.props.some(([, a, b]) => hyp(a - x, b - z) < 3 + m)) return false;
  if (layout.keep.some(([a, b, r]) => hyp(a - x, b - z) < r + m)) return false;
  if (hyp(x - layout.spawn.x, z - layout.spawn.z) < 9 + m) return false;
  for (const g of layout.army) if (g.mode === 'grid') { // مستطیل چرخیدهٔ صف
    const c = Math.cos(g.yaw), s = Math.sin(g.yaw), dx = x - g.x, dz = z - g.z;
    if (Math.abs(dx * c - dz * s) < (g.cols * g.dx) / 2 + 2 + m && Math.abs(dx * s + dz * c) < (g.rows * g.dz) / 2 + 2 + m) return false;
  }
  return !layout.cave.halls.some((h) => hyp((x - h.x) / h.rx, (z - h.z) / h.rz) < 1.35);
};
