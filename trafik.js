// Akan trafik: iki yönde ikişer şerit, trafik ışığına uyan araçlar. Hesaplanmış ışığa girmez, burada değişiklik yeniden hesap istemez.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lit, zones, ayri, mat, box, at, cyl } from './kit.js';
import { oto } from './arac.js';
import { kamyonet, KAPI } from './sokak.js';
import { otobus, kanat, ic, camlar, teker, TEKER } from './otobus.js';
import { ornekle, rgbe } from './insanlar.js';
import { yuk } from './arazi.js';
const RY = -1.15, UZ = 336, YARI = UZ / 2;
/* ışık düzeni: yeşil, sarı, kırmızı, kırmızı+sarı. Yaya yeşili araçlara kırmızı yandıktan sonra başlar, dönmeden biter */
const SURE = [17, 3, 20, 2], TOP = SURE.reduce((a, b) => a + b);
export const isik = { t: SURE[0] + SURE[1] + 1.2, hal: 2, yaya: true, kalan: 0, mat: null };
/* otobüs: kapılar açıkken yolcular (insanlar.js) biner; binen: o anda binmekte olan ya da binecek kişi sayısı */
export const DURAK = { acik: false, binen: 0, x: -20.7, kapiX: -20.7 + KAPI[0] };
const KAPA = 5.5, DUR_U = 13.5, MOLA = [95, 125];                           // MOLA: otobüsün yolun ucunda, görünmeden beklediği süre
export const GECIT = [-11.5, -8.1];
const basit = c => { const m = new THREE.MeshBasicMaterial({ color: c }); m.userData = { noShadow: true, base: m.color.clone(), emit: 0 }; return m; };
export const lambalar = () => isik.mat || (isik.mat = { k: basit('#ff2414'), s: basit('#ffb020'), y: basit('#2bff86'), yk: basit('#ff2414'), yy: basit('#2bff86') });
const RENK = { k: [1.7, 0.24, 0.12], s: [1.7, 0.95, 0.10], y: [0.25, 1.5, 0.75] }, RG = { k: [0.42, 0.018, 0.006], s: [0.44, 0.19, 0.0], y: [0.01, 0.36, 0.14] };
function lambaYak(gece) {
  const h = isik.hal, L = lambalar(), yak = (m, r, on) => m.color.setRGB(...(gece ? RG : RENK)[r].map(v => on ? v : v * (gece ? 0.03 : 0.07) + (gece ? 0.0004 : 0.012)));
  yak(L.k, 'k', h >= 2); yak(L.s, 's', h === 1 || h === 3); yak(L.y, 'y', h === 0); yak(L.yk, 'k', !isik.yaya); yak(L.yy, 'y', isik.yaya);
}
function saat(dt) {
  isik.t = (isik.t + dt) % TOP; let q = isik.t, h = 0; while (q >= SURE[h]) q -= SURE[h++]; isik.hal = h;
  const g = isik.t - SURE[0] - SURE[1]; isik.yaya = g > 1 && g < SURE[2] - 3; isik.kalan = isik.yaya || (g > 1 && g < SURE[2]) ? SURE[2] + SURE[3] - g : 0;      // araçlara yeşil yanmasına kalan süre
}
const boyaR = { gri: '#5a5d61', kirmizi: '#8f1a1e', lacivert: '#1c2c52', gumus: '#b4b8bb', beyaz: '#e2e3e2', siyah: '#101113', yesil: '#33463c', taksi: '#e2a90c' };
/* [z, yön, [renk, tip]...] */
const SERIT = [
  [35.5, -1, ['gumus', 'hatch'], ['beyaz', 'suv'], ['kirmizi', 'hatch'], ['taksi', 'taksi'], ['siyah', 'sedan'], ['beyaz', 'sedan'], ['gri', 'suv']],
  [38.75, -1, ['lacivert', 'sedan'], ['taksi', 'taksi'], ['beyaz', 'kamyonet'], ['gri', 'hatch'], ['beyaz', 'hatch'], ['gumus', 'sedan']],
  [50.6, 1, ['gri', 'suv'], ['taksi', 'taksi'], ['beyaz', 'sedan'], ['gumus', 'hatch'], ['yesil', 'suv'], ['beyaz', 'hatch']],
  [53.9, 1, ['beyaz', 'hatch'], ['gumus', 'sedan'], ['kirmizi', 'suv'], ['beyaz', 'kamyonet'], ['lacivert', 'hatch'], ['siyah', 'suv']]];
