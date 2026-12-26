// Görüntü hattı: bulutlu gökyüzü, derinlikten köşe/temas gölgesi (AO), renk ayarı.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const kare = (uniforms, fragmentShader) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }));

/* ---- Gökyüzü: güneş yönüne bağlı gradyan, ince yüksek bulut ve öbek bulutlar. Bir kez çizilir, küp haritaya çevrilir ---- */
export function gokyuzu(renderer, gunes, gece, W = 2048) {
  const rt = new THREE.WebGLRenderTarget(W, W / 2, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });
  const q = kare({ S: { value: gunes.clone().normalize() }, gece: { value: gece ? 1 : 0 } }, `
    varying vec2 u; uniform vec3 S; uniform float gece;
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
    float fbm(vec2 p){ float a = 0.5, s = 0.0; mat2 R = mat2(0.8, 0.6, -0.6, 0.8); for (int i = 0; i < 7; i++) { s += a * n(p); p = R * p * 2.03 + 17.1; a *= 0.5; } return s; }
    void main(){
      float t = (u.x - 0.5) * 6.2831853, v = (u.y - 0.5) * 3.1415927; vec3 d = vec3(cos(t) * cos(v), sin(v), sin(t) * cos(v));
      float y = max(d.y, 0.0), m = max(dot(d, S), 0.0);
      vec3 c;
      if (gece > 0.5) {
        c = mix(vec3(0.075, 0.07, 0.085), vec3(0.006, 0.011, 0.034), pow(clamp(y * 1.7, 0.0, 1.0), 0.55)); c += vec3(0.10, 0.055, 0.022) * exp(-y * 9.0);
        vec2 g = u * vec2(1400.0, 700.0); float r = h(floor(g)); c += step(0.9975, r) * smoothstep(0.30, 0.05, length(fract(g) - 0.5)) * (0.05 + 0.55 * pow(h(floor(g) + 3.0), 4.0)) * smoothstep(0.08, 0.35, y);
        float b = smoothstep(0.52, 0.8, fbm(d.xz / (y + 0.16) * 0.75 + 4.0)); c = mix(c, vec3(0.040, 0.037, 0.046), b * 0.6 * smoothstep(0.02, 0.2, y));
      } else {
        c = mix(vec3(0.60, 0.73, 0.86), vec3(0.085, 0.235, 0.60), 1.0 - exp(-y * 2.5)); c = mix(c, vec3(0.80, 0.82, 0.82), exp(-y * 8.0) * 0.75);
        c += vec3(1.0, 0.86, 0.66) * (0.16 * pow(m, 6.0) + 0.55 * pow(m, 60.0) + 9.0 * smoothstep(0.9994, 0.9998, m));
        vec2 p = d.xz / (y + 0.13); float ince = fbm(p * vec2(0.5, 1.7) + 9.0) * fbm(p * 2.2 + 3.0); c = mix(c, vec3(0.95, 0.97, 1.0), smoothstep(0.23, 0.55, ince) * 0.5 * smoothstep(0.03, 0.3, y));
        vec2 e = p * 0.72 + vec2(2.7, 5.1); float k = fbm(e), a = smoothstep(0.545, 0.70, k) * smoothstep(0.015, 0.14, y);
        float g = clamp(0.5 + (k - fbm(e + normalize(S.xz) * 0.10)) * 4.2, 0.0, 1.0);          // güneşe bakan kenar aydınlık, altı gri
        vec3 b = mix(vec3(0.50, 0.56, 0.65), vec3(1.22, 1.17, 1.10), g); b += vec3(1.0, 0.9, 0.75) * pow(m, 10.0) * 0.45 * (1.0 - a);
        c = mix(c, mix(b, vec3(0.78, 0.82, 0.86), exp(-y * 6.0) * 0.6), a * 0.94);
      }
      if (d.y < 0.0) c = mix(c, gece > 0.5 ? vec3(0.02) : vec3(0.42, 0.40, 0.37), smoothstep(0.0, -0.06, d.y));
      gl_FragColor = vec4(c, 1.0);
    }`);
  renderer.setRenderTarget(rt); q.render(renderer); renderer.setRenderTarget(null);
  const kup = new THREE.WebGLCubeRenderTarget(location.search.includes('kalite=foto') ? W / 2 : Math.min(W / 2, 1024), { type: THREE.HalfFloatType, generateMipmaps: false }); rt.texture.mapping = THREE.EquirectangularReflectionMapping; kup.fromEquirectangularTexture(renderer, rt.texture);
  rt.dispose(); q.material.dispose(); q.dispose(); return kup.texture;
}

