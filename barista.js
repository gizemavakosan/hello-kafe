// Barista: tezgahtaki hareketsiz ağ, ışık yerleştirildikten sonra kemiklere bağlanır; karşısındaki müşteriyle konuşur.
// Köşe sayısına ve sırasına dokunmaz, hesaplanmış ışığı bozmaz.
import * as THREE from 'three';
import { mat, lit, zones } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), kis = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* kemikler, kişinin kendi uzayında: 0 kalça, 1 göğüs, 2 baş, 3-4 sağ kol, 5-6 sol kol, 7 çene, 8-9 gözler, 10 dökülen süt */
const E = [V(0, 1.05, 0.03), V(0, 1.22, 0.05), V(0.02, 1.625, 0.11), V(-0.19, 1.56, 0.07), V(-0.335, 1.30, 0.09), V(0.21, 1.56, 0.07), V(0.335, 1.30, 0.09), V(0.02, 1.69, 0.18), V(-0.012, 1.733, 0.292), V(0.049, 1.733, 0.292), V(0.05, 1.29, 0.39)], ANA = [-1, 0, 1, 1, 3, 1, 5, 2, 2, 2, 6];
export function baristaKur(scene, meshes, P, kas, yer) {
  if (!P) return null;
  const K = new THREE.Matrix4().makeRotationY(yer[3]).setPosition(yer[0], yer[1], yer[2]), T = K.clone().invert(), g = new THREE.Group();
  /* gözlerin gerçek yeri */
  { const G = P.parts.find(p => p.name === 'goz').geo.attributes.position, s = [[9, 9, 9, -9, -9, -9], [9, 9, 9, -9, -9, -9]]; for (let i = 0; i < G.count; i++) { const q = s[+(G.getX(i) > 0.018)]; for (let c = 0; c < 3; c++) { const v = G.array[i * 3 + c]; q[c] = Math.min(q[c], v); q[c + 3] = Math.max(q[c + 3], v); } } for (const k of [0, 1]) { const q = s[k]; E[8 + k].set((q[0] + q[3]) / 2, (q[1] + q[4]) / 2, (q[2] + q[5]) / 2); } }
  const fincan = [], kem = E.map((e, i) => { const b = new THREE.Bone(); b.position.copy(e); if (ANA[i] >= 0) b.position.sub(E[ANA[i]]); return b; }); kem.forEach((b, i) => ANA[i] >= 0 ? kem[ANA[i]].add(b) : g.add(b)); g.applyMatrix4(K); g.updateMatrixWorld(true); scene.add(g);
  const sk = new THREE.Skeleton(kem), agiz = V(0.02, 1.673, 0.31);
  /* köşe ağırlıkları: [kemik, ağırlık] listesi */
  const agirlik = (ad, x, y, z) => {
    if (ad === 'goz') return [[x > 0.018 ? 9 : 8, 1]]; if (ad === 'sac' || ad === 'tel' || ad === 'kas') return [[2, 1]];
    if (ad === 'ayakkabi' || ad === 'kot') return [[1, kis(1.02, 1.22, y)], [0, 1 - kis(1.02, 1.22, y)]];
    const bas = ad === 'ten' || ad === 'taki' ? kis(1.575, 1.675, y + (z - 0.12) * 0.32) * (Math.abs(x - 0.02) < 0.125 ? 1 : 0) : ad === 'kazak' ? 0.35 * kis(1.60, 1.70, y) : 0;
    const s = x < 0 ? -1 : 1, sol = s > 0, ust = sol ? 5 : 3, el = z > 0.24 && y < 1.5 && ad === 'ten', kolT = ad === 'ten' ? (y < 1.545 && (Math.abs(x) > 0.17 || el) ? 1 : 0) : ad === 'kazak' ? kis(0.155, 0.255, Math.abs(x) + (1.60 - y) * 0.06) * kis(1.10, 1.24, y) : 0;
    if (kolT > 0) { const A = E[ust], B = E[ust + 1], on = el ? 1 : kis(0.02, 0.13, (V(x, y, z).sub(B)).dot(V(-s * 0.55, 0.05, 0.83))); const kapi = sol ? (ad === 'ten' && el && x < 0.005 ? 3 : 5) : (ad === 'ten' && el && x > -0.03 ? (y < 1.29 ? 5 : 3) : 3); return [[kapi + 1, on * kolT], [kapi, (1 - on) * kolT], [1, 1 - kolT]]; }
    if (bas > 0) { const c = ad === 'ten' ? kis(agiz.y + 0.0015, agiz.y - 0.004, y) * kis(0.235, 0.285, z) * kis(0.055, 0.030, Math.abs(x - agiz.x)) * kis(1.612, 1.632, y) : 0; return [[7, bas * c], [2, bas * (1 - c)], [1, 1 - bas]]; }
    const q = kis(0.98, 1.24, y); return [[1, q], [0, 1 - q]]; };
  const bagla = (mesh, ad) => {
    const p = mesh.geometry.attributes.position, n = p.count, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), v = V(0, 0, 0);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(T); (typeof ad === 'function' ? ad(v.x, v.y, v.z) : agirlik(ad, v.x, v.y, v.z)).filter(a => a[1] > 0.001).slice(0, 4).forEach(([b, w], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = w; }); }
    mesh.geometry.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); mesh.geometry.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(mesh.geometry, mesh.material); m.normalizeSkinWeights(); m.frustumCulled = false; m.name = mesh.name; m.userData = mesh.userData; m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder; m.bind(sk, new THREE.Matrix4()); m.matrixAutoUpdate = false; scene.remove(mesh); scene.add(m); return m; };
  for (const { name, mat: pm } of P.parts) { const i = meshes.findIndex(m => m.userData.src === pm); if (i >= 0 && !meshes[i].isSkinnedMesh) meshes[i] = bagla(meshes[i], name); }
  if (kas) bagla(kas, 'kas');
  /* sürahi, fincan ve süt ortak ağların içinde: üçgenlerini ayırıp ele bağla, eski yerlerini boşalt */
  const c = P.poz.cup, s = P.poz.pitcher, nesne = (x, y, z) => { const d = Math.hypot(x - c[0], z - c[2]); if (d < 0.0475 && y > c[1] - 0.04 && y < c[1] + 0.034) return 6; if (Math.hypot(x - s[0], y - s[1], z - s[2]) < 0.105 && y > s[1] - 0.075) return 4; return -1; };
  for (const m of [...meshes]) {
    if (m.isSkinnedMesh || m.name !== 'salon') continue; const sut = m.userData.src === mat.cream, p = m.geometry.attributes.position, X = m.geometry.index?.array, K3 = X ? t => X[t] : t => t, n = X ? X.length : p.count, A = p.array, sec = [], v = V(0, 0, 0), merkez = V(0.02, 1.3, 0.39).applyMatrix4(K);
    for (let i = 0; i < n; i += 3) { const a = K3(i) * 3; if (Math.abs(A[a] - merkez.x) > 0.3 || Math.abs(A[a + 1] - merkez.y) > 0.3 || Math.abs(A[a + 2] - merkez.z) > 0.3) continue; let k = 9; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(p, K3(i + j)).applyMatrix4(T); k = Math.min(k, sut ? (Math.hypot(v.x - c[0], v.y - c[1] - 0.05, v.z - c[2]) < 0.16 ? 6 : -1) : nesne(v.x, v.y, v.z)); } if (k > 0) sec.push([i, k]); }
    if (!sec.length) continue; const q = new THREE.BufferGeometry(); for (const [ad, a] of Object.entries(m.geometry.attributes)) { const w = a.itemSize, B = new a.array.constructor(sec.length * 3 * w); sec.forEach(([i], j) => { for (let e = 0; e < 3; e++) { const s = K3(i + e) * w; B.set(a.array.subarray(s, s + w), (j * 3 + e) * w); } }); q.setAttribute(ad, new THREE.BufferAttribute(B, w, a.normalized)); }
    if (X) for (const [i] of sec) X[i + 1] = X[i + 2] = X[i]; else for (const [i] of sec) for (let j = 3; j < 9; j++) A[i * 3 + j] = A[i * 3 + j % 3]; (X ? m.geometry.index : p).needsUpdate = true;
    const y = new THREE.Mesh(q, m.material); y.userData = {}; y.castShadow = m.castShadow; y.receiveShadow = m.receiveShadow; const bg = bagla(y, (x, yy, z) => sut && yy > c[1] + 0.0145 ? [[10, 1]] : [[nesne(x, yy, z) === 6 ? 6 : 4, 1]]); bg.userData = { sut }; if (sec.every(([, k]) => k === 6) || sut) fincan.push(bg); }
  /* yaka kartı: önlüğün göğsünde, gövdeyle birlikte oynar; ışığını altındaki kumaştan alır */
  { const X = 0.058, Y = 1.412, v = V(0, 0, 0), yuz = (x, y) => { let z = -9, m0 = null, i0 = 0; for (const { mat: pm } of P.parts) { const m = meshes.find(q => q.userData.src === pm); if (!m) continue; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(T); if (v.z > z && v.z < 0.24 && Math.hypot(v.x - x, v.y - y) < 0.014) { z = v.z; m0 = m; i0 = i; } } } return { z, m: m0, i: i0 }; };
    const o = yuz(X, Y), a = yuz(X + 0.03, Y), b = yuz(X - 0.03, Y), u = yuz(X, Y + 0.02), d = yuz(X, Y - 0.02);
    if (o.m) { const c = document.createElement('canvas'); c.width = 768; c.height = 288; const g2 = c.getContext('2d'); g2.fillStyle = '#f6f3ec'; g2.fillRect(0, 0, 768, 288); g2.fillStyle = '#c8522c'; g2.fillRect(0, 0, 768, 30); g2.fillStyle = '#1d1b19'; g2.font = '700 176px "Helvetica Neue", Arial, sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('Doğuş', 384, 166);
      const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; t2.anisotropy = 16; const mal = q => { const m = new THREE.MeshStandardMaterial(q); m.userData = {}; return lit(m, zones.salon); }, K2 = new THREE.Group();
      const koy = (geo, m) => { const n = geo.attributes.position.count; for (const ad of ['bLamp', 'bDay']) { const s = o.m.geometry.attributes[ad]; if (!s) continue; const B = new s.array.constructor(n * 4); for (let i = 0; i < n; i++) B.set(s.array.subarray(o.i * 4, o.i * 4 + 4), i * 4); geo.setAttribute(ad, new THREE.BufferAttribute(B, 4, true)); } K2.add(new THREE.Mesh(geo, m)); };
      koy(new THREE.BoxGeometry(0.078, 0.031, 0.003), mal({ color: '#b9bcc0', roughness: 0.3, metalness: 0.8 })); koy(new THREE.PlaneGeometry(0.074, 0.0275).translate(0, 0, 0.0017), mal({ map: t2, roughness: 0.35 }));
      K2.position.set(X, Y, Math.max(o.z, (a.z + b.z) / 2, (u.z + d.z) / 2) + 0.004).sub(E[1]); K2.rotation.set(a.z > -1 && u.z > -1 && d.z > -1 ? -Math.atan2(u.z - d.z, 0.04) * -1 : 0, a.z > -1 && b.z > -1 ? -Math.atan2(a.z - b.z, 0.06) : 0, 0); kem[1].add(K2); } }
  const D = kem.map(b => b.quaternion), e = new THREE.Euler(), q = (i, x, y, z) => D[i].setFromEuler(e.set(x, y, z)); let t = 0;
  const S = { ko: 0, el: 0, bak: 0, egim: 0, yon: 0, goz: 0, cene: 0, uz: 0 }, yak = (k, h, dt, v) => S[k] += (h - S[k]) * (1 - Math.exp(-dt * v));
  const tut = V(c[0], c[1] - 0.082, c[2]).sub(E[6]);
  return { kem, fincan, bardak(p, d) { g.updateMatrixWorld(true); kem[6].localToWorld(p.copy(tut)); }, yuru(dt, soh, me) {   // bardak: elde tutulan karton bardağın dibi
    for (const f of fincan) f.visible = !soh.karton || (!soh.bos && f.userData.sut);
    t += dt; const D2 = Math.hypot(me.x - yer[0], me.z - yer[2]); if (D2 > 16 || me.z > 12) return;
    /* soh: { kim: konuşan, faz: cümlenin gidişi }. Barista konuşurken müşteriye bakar, dinlerken arada fincana döner */
    const ben = soh.kim === 'barista', iste = soh.kim === 'is' ? 0 : soh.kim === 'oyuncu' ? 1 : !ben && Math.sin(t * 0.55) < -0.55 && soh.kim !== 'esmer' ? 0 : 1, uz = S.uz = soh.uz || 0;
    yak('ko', ben ? 1 : 0, dt, 4); yak('bak', iste, dt, 3.6); const hd = Math.max(-1.15, Math.min(1.15, (soh.yon ?? Math.atan2(2.0, soh.kim === 'esmer' ? 0.82 : 0.34)) - yer[3])); yak('yon', S.bak * hd, dt, 3.2);
    const vur = Math.max(0, Math.sin(t * 2.3)) * (0.5 + 0.5 * Math.sin(t * 0.9 + 1)), nef = Math.sin(t * 1.4) * 0.006, onay = ben ? 0 : kis(0.55, 0.95, Math.sin(t * 0.8 + 0.6)) * Math.sin(t * 6.5) * 0.045; yak('el', ben ? 0.35 + 0.65 * vur : 0, dt, 5);
    q(0, 0, Math.sin(t * 0.4) * 0.02, Math.sin(t * 0.47) * 0.007); q(1, 0.01 + nef + S.ko * 0.03 + 0.26 * uz, S.yon * 0.24 + Math.sin(t * 0.7) * 0.015, Math.sin(t * 0.53) * 0.010);
    q(2, -0.16 * uz - 0.30 * S.bak + onay + S.ko * Math.sin(t * 3.1) * 0.028 + 0.03 * Math.sin(t * 0.61), S.yon * 0.72 + Math.sin(t * 0.83) * 0.04, Math.sin(t * 0.71 + 1) * 0.035 + S.ko * Math.sin(t * 1.7) * 0.03);
    for (const i of [8, 9]) q(i, -0.16 * S.bak + 0.02 * Math.sin(t * 1.9), S.yon * 0.10 + 0.05 * Math.sin(Math.floor(t * 1.3) * 7.7), 0);
    q(3, -0.05 * S.el, -0.05 * S.el, -0.13 * S.el); q(4, -0.10 * S.el + 0.015 * Math.sin(t * 1.1), -0.30 * S.el, 0); q(5, 0.02 * S.el - 0.42 * uz, 0.03 * S.el, 0.05 * S.el); q(6, 0.012 * Math.sin(t * 0.9) + 0.30 * uz, 0.05 * S.el, 0);
    const h = ben ? Math.max(0, Math.sin(t * 11.3) * 0.6 + Math.sin(t * 7.1 + 1) * 0.5) * (Math.sin(t * 1.55) > -0.75 ? 1 : 0) : 0; yak('cene', h, dt, 22); q(7, 0.075 * S.cene, 0, 0);
    const dok = (soh.uz === undefined || soh.kim === 'is' ? 1 : 0) * kis(0.10, 0.02, S.el) * kis(0.25, 0.05, Math.abs(S.ko)); kem[10].scale.setScalar(dok > 0.5 ? 1 : 0.0001);
  } };
}
