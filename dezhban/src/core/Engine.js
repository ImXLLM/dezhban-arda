// موتور: چرخهٔ عمر ماژول‌ها  init -> ready -> update -> dispose
// خرابی یک ماژول، بقیهٔ بازی را متوقف نمی‌کند.
import * as THREE from 'three';
import './atmosphere.js';
import { Collision } from './Collision.js';
import { World } from './World.js';
import { createMaterials } from './materials.js';

class EventBus {
  constructor() { this.m = new Map(); }
  on(e, f) { if (!this.m.has(e)) this.m.set(e, new Set()); this.m.get(e).add(f); return () => this.m.get(e).delete(f); }
  emit(e, d) { this.m.get(e)?.forEach((f) => f(d)); }
}

export const QUALITY = {
  low: { pixelRatio: 0.75, shadow: 1024, grass: 8000, trees: 0.6, lights: 3, msaa: 0, ao: false, rays: false, env: false },
  medium: { pixelRatio: 1, shadow: 2048, grass: 30000, trees: 1, lights: 4, msaa: 4, ao: true, rays: true, env: true },
  high: { pixelRatio: 1.5, shadow: 4096, grass: 48000, trees: 1, lights: 6, msaa: 4, ao: true, rays: true, env: true },
};

export class Engine {
  constructor({ canvas, modules, layout, quality = 'medium' }) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low' && !modules.some((m) => m.id === 'post'), powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const q = { name: quality, ...QUALITY[quality] };
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.pixelRatio));
    const collision = new Collision();
    this.modules = modules; this.active = []; this.running = false;
    this.ctx = {
      engine: this, renderer, layout, quality: q, collision,
      scene: new THREE.Scene(),
      camera: new THREE.PerspectiveCamera(70, 1, 0.1, 3000),
      events: new EventBus(), world: new World(collision, layout), materials: createMaterials(renderer),
      services: {}, state: { paused: true, hours: 16.6, night: 0 }, uniforms: { uTime: { value: 0 } },
    };
    this.ctx.scene.add(this.ctx.camera);
    addEventListener('resize', () => this.resize()); this.resize();
  }
  resize() {
    const w = innerWidth || 1, h = innerHeight || 1, { renderer, camera } = this.ctx;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  _safe(mod, fn, ...a) {
    try { return mod[fn]?.(...a); }
    catch (err) { console.error(`[module:${mod.id}] ${fn} failed`, err); this.active = this.active.filter((m) => m !== mod); }
  }
  async load(onProgress = () => {}) {
    const n = this.modules.length;
    for (let i = 0; i < n; i++) {
      const mod = this.modules[i];
      onProgress(i / n, mod.label || mod.id);
      await new Promise((r) => setTimeout(r));
      this.active.push(mod);
      await this._safe(mod, 'init', this.ctx);
    }
    for (const m of [...this.active]) await this._safe(m, 'ready', this.ctx);
    this.ctx.events.emit('world:ready');
    onProgress(1, 'آماده');
  }
  remove(id) {
    const m = this.active.find((x) => x.id === id); if (!m) return;
    this._safe(m, 'dispose', this.ctx); this.active = this.active.filter((x) => x !== m);
  }
  step(dt) {
    this.ctx.uniforms.uTime.value += dt;
    for (const m of this.active) if (m.update) this._safe(m, 'update', dt, this.ctx);
  }
  render() { const p = this.ctx.services.post; if (p) return p.render(this.ctx); this.ctx.renderer.render(this.ctx.scene, this.ctx.camera); }
  start() {
    let last = performance.now(); this.running = true;
    const loop = (now) => {
      if (!this.running) return;
      requestAnimationFrame(loop);
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      this.step(dt); if (!this.ctx.state.covered) this.render(); // ویرایشگر روی کل صفحه است
    };
    requestAnimationFrame(loop);
  }
}
