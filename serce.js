// Serçeler: ağaç dallarına konar, başını çevirir, seker, bir süre sonra uçup başka dala geçer ya da gözden kaybolur. Yaklaşınca ürker.
import * as THREE from 'three';
import { ag, kap, isik, mat0 } from './kediler.js';
import { govdeM } from './kit.js';
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z), sn = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, R = (a, b) => a + Math.random() * (b - a);
/* metre, ön +z, ayak y=0. Boy 14 cm */
const GOVDE = [kap([0, 0.040, 0.012], [0, 0.036, -0.022], 0.0215, 0.0175, 0.012), kap([0, 0.036, -0.022], [0, 0.034, -0.046], 0.0165, 0.0075, 0.012), kap([0, 0.046, 0.018], [0, 0.058, 0.026], 0.0165, 0.0135, 0.010)];
const BAS = [kap([0, 0.004, 0], [0, 0.003, 0.004], 0.0142, 0.0130, 0.006)];
const boyaG = (c, x, y, z, n) => { c.set('#80593d'); const s = Math.sin(x * 620) * 0.5 + 0.5; c.lerp(C('#2f2018'), sn(0.45, 0.85, s) * sn(0.1, 0.6, n.y) * 0.85); c.lerp(C('#b9ada0'), sn(0.25, -0.25, n.y)); if (z > 0.020 && y > 0.036 && n.z > 0.35 && Math.abs(x) < 0.010) c.set('#1d1917'); };
const boyaB = (c, x, y, z, n) => { c.set('#7d766e'); const yan = Math.abs(x); c.lerp(C('#643e29'), sn(0.004, 0.009, yan) * sn(-0.002, 0.005, y) * sn(0.008, -0.002, z)); if (y < 0.003 && yan > 0.006) c.set('#d3ccc2'); if (z > 0.006 && y < 0.001 && yan < 0.008 || z > 0.010 && Math.abs(y - 0.004) < 0.003) c.set('#1d1917'); };
/* katlanmış kanat: gövdenin yanına yatık, koyu tüyler, açık kenarlar ve omuzda beyaz bant */
const KAPALI = s => [kap([s * 0.0150, 0.048, 0.012], [s * 0.0150, 0.042, -0.018], 0.0095, 0.0085, 0.006), kap([s * 0.0140, 0.041, -0.018], [s * 0.0060, 0.037, -0.060], 0.0080, 0.0022, 0.006)];
const boyaK = (c, x, y, z) => { c.set('#7a5136'); const u = sn(0.006, -0.010, z), q = Math.sin((y * 1.0 + z * 0.16) * 1500) * 0.5 + 0.5; c.lerp(C('#33271f'), u * 0.8); c.lerp(C('#b79c7e'), u * sn(0.72, 0.95, q) * 0.7); if (Math.abs(z - 0.004 + (y - 0.045) * 0.5) < 0.0022) c.set('#d9d0c2'); };
/* kanat: omuzdan (x=0) dışa açılan, uçları tek tek tüylü yelpaze */
function kanatGeo(s) {
  const p = [], c = [], q = [], renk = C('#6f4a30'), koyu = C('#2c211a'), uc = C('#c9b092'), k = new THREE.Color(), N = 13;
  for (let i = 0; i < N; i++) { const u = i / (N - 1), kx = 0.008 + 0.060 * u, kz = 0.006 - 0.004 * u, boy = 0.040 + 0.020 * Math.sin(u * 2.4), a = 0.10 + 1.05 * u * u, dx = Math.sin(a), dz = -Math.cos(a), w = 0.0052, o = p.length / 3;
    for (const [t, g] of [[0, 0.9], [0.55, 1], [0.92, 0.7], [1, 0.15]]) for (const e of [-1, 1]) { p.push(s * (kx + dx * boy * t + dz * w * g * e * -1), 0.0016 * Math.sin(t * 3) - t * 0.002 + i * 0.00012, kz + dz * boy * t + dx * w * g * e); k.copy(renk).lerp(koyu, 0.35 + 0.5 * t).lerp(uc, e > 0 ? 0.35 : 0); if (t > 0.05 && t < 0.6 && i < 8) k.lerp(uc, 0.18); c.push(k.r, k.g, k.b); }
    for (let j = 0; j < 3; j++) q.push(o + j * 2, o + j * 2 + 1, o + j * 2 + 2, o + j * 2 + 1, o + j * 2 + 3, o + j * 2 + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(q); const n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
}
/* konacak yerler: ağaç gövdelerinin dallarında, yukarı bakan ve aşağıdan görünecek yükseklikteki köşeler */
function dallar(meshes, ground) {
  const L = [], son = new Map(), AG = new Set(govdeM);
  for (const m of meshes) { if (!AG.has(m.userData.src)) continue; const p = m.geometry.attributes.position, n = m.geometry.attributes.normal;
    for (let i = 0; i < p.count; i++) { if (n.getY(i) < 0.80) continue; const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (x < -46 || x > 34 || z < 20 || z > 66) continue; const h = y - ground(x, z); if (h < 2.5 || h > 5.2) continue; const a = Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + Math.round(y * 2); if (son.has(a)) continue; son.set(a, 1); L.push(V(x, y - 0.004, z)); } }
  return L;
}
export function serceler(scene, meshes, ground, az) {
  const D = dallar(meshes, ground); if (D.length < 4) return Object.assign(() => {}, { K: [], D });
  const L = [[0.95, 1.0, 1.08], [0.045, 0.038, 0.028]], tuy = mat0({ vertexColors: true, roughness: 0.9, envMapIntensity: 0.4 }, {}), kan = mat0({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.4, side: THREE.DoubleSide }, {}), goz = mat0({ color: '#0b0908', roughness: 0.08, envMapIntensity: 1.6 }), gaga = mat0({ color: '#37302b', roughness: 0.45 }), ayak = mat0({ color: '#8d6450', roughness: 0.7 });
  const I = g => isik(g, ...L), gG = I(ag(GOVDE, boyaG, 0.0030)), gB = I(ag(BAS, boyaB, 0.0022)), gK = [-1, 1].map(s => I(kanatGeo(s))), gKap = [-1, 1].map(s => I(ag(KAPALI(s), boyaK, 0.0022))), gGoz = I(new THREE.SphereGeometry(0.0021, 12, 10)), gGa = I(new THREE.ConeGeometry(0.0036, 0.0105, 10).rotateX(Math.PI / 2)), gBac = I(new THREE.CylinderGeometry(0.0009, 0.0009, 0.020, 6)), gPar = I(new THREE.CylinderGeometry(0.0008, 0.0006, 0.010, 5).rotateX(Math.PI / 2).translate(0, 0, 0.004));
  const gKuy = (() => { const g = new THREE.BoxGeometry(0.013, 0.0022, 0.050, 4, 1, 4), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { const u = 0.5 - p.getZ(i) / 0.050; p.setX(i, p.getX(i) * (0.75 + 0.55 * u)); if (u > 0.95 && Math.abs(p.getX(i)) < 0.003) p.setZ(i, p.getZ(i) + 0.005); k.set('#4a3425').lerp(C('#8a6a4c'), Math.abs(p.getX(i)) > 0.005 ? 0.6 : 0); k.toArray(c, i * 3); } g.translate(0, 0, -0.025); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return I(g); })();
  const K = Array.from({ length: az ? 5 : 11 }, (_, i) => {
    const g = new THREE.Group(), govde = new THREE.Group(), bas = new THREE.Group(), kuy = new THREE.Mesh(gKuy, tuy), kn = gK.map((q, j) => { const m = new THREE.Mesh(q, kan); m.position.set((j ? 1 : -1) * 0.013, 0.050, 0.010); govde.add(m); return m; }), kp = gKap.map(q => { const m = new THREE.Mesh(q, tuy); govde.add(m); return m; }), bc = [];
    govde.add(new THREE.Mesh(gG, tuy)); bas.add(new THREE.Mesh(gB, tuy)); for (const s of [-1, 1]) { const e = new THREE.Mesh(gGoz, goz); e.position.set(s * 0.0118, 0.0062, 0.0085); bas.add(e); } const b = new THREE.Mesh(gGa, gaga); b.position.set(0, 0.0025, 0.0205); bas.add(b); bas.position.set(0, 0.069, 0.029); kuy.position.set(0, 0.036, -0.046); govde.add(bas, kuy);
    for (const s of [-1, 1]) { const f = new THREE.Group(), a = new THREE.Mesh(gBac, ayak); a.position.y = 0.010; f.add(a); for (const y of [-0.5, 0, 0.5, Math.PI]) { const t = new THREE.Mesh(gPar, ayak); t.rotation.y = y; f.add(t); } f.position.set(s * 0.008, 0, 0.002); g.add(f); bc.push(f); }
    g.add(govde); g.visible = false; scene.add(g); return { g, govde, bas, kuy, kn, kp, bc, hal: 'yok', t: i < (az ? 2 : 5) ? 0 : R(8, 50), yon: 0, faz: R(0, 9), by: 0, be: 0, bz: 0, bt: 0, sek: 0, ac: 0, ilk: i < (az ? 2 : 5) };
  });
  const dolu = p => K.some(k => k.yer && k.yer.distanceTo(p) < 0.22), sec = (me, yakin) => { let e = null, b = 1e9; for (let i = 0; i < 26; i++) { const p = D[Math.random() * D.length | 0]; if (dolu(p)) continue; const d = Math.hypot(p.x - me.x, p.z - me.z), s = d < 3.4 ? 99 : Math.abs(d - R(4, 15)) + (yakin ? p.distanceTo(yakin) * 0.5 : 0); if (s < b) { b = s; e = p; } } return e; }, a = V(0, 0, 0), T0 = { t: 0 };
  const uc = (k, p) => { k.hal = 'uc'; k.a = k.g.position.clone(); k.b = p; k.yer = p; k.s = Math.max(0.7, k.a.distanceTo(p) / 7.5); k.u = 0; k.yay = R(0.3, 0.9) + k.a.distanceTo(p) * 0.05; };
  return Object.assign((dt, me, gece, sakin) => {
    T0.t += dt; for (const k of K) {
      const g = k.g, t = T0.t + k.faz;
      if (k.hal === 'yok') { if (gece || (k.t -= dt) > 0) continue; const p = sec(me); if (!p) continue; if (k.ilk || sakin) { k.ilk = false; g.position.copy(p); k.yer = p; k.hal = 'kon'; k.t = R(6, 26); k.yon = R(0, 6.3); } else { const o = R(0, 6.3); g.position.set(p.x + Math.cos(o) * 26, p.y + R(7, 12), p.z + Math.sin(o) * 26); uc(k, p); } g.visible = true; continue; }
      const d = Math.hypot(me.x - g.position.x, me.y - g.position.y, me.z - g.position.z); g.visible = d < 48; 
      if (k.hal === 'kon') {
        if (!sakin && ((k.t -= dt) < 0 || (d < 1.9 && !gece))) { const kac = gece || Math.random() < 0.38, p = kac ? null : sec(me, g.position); if (p) uc(k, p); else { const o = R(0, 6.3); uc(k, V(g.position.x + Math.cos(o) * 30, g.position.y + R(8, 13), g.position.z + Math.sin(o) * 30)); k.gider = true; } continue; }
        k.ac += (0 - k.ac) * (1 - Math.exp(-dt * 14)); if ((k.bt -= dt) < 0) { k.bt = R(0.25, 1.7); k.hy = R(-1.35, 1.35); k.he = R(-0.35, 0.45); k.hz = R(-0.3, 0.3); if (Math.random() < 0.22) { k.sek = 1; k.dy = R(-1.1, 1.1); } if (Math.random() < 0.3) k.ks = 1; }
        const s = 1 - Math.exp(-dt * 26); k.by += ((k.hy || 0) - k.by) * s; k.be += ((k.he || 0) - k.be) * s; k.bz += ((k.hz || 0) - k.bz) * s; if (k.sek > 0) { k.sek = Math.max(0, k.sek - dt * 6.5); k.yon += (k.dy || 0) * dt * 6.5; } k.ks = Math.max(0, (k.ks || 0) - dt * 4);
        g.position.y = k.yer.y + 0.022 * Math.sin(k.sek * Math.PI); g.rotation.set(0, k.yon, 0); k.govde.rotation.x = -0.42 + 0.03 * Math.sin(t * 0.8); k.govde.position.y = 0.004; k.bas.rotation.set(0.42 + k.be, k.by, k.bz); k.kuy.rotation.x = 0.10 + 0.45 * Math.sin(k.ks * Math.PI); k.govde.scale.setScalar(1 + 0.012 * Math.sin(t * 9)); for (const b of k.bc) b.visible = true;
      } else {
        k.u += dt / k.s; const q = Math.min(1, k.u), e = k.gider ? q : q * q * (3 - 2 * q) * 0.6 + q * 0.4; a.copy(g.position); g.position.lerpVectors(k.a, k.b, e); g.position.y += Math.sin(e * Math.PI) * k.yay + Math.sin(t * 7) * 0.03 * Math.sin(q * Math.PI); a.subVectors(g.position, a);
        if (a.lengthSq() > 1e-9) { const y = Math.atan2(a.x, a.z), f = ((y - k.yon + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI; k.yon += f * (1 - Math.exp(-dt * 12)); } const kon = k.gider ? 0 : sn(0.85, 1, q); k.ac += (1 - k.ac) * (1 - Math.exp(-dt * 20)); g.rotation.set(0, k.yon, 0); k.govde.rotation.x = -0.10 - 0.65 * kon; k.bas.rotation.set(0.1 + 0.5 * kon, 0, 0); k.kuy.rotation.x = 0.25 * kon; k.govde.position.y = 0.004 * kon; for (const b of k.bc) b.visible = kon > 0.05;
        if (q >= 1) { if (k.gider) { k.gider = false; k.yer = null; k.hal = 'yok'; g.visible = false; k.t = R(12, 60); } else { k.hal = 'kon'; k.t = R(5, 28); } } }
      /* kanat: konunca gövdeye katlanır, uçarken hızlı çırpar, arada kapatıp süzülür */
      const cirp = Math.sin(t * 88) * (Math.sin(t * 5.3) > -0.55 || k.u > 0.7 ? 1 : 0.1), o = k.ac; for (const m of k.kp) m.visible = o < 0.35; k.kn.forEach((m, j) => { m.visible = o >= 0.35; const s = j ? 1 : -1; m.rotation.set(0.30 * (1 - o), s * (1.18 * (1 - o)), s * (cirp * 1.05 * o - (1 - o) * 0.95), 'YXZ'); m.scale.set(1 - 0.42 * (1 - o), 1, 1 + 0.10 * (1 - o)); });
    } }, { K, D });
}
