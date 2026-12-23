// مسیریابی روی گرافی از نقطه‌های راه (پله، در، دیوار، گذرگاه). گره‌ها در config/war.js هستند.
export class Nav {
  constructor({ nodes, edges }, world) {
    this.world = world; this.n = nodes; this.e = {}; this.blocked = new Set(); this.cache = new Map(); for (const k in nodes) { this.e[k] = []; const p = nodes[k]; if (p[1] === null) p[1] = world.heightAt(p[0], p[2]); }
    for (const [a, b] of edges) { if (!nodes[a] || !nodes[b]) throw new Error(`nav: ${a}-${b}`); const [p, q] = [nodes[a], nodes[b]], w = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); this.e[a].push([b, w]); this.e[b].push([a, w]); }
  }
  block(id, on) { on ? this.blocked.add(id) : this.blocked.delete(id); this.cache.clear(); }
  nearest(x, y, z) { let b = null, m = 1e9; for (const k in this.n) { const p = this.n[k], d = Math.hypot(p[0] - x, (p[1] - y) * 4, p[2] - z); if (d < m) { m = d; b = k; } } return b; }
  /** فهرست گره‌ها از a تا b (دایکسترا) یا null */
  path(a, b) {
    const key = a + '>' + b; if (this.cache.has(key)) return this.cache.get(key); const D = { [a]: 0 }, P = {}, Q = new Set([a]), done = new Set(); let r = null;
    while (Q.size) { let u = null; for (const k of Q) if (u === null || D[k] < D[u]) u = k; if (u === b) { r = [b]; while (r[0] !== a) r.unshift(P[r[0]]); break; } Q.delete(u); done.add(u); for (const [v, w] of this.e[u]) { if (done.has(v) || this.blocked.has(v)) continue; const d = D[u] + w; if (!(D[v] <= d)) { D[v] = d; P[v] = u; Q.add(v); } } }
    this.cache.set(key, r); return r;
  }
  /** نقطه‌های راه از یک جا به جای دیگر */
  route(x, y, z, X, Y, Z) {
    const a = this.nearest(x, y, z), b = this.nearest(X, Y, Z), p = this.path(a, b); if (!p) return null; const q = p.map((k) => this.n[k]), out = q.slice(), D = (u, v) => Math.hypot(u[0] - v[0], (u[1] - v[1]) * 2, u[2] - v[2]);
    // اگر گرهٔ اول پشت سر است، از آن می‌گذریم
    if (out.length > 1 && D([x, y, z], out[1]) < D(out[0], out[1]) && Math.abs(out[0][1] - y) < 1.5) out.shift(); if (out.length > 1 && D(out[out.length - 2], [X, Y, Z]) < D(out[out.length - 2], out[out.length - 1])) out.pop(); out.push([X, Y, Z]); return out;
  }
}
