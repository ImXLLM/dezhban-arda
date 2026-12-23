// کوله‌پشتی (فقط داده). رابطش در bag.js است.
import { ITEMS, CAPACITY } from '../config/items.js';
export default {
  id: 'inventory', label: 'بستن کوله‌پشتی',
  init(ctx) {
    const empty = () => Object.fromEntries(Object.keys(ITEMS).map((k) => [k, 0])), changed = () => ctx.events.emit('inventory:change');
    const inv = (this.inv = ctx.services.inventory = {
      items: empty(), capacity: CAPACITY,
      get weight() { return Object.entries(this.items).reduce((s, [k, n]) => s + n * ITEMS[k].weight, 0); },
      get full() { return this.weight >= this.capacity; },
      add(id, n) { if (n <= 0) return; this.items[id] += n; ctx.events.emit('inventory:gain', { id, n }); changed(); },
      /** برای هزینهٔ ساخت: cost={wood:4,...} */
      has(cost) { return Object.entries(cost).every(([k, n]) => this.items[k] >= n); },
      take(cost) { if (!this.has(cost)) return false; for (const k in cost) this.items[k] -= cost[k]; changed(); return true; },
      takeAll() { const { coin = 0, ...a } = this.items; this.items = { ...empty(), coin }; changed(); return a; },
    });
    this.empty = empty; this.changed = changed;
  },
  save() { return this.inv.items; },
  load(d) { this.inv.items = { ...this.empty(), ...d }; this.changed(); },
};
