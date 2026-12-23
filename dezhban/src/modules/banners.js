// پرچم‌های دژ: بز کوهی روی نیلی با حاشیهٔ زعفرانی، با موج باد. رنگ و نشان هر حکومت از همین تابع ساخته می‌شود
import * as THREE from 'three';
import { Builder } from '../core/Builder.js';
import { drawIbex } from '../assets/ibex.js';
import { drawHorse } from '../assets/horse.js';
/** نشان‌ها: ibex دژ، horse سواران روهان. بقیهٔ حکومت‌ها شکل ساده دارند */
const SIGNS = {
  ibex: (g, c) => drawIbex(g, 34, 190, 0.94, c),
  horse: (g, c) => drawHorse(g, 24, 196, 1.04, c),
  leaf: (g, c) => { g.strokeStyle = c; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 400); g.lineTo(128, 190); for (let i = 0; i < 4; i++) for (const s of [1, -1]) { g.moveTo(128, 370 - i * 48); g.quadraticCurveTo(128 + s * 50, 350 - i * 48, 128 + s * (74 - i * 13), 300 - i * 42); } g.stroke(); },
  ember: (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(128, 170); g.bezierCurveTo(220, 270, 210, 390, 128, 410); g.bezierCurveTo(46, 390, 36, 290, 100, 250); g.bezierCurveTo(100, 300, 130, 300, 128, 170); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(128, 350, 26, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; },
  sun: (g, c) => { g.fillStyle = c; g.save(); g.translate(128, 290); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-15, 54); g.lineTo(0, 108); g.lineTo(15, 54); g.fill(); } g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.restore(); },
  anchor: (g, c) => { g.strokeStyle = c; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(128, 200, 22, 0, 7); g.moveTo(128, 224); g.lineTo(128, 392); g.moveTo(80, 262); g.lineTo(176, 262); g.moveTo(50, 330); g.quadraticCurveTo(66, 392, 128, 396); g.quadraticCurveTo(190, 392, 206, 330); g.stroke(); },
};
export function bannerTexture({ bg = '#1f3560', fg = '#efe7d2', trim = '#d39a35', sign = 'ibex' } = {}) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 640; const g = c.getContext('2d');
  (SIGNS[sign] || SIGNS.sun)(g, fg); g.globalCompositeOperation = 'destination-over'; g.fillStyle = bg; g.fillRect(0, 0, 256, 640); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${i % 2 ? '0,0,0' : '255,240,210'},.05)`; g.fillRect(Math.random() * 256, Math.random() * 640, 1, 6); }
  g.fillStyle = trim; g.fillRect(0, 0, 16, 640); g.fillRect(240, 0, 16, 640); for (const v of [70, 470]) { g.fillRect(16, v, 224, 7); g.fillRect(16, v + 62, 224, 7); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(16 + i * 32, v + 58); g.lineTo(32 + i * 32, v + 14); g.lineTo(48 + i * 32, v + 58); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export default {
  id: 'banners', label: 'برافراشتن پرچم‌ها',
  ready(ctx) {
    const W = ctx.world, b = (this.b = new Builder(ctx, 'poles', 6)), it = [], O = new THREE.Object3D();
    for (const [x, y0, z, yaw] of ctx.layout.banners) { const y = y0 ?? W.groundAt(x, z, W.heightAt(x, z) + 1), h = 5.4, s = Math.sin(yaw), c = Math.cos(yaw);
      b.cylinder({ x, z, y: y - 0.3, r: 0.07, rTop: 0.05, h: h + 0.3, seg: 7, mat: 'wood', solid: false }); b.beam([x - c * 0.75, y + h - 0.3, z + s * 0.75], [x + c * 0.75, y + h - 0.3, z - s * 0.75], 0.07); b.cylinder({ x, z, y: y + h, r: 0.1, rTop: 0.01, h: 0.35, seg: 6, mat: 'gold', solid: false }); b.solid(ctx.collision.addCylinder({ x, z, r: 0.12, y0: y, y1: y + 2.5 }));
      O.position.set(x + s * 0.09, y + h - 0.32, z + c * 0.09); O.rotation.set(0, yaw, 0); O.scale.set(1.3, 3.1, 1); O.updateMatrix(); it.push([O.matrix.clone(), 1]); }
    for (const [x, y, z, yaw, w, h] of ctx.layout.hangings) { const s = Math.sin(yaw), c = Math.cos(yaw); b.beam([x - c * w * 0.56, y + 0.03, z + s * w * 0.56], [x + c * w * 0.56, y + 0.03, z - s * w * 0.56], 0.09, 'gold'); O.position.set(x, y, z); O.rotation.set(0, yaw, 0); O.scale.set(w, h, 1); O.updateMatrix(); it.push([O.matrix.clone(), 0.25]); }
    b.commit();
    const g = new THREE.PlaneGeometry(1, 1, 6, 14).translate(0, -0.5, 0), m = new THREE.MeshStandardMaterial({ map: bannerTexture(), side: THREE.DoubleSide, roughness: 0.95 });
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.99) p.setY(i, -1 + (0.5 - Math.abs(p.getX(i))) * -0.12 + 0.06); // لبهٔ پایین نوک‌دار
    g.setAttribute('aW', new THREE.InstancedBufferAttribute(new Float32Array(it.map((i) => i[1])), 1));
    m.onBeforeCompile = (s) => { s.uniforms.uTime = ctx.uniforms.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aW;uniform float uTime;').replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.4; float k0=-position.y; float wa=uTime*2.6+k0*5.+position.x*2.+ph; objectNormal=normalize(vec3(-cos(wa)*.35*aW*k0,cos(wa)*.5*aW*k0,1.));`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z+=(sin(wa)*.16+sin(uTime*.8+ph)*.14+.1)*k0*aW;'); };
    this.mesh = new THREE.InstancedMesh(g, m, it.length); it.forEach(([x], i) => this.mesh.setMatrixAt(i, x)); this.mesh.castShadow = this.mesh.receiveShadow = true; ctx.scene.add(this.mesh);
  },
  dispose() { this.b.dispose(); this.mesh.removeFromParent(); },
};
