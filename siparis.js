// Baristaya tıklayınca sipariş: konuşur, kahveyi karton bardağa hazırlar, tezgaha uzatır. Bardağa tıklayınca oyuncu alır, elindekine tıkladıkça içer.
// Hesaplanmış ışığa girmez, ekrana yazı ya da düğme koymaz.
import * as THREE from 'three';
import { lit, zones } from './kit.js';
import { canvas, kalinHello } from './textures.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const BOY = 0.105, SURE = { iste: 1.7, soyle: 2.3, hazirla: 6.5, uzat: 2.6, al: 0.7 }, SIRA = ['iste', 'soyle', 'hazirla', 'uzat', 'hazir', 'al', 'elde'], YUDUM = 4;
const YER = V(-1.62, 1.104, 0.04), ELDE = V(0.135, -0.205, -0.36), AGIZ = V(0.0, -0.115, -0.165);
export function siparisKur({ scene, bar, isikla, I, barista }) {
  const g = new THREE.Group(), govde = [], mal = (o, u = {}) => { const m = new THREE.MeshStandardMaterial(o); m.userData = u; return lit(m, zones.salon); };
  const koy = (geo, m) => { govde.push(geo); isikla(geo, I, 0); const q = new THREE.Mesh(geo, m); g.add(q); return q; };
  const [c, k] = canvas(1024, 512); k.fillStyle = '#f5f1ea'; k.fillRect(0, 0, 1024, 512); const yazi = kalinHello().image; for (const x of [106, 618]) k.drawImage(yazi, x, 150, 300, 200); k.fillStyle = 'rgba(120,90,60,.10)'; k.fillRect(0, 496, 1024, 16);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const r = y => 0.0315 + 0.0135 * y / BOY; koy(new THREE.CylinderGeometry(r(BOY), r(0), BOY, 48, 1, true).translate(0, BOY / 2, 0), mal({ map: t, roughness: 0.62 })); koy(new THREE.CylinderGeometry(r(BOY) - 0.0008, r(0) - 0.0008, BOY, 40, 1, true).translate(0, BOY / 2, 0), mal({ color: '#efe9df', roughness: 0.7, side: THREE.BackSide }));
  koy(new THREE.CircleGeometry(r(0), 32).rotateX(Math.PI / 2).translate(0, 0.002, 0), mal({ color: '#e6dfd3', roughness: 0.8 })); koy(new THREE.TorusGeometry(r(BOY), 0.0017, 10, 56).rotateX(Math.PI / 2).translate(0, BOY, 0), mal({ color: '#f7f4ee', roughness: 0.5 }));
  /* sütlü kahvenin üstü: köpük kalp */
  const [c2, k2] = canvas(512, 512), d = k2.createRadialGradient(256, 256, 60, 256, 256, 256); d.addColorStop(0, '#b9783f'); d.addColorStop(0.8, '#99592a'); d.addColorStop(1, '#5e3114'); k2.fillStyle = d; k2.fillRect(0, 0, 512, 512); k2.filter = 'blur(2px)';
  for (const [s, a] of [[1, '#f3e3cb'], [0.70, '#c48f5a'], [0.58, '#f6e9d5']]) { k2.fillStyle = a; k2.save(); k2.translate(256, 268); k2.scale(s, s); k2.beginPath(); k2.moveTo(0, 150); k2.bezierCurveTo(-200, 20, -150, -150, 0, -72); k2.bezierCurveTo(150, -150, 200, 20, 0, 150); k2.fill(); k2.restore(); }
  const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace; const kahve = koy(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), mal({ map: t2, roughness: 0.35 })), doldur = f => { const y = 0.012 + (BOY - 0.022) * f; kahve.position.y = y; kahve.scale.setScalar(r(y) - 0.0006); kahve.visible = f > 0.02; };
  /* ince buhar */
  const buhar = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.16).translate(0, 0.08, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, g: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 u; uniform float t, g; float d(float w, float f){ float x = u.x - 0.5 + sin(u.y * 5.0 - t * 1.3 + f) * 0.13 * u.y + sin(u.y * 11.0 - t * 2.1 + f * 2.0) * 0.05 * u.y; return exp(-x * x / (w * (0.3 + u.y))); } void main(){ float a = (d(0.016, 0.0) * 0.6 + d(0.010, 2.4) * 0.5) * smoothstep(0.0, 0.12, u.y) * (1.0 - smoothstep(0.35, 1.0, u.y)); a *= smoothstep(0.0, 0.12, u.x) * smoothstep(1.0, 0.88, u.x); gl_FragColor = vec4(vec3(0.9), a * g); }' })); buhar.renderOrder = 5; g.add(buhar);
  g.visible = false; scene.add(g); g.traverse(o => { if (o.isMesh && o !== buhar) { o.castShadow = o.receiveShadow = true; } });
  const S = { hal: '', t: 0, kalan: 0, yud: 0, f: 1 }, el = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q = new THREE.Quaternion(), e = new THREE.Euler(); let oran = 1, zaman = 0;
  const gec = h => { S.hal = h; S.t = 0; if (h === 'hazirla') { S.kalan = YUDUM; S.f = 1; S.yud = 0; } const elde = h === 'al' || h === 'elde'; g.traverse(o => { o.layers.set(elde ? 1 : 0); if (o.isMesh && o !== buhar) o.castShadow = !elde; }); };   // elde: aynada havada bardak görünmesin
  const uzak = (ray, p) => { b.copy(p).sub(ray.origin); return b.dot(ray.direction) > 0 ? [ray.distanceToPoint(p), b.length()] : [9, 99]; };
  const neye = ray => {
    if (S.hal === 'elde') { a.copy(g.position).y += BOY / 2; if (uzak(ray, a)[0] < 0.07) return 'yudum'; }
    if (S.hal === 'hazir') { a.copy(YER).y += BOY / 2; const [d1, u] = uzak(ray, a); if (d1 < 0.09 && u < 2.6) return 'bardak'; }
    if (!S.hal) for (let y = 1.15; y < 1.85; y += 0.12) { const [d1, u] = uzak(ray, a.set(barista[0], y, barista[2])); if (d1 < 0.25 && u < 4.2) return 'barista'; } return null; };
  return { S, g, neye,
    tik(ray) { const n = neye(ray); if (n === 'barista') gec('iste'); else if (n === 'bardak') { gec('al'); S.bas = g.position.clone(); } else if (n === 'yudum' && S.yud <= 0) { S.yud = 1.7; } return !!n; },
    /* baristaya kimin konuştuğunu söyler; boşta null */
    soh(me) { const i = SIRA.indexOf(S.hal); if (i < 0 || i > 3) return null; const yon = Math.atan2(me.x - barista[0], me.z - barista[2]), uz = S.hal === 'uzat' ? yum(0, 0.9, S.t) * (1 - yum(1.5, 2.6, S.t)) : 0; return { kim: S.hal === 'soyle' || (S.hal === 'uzat' && S.t > 0.7 && S.t < 2) ? 'barista' : S.hal === 'hazirla' ? 'is' : 'oyuncu', yon, uz, karton: S.hal === 'hazirla' || S.hal === 'uzat', bos: S.hal === 'uzat' && S.t > 1.0 }; },
    adim(dt) {
      zaman += dt; if (!S.hal) return; S.t += dt; if (S.t > SURE[S.hal]) gec(SIRA[SIRA.indexOf(S.hal) + 1]);
      const h = S.hal; g.visible = SIRA.indexOf(h) > 1; if (!g.visible) return; buhar.material.uniforms.t.value = zaman; buhar.material.uniforms.g.value = (h === 'hazirla' ? 0 : h === 'elde' ? 0.13 * yum(0, 0.4, S.f) : 0.2); g.rotation.set(0, 0.9, 0);
      if (h === 'hazirla' || h === 'uzat') { bar.bardak(el, q); const w = h === 'uzat' ? yum(1.0, 1.75, S.t) : 0; if (h === 'uzat' && S.t < 1.0) S.son = el.clone(); const p = w ? S.son : el; g.position.lerpVectors(p, YER, w); if (w) g.position.y = p.y + (YER.y - p.y) * yum(0, 0.5, w); doldur(h === 'uzat' ? 1 : 0.15 + 0.85 * yum(0.5, 5.6, S.t)); }
      else if (h === 'hazir') { g.position.copy(YER); doldur(1); } },
    /* kameranın yeri belli olduktan sonra */
    kamera(cam, poz, hiz, dt) {
      if (!g.visible) return; buhar.rotation.set(0, Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z) - g.rotation.y, 0);
      if (S.hal !== 'al' && S.hal !== 'elde') return; let o = 1;
      if (S.yud > 0) { S.yud -= dt; const u = 1.7 - S.yud; o = 1 - yum(0, 0.55, u) * (1 - yum(1.15, 1.7, u)); if (u > 0.55 && u < 1.15) S.f = Math.max(0, S.f - dt / 0.6 / YUDUM); if (S.yud <= 0 && --S.kalan <= 0) S.bit = 0.001; }
      a.copy(AGIZ).lerp(ELDE, o); a.y += (Math.sin(zaman * 8.2) * 0.004 * Math.min(1, hiz / 2) + Math.sin(zaman * 1.3) * 0.0012) * o; if (S.bit) { S.bit += dt; a.y -= 0.35 * yum(0, 0.7, S.bit); if (S.bit > 0.7) { S.bit = 0; S.hal = ''; g.visible = false; return; } }
      a.applyQuaternion(cam.quaternion).add(cam.position); q.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(e.set(0.10 + 0.95 * (1 - o), -1.75, 0, 'XYZ')));
      if (S.hal === 'al') { const w = yum(0, SURE.al, S.t); g.position.lerpVectors(S.bas, a, w); g.quaternion.setFromEuler(e.set(0, 0.9, 0)).slerp(q, w); } else { g.position.copy(a); g.quaternion.copy(q); } doldur(S.f);
      if (Math.abs(poz / oran - 1) > 0.1) { oran = poz; for (const x of govde) isikla(x, I.map(u => u.map(v => v * oran)), 0); } } };   // dışarıda pozlama kısılınca bardak kararmasın
}
