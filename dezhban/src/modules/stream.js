// رود سنگ‌بند: از غارها، زیر دیوار، تا دشت
import * as THREE from 'three';
import { GLSL_NOISE } from '../core/materials.js';
/** آب روان؛ still برای دریا و مرداب */
export function waterMaterial(ctx, still = false) {
  const m = new THREE.MeshStandardMaterial({ color: 0x2c4a48, roughness: 0.16, metalness: 0.1, transparent: true, opacity: 0.86, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = ctx.uniforms.uTime;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=uv;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vF;uniform float uTime;${GLSL_NOISE}
        float wv(vec2 p){return vn3(vec3(p.x*2.6,p.y*1.1-uTime*${still ? '.25' : '1.7'},uTime*.35))*.6+vn3(vec3(p.x*6.,p.y*3.2-uTime*${still ? '.4' : '2.6'},uTime*.6))*.4;}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\nfloat w0=wv(vF); float foam=${still ? 'smoothstep(.7,.95,w0)*.5' : 'smoothstep(.58,.92,w0+pow(abs(vF.x),3.)*.12)'};
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.78,.76),foam*.55); diffuseColor.a=mix(.74,.95,foam);`)
        .replace('#include <normal_fragment_maps>', `normal=normalize(normal+.55*vec3(wv(vF+vec2(.05,0.))-w0,0.,wv(vF+vec2(0.,.05))-w0)*4.);`);
    };
  m.customProgramCacheKey = () => 'water' + still; return m;
}
export default {
  id: 'stream', label: 'جاری کردن رود',
  init(ctx) {
    const P = ctx.layout.stream.pts, p = [], u = [], ix = [], K = 6, w = 4.2;
    P.forEach((q, i) => { for (let k = 0; k <= K; k++) { const o = (k / K) * 2 - 1; p.push(q.x + q.nx * o * w, q.y, q.z + q.nz * o * w); u.push(o, q.d); if (i < P.length - 1 && k < K) { const a = i * (K + 1) + k; ix.push(a, a + 1, a + K + 1, a + 1, a + K + 2, a + K + 1); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = waterMaterial(ctx);
    this.mesh = new THREE.Mesh(g, m); this.mesh.receiveShadow = true; ctx.scene.add(this.mesh);
  },
  dispose() { this.mesh.geometry.dispose(); this.mesh.removeFromParent(); },
};