/* ---- Sahneyi derinliğiyle çizer, derinlikten köşe ve temas gölgesi çıkarır ----
   Büyük ölçekli gölgeler zaten hesaplanmış ışıkta var; bu yalnız ışığın köşe sıklığından küçük kalan temasları tamamlar. */
export class SahnePass extends Pass {
  constructor(scene, camera, { ornek = 4, adim = 14 } = {}) {
    super(); Object.assign(this, { scene, camera, ao: true });
    this.rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: ornek }); this.rt.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
    const yarim = () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false }); this.a = yarim(); this.b = yarim();
    const D = { value: this.rt.depthTexture }, P = { value: new THREE.Vector4() }, px = { value: new THREE.Vector2() }, NF = { value: new THREE.Vector2() };
    this.P = P; this.px = px; this.NF = NF;
    const ORTAK = `varying vec2 u; uniform sampler2D D; uniform vec4 P; uniform vec2 px, NF;
      float zi(vec2 q){ float d = texture2D(D, q).x; return NF.x * NF.y / (NF.y - d * (NF.y - NF.x)); }
      vec3 yer(vec2 q){ q = (floor(q / px + 0.01) + 0.5) * px; float z = zi(q); return vec3((q * 2.0 - 1.0) * P.xy * z, -z); }`;
    this.hesap = kare({ D, P, px, NF }, ORTAK + `
      float ign(vec2 p){ p = floor(p); return fract(dot(p, vec2(0.754877669, 0.569840296))); }
      void main(){
        vec3 p = yer(u); float z = -p.z; if (z > 60.0) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; }
        vec3 l = p - yer(u - vec2(px.x, 0.0)), r = yer(u + vec2(px.x, 0.0)) - p, b = p - yer(u - vec2(0.0, px.y)), t = yer(u + vec2(0.0, px.y)) - p;
        vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
        float R = 0.42 + z * 0.012, s = min(R / (z * P.y) * 0.5, 0.22), w0 = ign(gl_FragCoord.xy) * 6.2831853, o = 0.0;
        for (int i = 0; i < ${adim}; i++) { float k = (float(i) + fract(w0 * 1.37 + 0.31)) / ${adim}.0, f = w0 + float(i) * 2.3999632; vec2 q = u + vec2(cos(f) * P.y / P.x, sin(f)) * s * k * sqrt(k) ; if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) continue;
          vec3 v = yer(q) - p; float dd = dot(v, v), e = max(0.0, dot(v, n) - 0.006 - z * 0.0016) / (sqrt(dd) + 1e-4); o += e * max(0.0, 1.0 - dd / (R * R)); }
        o = clamp(1.0 - o * 2.6 / ${adim}.0, 0.0, 1.0); gl_FragColor = vec4(mix(o, 1.0, smoothstep(28.0, 60.0, z)), z, 0.0, 1.0);
      }`);
    this.yay = kare({ A: { value: null }, y: { value: new THREE.Vector2() } }, `varying vec2 u; uniform sampler2D A; uniform vec2 y;
      void main(){ vec2 c = texture2D(A, u).xy; float s = c.x * 0.2, w = 0.2; for (int i = 1; i <= 4; i++) for (int k = -1; k <= 1; k += 2) { vec2 q = texture2D(A, u + y * float(i * k)).xy; float g = exp(-float(i * i) * 0.1) * 0.2 * max(0.0, 1.0 - abs(q.y - c.y) / (0.04 + c.y * 0.02)); s += q.x * g; w += g; } gl_FragColor = vec4(s / w, c.y, 0.0, 1.0); }`);
    this.birles = kare({ R: { value: null }, A: { value: null }, D, P, px, NF, guc: { value: 1 } }, ORTAK + `uniform sampler2D R, A; uniform float guc;
      void main(){ vec4 c = texture2D(R, u); float z = zi(u), a = 0.0, w = 0.0; for (int i = 0; i < 4; i++) { vec2 q = texture2D(A, u + (vec2(float(i / 2), mod(float(i), 2.0)) * 2.0 - 1.0) * px * 0.75).xy; float g = 1.0 / (0.02 + abs(q.y - z)); a += q.x * g; w += g; }
        if (guc < 0.5) { gl_FragColor = c; return; }
        a = pow(max(a / w, 0.0), 1.35); float l = dot(c.rgb, vec3(0.3, 0.6, 0.1)); a = mix(a, 1.0, smoothstep(0.55, 1.6, l) * 0.85);       // ışığın kendisi ve güneş vuran yer kararmasın
        gl_FragColor = vec4(c.rgb * mix(vec3(a), vec3(1.0), (1.0 - a) * a * c.rgb / (l + 0.02) * 0.45), c.a); }`);
  }
  setSize(w, h) { this.rt.setSize(w, h); const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); this.a.setSize(a, b); this.b.setSize(a, b); this.px.value.set(1 / w, 1 / h); this.yb = [1 / a, 1 / b]; }
  render(renderer, yaz) {
    const c = this.camera; renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, c);
    const e = c.projectionMatrixInverse.elements; this.P.value.set(e[0], e[5], 0, 0); this.NF.value.set(c.near, c.far);
    const B = this.birles.material.uniforms, Y = this.yay.material.uniforms; B.R.value = this.rt.texture; B.guc.value = this.ao ? 1 : 0;
    if (this.ao) {
      renderer.setRenderTarget(this.a); this.hesap.render(renderer);
      Y.A.value = this.a.texture; Y.y.value.set(this.yb[0], 0); renderer.setRenderTarget(this.b); this.yay.render(renderer);
      Y.A.value = this.b.texture; Y.y.value.set(0, this.yb[1]); renderer.setRenderTarget(this.a); this.yay.render(renderer);
    }
    B.A.value = this.a.texture; renderer.setRenderTarget(this.renderToScreen ? null : yaz); this.birles.render(renderer);
  }
  dispose() { this.rt.depthTexture.dispose(); for (const r of [this.rt, this.a, this.b]) r.dispose(); for (const q of [this.hesap, this.yay, this.birles]) { q.material.dispose(); q.dispose(); } }
}

