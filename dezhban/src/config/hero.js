// گزینه‌های ساخت قهرمان. نام‌ها به سبک مردم هفت‌آتش‌اند، نه شخصیت‌های کتاب
export const HERO = {
  names: { m: ['آرش', 'بهمن', 'پولاد', 'تیرداد', 'خسرو', 'دلاور', 'رستاک', 'شاهین', 'فرهاد', 'کاوه', 'ماهان', 'نوذر', 'هومن', 'تورج', 'بیژن', 'کیان', 'ایرج', 'برزو'], f: ['پریسا', 'رودابه', 'گیتی', 'آناهید', 'ستاره', 'نگار', 'شیرین', 'بانو'] },
  hair: [['بور', 0xd2ab62], ['طلایی', 0xb98438], ['قهوه‌ای روشن', 0x7d5a38], ['سرخ', 0x8e4522], ['تیره', 0x3b2a20], ['خاکستری', 0xb9b2a4]],
  skin: [['روشن', 0xd9ad8d], ['آفتاب‌خورده', 0xc18f6c], ['گندمی', 0xa07050], ['تیره', 0x6f4a34]],
  style: { m: [['short', 'کوتاه'], ['loose', 'بلند']], f: [['braid', 'بافته'], ['loose', 'باز'], ['bun', 'جمع‌شده']] },
  beard: [['', 'بی‌ریش'], ['short', 'کوتاه'], ['long', 'بلند']],
};
export const DEFAULT = { name: '', sex: 'm', hair: 0, skin: 0, style: 0, beard: 1, scar: false };
/** تبدیل انتخاب‌ها به ورودی core/person.js — رنگ جامه از پالت لشکر هفت‌آتش */
export const lookOf = (d) => ({ female: d.sex === 'f', hair: HERO.hair[d.hair][1], skin: HERO.skin[d.skin][1], style: (HERO.style[d.sex][d.style] || HERO.style[d.sex][0])[0], beard: d.sex === 'm' ? HERO.beard[d.beard][0] || undefined : undefined, scar: d.scar, cloth: 0x2a4468, coat: 0x5b3820, cape: 0x1b2c4a, armor: true });
