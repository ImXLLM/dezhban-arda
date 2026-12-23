// تعریف آیتم‌ها و گره‌های منابع. برای آیتم جدید فقط این‌جا یک ردیف اضافه کن.
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ITEMS = {
  wood: { name: 'چوب', weight: 1, icon: svg('<path fill="#8a5c34" d="M4 11 15.5 5a4 4 0 0 1 4.8 6L9 18z"/><path fill="#a87444" d="m4 11 11.5-6 1.6.2L5.8 12z"/><ellipse cx="6.4" cy="14.4" rx="3.4" ry="4" transform="rotate(-28 6.4 14.4)" fill="#dcb67c"/><ellipse cx="6.4" cy="14.4" rx="1.7" ry="2.1" transform="rotate(-28 6.4 14.4)" fill="none" stroke="#a87444"/>') },
  stone: { name: 'سنگ', weight: 1.2, icon: svg('<path fill="#8f918d" d="M3 16 6 8l7-3.5L20 8l1.5 8L15 20H7z"/><path fill="#b9bab4" d="m6 8 7-3.5L20 8l-6.5 3z"/><path fill="#6d6f6c" d="m13.5 11 6.5-3 1.5 8-6.5 4z"/>') },
  crystal: { name: 'کریستال', weight: 0.4, icon: svg('<path fill="#7fdcff" d="M12 2 16 8l-1.6 13H9.6L8 8z"/><path fill="#d5f6ff" d="m12 2-4 6 1.6 13H12z"/><path fill="#a99bff" d="m17.5 9.5 3.4 3.2L18.4 21h-3z"/><path fill="#8b7af0" d="M6.4 10.5 3 14l2.4 7h3.2z"/>') },
  coin: { name: 'سکه', weight: 0, icon: svg('<circle cx="12" cy="12" r="9" fill="#b98a2c"/><circle cx="12" cy="12" r="7" fill="#e6bf55"/><path fill="none" stroke="#a07420" stroke-width="1.6" d="m8 14 4-6 4 6"/>') },
};
export const CAPACITY = 60; // وزنی که بازیکن می‌تواند حمل کند
// hp: تعداد ضربه، regrow: ثانیه تا رویش دوباره (وقتی بازیکن دور باشد)
export const NODES = {
  tree: { name: 'درخت کاج', item: 'wood', tool: 'axe', hp: (r) => 4 + Math.round(r.s * 1.6), regrow: 600 },
  stone: { name: 'صخره', item: 'stone', tool: 'pick', hp: (r) => Math.min(11, Math.max(4, Math.round(3 + r.s * 2.6))), regrow: 720 },
  crystal: { name: 'کریستال درخشان', item: 'crystal', tool: 'pick', hp: () => 5, regrow: 900 },
};
