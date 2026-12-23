// ارتش روهان: نیزه‌دار، کماندار، سوارکار و گشتی. همه Instanced هستند؛ چیدمان در layout.army. پیکره‌ها در core/troops.js
import * as THREE from 'three';
import { rng, TAU, Path } from '../core/math.js';
import { Fig, setDetail } from '../core/shapes.js';
import { human, horse } from '../core/troops.js';
export default {
  id: 'army', label: 'فراخواندن ارتش روهان',
  ready(ctx) {
    const { layout, world: W, quality } = ctx, r = rng(3019), geos = {}, low = {}; for (const [o, k] of [[low, 0.5], [geos, 1]]) { setDetail(k); const geos = o; let f = new Fig(); human(f, {}); geos.spear = geos.patrol = f.build(); f = new Fig(); human(f, { archer: true }); geos.archer = f.build(); f = new Fig(); horse(f); human(f, { dy: 0.56, dz: -0.05, seated: true }); geos.rider = f.build(); }
    this.u = { uTime: ctx.uniforms.uTime, uCheer: { value: 0 } }; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aLimb;attribute vec4 aAnim;attribute vec3 aTint;uniform float uTime,uCheer;
      vec3 rx(vec3 p,vec2 c,float a){float s=sin(a),k=cos(a);p.yz-=c;p.yz=vec2(p.y*k-p.z*s,p.y*s+p.z*k);p.yz+=c;return p;}`)
      .replace('#include <color_vertex>', '#include <color_vertex>\nif((aLimb>9.5&&aLimb<16.5)||abs(aLimb-5.)<.5)vColor.rgb*=aTint; if(aLimb>16.5&&aLimb<17.5)vColor.rgb*=.35+aTint*1.3;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      float ph=aAnim.x,wk=aAnim.y,ty=aAnim.z,T=uTime,st=sin(T*5.2+ph)*wk;
      if(ty<.5){ if(aLimb>.5&&aLimb<1.5)transformed=rx(transformed,vec2(.98,0.),st*.55); else if(aLimb>1.5&&aLimb<2.5)transformed=rx(transformed,vec2(.98,0.),-st*.55); else if(aLimb>2.5&&aLimb<3.5)transformed=rx(transformed,vec2(1.42,0.),-st*.12); transformed.y+=abs(cos(T*5.2+ph))*.035*wk; }
      else { float nod=sin(T*.55+ph)*.5+sin(T*.23+ph*2.)*.5; if((aLimb>14.5&&aLimb<15.5)||(aLimb>16.5&&aLimb<17.5)||(aLimb>21.5&&aLimb<22.5))transformed=rx(transformed,vec2(1.35,.5),nod*.13*smoothstep(.45,1.,position.z+position.y*.3)); if(aLimb>15.5&&aLimb<16.5)transformed.x+=sin(T*1.7+ph)*.12*smoothstep(1.35,.6,position.y);
        if((aLimb>10.5&&aLimb<11.5)||(aLimb>22.5&&aLimb<23.5))transformed=rx(transformed,vec2(1.15,.56),-max(0.,sin(T*.9+ph)-.93)*6.*smoothstep(1.1,.5,position.y)); }
      if(aLimb<5.5||aLimb>19.5){transformed.x+=sin(T*.8+ph)*.008*position.y;}
      if(abs(aLimb-5.)<.5){float d=clamp(1.5+(ty>.5?.56:0.)-position.y,0.,1.2);transformed.z-=(.05+.05*sin(T*1.6+ph+position.x*6.)+.12*wk)*d;transformed.x+=sin(T*1.2+ph+position.y*3.)*.03*d;}
      if(abs(aLimb-4.)<.5&&ty<1.5)transformed.y+=uCheer*(.28+.28*sin(T*7.+ph*.4));`); };
    const Q = new THREE.Object3D(), coats = [[0.42, 0.26, 0.15], [0.3, 0.18, 0.11], [0.62, 0.42, 0.24], [0.5, 0.48, 0.44], [0.2, 0.15, 0.12], [0.5, 0.36, 0.22]]; this.groups = []; this.walkers = []; let total = 0; const yaw = (x, z) => Math.atan2(x, z);
    for (const g of layout.army) { const list = [], put = (x, z, a, from) => { const y = W.groundAt(x, z, from ?? W.heightAt(x, z) + 0.7); if (W.slopeAt(x, z) > 0.8 && !from) return; if (ctx.collision.occupied(x, z, 0.35, y + 0.6, y + 1.6)) return; list.push([x, y, z, a]); };
      if (g.mode === 'grid') { const c = Math.cos(g.yaw), s = Math.sin(g.yaw); for (let i = 0; i < g.rows; i++) for (let j = 0; j < g.cols; j++) { const lx = (j - (g.cols - 1) / 2) * g.dx + (r() - 0.5) * 0.22, lz = (i - (g.rows - 1) / 2) * g.dz + (r() - 0.5) * 0.22; put(g.x + lx * c + lz * s, g.z - lx * s + lz * c, g.yaw + (r() - 0.5) * 0.14); } }
      else if (g.mode === 'path') { const P = layout[g.path].path, top = layout[g.path].top; for (let d = g.d0; d < P.length - (g.path === 'wall' ? 18 : 4); d += g.step) for (let s = 0; s < (g.sides || 1); s++) { const p = P.at(d + (r() - 0.5) * 0.5), k = s ? -1 : 1, o = g.off * k; put(p.x + p.nx * o, p.z + p.nz * o, (g.face === 'in' ? yaw(-p.nx * k, -p.nz * k) : yaw(p.nx, p.nz)) + (r() - 0.5) * 0.3, (top ?? p.y) + 0.7); } }
      else if (g.mode === 'ring') { const H = layout.hornburg; for (let a = g.a0; a <= g.a1; a += g.step) { if (g.skip && a > g.skip[0] && a < g.skip[1]) continue; const t = (a * Math.PI) / 180, [x, z] = H.polar(g.r, t); put(x, z, yaw(Math.cos(t), Math.sin(t)), g.y + 0.6); } }
      else if (g.mode === 'list') g.list.forEach(([x, z, a]) => put(x, z, a));
      else if (g.mode === 'walk') { const P = new Path(g.path.map(([x, z]) => [x, 0, z]), 1); for (let i = 0; i < g.n; i++) { list.push([P.at(0).x, 0, P.at(0).z, 0]); this.walkers.push({ P, d: i * 1.7 + r() * 0.3, dir: 1, i, off: (i % 2 ? 0.45 : -0.45), y: null, turn: 0 }); } }
      if (!list.length) continue; const geo = geos[g.type].clone(), n = list.length, m = new THREE.InstancedMesh(geo, mat, n), A = new Float32Array(n * 4), T = new Float32Array(n * 3);
      list.forEach(([x, y, z, a], i) => { const k = 0.95 + r() * 0.09; Q.position.set(x, y, z); Q.rotation.set(0, a, 0); Q.scale.set(k, k, k); Q.updateMatrix(); m.setMatrixAt(i, Q.matrix); A.set([r() * TAU, g.mode === 'walk' ? 1 : 0, g.type === 'rider' ? 1 : 0, 0], i * 4); const c = g.type === 'rider' ? coats[(r() * coats.length) | 0] : [0.8 + r() * 0.5, 0.8 + r() * 0.35, 0.7 + r() * 0.5]; T.set(c, i * 3); if (g.mode !== 'walk') (this.cols ??= new Map()).set(m, [...(this.cols.get(m) || []), ctx.collision.addCylinder({ x, z, r: g.type === 'rider' ? 0.75 : 0.3, y0: y, y1: y + 1.9 })]); }); if (['grid', 'path', 'ring'].includes(g.mode) || (g.mode === 'walk' && g.path[0][1] > 20)) (this.away ??= []).push(m);
      const far = low[g.type].clone(); for (const G of [geo, far]) { G.setAttribute('aAnim', new THREE.InstancedBufferAttribute(A, 4)); geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(T, 3)); } m.userData = { near: geo, far }; m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); m.name = `army:${g.type}`; if (g.mode === 'walk') { m.frustumCulled = false; this.walkers.filter((w) => !w.m).forEach((w) => (w.m = m)); } ctx.scene.add(m); this.groups.push(m); total += n; }
    this.total = total; ctx.services.army = { total, groups: this.groups }; this.cheer = 0; ctx.events.on('horn:blow', () => { setTimeout(() => (this.cheer = 9), 1400); }); /* فصل دوم: سوارها رفته‌اند و صف‌ها جایشان را به واحدهای واقعی می‌دهند */ ctx.events.on('army:muster', (v) => { for (const m of this.away) { if (m.visible === !v) continue; m.visible = !v; for (const c of this.cols.get(m) || []) v ? ctx.collision.remove(c) : ctx.collision._insert(c); } }); ctx.events.on('army:cheer', (t) => (this.cheer = t));
  },
  update(dt, ctx) {
    // گروه‌های دور با مدل سبک‌تر رسم می‌شوند
    if ((this.lt = (this.lt || 0) - dt) <= 0) { this.lt = 0.3; const c = ctx.camera.position; for (const m of this.groups) { const s = m.boundingSphere, d = m.frustumCulled ? s.center.distanceTo(c) - s.radius : 0, g = d > 38 ? m.userData.far : m.userData.near; if (m.geometry !== g) m.geometry = g; } }
    this.cheer = Math.max(0, this.cheer - dt); const u = this.u.uCheer; u.value += ((this.cheer > 0 ? 1 : 0) - u.value) * Math.min(1, dt * 3); const Q = (this.Q ??= new THREE.Object3D()), dirty = new Set();
    for (const w of this.walkers) { w.d += dt * 1.15 * w.dir; if (w.d > w.P.length - 1 + w.i * 0.2) { w.d = w.P.length - 1; w.dir = -1; } if (w.d < 0.5) { w.d = 0.5; w.dir = 1; } const p = w.P.at(w.d), x = p.x + p.nx * w.off, z = p.z + p.nz * w.off, a = Math.atan2(p.tx * w.dir, p.tz * w.dir), y = ctx.world.groundAt(x, z, (w.y ?? ctx.world.heightAt(x, z)) + 0.8); w.y = w.y === null ? y : w.y + (y - w.y) * Math.min(1, dt * 8);
      let da = a - w.turn; da = Math.atan2(Math.sin(da), Math.cos(da)); w.turn += da * Math.min(1, dt * 4); Q.position.set(x, w.y, z); Q.rotation.set(0, w.turn, 0); Q.updateMatrix(); w.m.setMatrixAt(w.i, Q.matrix); dirty.add(w.m); }
    dirty.forEach((m) => (m.instanceMatrix.needsUpdate = true));
  },
  dispose() { this.groups.forEach((g) => { g.geometry.dispose(); g.removeFromParent(); }); },
};