export function trafik(scene, meshes, az, gercek) {      // gercek: güneş gölgesi golge.js'ten geliyor, çizilmiş gölgeye gerek yok
  const orn = (x, z) => ornekle(meshes, x, z, RY, 3), O = [[4, 36], [18, 36], [-22, 52], [10, 52]].map(p => orn(...p)).filter(Boolean), ort = j => [0, 1, 2].map(c => O.reduce((a, o) => a + o[j][c], 0) / Math.max(1, O.length));
  const gun = O.length ? ort(0) : [1, 1.1, 1.2], lamb = O.length ? ort(1) : [0.05, 0.04, 0.03];
  const fren = basit('#ffffff'), far = basit('#ffffff'), taksiL = basit('#ffffff'), boya = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.16, metalness: 0.08, envMapIntensity: 1.2 }); boya.userData = { L: 99, toz: 1 };
  const KUR = { sedan: () => oto(boya, { tip: 'sedan', no: 4, fren, isik: far, yakin: !az }), hatch: () => oto(boya, { tip: 'hatch', no: 6, fren, isik: far, yakin: !az }), suv: () => oto(boya, { tip: 'suv', no: 8, fren, isik: far, yakin: !az }),
    taksi: () => { oto(boya, { tip: 'sedan', no: 1, fren, isik: far, yakin: !az }); box(0.2, 0.03, 0.46, mat.black, 0.3, 1.455, 0); box(0.16, 0.12, 0.4, taksiL, 0.3, 1.52, 0); },
    kamyonet: () => { kamyonet(boya, 5.2, 2.2); for (const q of [-1, 1]) { box(0.03, 0.2, 0.12, fren, 2.63, 1.2, q * 0.82); box(0.03, 0.1, 0.18, far, -2.63, 0.78, q * 0.58); } } };
  const A = []; SERIT.forEach(([z, yon, ...L], s) => L.forEach(([r, tip], i) => { const boy = tip === 'kamyonet' ? 5.3 : 4.5; A.push({ z, yon, s, tip, renk: new THREE.Color(boyaR[r]), boy, u: 0, v: 0, hiz: 8.4 + ((i * 37 + s * 13) % 10) * 0.22, a: 0, don: 0, fr: 1, i }); }));
  /* ara sokağa dönen araç (3. şeritten ayrılır) ve yokuşta yanaşmaya çalışan araç */
  const DONEN = { z: SERIT[3][0], yon: 1, s: 3, tip: 'hatch', renk: new THREE.Color('#2f6f8a'), boy: 4.5, u: 0, v: 0, hiz: 8.4, hiz0: 8.4, a: 0, don: 0, fr: 0, i: 9, sokak: 0 }, PARKCI = { z: 77.5, yon: 1, s: 9, tip: 'suv', renk: new THREE.Color('#8c8f92'), boy: 4.5, u: 0, v: 0, hiz: 1, a: 0, don: 0, fr: 1, i: 9, adim: 0, t: 0, q: 0 }; A.push(DONEN, PARKCI);
  /* u: gidiş yönünde yol; geçit çizgisi u=0. Açılışta her şeritte üç araç kırmızıda bekler, ötekiler geliyor */
  const cizgi = k => k.yon < 0 ? -7.2 : -12.4, X = k => cizgi(k) + k.yon * k.u;
  for (const k of A) { k.u = k.i < 3 ? -k.boy / 2 - 0.35 - k.i * 6.7 - (k.s % 2) * 0.3 : -YARI + 14 + (k.i - 3) * (UZ - 80) / 4.4 + (k.s * 17) % 23; if (k.i >= 3) { k.v = k.hiz; if (k.u > -34 && k.u < 6) k.u += 44; } }
  DONEN.u = -92; DONEN.v = 8; for (const k of A) if (k.s === 3 && k !== DONEN && Math.abs(k.u + 92) < 9) k.u += k.u < -92 ? -9 : 9;
  const SK = sokakci(DONEN, PARKCI, A);
  const TIP = Object.keys(KUR).map(ad => {
    const L = A.filter(k => k.tip === ad), n = L.length, spin = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); spin.setUsage(THREE.DynamicDrawUsage);
    const ag = ayri(KUR[ad]).map(({ m, list }) => {
      const g = mergeGeometries(list), P = g.attributes.position, N = g.attributes.normal, c = P.count, std = m.isMeshStandardMaterial;
      let mm = m; if (std) {
        const B = new Uint8Array(c * 4), D = new Uint8Array(c * 4); for (let i = 0; i < c; i++) { const ny = N.getY(i), y = P.getY(i), q = (0.60 + 0.40 * ny) * (0.35 + 0.65 * Math.min(1, Math.max(0, y / 0.75))); rgbe(B, i * 4, ...lamb.map(v => v * q)); rgbe(D, i * 4, ...gun.map(v => v * q)); }
        g.setAttribute('bLamp', new THREE.BufferAttribute(B, 4, true)); g.setAttribute('bDay', new THREE.BufferAttribute(D, 4, true));
        const jant = m.map && m.metalness > 0.3; if (jant) { const T = new Float32Array(c * 2), s = [[9, -9, 0, 0], [9, -9, 0, 0]]; for (let i = 0; i < c; i++) { const q = s[+(P.getX(i) > 0)]; q[0] = Math.min(q[0], P.getX(i)); q[1] = Math.max(q[1], P.getX(i)); q[2] = Math.max(q[2], P.getY(i)); q[3] ||= P.getY(i); q[3] = Math.min(q[3], P.getY(i)); } for (let i = 0; i < c; i++) { const q = s[+(P.getX(i) > 0)]; T[i * 2] = (q[0] + q[1]) / 2; T[i * 2 + 1] = (q[2] + q[3]) / 2; } g.setAttribute('tk', new THREE.BufferAttribute(T, 2)); g.setAttribute('don', spin); }
        const u0 = m.userData; m.userData = { ...u0, teker: jant ? 1 : 0 }; mm = lit(m, zones.dis); m.userData = u0; }
      const q = new THREE.InstancedMesh(g, mm, n); q.frustumCulled = false; q.receiveShadow = true; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if (m === boya) L.forEach((k, i) => q.setColorAt(i, k.renk)); if (m === fren || m === far || m === taksiL) { const k0 = new THREE.Color(1, 1, 1); L.forEach((_, i) => q.setColorAt(i, k0)); q.instanceColor.setUsage(THREE.DynamicDrawUsage); }
      scene.add(q); return { q, rol: m === boya ? 'boya' : m === fren ? 'fren' : m === far ? 'far' : m === taksiL ? 'taksi' : '' };
    });
    return { L, ag, spin };
  });
  /* 95 (sarı) ve B24 (yeşil): ikisi de aynı durağa, sırayla yanaşır. Sağ şeritten gelir, durağa yanaşır, kapıları açar, yolcu alıp yeniden şeride çıkar */
  const parca = (fn, gk = 1, lk = 1) => { const g = new THREE.Group(); for (const { m, list } of ayri(fn)) { const q = mergeGeometries(list); if (!m.isMeshStandardMaterial) { g.add(new THREE.Mesh(q, m)); continue; } const N = q.attributes.normal, P = q.attributes.position, c = P.count, B = new Uint8Array(c * 4), D = new Uint8Array(c * 4); for (let i = 0; i < c; i++) { const s = 0.60 + 0.40 * N.getY(i); rgbe(B, i * 4, ...lamb.map(v => v * s * lk)); rgbe(D, i * 4, ...gun.map(v => v * s * gk)); } q.setAttribute('bLamp', new THREE.BufferAttribute(B, 4, true)); q.setAttribute('bDay', new THREE.BufferAttribute(D, 4, true)); const w = new THREE.Mesh(q, lit(m, zones.dis)); w.receiveShadow = true; g.add(w); } return g; };
  const OTO = [['95', '#eab312', { u: DUR_U, hal: 'dur', t: 3, kp: 1, disari: true }], ['B24', '#1f8a43', { u: 152, v: 0, hal: 'mola', t: 55, kp: 0, disari: true }]].map(([no, boyasi, ilk]) => {
    const g = parca(() => otobus(no, boyasi)), kanatlar = []; for (const x of KAPI) for (const s of [-1, 1]) { const k = parca(() => kanat(s)); k.position.set(x + s * 0.60, 1.55, -1.275); k.userData.s = s; g.add(k); kanatlar.push(k); }
    const icG = parca(() => ic(no), 0.42, 9), dolgu = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.5, 2.2).translate(0, 1.75, 0), basit('#14171a')); dolgu.visible = false; g.add(icG, dolgu, parca(camlar)); const tek = []; for (const x of TEKER) for (const s of [-1, 1]) { const w = parca(() => teker(s), 0.6); w.position.set(x, 0.485, s * 1.09); g.add(w); tek.push(w); } scene.add(g);
    return { z: 35.5, zz: 35.5, yon: -1, s: 0, tip: 'otobus', no, boy: 11.5, v: 0, hiz: 7.6, a: 0, don: 0, fr: 1, ...ilk, g, kanatlar, tek, icG, dolgu }; });
  /* çevirmedeki polis aracı: tepe lambaları yanıp söner, yere mavi kırmızı ışık vurur; arkasında dubalar. Kişileri esnaf.js içinde */
  const POL = (() => { const bz = Object.assign(new THREE.MeshStandardMaterial({ color: '#e6e8ea', roughness: 0.16, metalness: 0.05, envMapIntensity: 1.2 }), { userData: { toz: 1 } }), mv = basit('#ffffff'), kz = basit('#ffffff'), fr = basit('#4a0503'), fa = basit('#d8d8d2'), tu = Object.assign(new THREE.MeshStandardMaterial({ color: '#e2531a', roughness: 0.5 }), { userData: {} });
    const g = parca(() => { oto(bz, { tip: 'sedan', no: 4, fren: fr, isik: fa, yakin: !az }); box(0.26, 0.035, 1.12, mat.glossBlack, 0.30, 1.468, 0); box(0.20, 0.075, 0.16, mat.whiteMetal, 0.30, 1.52, 0); for (const s of [-1, 1]) { box(0.22, 0.085, 0.42, s > 0 ? kz : mv, 0.30, 1.527, s * 0.31); box(0.225, 0.02, 0.43, mat.glossBlack, 0.30, 1.578, s * 0.31); } }); g.position.set(-34.6, RY, 30.52); g.rotation.y = 0.015; scene.add(g);
    /* yan yazı ve mavi şerit: gövdenin üstüne ışınla oturtulur */
    { const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#14418f'; x.beginPath(); x.moveTo(0, 170); x.lineTo(2048, 120); x.lineTo(2048, 200); x.lineTo(0, 226); x.fill(); x.fillStyle = '#c4161c'; x.beginPath(); x.moveTo(0, 236); x.lineTo(2048, 212); x.lineTo(2048, 228); x.lineTo(0, 250); x.fill(); x.fillStyle = '#14418f'; x.font = '900 150px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.fillText('POLİS', 1010, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const m = Object.assign(new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }), { userData: { L: 1 } }), lm = lit(m, zones.dis), hed = g.children.filter(o => o.material.name === '' && o.material.color.getHex() === bz.color.getHex() && o.geometry.attributes.position.count > 500), ray = new THREE.Raycaster(), q = new THREE.PlaneGeometry(3.3, 0.42, 34, 5), P = q.attributes.position; g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), a = new THREE.Vector3(), d = new THREE.Vector3(0, 0, -1).transformDirection(g.matrixWorld); let son = 0.88; const yok = new Set();
      for (let i = 0; i < P.count; i++) { a.set(P.getX(i) - 0.02, P.getY(i) + 0.66, 3).applyMatrix4(g.matrixWorld); ray.set(a, d); const h = ray.intersectObjects(hed, false)[0]; if (h) { a.copy(h.point).applyMatrix4(inv); if (a.z > 0.70) son = a.z; else yok.add(i); } else yok.add(i); P.setXYZ(i, P.getX(i) - 0.02, P.getY(i) + 0.66, son + 0.006); }
      { const I = q.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (![0, 1, 2].some(k => yok.has(I[i + k]))) J.push(I[i], I[i + 1], I[i + 2]); q.setIndex(J); }
      for (const s of [1, -1]) { const w = q.clone(), p = w.attributes.position; if (s < 0) for (let i = 0; i < p.count; i++) p.setXYZ(i, -p.getX(i) - 0.04, p.getY(i), -p.getZ(i)); w.computeVertexNormals(); const n = p.count, B = new Uint8Array(n * 4), D = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { rgbe(B, i * 4, ...lamb.map(v => v * 0.6)); rgbe(D, i * 4, ...gun.map(v => v * 0.6)); } w.setAttribute('bLamp', new THREE.BufferAttribute(B, 4, true)); w.setAttribute('bDay', new THREE.BufferAttribute(D, 4, true)); const o = new THREE.Mesh(w, lm); o.receiveShadow = true; g.add(o); } }
    const duba = parca(() => { for (const [x, z] of [[-31.75, 31.0], [-31.1, 30.3], [-30.5, 29.75]]) at(x, RY, z, x, () => { box(0.30, 0.03, 0.30, mat.black, 0, 0.015, 0); cyl(0.022, 0.115, 0.50, tu, 0, 0.28, 0, 22); for (const [y, r] of [[0.20, 0.1005], [0.36, 0.068]]) cyl(r - 0.013, r, 0.07, mat.white, 0, y, 0, 22); }); }); scene.add(duba);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const pt = new THREE.CanvasTexture(c), par = [[mv, -1], [kz, 1]].map(([l, s]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.position.set(-34.3, RY + (s < 0 ? 0.135 : 0.022), 30.5 + s * 2.6); m.renderOrder = 3; scene.add(m); return m; }); let t = 0;
    return { g, adim: (dt, gece, gor) => { t += dt; const f = t % 1.0, v = s => { const u = s < 0 ? f : (f + 0.5) % 1; return u < 0.09 || (u > 0.15 && u < 0.24) || (u > 0.30 && u < 0.39) ? 1 : 0.03; }, a = v(-1), b = v(1), G = gece ? 0.30 : 1.5; mv.color.setRGB(0.02 * a * G, 0.14 * a * G, 1.6 * a * G + 0.01); kz.color.setRGB(1.5 * b * G + 0.01, 0.03 * b * G, 0.02 * b * G); par[0].material.color.setRGB(0, 0.02 * a, 0.16 * a).multiplyScalar(gece ? 0.55 : 0.5); par[1].material.color.setRGB(0.15 * b, 0.008 * b, 0.004 * b).multiplyScalar(gece ? 0.55 : 0.5); g.visible = duba.visible = gor; for (const p of par) p.visible = gor; } }; })();
  { const L = A.filter(k => k.s === 0); for (const k of L) if (k.u > 0 && k.u < 34) k.u += 40; } A.push(...OTO);
  /* altlarındaki gölge ve gece farların yola düşen ışığı */
  const doku = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f((x + 0.5) / w, (y + 0.5) / h) * 255; d.data.set([255, 255, 255, v], (y * w + x) * 4); } g.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); }, yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const ken = (x, e) => yum(0, e, x) * yum(0, e, 1 - x), yer = (m, w, d, dx, y) => { const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(dx, y, 0), m, A.length - OTO.length); q.frustumCulled = false; q.renderOrder = 2; scene.add(q); return q; };
  const golge = yer(new THREE.MeshBasicMaterial({ map: doku(128, 64, (x, y) => 0.80 * ken(x, 0.2) * ken(y, 0.34)), color: '#000000', transparent: true, depthWrite: false }), 5.3, 2.7, 0, 0.014);
  const gunesG = yer(new THREE.MeshBasicMaterial({ map: doku(128, 64, (x, y) => 0.42 * ken(x, 0.16) * ken(y, 0.22)), color: '#000000', transparent: true, depthWrite: false }), 5.0, 2.5, 0, 0.011);
  const huzme = yer(new THREE.MeshBasicMaterial({ map: doku(128, 128, (x, y) => { const d = 1 - x, w = 0.16 + 0.34 * d, q = Math.max(Math.exp(-(((y - 0.40) / w) ** 2) * 3), Math.exp(-(((y - 0.60) / w) ** 2) * 3)); return q * yum(0, 0.10, d) * yum(1, 0.25, d) * yum(0, 0.15, y) * yum(0, 0.15, 1 - y); }), color: new THREE.Color(0.085, 0.078, 0.062), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 9.5, 4.6, -6.9, 0.02);
  const M = new THREE.Matrix4(), C = new THREE.Color(), hepsi = [...TIP.flatMap(t => t.ag.map(a => a.q)), golge, gunesG, huzme]; let eskiGece = null, eskiHal = '';
  /* bir araç için önündeki en yakın engele kalan yol ve engelin hızı */
  const onu = (k, L, yaya) => {
    let d = 999, v = 0; for (const o of L) if (o !== k && !(o.disari && k !== o)) { const q = ((o.u - k.u) % UZ + UZ) % UZ - (o.boy + k.boy) / 2; if (q < d) { d = q; v = o.v; } }
    if (k.tip === 'otobus' && k.hal === 'git') { const q = DUR_U - k.u + 0.6; if (q > 0 && q < 70) { if (q < d) { d = q; v = 0; } } }
    const onde = k.tip === 'otobus' && OTO.find(o => o !== k && o.disari && o.hal !== 'mola' && o.u > k.u && o.u - k.u < 90);      // durak doluysa geçidin gerisinde, geçtiyse öndeki otobüsün arkasında bekle
    const uc = -k.u - k.boy / 2, dur = q => { if (q > -0.6 && q < d) { d = Math.max(0.01, q); v = 0; } };
    if (isik.hal >= 2 || (isik.hal === 1 && uc > k.v * k.v / 5.6)) dur(uc - 0.1);
    if (onde) { if (uc > -0.6) dur(uc - 0.1); else { const q = onde.u - k.u - k.boy; if (q < d) { d = Math.max(0.01, q); v = onde.v; } } }
    k.serbest = 999; if (oyuncu) { const g = (oyuncu.x - X(k)) * k.yon - k.boy / 2, yanal = oyuncu.yol ? Math.abs(oyuncu.z - k.zz) : 9, en = k.tip === 'otobus' ? 1.5 : 1.12; if ((g > 0.2 && yanal < en + 0.35) || (g > -k.boy && yanal < en - 0.01))      // yanından geçerken durmaz, yoksa ikisi de kilitlenir
      { k.serbest = Math.max(0, g - 0.45); const q = Math.max(0.01, g - 1.1); if (q < d) { d = q; v = 0; } } else if (g > 0.2 && oyuncu.gelen && Math.abs(oyuncu.z2 - k.zz) < 1.5) { const q = Math.max(0.01, g - 1.1); if (q < d) { d = q; v = 0; } } }
    for (const p of yaya) { const w = (p.z - k.z) * (p.yz || 0) > 0.2 ? 1.7 : 2.9; if (p.x < GECIT[0] - 0.6 || p.x > GECIT[1] + 0.6 || Math.abs(p.z - k.z) > w) continue; if (uc <= -0.2 && !p.yz && (p.x - X(k)) * k.yon < k.boy / 2 && Math.abs(p.z - k.zz) > (k.tip === 'otobus' ? 1.49 : 1.11)) continue;      // burnu geçmiş araç, yanında duran için beklemez
      dur(uc > -0.2 ? uc : (p.x - X(k)) * k.yon - k.boy / 2 - 0.9); }
    return [d, v]; };
  /* oyuncu yola çıkarsa bulunduğu ya da girmek üzere olduğu şeritteki araçlar her yerde durur; serbest: çarpmadan gidilebilecek yol */
  const yolda = z => (z > 29.38 && z < 40.6) || (z > 48.8 && z < 59.2); let oyuncu = null; for (const k of A) k.zz ??= k.z;
  const adim = (dt, me, Y) => {
    { const z2 = me.z + (me.vz || 0) * 0.7; oyuncu = yolda(me.z) || yolda(z2) ? { x: me.x, z: me.z, z2, yol: yolda(me.z), gelen: yolda(z2) } : null; }
    const yaya = [{ x: me.x, z: me.z, yz: 0 }]; for (const o of Y) if (o.tur === 'gec') yaya.push({ x: o.g.position.x, z: o.z, yz: o.v > 0.15 ? o.yon : 0 });
    SK.adim(dt, me, Y); for (let s = 0; s < 4; s++) { const L = A.filter(k => k.s === s); for (const k of L) { const [d, vo] = onu(k, L, yaya), s0 = vo === 0 && d < 900 ? 0.6 : 1.7, is = s0 + Math.max(0, k.v * 1.15 + k.v * (k.v - vo) / (2 * Math.sqrt(1.9 * 2.6))), a = 1.9 * (1 - (k.v / k.hiz) ** 4 - (is / Math.max(0.15, d)) ** 2); k.a = Math.max(k.serbest < 900 ? -Math.max(7.5, k.v * k.v / (2 * Math.max(0.05, k.serbest))) : -7.5, Math.min(1.9, a)); }
      for (const k of L) if (k.tip === 'otobus') { if (k.hal === 'git' && Math.abs(DUR_U - k.u) < 0.9 && k.v < 0.06) { k.hal = 'dur'; k.t = 0; }
        if (k.hal === 'dur') { k.t += dt; k.v = k.a = 0; const kapat = k.t > KAPA && !DURAK.binen || k.t > 24; k.kp = Math.max(0, Math.min(1, k.kp + (kapat ? -dt : k.t > 0.5 ? dt : 0) / 1.1)); if (kapat && k.kp === 0) { let bos = true; for (const o of L) if (o !== k) { const q = ((k.u - o.u) % UZ + UZ) % UZ; if (q < 9 + o.v * 2.6 || q > UZ - 11) bos = false; } if (bos) { k.hal = 'cik'; k.disari = false; } } }
        else if (k.hal === 'cik' && k.u > 60) k.hal = 'git'; if (k.hal === 'git' && k.u > 148) { k.hal = 'mola'; k.t = MOLA[0] + Math.random() * (MOLA[1] - MOLA[0]); k.v = k.a = 0; k.disari = true; }
        if (k.hal === 'mola' && (k.t -= dt) < 0 && !L.some(o => o !== k && Math.abs(((o.u + 150 + YARI) % UZ + UZ) % UZ - YARI) < 17)) { k.hal = 'git'; k.u = -150; k.v = 7; k.disari = false; } if (k.hal === 'git') k.disari = k.u > 9 && k.u < 60; }
      if (s === 0) DURAK.acik = OTO.some(k => k.hal === 'dur' && k.kp > 0.95 && k.t <= 24);
      for (const k of L) { if (k.hal === 'mola') continue; if (k.hal === 'dur') { k.fr = 1; continue; } const v = Math.max(0, k.v + k.a * dt), yolu = Math.min((k.v + v) / 2 * dt, k.serbest); k.don += yolu; k.u += yolu; k.v = (v < 0.02 && k.a <= 0.02) || k.serbest < 0.02 ? 0 : v; if (k.u > YARI) k.u -= UZ; const b = k.a < -0.45 || k.v < 0.15; k.fr += ((b ? 1 : 0) - k.fr) * (1 - Math.exp(-dt * 14)); k.eg = (k.eg || 0) + (Math.max(-1, Math.min(1, k.v > 0.05 ? k.a / 5 : 0)) - (k.eg || 0)) * (1 - Math.exp(-dt * 5)); } }
  };
  /* yalnız kadraja (ya da gölgesi kadraja) düşebilecek araçlar ekran kartına gider: yakındakiler hep, uzaktakiler bakılan yöndeyse */
  const gorunur = (x, z, me) => { if (!me) return true; const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); return d < 16 || (-dx * Math.sin(me.yaw) - dz * Math.cos(me.yaw)) / d > 0.30 - 5 / d; };
  const yaz = (gece, me) => {
    let j = 0; for (const t of TIP) { let i = -1; t.L.forEach(k => {
      const x = X(k); if (!gorunur(x, k.z, me)) { k.M ? M.copy(k.M) : M.makeRotationY(k.yon < 0 ? 0 : Math.PI).setPosition(x, RY, k.z); golge.setMatrixAt(j, M); huzme.setMatrixAt(j, M); gunesG.setMatrixAt(j, M); j++; return; } i++;
      const r = k.yon < 0 ? 0 : Math.PI, e = (k.eg || 0) * -0.014; k.M ? M.copy(k.M) : M.makeRotationY(r).multiply(new THREE.Matrix4().makeRotationZ(e)).setPosition(x, RY, k.z); for (const { q, rol } of t.ag) { q.setMatrixAt(i, M); if (rol === 'boya') q.setColorAt(i, k.renk);
        if (rol === 'fren') { const f = k.fr; q.setColorAt(i, gece ? C.setRGB(0.10 + 0.42 * f, 0.003 + 0.012 * f, 0.001 + 0.004 * f) : C.setRGB(0.10 + 1.1 * f, 0.006 + 0.09 * f, 0.004 + 0.05 * f)); } else if (rol === 'far') q.setColorAt(i, gece ? C.setRGB(1.9, 1.8, 1.55) : C.setRGB(0.85, 0.86, 0.86)); else if (rol === 'taksi') q.setColorAt(i, gece ? C.setRGB(0.6, 0.5, 0.2) : C.setRGB(0.85, 0.8, 0.62)); }
      t.spin.array[i] = k.don / 0.325; k.M ? M.copy(k.M) : M.makeRotationY(r).setPosition(x, RY, k.z); golge.setMatrixAt(j, M); huzme.setMatrixAt(j, M); k.M ? M.copy(k.M) : M.makeRotationY(r).setPosition(x - 0.75, RY, k.z - 0.52); gunesG.setMatrixAt(j, M); j++; });
      t.spin.needsUpdate = true; for (const { q } of t.ag) { q.count = i + 1; q.visible = q.visible && i >= 0; } }
    for (const k of OTO) { const x = X(k), yl = x => x > -21 ? 30.75 + 4.75 * yum(-17.6, -4, x) : 30.75 + 4.75 * yum(-24.6, -38, x), zf = yl(x - 3.25), zr = yl(x + 3.1); k.zz = zr + (zf - zr) * 3.1 / 6.35; k.g.position.set(x, RY, k.zz); k.g.rotation.y = Math.atan2(zf - zr, 6.35); for (const w of k.tek) w.rotation.z = k.don / 0.485 % (Math.PI * 2); for (const q of k.kanatlar) q.rotation.y = q.userData.s * 1.5 * yum(0, 1, k.kp); }
    for (const q of hepsi) { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; }
    huzme.visible = gece; gunesG.visible = !gece && !gercek;
  };
  for (const { g: oG } of OTO) for (const [w, d, dx, dz, a] of [[12, 3.6, 0, 0, 0.75], [11.6, 3.4, -1.6, -1.1, 0.4]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: golge.material.map, color: '#000000', transparent: true, opacity: a, depthWrite: false })); q.position.set(dx, 0.012 + a * 0.004, dz); q.renderOrder = 2; oG.add(q); if (dz) oG.userData.gunes = q; }
  lambaYak(false); yaz(false); for (const q of hepsi) q.matrixAutoUpdate = false;
  return Object.assign((dt, me, Y, gece, sakin) => {
    if (!sakin) { saat(dt); adim(dt, me, Y); } const hal = isik.hal + '' + isik.yaya; if (gece !== eskiGece || hal !== eskiHal) { lambaYak(gece); eskiHal = hal; } eskiGece = gece;
    const gor = me.z > -8.6; for (const q of hepsi) if (q !== huzme && q !== gunesG) q.visible = gor; for (const { g, hal, icG, dolgu } of OTO) { const yk = Math.hypot(me.x - g.position.x, me.z - g.position.z) < 34; icG.visible = yk; dolgu.visible = !yk; g.visible = gor && hal !== 'mola'; g.userData.gunes.visible = !gece && !gercek; } POL.adim(sakin ? 0 : dt, gece, gor); yaz(gece, me); if (!gor) huzme.visible = gunesG.visible = false;
  }, { A, X, isik, otobusler: OTO, engel: (x, z, x0, z0) => { if (z < 29 || z > 121) return false; if (SK.engel(x, z, x0, z0)) return true; if (z > 60) return false; const ic = (k, x, z) => Math.abs(z - k.zz) < (k.tip === 'otobus' ? 1.5 : 1.12) && Math.abs(x - X(k)) < k.boy / 2 + 0.2; return A.some(k => !k.M && ic(k, x, z) && !(ic(k, x0, z0) && Math.abs(z - k.zz) >= Math.abs(z0 - k.zz) && Math.abs(x - X(k)) >= Math.abs(x0 - X(k)))); } });
}

