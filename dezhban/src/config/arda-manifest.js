// گام ۴ آردا — مانیفست بسته‌های ناحیه‌ای قاره (schema:1).
// این فایل هیچ داده‌ای از arda.js جابه‌جا نمی‌کند و هیچ importی ندارد؛
// فهرستِ گروه‌بندیِ محتواست: هر بسته یک واحد «سرعت تولید» — ویرایشگر،
// خط محتوا و بارگذاری تنبلِ گام ۵ با بسته کار می‌کنند، نه با آرایهٔ خام.
// قاعدهٔ انتساب راه‌ها: راه به بستهٔ نقطهٔ «a» می‌رود؛ اگر «a» آبادیِ
// هفت‌آتش بود (ahudasht/sangband)، راه به بستهٔ نقطهٔ «b» تعلق می‌گیرد.
// صندوق‌ها [minX, minZ, maxX, maxZ] بر حسب متر؛ دستگاه جهانی: +x شرق، -z شمال.

export const ARDA_PACKS = {
  schema: 1,
  world: 'arda',
  note: 'بسته‌ها واحد محتوا هستند، نه مرز بارگذاری؛ مرز استریمِ گام ۵ از همین صندوق‌ها درمی‌آید.',
  packs: [
    {
      id: 'rohan', name: 'حوض روهان و دانیلند', bbox: [-26000, -18000, 24000, 14000],
      regions: ['westfold', 'gap-rohan', 'edoras', 'eastfold', 'fenmarch', 'isengard', 'dunland', 'enedwaith', 'fangorn'],
      places: ['edoras', 'labadal', 'isengard', 'fangorn-edge'],
      routes: ['ra', 'rb', 'rb2', 're', 'rf', 'rj', 'rj2'],
    },
    {
      id: 'gondor', name: 'گوندور و موردور', bbox: [18000, -32000, 56000, -4000],
      regions: ['anorien', 'ithilien', 'morgul-vale', 'gorgoroth'],
      places: ['osiliat', 'minastirith', 'morgul', 'baraddur'],
      routes: ['rc', 'rd', 'rd2', 'rk'],
    },
    {
      id: 'misty', name: 'کوه‌های مه‌آلود و شمال', bbox: [-63000, -70000, 30000, -20000],
      regions: ['misty-foot', 'moria-door', 'hollin', 'rivendell', 'lorien', 'anduin-vale', 'mirkwood', 'erebor', 'bree-land', 'forodwaith', 'beleriand'],
      places: ['moria-west', 'moria-east', 'hollin-inn', 'lorien', 'rivendell', 'bree', 'erebor', 'dale', 'beleriand-ruin'],
      routes: ['rg', 'rh', 'ri', 'rj3', 'rm', 'ro', 'rp', 'rs', 'rt'],
    },
    {
      id: 'harad', name: 'هاراد جنوبی', bbox: [12000, 8000, 56000, 60000],
      regions: ['near-harad', 'harad'],
      places: ['harad-city'],
      routes: [],
    },
    {
      id: 'rhun', name: 'کرانهٔ رون', bbox: [40000, -64000, 80000, -36000],
      regions: ['rhun'],
      places: ['rhun-shore'],
      routes: [],
    },
  ],
};
