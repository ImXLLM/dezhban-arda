// آسمان، خورشید، چرخهٔ شب و روز، مه و رشته‌کوه دوردست
import * as THREE from 'three';
import { clamp, lerp, smooth, ridged, noise2, TAU } from '../core/math.js';
import { GLSL_NOISE } from '../core/materials.js';

const C = (h) => new THREE.Color(h);
const KEYS = [ // [ارتفاع خورشید, بالا, افق, رنگ خورشید, شدت خورشید, شدت محیط]
  [-0.35, C(0x070d1a), C(0x18243a), C(0x8fa8d8), 0.95, 0.85], [-0.08, C(0x18233f), C(0x4a4657), C(0x9aa4c8), 0.6, 0.8],
  [0.05, C(0x3a567f), C(0xd99a68), C(0xff9a55), 1.7, 0.85], [0.3, C(0x4f7fae), C(0xd3cdbd), C(0xffdcb4), 3.5, 1.35], [0.9, C(0x3f7ab8), C(0xb9cddb), C(0xfff2de), 3.9, 1.5],
];
export default {
  id: 'sky', label: 'روشن کردن آسمان',
  init(ctx) {
    const { scene, uniforms, quality, state } = ctx;
    this.dayLength = 1500; // ثانیه برای یک شبانه‌روز
    this.root = new THREE.Group(); scene.add(this.root);
    this.u = { uTime: uniforms.uTime, top: { value: C(0) }, hor: { value: C(0) }, sunC: { value: C(0) }, sun: { value: new THREE.Vector3() }, night: { value: 0 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunC,sun;uniform float uTime,night;${GLSL_NOISE}
      float fb(vec3 p){return vn3(p)*.5+vn3(p*2.1)*.27+vn3(p*4.3)*.14+vn3(p*9.)*.09;}
      void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,sun),0.);
        vec3 c=mix(hor,top,pow(smoothstep(-.02,.75,h),.62)); c+=sunC*(pow(s,8.)*.22+pow(s,60.)*.35)*(1.-night*.85);
        vec2 q=v.xz/(h+.16)*1.5; float n=fb(vec3(q+uTime*.006,uTime*.004)), n2=fb(vec3(q*1.02+sun.xz*.12+uTime*.006,uTime*.004));
        float cl=smoothstep(.46,.78,n)*smoothstep(.015,.2,h); vec3 lit=mix(hor*.62+top*.12,hor*1.08+sunC*.22,clamp(.5+(n-n2)*5.,0.,1.));
        c=mix(c,lit*mix(1.,.45,night),cl*.88);
        vec3 sp=v*240.;float st=step(.9965,h31(floor(sp)))*smoothstep(.5,.1,length(fract(sp)-.5)); c+=st*night*(1.-cl)*smoothstep(.03,.25,h);
        c+=sunC*smoothstep(.9994,.9998,s)*mix(9.,2.2,night)*(1.-cl*.8);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10; this.root.add(this.dome);
    this.root.userData.global = true;
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true;
    const sh = this.sun.shadow, R = 115; sh.mapSize.set(quality.shadow, quality.shadow);
    Object.assign(sh.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 620 }); sh.bias = -0.0006; sh.normalBias = 0.14;
    this.texel = (2 * R) / quality.shadow; this.root.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a5a, 1); this.root.add(this.hemi);
    scene.fog = new THREE.FogExp2(0xffffff, 0.0026);
    this.jump = 0; this.indoor = 1;
    ctx.events.on('time:skip', (h) => { this.jump += h; });
    this._apply(ctx, 0, true);
  },
  _mountains(ctx) {
    const seg = 220, rows = 16, p = [], c = [], ix = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU, t = j / rows, r = lerp(205, 1350, t * t * 0.75 + t * 0.25), x = Math.cos(a) * r, z = Math.sin(a) * r;
      const open = smooth(0.35, 0.95, Math.sin(a)); // سمت +z دشت باز است
      const mass = smooth(240, 620, r) * lerp(1, 0.1 + 0.55 * smooth(850, 1250, r), open), y = j === 0 ? -14 : lerp(-9, 0, t) + mass * (70 + ridged(x * 0.0032, z * 0.0032, 5) * 300 + noise2(x * 0.02, z * 0.02) * 16) - open * 3;
      p.push(x, y, z); const snow = smooth(215, 285, y + noise2(x * 0.03, z * 0.03) * 34), g = (1 - smooth(10, 90, y));
      const q = [lerp(0.2, 0.25, g), lerp(0.2, 0.24, g), lerp(0.2, 0.11, g)]; c.push(...q.map((v, k) => lerp(v, [0.72, 0.75, 0.8][k], snow)));
      if (i < seg && j < rows) { const k = j * (seg + 1) + i; ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
    this.root.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, flatShading: true })));
  },
  _apply(ctx, dt, force) {
    const st = ctx.state, step = this.jump > 0 ? Math.min(this.jump, dt * 2.6) : 0; this.jump -= step;
    if (!st.freezeTime && !(st.paused && !st.cine)) st.hours = (st.hours + step + (dt * 24) / this.dayLength) % 24;
    const f = ((st.hours - 6) / 12) * Math.PI, e = Math.sin(f), sd = this.u.sun.value.set(0.35 * Math.cos(f) + 0.28 * Math.max(0, e), e, -0.94 * Math.cos(f) + 0.3 * Math.max(0, e)).normalize();
    const y = sd.y; let k = 0; while (k < KEYS.length - 2 && KEYS[k + 1][0] < y) k++;
    const a = KEYS[k], b = KEYS[k + 1], t = clamp((y - a[0]) / (b[0] - a[0])), night = 1 - smooth(-0.12, 0.08, y); st.night = night;
    const u = this.u; u.top.value.lerpColors(a[1], b[1], t); u.hor.value.lerpColors(a[2], b[2], t); u.sunC.value.lerpColors(a[3], b[3], t); u.night.value = night;
    if (y < -0.03) { sd.set(-0.42, 0.62, 0.66).normalize(); } // ماه
    const dim = clamp(Math.abs(y + 0.03) / 0.06); // محو نرم هنگام جابه‌جایی خورشید و ماه
    this.sun.color.copy(u.sunC.value); this.sun.intensity = lerp(a[4], b[4], t) * (0.15 + 0.85 * dim);
    const cam = ctx.camera.position, reg = ctx.world.regionAt(cam.x, cam.y - 1, cam.z);
    this.indoor = lerp(this.indoor, reg?.indoor ?? 1, force ? 1 : clamp(dt * 2.5));
    this.hemi.intensity = lerp(a[5], b[5], t) * (1 + night * (st.siege ? 1.15 : 0.4)) * lerp(0.35, 1, this.indoor); this.hemi.color.copy(u.hor.value).lerp(u.top.value, 0.45).lerp(C(0xffffff), 0.35); this.hemi.groundColor.set(0x6d5f45).multiplyScalar(lerp(1, 0.35, night));
    const A = st.air; if (A) { const l = (this.air ??= { c: C(0xffffff), k: 0, d: 1 }), q = force ? 1 : clamp(dt * 0.6); l.k += (A.k - l.k) * q; l.d += (A.d - l.d) * q; l.c.lerp(A.c, q); const e = 0.25 + 0.75 * (1 - night), h = u.hor.value, m = (h.r + h.g + h.b) / 3 / 0.6; this.tc ??= C(0); h.lerp(this.tc.copy(l.c).multiplyScalar(Math.min(1, m) * e), l.k); }
    ctx.scene.fog.color.copy(u.hor.value).lerp(u.top.value, 0.22); ctx.scene.fog.density = (A ? lerp(0.00095, 0.0018, night) : lerp(0.0021, 0.0034, night)) * (this.air?.d || 1) * (st.siege ? 1.7 : 1);
    this.dome.position.set(cam.x, 0, cam.z);
    // دوربین سایه را روی شبکهٔ texel قفل می‌کنیم تا سایه‌ها نلرزند
    const d = ctx.camera.getWorldDirection(new THREE.Vector3()), q = this.texel * 8, cx = Math.round((cam.x + d.x * 62) / q) * q, cz = Math.round((cam.z + d.z * 62) / q) * q;
    const far = Math.max(Math.abs(cam.x), Math.abs(cam.z)) > 260; this.sun.target.position.set(cx, far ? Math.round((cam.y - 8) / 6) * 6 : 8, cz); this.sun.position.copy(this.sun.target.position).addScaledVector(sd, 330);
  },
  ready(ctx) { if (!ctx.services.ground) this._mountains(ctx); },
  update(dt, ctx) { this._apply(ctx, dt); },
  save(ctx) { return +ctx.state.hours.toFixed(3); },
  load(h, ctx) { ctx.state.hours = h ?? 16.6; this.jump = 0; this._apply(ctx, 0, true); },
  dispose(ctx) { this.root.removeFromParent(); ctx.scene.fog = null; },
};