/* Yol çizgisinden ayrılan iki araç. k.M verilince araç o duruşla çizilir; yer: tekerleklerin bastığı yükseklik */
function sokakci(D, P, A) {
  const h = (x, z) => RY + (Math.min(Math.max(z, 67), 111.6) - 67) * 0.1054 + (z > 111 ? yuk(x, z) : 0), V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(), Yk = V(), Zk = V();
  const koy = (k, x, z, dx, dz) => { const m = Math.hypot(dx, dz); dx /= m; dz /= m; k.x = x; k.zz = z; k.dx = dx; k.dz = dz; const a = h(x + dx * 1.35, z + dz * 1.35), b = h(x - dx * 1.35, z - dz * 1.35), c = h(x - dz * 0.8, z + dx * 0.8), d = h(x + dz * 0.8, z - dx * 0.8); X.set(-dx * 2.7, b - a, -dz * 2.7).normalize(); Zk.set(-dz * 1.6, c - d, dx * 1.6); Zk.multiplyScalar(X.dot(X)); Yk.crossVectors(Zk, X).normalize(); if (Yk.y < 0) Yk.negate(); Zk.crossVectors(X, Yk).normalize(); k.M = (k.M || new THREE.Matrix4()).makeBasis(X, Yk, Zk).setPosition(x, (a + b) / 2, z); };
  /* yol: caddeden sağa dönüş, yokuş yukarı, tepede sola */
  const R = 6.5, N = []; const yay = (cx, cz, a0, a1) => { for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; N.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]); } }; yay(-18.8, 60.4, -Math.PI / 2, 0); yay(-5.8, 108.6, Math.PI, Math.PI / 2); N.push([56, 115.1]);
  const U = [0]; for (let i = 1; i < N.length; i++) U.push(U[i - 1] + Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1])); const SON = U[U.length - 1], yer = s => { s = Math.max(0, Math.min(SON, s)); let i = 1; while (i < U.length - 1 && U[i] < s) i++; const f = (s - U[i - 1]) / (U[i] - U[i - 1]); return [N[i - 1][0] + (N[i][0] - N[i - 1][0]) * f, N[i - 1][1] + (N[i][1] - N[i - 1][1]) * f]; };
  /* park: q=0 öndeki aracın yanında, q=L yerinde. Arka dingil S çizer, gövde onu izler */
  const L = 6.3, Z0 = 77.5, PLAN = [[0, 1.6], [3.3, 1.1], [1.5, 0.8], [6.3, 0.9], [5.55, 0.7], [6.15, 0.9], [5.95, 13], [0.4, 2.2]], yan = q => { const f = Math.max(0, Math.min(1, q / L)); return f * f * (3 - 2 * f); }, dur = q => { const z = Z0 - 1.3 + L - q, x = -9.6 + 2.3 * yan(q), e = 0.05, g = (yan(q + e) - yan(q - e)) * 2.3 / (2 * e), m = Math.hypot(g, 1), dx = -g / m, dz = 1 / m; koy(P, x + dx * 1.3, z + dz * 1.3, dx, dz); };
  dur(0); P.adim = 1; P.t = 0; P.q0 = 0;
  const onde = (k, ileri, me, Y, pay) => { const t = (x, z) => { const a = x - k.x, b = z - k.zz, f = (a * k.dx + b * k.dz) * ileri, y = Math.abs(a * k.dz - b * k.dx); return f > 0.5 && f < 2.3 + pay && y < 1.2; }; return t(me.x, me.z) || Y.some(o => o.g.visible && t(o.g.position.x, o.g.position.z)); };
  const ic = (k, x, z) => { if (!k.M || k.gizli) return 0; const a = x - k.x, b = z - k.zz; return Math.abs(a * k.dx + b * k.dz) < 2.42 && Math.abs(a * k.dz - b * k.dx) < 1.12; };
  return {
    adim(dt, me, Y) {
      if (!D.sokak) { const kal = -6.4 - D.u; if (kal > 0) D.hiz = Math.min(D.hiz0, Math.sqrt(3.2 ** 2 + 2.6 * kal)); else if (D.u < 40) { D.sokak = 1; D.s = 8; D.yol = -kal; } }
      if (D.sokak === 1) { const hed = onde(D, 1, me, Y, 0.9 + D.v * 0.9) ? 0 : D.yol < 14 || (D.yol > 52 && D.yol < 72) ? 3.2 : 5.6, a = Math.max(-6, Math.min(1.5, (hed - D.v) * 2)); D.v = Math.max(0, D.v + a * dt); if (hed === 0 && D.v < 0.05) D.v = 0; D.yol += D.v * dt; D.don += D.v * dt; D.fr += ((a < -0.4 || D.v < 0.1 ? 1 : 0) - D.fr) * (1 - Math.exp(-dt * 12)); const [x, z] = yer(D.yol + 1.3), [p, q] = yer(D.yol - 1.3), ilk = Math.max(0, 1.3 - D.yol); koy(D, (x + p - ilk) / 2, (z + q) / 2, x - p + ilk, z - q);
        if (D.yol >= SON - 1.4) { D.v = 0; if (me.z < 100 || Math.hypot(me.x - D.x, me.z - D.zz) > 45) { D.sokak = 2; D.t = 14 + Math.random() * 16; D.gizli = 1; D.M.makeScale(0, 0, 0); } } }
      else if (D.sokak === 2 && (D.t -= dt) < 0 && !A.some(o => o.s === 3 && Math.abs(((o.u + 150 + YARI) % UZ + UZ) % UZ - YARI) < 14)) { D.sokak = 0; D.s = 3; D.u = -150; D.v = 7; D.hiz = D.hiz0; D.M = null; D.gizli = 0; }
      /* park eden */
      const [q1, bek] = PLAN[P.adim], yol = q1 - P.q0, T = Math.max(1.2, Math.abs(yol) * 1.65); if (P.t < T && onde(P, yol > 0 ? -1 : 1, me, Y, 1.0)) { P.fr = 1; return; }
      P.t += dt; const f = Math.min(1, P.t / T), e = f * f * (3 - 2 * f), q = P.q0 + yol * e; P.don -= q - P.q; P.q = q; P.fr += ((yol > 0 || f >= 1 ? (P.adim === 6 && P.t > T + 2 ? 0 : 1) : 0) - P.fr) * (1 - Math.exp(-dt * 10)); if (f < 1) dur(q); if (P.t > T + bek) { P.q0 = q1; P.t = 0; P.adim = (P.adim + 1) % PLAN.length; }
    },
    engel: (x, z, x0, z0) => [D, P].some(k => ic(k, x, z) && !(ic(k, x0, z0) && Math.hypot(x - k.x, z - k.zz) >= Math.hypot(x0 - k.x, z0 - k.zz))),
  };
}