/* Fotoğraf makinesi: hafif kontrast, çok ince gren, belli belirsiz kenar kararması */
export const film = { uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: VS, fragmentShader: `uniform sampler2D tDiffuse; uniform float t; varying vec2 u;
  float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main(){ vec3 c = texture2D(tDiffuse, u).rgb; vec2 d = u - 0.5; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), s = (mx - mn) / (mx + 0.02);
    float tur = smoothstep(0.02, 0.10, c.r - c.g) * smoothstep(0.02, 0.10, c.g - c.b) * smoothstep(0.24, 0.36, c.g / (c.r + 0.001));      // kafenin turuncusu ve ten tanınır kalsın
    c = mix(vec3(l), c, mix(mix(1.07, 0.76, smoothstep(0.35, 0.90, s)), 0.99, tur)); c = clamp(c, 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), 0.40);
    c = mix(c, 1.0 - exp(-(c - 0.72) / 0.23) * 0.23 - 0.05, step(0.72, c)); l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c += vec3(0.012, 0.004, -0.010) * smoothstep(0.35, 0.9, l) + vec3(-0.004, 0.0015, 0.007) * smoothstep(0.35, 0.0, l) * smoothstep(0.0, 0.05, l) + 0.006 * (1.0 - l);      // parlak yer yumuşak söner; ışık ılık, gölge serin
    c *= 1.0 - dot(d, d) * 0.16; c += (h(gl_FragCoord.xy + t) - 0.5) * 0.011 * (1.0 - l * 0.6); gl_FragColor = vec4(c, 1.0); }` };


