// پس‌پردازش HDR: سایهٔ تماسی، درخشش، پرتوهای خورشید، نگاشت رنگ و دانهٔ فیلم. خاموش شود، بازی مستقیم رسم می‌شود.
import * as THREE from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const AO = `varying vec2 v;uniform sampler2D tD;uniform mat4 P,I;uniform vec2 px;uniform float R;
vec3 at(vec2 u){float d=texture2D(tD,u).r;vec4 q=I*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}
void main(){ float d0=texture2D(tD,v).r; if(d0>.99999){gl_FragColor=vec4(1.,1e4,0.,1.);return;} vec3 p=at(v);
 vec3 r=at(v+vec2(px.x,0.))-p,l=p-at(v-vec2(px.x,0.)),t=at(v+vec2(0.,px.y))-p,b=p-at(v-vec2(0.,px.y));
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b)); float a=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),o=0.,far=smoothstep(140.,60.,-p.z);
 if(far>0.){ float rr=R*P[1][1]*.5/-p.z; rr=min(rr,.16);
  for(int i=0;i<12;i++){ float f=(float(i)+.5)/12.,g=a+float(i)*2.39996; vec2 u=v+vec2(cos(g)*px.x/px.y,sin(g))*rr*sqrt(f); if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;
   vec3 s=at(u)-p; float dd=length(s); o+=max(0.,dot(n,s)/(dd+.001)-.12-.0006*-p.z)*smoothstep(R*1.5,R*.3,dd); } }
 gl_FragColor=vec4(clamp(1.-o/12.*2.6*far,0.,1.),-p.z,0.,1.); }`;
const AOB = `varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,v).rg;float s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 q=texture2D(t,v+vec2(x,y)*px).rg;float k=1./(1.+abs(q.g-c.g)*12./(1.+c.g*.1));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`;
const DOWN = `varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float first;
vec3 S(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(40.)); if(first>.5){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-.95)/(l+.0001);c/=1.+l*.12;} return c;}
void main(){vec3 c=S(vec2(0.))*.25;c+=(S(vec2(1.,1.))+S(vec2(-1.,1.))+S(vec2(1.,-1.))+S(vec2(-1.,-1.)))*.125;c+=(S(vec2(2.,0.))+S(vec2(-2.,0.))+S(vec2(0.,2.))+S(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}`;
const UP = `varying vec2 v;uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*.85,1.);}`;
const RAY = `varying vec2 v;uniform sampler2D t,tD;uniform vec3 sun;uniform float asp;void main(){vec2 d=(sun.xy-v)/26.*.92;float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),k=1.;vec2 u=v+d*j;vec3 c=vec3(0.);for(int i=0;i<26;i++){float s=step(.99999,texture2D(tD,u).r);vec2 q=(u-sun.xy)*vec2(asp,1.);c+=min(texture2D(t,u).rgb,vec3(3.))*s*k*exp(-dot(q,q)*5.);k*=.965;u+=d;}gl_FragColor=vec4(c/26.*sun.z,1.);}`;
const FIN = `varying vec2 v;uniform sampler2D t,tA,tB,tR;uniform float ex,time,ao,night,warm;uniform vec2 px;
vec3 aces(vec3 c){c*=ex/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec3 c=texture2D(t,v).rgb; if(ao>.5){float a=texture2D(tA,v).r,l=dot(c,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(1.2,4.,l));c*=mix(vec3(a),vec3(1.),vec3(.0,.03,.08));}
 vec2 q=v-.5; c+=texture2D(tB,v).rgb*.16+texture2D(tR,v).rgb; c=aces(c); c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.299,.587,.114)); c=mix(c,c*c*(3.-2.*c),.22); c=mix(vec3(l),c,mix(1.04,.86,night));
 c+=mix(vec3(-.012,.0,.022),vec3(.022,.006,-.022),smoothstep(.12,.8,l))*(1.-night*.4);
 c*=1.-smoothstep(.12,.62,dot(q,q)*1.35)*.4; float n=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)*mix(.018,.03,night);
 gl_FragColor=vec4(c,1.);}`;
