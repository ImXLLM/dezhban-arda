// بازیکن اول‌شخص: حرکت، پرش، برخورد، پله، و مشعل دستی
import * as THREE from 'three';
import { clamp, lerp } from '../core/math.js';
import { makeHand } from '../core/hand.js';
import { GLSL_FLAME } from '../core/flame.js';
const H = 1.78, STEP = 0.55;
export default {
  id: 'player', label: 'آماده کردن بازیکن',
  ready(ctx) {
    const s = ctx.layout.spawn, p = (this.p = { x: s.x, y: ctx.world.groundAt(s.x, s.z), z: s.z, vx: 0, vy: 0, vz: 0, yaw: s.yaw, pitch: 0.1, ground: true, bob: 0, eye: 0, walked: 0 }); p.eye = p.y; ctx.player = p; ctx.camera.rotation.order = 'YXZ';
    ctx.services.player = this; this._torch(ctx);
    ctx.events.on('action:torch', () => { this.torch.visible = !this.torch.visible; }); ctx.events.on('player:teleport', (q) => { Object.assign(p, q, { vy: 0 }); p.y = q.y ?? ctx.world.groundAt(q.x, q.z); p.eye = p.y; });
    this._cam(ctx, 0);
  },
  _torch(ctx) {
    const t = (this.torch = new THREE.Group()), M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o }), add = (g, m, p, r = [0, 0, 0]) => { const q = new THREE.Mesh(g, m); q.position.set(...p); q.rotation.set(...r); t.add(q); return q; };
    const wood = M(0x4a3524), cloth = M(0x2b2118, { emissive: 0xff5a14, emissiveIntensity: 0.25 });
    add(new THREE.CylinderGeometry(0.016, 0.012, 0.46, 9), wood, [0, 0, 0]); for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.021 + i * 0.002, 0.009, 6, 12), cloth, [0, 0.17 + i * 0.017, 0], [Math.PI / 2 + 0.12, 0, i]);
    const hand = makeHand(); hand.position.y = -0.08; t.add(hand);
    const fl = add(new THREE.PlaneGeometry(0.15, 0.25), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: ctx.uniforms.uTime }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uTime;${GLSL_FLAME}void main(){gl_FragColor=flame(v,.3,uTime);
      #include <colorspace_fragment>
    }` }), [0, 0.31, 0.02], [0.2, 0, 0.12]); fl.renderOrder = 5;
    t.position.set(-0.34, -0.27, -0.6); t.rotation.set(-0.2, 0, 0.12); t.scale.x = -1; /* دست چپ */ ctx.camera.add(t); t.visible = false; this.light = new THREE.PointLight(0xffa04c, 0, 24, 1.6); this.light.position.set(-0.25, 0.2, -0.7); ctx.camera.add(this.light);
  },
  update(dt, ctx) {
    const SC = ctx.state.scene, held = ctx.state.paused || ctx.state.hold || (SC && !SC.fp), p = this.p, I = ctx.input || { x: 0, y: 0, dx: 0, dy: 0 }, W = ctx.world, K = ctx.collision;
    if (!held && !SC) { const q = 0.0021 * (I.sens || 1); p.yaw -= I.dx * q; p.pitch = clamp(p.pitch - I.dy * q, -1.5, 1.5); } I.dx = I.dy = 0;
    let ix = held || SC ? 0 : I.x, iy = held || SC ? 0 : I.y; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } const RD = ctx.state.ride; if (RD) { ix *= 0.3; if (iy < 0) iy *= 0.35; } const sp = RD ? (I.sprint && iy > 0 ? 15.5 : 8) : ctx.state.block ? 2.3 : I.sprint && iy > 0 ? 8.2 : 4.4, c = Math.cos(p.yaw), s = Math.sin(p.yaw), tx = (ix * c - iy * s) * sp, tz = (-ix * s - iy * c) * sp, a = 1 - Math.exp(-dt * (p.ground ? (RD ? 2.4 : 11) : RD ? 0.8 : 2.5)); p.vx += (tx - p.vx) * a; p.vz += (tz - p.vz) * a;
    if (I.jump && p.ground && !held && !SC) { p.vy = ctx.state.ride ? 6.4 : 5.6; p.ground = false; } if (!SC) I.jump = false;
    const n = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vz) * dt) / 0.18)), d = dt / n; for (let i = 0; i < n; i++) this._move(p, d, W, K);
    // عمودی
    const feet = p.y, floor = K.floorAt(p.x, p.z, feet + STEP, W.heightAt(p.x, p.z)); p.vy -= 17 * dt; let ny = p.y + p.vy * dt; if (p.vy > 0) { const ce = K.ceilingAt(p.x, p.z, feet + H - 0.2); if (ny + H > ce) { ny = ce - H; p.vy = 0; } }
    if (ny <= floor || (p.ground && p.vy <= 0 && feet - floor < 0.5)) { ny = floor; p.vy = 0; p.ground = true; } else p.ground = false; p.y = ny; if (p.y < -40) ctx.events.emit('player:teleport', ctx.layout.spawn);
    const v = Math.hypot(p.vx, p.vz); if (p.ground) { p.walked += v * dt; if (v > 0.6) { const b = p.bob; p.bob += v * dt * (ctx.state.ride ? 0.95 : 1.55); if (Math.floor(b / Math.PI) !== Math.floor(p.bob / Math.PI)) ctx.events.emit('player:step', { run: v > 6, hoof: !!ctx.state.ride }); } } p.speed = v; p.eye += (p.y - p.eye) * (p.ground ? 1 - Math.exp(-dt * 16) : 1); if (Math.abs(p.eye - p.y) > 1) p.eye = p.y;
    if (!SC || SC.fp || SC.fade) this._cam(ctx, dt); const T = ctx.uniforms.uTime.value, on = this.torch.visible; this.light.intensity = lerp(this.light.intensity, SC?.talk ? 1.1 + ctx.state.night * 1.7 : SC && !SC.fade ? 0 : on ? 17 + Math.sin(T * 13) * 1.6 + Math.sin(T * 7.7) * 1.6 : 0, Math.min(1, dt * 9)); this.torch.position.y = ((SC && !SC.fade) || ctx.state.armed === 'bow' ? -3 : 0) - 0.27 + Math.sin(p.bob * 2) * 0.008 * Math.min(1, v); this.torch.position.x = -0.34 + Math.cos(p.bob) * 0.008 * Math.min(1, v);
  },
  save() { const p = this.p; return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), yaw: +p.yaw.toFixed(3), pitch: +p.pitch.toFixed(3) }; },
  load(d, ctx) { ctx.events.emit('player:teleport', d ? { ...d, y: d.y + 0.05 } : { ...ctx.layout.spawn, y: undefined, pitch: 0.1 }); },
  _move(p, d, W, K) {
    const ox = p.x, oz = p.z, h0 = W.heightAt(ox, oz), ok = (x, z) => { const h = W.heightAt(x, z); if (W.sea !== undefined && h < W.sea - 1.25 && h < h0 && K.floorAt(x, z, p.y + STEP, -1e9) < W.sea) return false; /* آب عمیق */ if (h <= p.y + 0.02) return true; const L = Math.hypot(x - ox, z - oz) || 1e-5, fl = K.floorAt(x, z, p.y + STEP, -1e9); if (h - p.y > STEP) return false; return fl >= h - 0.05 || (h - h0) / L < 1.25; };
    const q = { x: ox + p.vx * d, z: oz + p.vz * d }; const R = this.rad || 0.34; K.resolve(q, R, p.y, H, STEP); if (!ok(q.x, q.z)) { if (ok(q.x, oz)) q.z = oz; else if (ok(ox, q.z)) q.x = ox; else { q.x = ox; q.z = oz; } K.resolve(q, R, p.y, H, STEP); if (!ok(q.x, q.z)) { q.x = ox; q.z = oz; } }
    const B = W.bound || 222; p.x = clamp(q.x, -B, B); p.z = clamp(q.z, -B, B);
  },
  _cam(ctx, dt = 0) { const p = this.p, c = ctx.camera, RD = ctx.state.ride; this.lift = lerp(this.lift || 0, RD ? 0.92 : 0, dt ? 1 - Math.exp(-dt * 7) : 1); const k = Math.min(1, (p.speed || 0) / 4) * (RD ? 1 + Math.min(2.2, (p.speed || 0) / 6) : 1), EYE = 1.68 + this.lift; if (ctx.state.cine) return; c.position.set(p.x + Math.cos(p.yaw) * Math.cos(p.bob) * 0.022 * k, p.eye + EYE + Math.sin(p.bob * 2) * 0.028 * k, p.z - Math.sin(p.yaw) * Math.cos(p.bob) * 0.022 * k); c.rotation.set(p.pitch, p.yaw, 0); },
};