/* Yalnız ?kalite=foto: alan derinliği (bakılan yere kendi odaklanır) ve kamera dönerken hafif hareket bulanıklığı */
export class MercekPass extends Pass {
  constructor(sahne, camera) {
    super(); this.sahne = sahne; this.camera = camera; this.ilk = true; const t = () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); this.f = [t(), t()];
    const O = 'varying vec2 u; uniform sampler2D D; uniform vec2 NF; float zi(vec2 q){ float d = texture2D(D, q).x; return NF.x * NF.y / (NF.y - d * (NF.y - NF.x)); }';
    this.odak = kare({ D: { value: null }, E: { value: null }, NF: { value: new THREE.Vector2() }, k: { value: 1 } }, O + 'uniform sampler2D E; uniform float k; void main(){ float z = zi(vec2(0.5)); for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; z = min(z, zi(vec2(0.5) + vec2(cos(a), sin(a)) * 0.02)); } float e = texture2D(E, vec2(0.5)).x; gl_FragColor = vec4(1.0 / mix(1.0 / max(e, 0.1), 1.0 / clamp(z, 0.35, 80.0), k), 0.0, 0.0, 1.0); }');
    this.son = kare({ R: { value: null }, D: { value: null }, F: { value: null }, NF: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() }, ters: { value: new THREE.Matrix4() }, onceki: { value: new THREE.Matrix4() } }, O + `uniform sampler2D R, F; uniform vec2 px; uniform mat4 ters, onceki;
      float coc(float z, float f){ return clamp((1.0 / f - 1.0 / z) * 9.0, -9.0, 5.5); }      // 1080 satırda piksel yarıçapı
      void main(){ float f = texture2D(F, vec2(0.5)).x, z0 = zi(u), c0 = abs(coc(z0, f)), k = 1.0 / (1080.0 * px.y); vec4 w4 = ters * vec4(u * 2.0 - 1.0, texture2D(D, u).x * 2.0 - 1.0, 1.0); w4 /= w4.w; vec4 q4 = onceki * w4; vec2 hz = (u - (q4.xy / q4.w * 0.5 + 0.5)) * 0.42; float hl = length(hz); hz *= min(1.0, 0.018 / max(hl, 1e-5)) * step(0.0, q4.w);
        float ig = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec3 t = texture2D(R, u).rgb; float w = 1.0; t = min(t, vec3(6.0));
        for (int i = 0; i < 40; i++) { float m = (float(i) + 0.5) / 40.0, a = float(i) * 2.3999632 + ig * 6.2831853, r = sqrt(m) * 9.0; vec2 q = u + vec2(cos(a), sin(a)) * r * k * px + hz * (fract(float(i) * 0.618 + ig) - 0.5); float zs = zi(q), cs = abs(coc(zs, f)); if (zs > z0 + 0.15) cs = min(cs, c0 * 1.2); float g = smoothstep(r - 1.2, r + 0.6, cs); t += min(texture2D(R, q).rgb, vec3(6.0)) * g; w += g; }
        vec3 s = t / w; if (hl > 0.0008) { vec3 b = s; for (int i = 1; i < 10; i++) b += min(texture2D(R, u + hz * ((float(i) + ig) / 10.0 - 0.5)).rgb, vec3(6.0)); s = b / 10.0; } gl_FragColor = vec4(s, 1.0); }`);
    this.vp = new THREE.Matrix4();
  }
  setSize(w, h) { this.son.material.uniforms.px.value.set(1 / w, 1 / h); }
  render(renderer, yaz, oku) {
    const c = this.camera, A = this.odak.material.uniforms, B = this.son.material.uniforms, D = this.sahne.rt.depthTexture; A.D.value = B.D.value = D; A.NF.value.set(c.near, c.far); B.NF.value.set(c.near, c.far);
    A.E.value = this.f[1].texture; A.k.value = this.ilk ? 1 : 0.10; renderer.setRenderTarget(this.f[0]); this.odak.render(renderer); this.f.reverse(); B.F.value = this.f[1].texture;
    const vp = this.vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); B.ters.value.copy(vp).invert(); if (this.ilk) B.onceki.value.copy(vp); B.R.value = oku.texture; renderer.setRenderTarget(this.renderToScreen ? null : yaz); this.son.render(renderer); B.onceki.value.copy(vp); this.ilk = false;
  }
}
