// سرویس مشترک دنیا. ماژول‌ها فقط از این راه (و EventBus) با هم حرف می‌زنند.
export class World {
  constructor(collision, layout) {
    this.collision = collision; this.layout = layout;
    this.fires = [];        // مشعل‌ها و آتش‌ها  -> ماژول fires
    this.resources = [];    // گره‌های منابع (چوب، سنگ، کریستال) -> پایهٔ سیستم بقا
    this.markers = [];      // نشان‌های قطب‌نما و نقشه {name,x,z}
    this.interactables = [];// چیزهایی که با E کار می‌کنند -> ماژول interact
    this._height = () => 0;
  }
  setHeightProvider(fn) { this._height = fn; }
  heightAt(x, z) { return this._height(x, z); }
  slopeAt(x, z, e = 0.8) {
    const h = this._height;
    return Math.hypot(h(x + e, z) - h(x - e, z), h(x, z + e) - h(x, z - e)) / (2 * e);
  }
  /** سطح ایستادن زیر ارتفاع from (زمین یا سازه) */
  groundAt(x, z, from = 1e9) { return this.collision.floorAt(x, z, from, this.heightAt(x, z)); }
  addFire(f) { const o = { size: 1, color: 0xff9a42, power: 1, flame: true, ...f }; this.fires.push(o); return o; }
  addResource(r) { this.resources.push(r); return r; }
  addInteractable(i) { this.interactables.push(i); return i; }
  regionAt(x, y, z) {
    for (const r of this.layout.regions) if (r.test(x, y, z)) return r;
    return null;
  }
}
