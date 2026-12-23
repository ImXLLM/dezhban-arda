// زمین: درّه، صخره‌ها، سکوی سنگ‌بند، بستر رود، خاکریز و حفرهٔ غارها
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core/math.js';
import { createHeightModel } from '../core/homeland.js';
import { patchWorld } from '../core/materials.js';

const N = 384;
export function terrainMaterial(ctx) {
  const { rock, grass, dirt } = ctx.materials.tex, m = new THREE.MeshStandardMaterial({ roughness: 0.96 });
  return patchWorld(m, {
    key: 'terrain3', uniforms: { tRock: { value: rock.map }, tGrass: { value: grass.map }, tDirt: { value: dirt.map } },
    vertPars: 'attribute vec3 aSurf; attribute vec3 aBio; varying vec3 vSurf; varying vec3 vBio;', vert: 'vSurf=aSurf;vBio=aBio;',
    extraFrag: `varying vec3 vSurf; varying vec3 vBio; uniform sampler2D tRock,tGrass,tDirt; float gH; float gE;
      vec3 tri(sampler2D t,vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;return texture2D(t,p.zy*s).rgb*w.x+texture2D(t,p.xz*s).rgb*w.y+texture2D(t,p.xy*s).rgb*w.z;}`,
    fragColor: `
      vec3 N=normalize(vWN); float big=vn3(vWP*.05), mid=vn3(vWP*.35), sl=1.-N.y;
      float rk=clamp(smoothstep(.2,.36,sl+(mid-.5)*.16)+vSurf.y,0.,1.);
      vec3 cR=mix(tri(tRock,vWP,N,.11),tri(tRock,vWP+7.,N,.031),.45);
      float str=vn3(vec3(vWP.x*.03,vWP.y*.55,vWP.z*.03)); cR*=mix(vec3(.62,.64,.68),vec3(.98,.95,.9),str)*(.75+.5*big);
      float moss=smoothstep(.55,.82,N.y+(mid-.5)*.4)*smoothstep(.35,.65,big); cR=mix(cR,cR*vec3(.72,.8,.5),moss*.8);
      vec3 cG=mix(texture2D(tGrass,vWP.xz*.2).rgb,texture2D(tGrass,vWP.zx*.053).rgb,.4);
      cG*=mix(vec3(1.5,1.28,.86),vec3(.98,1.08,.70),smoothstep(.3,.7,big))*(.75+.5*mid);
      vec3 cD=texture2D(tDirt,vWP.xz*.2).rgb*(.8+.35*mid);
      float dt=smoothstep(.3,.7,vSurf.x+(mid-.5)*.5);
      vec3 cS=mix(vec3(.58,.43,.25),vec3(.70,.56,.36),big)*(.86+.2*mid)*(.92+.1*sin(vWP.x*2.1+vWP.z*3.4+mid*5.))*(.8+texture2D(tDirt,vWP.xz*.13).g*.45);
      vec3 cA=mix(vec3(.055,.05,.05),vec3(.15,.13,.125),mid)*(.6+texture2D(tDirt,vWP.zx*.17).g*1.4);
      cG=mix(cG,cS,vBio.x); cG=mix(cG,cA,vBio.z); cD=mix(cD,cD*vec3(1.25,1.12,.9),vBio.x); cD=mix(cD,cD*.42,vBio.z); cR=mix(cR,cR*vec3(1.45,1.12,.76),vBio.x*.8); cR=mix(cR,cR*vec3(.42,.38,.38),vBio.z);
      vec3 col=mix(mix(cG,cD,dt),cR,rk);
      float sn=smoothstep(.35,.62,vBio.y+(big-.5)*.25)*smoothstep(.62,.8,N.y+(mid-.5)*.2)*(1.-dt*.55); col=mix(col,vec3(.74,.79,.86)*(.9+.14*mid),sn);
      float ck=abs(vn3(vec3(vWP.xz*.075,3.))-.5)+abs(vn3(vec3(vWP.xz*.23,9.))-.5)*.35; gE=vBio.z*(1.-smoothstep(.0,.016,ck))*smoothstep(.55,.75,vn3(vec3(vWP.xz*.013,1.)))*(1.-rk*.6)*(1.-dt); gH=dot(col,vec3(.4)); diffuseColor.rgb=col;`,
    normalFrag: `
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); float fade=1.-smoothstep(30.,160.,length(vViewPosition));
      vec2 dH=vec2(dFdx(gH),dFdy(gH))*(rk*.5+.12)*fade; vec3 R1=cross(sy,normal),R2=cross(normal,sx); float dt2=dot(sx,R1);
      normal=normalize(abs(dt2)*normal-sign(dt2)*(dH.x*R1+dH.y*R2));`,
    lightsFrag: 'totalEmissiveRadiance+=gE*vec3(2.2,.42,.05); reflectedLight.indirectDiffuse*=vSurf.z; irradiance*=vSurf.z;\n float cv=smoothstep(.98,.6,vSurf.z); if(cv>.01){vec3 gp=floor(vWP*20.); float gl=step(.992,h31(gp))*smoothstep(.62,.2,length(fract(vWP*20.)-.5))*smoothstep(.75,1.,sin(dot(normalize(vViewPosition),vec3(31.,47.,23.))*3.+h31(gp+3.)*6.28)); vec3 tn=mix(vec3(.16,.42,.62),vec3(.38,.24,.6),vn3(vWP*.09+4.)); totalEmissiveRadiance+=cv*(diffuseColor.rgb*tn*1.5*(.35+big)+tn*gl*2.2);}',
  });
}

