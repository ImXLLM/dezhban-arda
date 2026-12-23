// پرچم‌های روهان: اسب سفید روی زمینهٔ سبز، با موج باد
import * as THREE from 'three';
import { Builder } from '../core/Builder.js';
import { HORSE_PATH, HORSE_BOX } from '../assets/horse.js';
export function bannerTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#1d4427'; g.fillRect(0, 0, 256, 640); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${i % 2 ? '0,0,0' : '190,220,150'},.05)`; g.fillRect(Math.random() * 256, Math.random() * 640, 1, 6); }
  g.strokeStyle = '#c19a44'; g.lineWidth = 9; g.strokeRect(13, 13, 230, 614); g.lineWidth = 2.5; g.strokeRect(25, 25, 206, 590);
  g.save(); g.translate(128, 470); g.fillStyle = '#c19a44'; for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(-7, 34); g.lineTo(0, i % 2 ? 58 : 74); g.lineTo(7, 34); g.fill(); } g.beginPath(); g.arc(0, 0, 27, 0, 7); g.fill(); g.restore();
  const [x, y, w] = HORSE_BOX, k = 188 / w; g.save(); g.translate(34, 180); g.scale(k, k); g.translate(-x, -y); g.fillStyle = '#efe7d2'; g.fill(new Path2D(HORSE_PATH), 'evenodd'); g.restore();
  g.fillStyle = '#c19a44'; for (const v of [78, 116, 346]) g.fillRect(40, v, 176, 5);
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