const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
const V2 = () => new THREE.Vector2();
export default {
  id: 'post', label: 'صیقل دادن نور',
  init(ctx) {
    const gl = ctx.renderer.getContext(); if (!ctx.renderer.extensions.has('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return;
    this.ctx = ctx; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.sz = V2(); this.w = 0; this.v = new THREE.Vector3(); this.cd = new THREE.Vector3();
    const black = (this.black = new THREE.DataTexture(new Uint8Array(4), 1, 1)); black.needsUpdate = true;
    this.m = { ao: mat(AO, { tD: null, P: null, I: null, px: V2(), R: 1.15 }), aob: mat(AOB, { t: null, px: V2() }), down: mat(DOWN, { t: null, px: V2(), first: 0 }), up: mat(UP, { t: null, b: null, px: V2() }), ray: mat(RAY, { t: null, tD: null, sun: new THREE.Vector3(), asp: 1 }), fin: mat(FIN, { t: null, tA: null, tB: null, tR: null, ex: 1, time: 0, ao: 0, night: 0, warm: 0, px: V2() }) };
    ctx.renderer.info.autoReset = false; ctx.services.post = this;
  },
  _free() { this.rt?.depthTexture?.dispose(); for (const r of [this.rt, this.a1, this.a2, this.ry, ...(this.d || []), ...(this.u || [])]) r?.dispose(); },
  _size(w, h, Q) {
    this._free(); this.w = w; this.h = h; this.k = Q.name; const H = { type: THREE.HalfFloatType, depthBuffer: false }, rt = (a, b, o = H) => new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), o);
    this.rt = rt(w, h, { type: THREE.HalfFloatType, samples: Q.msaa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.a1 = rt(w / 2, h / 2); this.a2 = rt(w / 2, h / 2); this.ry = rt(w / 4, h / 4); this.d = []; this.u = [];
    let a = w / 2, b = h / 2; for (let i = 0; i < 6 && b > 6; i++) { this.d.push(rt(a, b)); this.u.push(rt(a, b)); a /= 2; b /= 2; }
  },
  _pass(m, to) { this.q.material = m; const r = this.ctx.renderer; r.setRenderTarget(to); r.render(this.s, this.cam); },
  render(ctx) {
    const r = ctx.renderer, Q = ctx.quality, M = this.m, c = ctx.camera; r.info.reset(); r.getDrawingBufferSize(this.sz); if (this.sz.x !== this.w || this.sz.y !== this.h || Q.name !== this.k) this._size(this.sz.x, this.sz.y, Q);
    r.setRenderTarget(this.rt); r.render(ctx.scene, c); const D = this.rt.depthTexture, S = this.rt.texture, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const F = M.fin.uniforms;
    if (Q.ao) { const u = M.ao.uniforms; u.tD.value = D; u.P.value = c.projectionMatrix; u.I.value = c.projectionMatrixInverse; u.px.value.set(1 / this.w, 1 / this.h); this._pass(M.ao, this.a1); const b = M.aob.uniforms; b.t.value = this.a1.texture; b.px.value.set(2 / this.w, 2 / this.h); this._pass(M.aob, this.a2); }
    let src = S, w = this.w, h = this.h; this.d.forEach((t, i) => { const u = M.down.uniforms; u.t.value = src; u.px.value.set(1 / w, 1 / h); u.first.value = i ? 0 : 1; this._pass(M.down, t); src = t.texture; w = t.width; h = t.height; });
    for (let i = this.d.length - 2; i >= 0; i--) { const u = M.up.uniforms, p = this.d[i + 1]; u.t.value = src; u.b.value = this.d[i].texture; u.px.value.set(1 / p.width, 1 / p.height); this._pass(M.up, this.u[i]); src = this.u[i].texture; }
    // پرتوها فقط وقتی خورشید یا ماه جلوی دوربین است
    let ray = 0; const sd = ctx.state.sunDir; if (Q.rays && sd) { const f = c.getWorldDirection(this.cd).dot(sd); if (f > 0.1) { this.v.copy(sd).multiplyScalar(1000).add(c.position).project(c); ray = Math.min(1, (f - 0.1) * 2) * (0.62 - 0.5 * ctx.state.night) * (0.45 + 0.55 * (1 - Math.min(1, sd.y * 1.4))) * (ctx.state.indoorK ?? 1); const u = M.ray.uniforms; u.t.value = S; u.tD.value = D; u.asp.value = c.aspect; u.sun.value.set(this.v.x * 0.5 + 0.5, this.v.y * 0.5 + 0.5, ray); this._pass(M.ray, this.ry); } }
    F.t.value = S; F.tA.value = this.a2.texture; F.ao.value = Q.ao ? 1 : 0; F.tB.value = src; F.tR.value = ray > 0 ? this.ry.texture : this.black; F.ex.value = r.toneMappingExposure * (ctx.state.bright ?? 1); F.time.value = ctx.uniforms.uTime.value; F.night.value = ctx.state.night; this._pass(M.fin, null); r.shadowMap.autoUpdate = sh;
  },
  dispose(ctx) { this._free?.(); ctx.services.post = null; ctx.renderer.info.autoReset = true; },
};