export default {
  id: 'terrain', label: 'تراشیدن کوه و درّه',
  init(ctx) {
    const L = ctx.layout, S = L.size, C = S / N, W = N + 1, model = createHeightModel(L);
    const h = (this.h = new Float32Array(W * W)), surf = new Float32Array(W * W * 3);
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) h[j * W + i] = model.height(i * C - S / 2, j * C - S / 2);
    const at = (i, j) => h[clamp(j, 0, N) * W + clamp(i, 0, N)];
    ctx.world.setHeightProvider((x, z) => {
      const fx = clamp((x + S / 2) / C, 0, N - 1e-4), fz = clamp((z + S / 2) / C, 0, N - 1e-4), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
      const a = h[j * W + i], b = h[j * W + i + 1], c = h[(j + 1) * W + i], d = h[(j + 1) * W + i + 1];
      return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
    });
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const x = i * C - S / 2, z = j * C - S / 2, k = (j * W + i) * 3;
      let dirt = 0; for (const r of L.roads) dirt = Math.max(dirt, 1 - smooth(1.2, 3.6, r.nearest(x, z).dist));
      dirt = Math.max(dirt, (1 - smooth(2.6, 5.5, L.stream.nearest(x, z).dist)) * 0.85);
      if (z < L.wallZ(x) && z > -140) for (const [px, pz, , w, l] of L.town) dirt = Math.max(dirt, 0.75 * (1 - smooth(Math.max(w, l) * 0.5, Math.max(w, l) * 0.5 + 3.5, Math.hypot(x - px, z - pz))));
      const cf = z < L.cave.mouthZ + 4 ? model.caveField(x, z) : 9, inC = cf < 1.12;
      surf[k] = inC ? 0.8 : dirt; surf[k + 1] = inC ? 0.55 : Math.hypot(x - L.citadel.x, z - L.citadel.z) < 41 ? 0.8 : 0;
      surf[k + 2] = inC ? lerp(0.6, 0.9, smooth(-156, -142, z)) : 1;
    }
    this.surf = surf; ctx.services.terrain = { surf, h, N, W, C, S, model };
    const mat = (this.mat = terrainMaterial(ctx)), root = (this.root = new THREE.Group()); root.name = 'terrain';
    const Q = 48;
    for (let cj = 0; cj < N; cj += Q) for (let ci = 0; ci < N; ci += Q) {
      const p = [], n = [], s = [], ix = [];
      for (let j = 0; j <= Q; j++) for (let i = 0; i <= Q; i++) {
        const I = ci + i, J = cj + j; p.push(I * C - S / 2, at(I, J), J * C - S / 2);
        const nx = at(I - 1, J) - at(I + 1, J), nz = at(I, J - 1) - at(I, J + 1), l = Math.hypot(nx, 2 * C, nz); n.push(nx / l, (2 * C) / l, nz / l);
        const k = (J * W + I) * 3; s.push(surf[k], surf[k + 1], surf[k + 2]);
        if (i < Q && j < Q) { const a = j * (Q + 1) + i, b = a + 1, c = a + Q + 1; ix.push(a, c, b, b, c, c + 1); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      g.setAttribute('aSurf', new THREE.Float32BufferAttribute(s, 3)); g.setIndex(ix);
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m);
    }
    this._caveRoof(ctx, model, mat, root); ctx.scene.add(root);
  },
  /** سقف غار: رویهٔ کوه + سقف داخلی */
  _caveRoof(ctx, m, mat, root) {
    const st = 1.2, x0 = -44, x1 = 34, z0 = -212, z1 = -136, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st);
    for (const inner of [false, true]) {
      const p = [], s = [], ix = [], ok = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const x = x0 + i * st, z = z0 + j * st, o = m.orig(x, z), c = m.caveCeil(x, z), f = m.caveField(x, z);
        ok.push(f < 1.17 && o > c + 0.2); p.push(x, inner ? Math.min(c, o - 0.1) : Math.max(o, c) + 0.05, z); s.push(0, inner ? 1 : 0, inner ? lerp(0.45, 0.8, smooth(-156, -143, z)) : 1);
      }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (!(ok[a] || ok[b] || ok[c] || ok[d])) continue;
        inner ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aSurf', new THREE.Float32BufferAttribute(s, 3)); g.setIndex(ix); g.computeVertexNormals();
      const me = new THREE.Mesh(g, mat); me.castShadow = me.receiveShadow = true; root.add(me);
    }
  },
  dispose(ctx) { this.root.traverse((o) => o.geometry?.dispose()); this.root.removeFromParent(); ctx.world.setHeightProvider(() => 0); },
};
