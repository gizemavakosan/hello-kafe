// Yayalar, oturan müşteriler ve siparişteki çift. Gövdeler yaya.json'dan, hareket 16 kemikli sade iskeletten.
import * as THREE from 'three';
import { lit, zones } from './kit.js';
import { bytes, dene } from './dosyalar.js';
import { yuzHazirla, kasEk, YUZ } from './yuz.js';
import { giydir } from './giysi.js';
import { isik as TR, DURAK } from './trafik.js';
import { AVMKAPI } from './sokak.js';
import { yuk } from './arazi.js';
import { esnafKur, vitrinKisileri } from './esnaf.js';
import { KISIYER } from './cizim.js';
import { oyunKur } from './oyun.js';
import { baristaKur } from './barista.js';
import { siparisKur } from './siparis.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), ANA = [-1, 0, 1, 2, 1, 4, 1, 6, 0, 8, 9, 0, 11, 12, 5, 7], PI = Math.PI;
const KOYU = '#584b45';   // sipariş veren kızın koyu kahve saçı
const doku = {}, TL = new THREE.TextureLoader(); let veri = null;
export async function insanYukle() {
  const j = await dene(async () => { const r = await fetch('yaya.json'); if (!r.ok) throw new Error('yaya'); return r.json(); }), B = bytes(j.base64).buffer, C = {};
  const ad = new Set(); for (const k in j.k) j.k[k].parca.forEach(p => ad.add(p.tex)); await Promise.all([...ad].map(async a => { const t = await dene(() => TL.loadAsync(a)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; doku[a] = t; }));
  for (const k in j.k) C[k] = { eklem: j.k[k].eklem.map(e => V(...e)), parca: j.k[k].parca.map(p => {
    const g = new THREE.BufferGeometry(), a = new Int16Array(B, p.p, p.nv * 4), n = new Int8Array(B, p.n, p.nv * 4), P = new Float32Array(p.nv * 3), N = new Float32Array(p.nv * 3); for (let i = 0; i < p.nv; i++) for (let c = 0; c < 3; c++) { P[i * 3 + c] = a[i * 4 + c] / 32767 * 2.2; N[i * 3 + c] = n[i * 4 + c] / 127; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Int16Array(B, p.uv, p.nv * 2), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(B, p.b, p.nv * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(B, p.w, p.nv * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, p.i, p.ni), 1)); if (p.ad === 'sac') puruzsuz(g, 0.016); return { ...p, g };
  }) };
  giydir(C, doku);
  for (const k in C) { const v = C[k]; v.kapak = kapak(v, v.parca.find(p => p.ad === 'ten').g) || 0; yuzHazirla(k, v, doku, v.kapak); v.cene = ceneAc(v, v.parca.find(p => p.ad === 'ten').g); }
  C.oglan = cocukla(C.genc); C.kizc = cocukla(C.kadin, 1); YUZ.oglan = YUZ.genc; YUZ.kizc = YUZ.kadin;
  veri = C;
}
/* yetişkin ağından çocuk: kısa bacak ve gövde, dar omuz, oranla büyük baş. Eklemler ve ağ aynı kuralla taşınır */
function cocukla(v, kiz = 0) {
  const kl = v.eklem[8].y, by = v.eklem[3].y, B = 1.25, s = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, Yk = y => y < kl ? y * 0.84 : y < by ? kl * 0.84 + (y - kl) * 0.88 : kl * 0.84 + (by - kl) * 0.88 + (y - by) * B, z0 = v.eklem[3].z;
  const tas = (x, y, z, gvd = 1) => { const b = s(by - 0.05, by + 0.05, y) * (Math.abs(x) < 0.16 ? 1 : 0), gg = gvd * kiz * s(kl + 0.16, kl + 0.28, y) * (1 - s(by - 0.16, by - 0.06, y)) * s(0.19, 0.12, Math.abs(x)); let zz = z; if (gg && z > z0 + 0.055) zz = z + (z0 + 0.055 + (z - z0 - 0.055) * 0.30 - z) * gg; const kal = kiz ? 1 - 0.10 * s(kl - 0.22, kl, y) * (1 - s(kl + 0.02, kl + 0.18, y)) : 1; return [x * (0.90 * kal + (B - 0.90 * kal) * b), Yk(y), z0 + (zz - z0) * (0.95 * kal + (B - 0.95 * kal) * b)]; };
  const ag = (G, gvd) => { if (!G) return G; const q = new THREE.BufferGeometry(); for (const a in G.attributes) q.setAttribute(a, G.attributes[a]); q.setIndex(G.index); const p = G.attributes.position, P = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) P.set(tas(p.getX(i), p.getY(i), p.getZ(i), gvd), i * 3); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); return q; }, mor = a => a && new THREE.BufferAttribute(a.array.map(x => x * B), 3);
  const g = v.gozYeri, [gx, gy, gz] = tas(g.x, g.y, g.z); return { ...v, eklem: v.eklem.map(e => V(...tas(e.x, e.y, e.z, 0))), parca: v.parca.map(p => ({ ...p, g: ag(p.g, p.ad === 'ust' || p.ad === 'ten' ? 1 : 0) })), kasG: ag(v.kasG, 0), kirpikG: ag(v.kirpikG, 0), telG: ag(v.telG, 0), kapak: v.kapak && mor(v.kapak), kirpikM: mor(v.kirpikM), cene: mor(v.cene), gozYeri: new THREE.Vector4(gx, gy, gz, g.w * B), cocuk: 1 };
}
/* saç şeritlerinin köşeli duran normallerini komşularıyla yumuşat */
function puruzsuz(g, R) {
  const P = g.attributes.position.array, N = g.attributes.normal, S = N.array.slice(), H = new Map(), a = (x, y, z) => x + ',' + y + ',' + z, n = P.length / 3, k = v => Math.floor(v / R);
  for (let i = 0; i < n; i++) { const q = a(k(P[i * 3]), k(P[i * 3 + 1]), k(P[i * 3 + 2])); H.has(q) ? H.get(q).push(i) : H.set(q, [i]); }
  for (let i = 0; i < n; i++) { const [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [u, v, w] = [S[i * 3], S[i * 3 + 1], S[i * 3 + 2]]; let X = 0, Y = 0, Z = 0;
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (let s = -1; s < 2; s++) for (const j of H.get(a(k(x) + p, k(y) + q, k(z) + s)) || []) { const d = ((P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2) / (R * R); if (d > 1 || S[j * 3] * u + S[j * 3 + 1] * v + S[j * 3 + 2] * w < 0.1) continue; const f = 1 - d; X += S[j * 3] * f; Y += S[j * 3 + 1] * f; Z += S[j * 3 + 2] * f; }
    const l = Math.hypot(X, Y, Z) || 1; N.setXYZ(i, X / l, Y / l, Z / l); }
}
/* hesaplanmış ışıktan örnek: yakındaki zemin köşelerinin ortalaması */
const ac = (a, i) => { const s = 2 ** (a.array[i * 4 + 3] - 136); return [a.array[i * 4] * s, a.array[i * 4 + 1] * s, a.array[i * 4 + 2] * s]; };
export function ornekle(meshes, x, z, yuk, r = 1.3) {
  const D = [0, 0, 0], L = [0, 0, 0]; let n = 0;
  for (const m of meshes) { const g = m.geometry, b = g.attributes.bDay; if (!b) continue; const p = g.attributes.position.array, q = g.attributes.normal.array; for (let i = 0; i < b.count; i++) if (q[i * 3 + 1] > 0.95 && Math.abs(p[i * 3] - x) < r && Math.abs(p[i * 3 + 2] - z) < r && Math.abs(p[i * 3 + 1] - yuk) < 0.13) { const d = ac(b, i), l = ac(g.attributes.bLamp, i); for (let c = 0; c < 3; c++) { D[c] += d[c]; L[c] += l[c]; } n++; } }
  return n ? [D.map(v => v / n), L.map(v => v / n)] : null;
}
export const rgbe = (a, i, r, g, b) => { const e = Math.ceil(Math.log2(Math.max(r, g, b, 1e-6))), s = 256 / 2 ** e; a[i] = Math.min(255, r * s); a[i + 1] = Math.min(255, g * s); a[i + 2] = Math.min(255, b * s); a[i + 3] = e + 128; };
/* çocuk kazakları: çizgili, bloklu, göğüs bantlı. vOP: duruş pozundaki yer (m) */
const DESEN = { '#c23b2e': 'float dq = step(0.5, fract(vOP.y * 11.0)); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.25, 4.6, 5.6), dq);', '#e0b23a': 'float dq = smoothstep(0.002, 0.0, 1.02 - vOP.y); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.16, 0.30, 1.6), dq); float dc = step(abs(vOP.y - 1.015), 0.012); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62), dc * 0.8);', '#2f7f74': 'float dq = step(abs(vOP.y - 0.98), 0.055); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.48) * (0.5 + 0.5 * diffuseColor.g / 0.2), dq); float dn = step(abs(vOP.y - 0.98), 0.014); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.06, 0.04), dn);', '#d7dbe2': 'float dq = step(0.62, fract(vOP.y * 15.0)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.12, 0.17, 0.34), dq);', '#b04a7a': 'vec2 dv = fract(vec2(vOP.x + vOP.z, vOP.y) * 17.0) - 0.5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.68, 0.62), smoothstep(0.24, 0.20, length(dv)));', '#4a78b8': 'float dq = step(0.55, fract(vOP.y * 8.0)); diffuseColor.rgb *= mix(vec3(1.0), vec3(3.4, 2.2, 1.35), dq);' };
/* kumaş çeşitleri: kot tonu [koyu, açık, yıkanmışlık] ve örgü. Dokunun yalnız açıklığı kullanılır, renk buradan gelir */
const KOT = [[[0.020, 0.028, 0.044], [0.200, 0.235, 0.275], 0.70], [[0.010, 0.012, 0.018], [0.050, 0.058, 0.072], 0.55], [[0.050, 0.066, 0.088], [0.330, 0.365, 0.390], 0.95], [[0.030, 0.030, 0.031], [0.160, 0.160, 0.158], 0.6], [[0.032, 0.046, 0.062], [0.150, 0.190, 0.222], 0.85], [[0.060, 0.052, 0.038], [0.215, 0.190, 0.145], 0.6]];
/* kişiye sırayla dağıtılır: yan yana duranlar aynı kot ve aynı örgüyü giymesin */
const KOTSIRA = [4, 1, 2, 5, 0, 3, 2, 0, 4, 1, 3], ORGUSIRA = [1, 0, 2, 1, 2, 0, 1]; let kacinci = 0;
const v3 = a => `vec3(${a.map(x => x.toFixed(4)).join(', ')})`, kotKod = ([a, b, w]) => `float kl = dot(diffuseColor.rgb, vec3(0.25, 0.6, 0.15)), kf = 1.0 - smoothstep(0.0003, 0.0012, fwidth(vOP.y)), ku = vOP.x + vOP.z * 0.9; float kn1 = texture2D(uGur, vec2(ku * 9.0, vOP.y * 0.9)).b - 0.5, kn2 = texture2D(uGur, vec2(ku, vOP.y) * 2.1).a - 0.5; diffuseColor.rgb = mix(${v3(a)}, ${v3(b)}, clamp(smoothstep(0.045, 0.42, kl) * ${w.toFixed(2)} + kn2 * 0.14 + 0.05, 0.0, 1.0)); diffuseColor.rgb *= 1.0 + 0.22 * kn1 + kf * (0.16 * sin((ku + vOP.y * 0.7) * 3400.0) + 0.10 * sin((vOP.y) * 5200.0));`;
const ORGU = [`float ol = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(ol), diffuseColor.rgb, 0.52); float on1 = texture2D(uGur, vec2(vOP.x + vOP.z, vOP.y) * 6.0).b - 0.5, on2 = texture2D(uGur, vec2(vOP.x + vOP.z, vOP.y) * 38.0).b - 0.5; diffuseColor.rgb *= 1.0 + 0.22 * on1 + 0.55 * on2 * (1.0 - smoothstep(0.0006, 0.0025, fwidth(vOP.y)));`,      // fitilli kazak
  /* düz triko: ince ilmek, hafif tüylenme */
  `float ol = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec3 oc = mix(vec3(ol), diffuseColor.rgb, 0.55); vec2 oq = vec2(vOP.x + vOP.z * 0.9, vOP.y); float of = 1.0 - smoothstep(0.0004, 0.0016, fwidth(vOP.y)); diffuseColor.rgb = mix(oc, diffuse * dot(oc, vec3(0.33)) / max(dot(diffuse, vec3(0.33)), 0.001), 0.7) * (0.94 + 0.20 * (texture2D(uGur, oq * 4.0).b - 0.5) + 0.30 * (texture2D(uGur, oq * 55.0).b - 0.5) * of + of * 0.13 * sin(oq.y * 2600.0) * sin(oq.x * 2100.0));`,
  /* melanj yün: iki ton iplik karışık */
  `float ol = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec2 oq = vec2(vOP.x + vOP.z * 0.9, vOP.y); float om = texture2D(uGur, oq * vec2(34.0, 70.0)).b * 0.6 + texture2D(uGur, oq * vec2(12.0, 26.0) + 0.4).b * 0.4; diffuseColor.rgb = mix(vec3(ol), diffuseColor.rgb, 0.42); diffuseColor.rgb = mix(diffuseColor.rgb * 0.62, diffuseColor.rgb * 1.18 + 0.045, smoothstep(0.36, 0.64, om)) * (1.0 + 0.16 * (texture2D(uGur, oq * 3.0).a - 0.5));`];
const YUNPAN = `float ol = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec2 oq = vec2(vOP.x + vOP.z * 0.9, vOP.y); diffuseColor.rgb = mix(vec3(ol), diffuseColor.rgb, 0.8) * (1.0 + 0.24 * (texture2D(uGur, oq * 5.0).b - 0.5) + 0.28 * (texture2D(uGur, oq * vec2(60.0, 25.0)).b - 0.5) * (1.0 - smoothstep(0.0005, 0.002, fwidth(vOP.y))));`;
/* gerçek kıvrımlar: kasıkta, diz arkasında ve paçada yığılan; belde ve dirsekte toplanan kumaş */
const KIV = { alt: `{ float y = vOP.y, u = vOP.x + vOP.z, w = 0.9 * exp(-pow((y - 0.80) / 0.06, 2.0)) + exp(-pow((y - 0.49) / 0.085, 2.0)) * (0.35 + 0.65 * smoothstep(0.02, -0.05, vOP.z)) + 1.5 * exp(-pow((y - 0.10) / 0.065, 2.0)); kb += w * (texture2D(uGur, vec2(u * 0.42 + 0.2, y * 1.55 + u * 0.35)).a * 0.045 + texture2D(uGur, vec2(u * 0.9, y * 3.4 - u * 0.5)).a * 0.014); }`,
  ust: `{ float y = vOP.y, u = vOP.x + vOP.z * 0.8, kol = smoothstep(0.19, 0.24, abs(vOP.x)), w = 1.2 * exp(-pow((y - 0.97) / 0.06, 2.0)) * (1.0 - kol) + kol * (exp(-pow((y - 1.13) / 0.07, 2.0)) + 1.1 * exp(-pow((y - 0.93) / 0.05, 2.0))) + 0.45 * exp(-pow((y - 1.30) / 0.05, 2.0)) * smoothstep(0.08, 0.16, abs(vOP.x)); kb += w * (texture2D(uGur, vec2(u * 0.5, y * 1.35 + abs(u) * 0.6)).a * 0.048 + texture2D(uGur, vec2(u * 1.1, y * 2.6)).a * 0.014); }` };
const malz = {}; function malzeme(p, renk, tip, v, stil) { const k = p.ad + p.tex + renk + tip + (stil ? 's' + (p.ad === 'alt' ? stil.kot : p.ad === 'ust' ? stil.orgu : '') : ''); if (malz[k]) return malz[k];
  if (p.mal) { const o = p.mal, m = new THREE.MeshStandardMaterial({ color: o.color, roughness: o.roughness, metalness: o.metalness || 0, side: o.iki ? THREE.DoubleSide : THREE.FrontSide }); m.userData = { kumas: o.kumas || 0, corap: o.corap || 0 }; if (o.det) { m.bumpMap = doku[p.tex]; m.bumpScale = 0.5; } return malz[k] = lit(m, zones.dis); }
  const m = new THREE.MeshStandardMaterial({ map: doku[p.tex], color: renk || '#ffffff', roughness: p.ad === 'ten' ? 0.5 : p.ad === 'goz' ? 0.08 : p.ad === 'sac' ? 0.85 : p.ad === 'ayak' ? 0.55 : 0.92, envMapIntensity: p.ad === 'ten' ? 0.7 : p.ad === 'sac' ? 0.15 : 1, side: p.alfa ? THREE.DoubleSide : THREE.FrontSide, alphaTest: p.alfa ? (p.ad === 'kas' ? 0.14 : 0.4) : 0, alphaToCoverage: !!p.alfa }); m.userData = { ten: p.ad === 'ten' ? 1 : 0, kumas: p.ad === 'ust' || p.ad === 'alt' ? 1 : 0, goz: p.ad === 'goz' ? 1 : 0, sac: p.ad === 'sac' ? 1 : 0, yuz: 1, akis: p.ad === 'sac' ? 1 : 0, gozYeri: v.gozYeri, iris: YUZ[tip].goz }; if (renk === KOYU) m.userData.parlak = 0.1; if (p.ad === 'ust' || p.ad === 'alt') { m.bumpMap = doku[p.tex]; m.bumpScale = v.cocuk && p.ad === 'ust' ? 0.35 : 1.2; } if (v.cocuk && p.ad === 'ust' && DESEN[renk]) { m.userData.desen = DESEN[renk]; m.userData.ek = 'd' + renk; } if (stil) { const U = m.userData;
    if (p.ad === 'alt') { const kot = p.tex.includes('kot'); U.desen = kot ? kotKod(KOT[stil.kot]) : YUNPAN; U.ek = kot ? 'kot' + stil.kot : 'yunpan'; U.kivrim = kot ? KIV.alt : KIV.alt.replace('0.045', '0.024').replace('0.014', '0.005'); if (kot) m.color.set('#ffffff'); m.bumpScale = kot ? 0.8 : 0.5; }
    if (p.ad === 'ust' && !v.cocuk) { if (p.tex.includes('orgu')) { U.desen = ORGU[stil.orgu]; U.ek = 'orgu' + stil.orgu; if (stil.orgu) m.bumpScale = 0.35; U.kivrim = KIV.ust; } else { U.desen = YUNPAN; U.ek = 'yunpan'; U.kivrim = KIV.ust.replace('0.048', '0.016').replace('0.014', '0.004') + KIV.alt.replace('0.045', '0.016').replace('0.014', '0.004'); m.bumpScale = 0.35; } }
    if (p.ad === 'ten') m.userData.oz = 1; if (p.ad === 'sac') { m.userData.desen = 'float sk = texture2D(uGur, vec2(vMapUv.x * 26.0, vMapUv.y * 1.1)).b; diffuseColor.a = diffuseColor.a < 0.985 ? diffuseColor.a - 0.52 * sk : diffuseColor.a;'; m.userData.ek = 'sk'; } } return malz[k] = lit(m, zones.dis); }
const telMalz = {}; const telM = (ad, renk) => telMalz[ad + renk] ||= (() => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, color: renk || '#ffffff', roughness: 0.85, envMapIntensity: 0.12, side: THREE.DoubleSide }); m.userData = { sac: 1, akis: ad === 'sac' ? 1 : 0, tel: 1, ek: ad === 'sac' ? '' : 'k' }; if (renk === KOYU) m.userData.parlak = 0.1; return lit(m, zones.dis); })();
/* hesaplanmış ışığı köşelere yaz: yukarı bakan yer daha aydınlık */
function isikla(q, isik, pencere) {
  const N = q.attributes.normal, Y = q.attributes.position, n = N.count, A = new Uint8Array(n * 4), B = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const k = (0.5 + 0.5 * (N.getY(i) * 0.5 + 0.5)) * (0.72 + 0.28 * Math.min(1, Y.getY(i) / 0.9)), w = 1 + pencere * N.getX(i); rgbe(A, i * 4, ...isik[1].map(c => c * k)); rgbe(B, i * 4, ...isik[0].map(c => Math.max(0, c * k * w))); }
  q.setAttribute('bLamp', new THREE.BufferAttribute(A, 4, true)); q.setAttribute('bDay', new THREE.BufferAttribute(B, 4, true));
}
let blob = null;
/* gevşek el: parmaklar boğumdan avuca doğru kıvrılır, serçe parmak daha çok; aralıkları kapanır */
function gevsekEl(v, ten, der = 1) {
  v.gevsek ||= {}; if (v.gevsek[der]) return v.gevsek[der]; const P = ten.attributes.position.array.slice(), N = ten.attributes.normal.array.slice(), a = V(0, 0, 0), n = V(0, 0, 0);
  for (const [w, s] of [[14, 1], [15, -1]]) { const o = v.eklem[w], d = V(s * 0.06, -1, 0.26).normalize(), av = V(-s, 0, -0.12), pl = av.addScaledVector(d, -av.dot(d)).normalize(), y = d.clone().cross(pl).normalize(), si = ten.attributes.skinIndex, sw = ten.attributes.skinWeight; const L = []; let top = 0, ort = 0, m = 0;
    for (let i = 0; i < P.length / 3; i++) { let g = 0; for (let j = 0; j < 4; j++) if (si.array[i * 4 + j] === w) g += sw.array[i * 4 + j] / 255; if (g < 0.5) continue; a.fromArray(P, i * 3).sub(o); const t = a.dot(d); top = Math.max(top, t); L.push([i, t, a.dot(pl), a.dot(y)]); }
    const kn = top * 0.50; for (const [, t, , q] of L) if (t > kn) { ort += q; m++; } ort /= m || 1; let e0 = 9, e1 = -9; for (const [, t, , q] of L) if (t > kn) { e0 = Math.min(e0, q); e1 = Math.max(e1, q); } const on = V(0, 0, 1).dot(y) > 0 ? 1 : -1;
    for (const [i, t, h, q] of L) { if (t <= kn) continue; const u = t - kn, yer = on * (q - ort) / ((e1 - e0) / 2 || 1), th = der * (1.15 - 0.42 * yer) / (top - kn), f = th * u, A = Math.sin(f) / th - h * Math.sin(f), B = (1 - Math.cos(f)) / th + h * Math.cos(f), Q = ort + (q - ort) * (1 - 0.30 * Math.min(1, u / 0.05)); a.copy(o).addScaledVector(d, kn + A).addScaledVector(pl, B).addScaledVector(y, Q).toArray(P, i * 3); n.fromArray(N, i * 3); const nd = n.dot(d), np = n.dot(pl), ny = n.dot(y), c = Math.cos(f), z = Math.sin(f); n.set(0, 0, 0).addScaledVector(d, nd * c - np * z).addScaledVector(pl, nd * z + np * c).addScaledVector(y, ny).normalize().toArray(N, i * 3); } }
  return v.gevsek[der] = [new THREE.BufferAttribute(P, 3), new THREE.BufferAttribute(N, 3)];
}
/* göz kırpma: üst kapağın kenarından yukarı doğru azalan, göz küresi boyunca aşağı kayma. Dönen değer morph hedefi */
function kapak(v, ten) {
  const G = v.parca.find(p => p.ad === 'goz').g.attributes.position, P = ten.attributes.position, O = new Float32Array(P.count * 3); let var_ = 0;
  for (const s of [-1, 1]) {
    const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < G.count; i++) if (G.getX(i) * s > 0) for (let c = 0; c < 3; c++) { const q = G.array[i * 3 + c]; lo[c] = Math.min(lo[c], q); hi[c] = Math.max(hi[c], q); }
    const c = lo.map((q, i) => (q + hi[i]) / 2), R = (hi[1] - lo[1]) / 2, I = []; let en = 9; c[2] = hi[2] - R;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) - c[0], y = P.getY(i) - c[1], z = P.getZ(i) - c[2], r = Math.hypot(x, y, z); if (z < R * 0.2 || Math.abs(x) > R * 1.15 || r > R * 1.55 || r < R * 0.8) continue; const f = Math.atan2(y, z); if (f < 0) continue; I.push([i, x, y, z, f]); if (Math.abs(x) < R * 0.35) en = Math.min(en, f); }
    if (en > 1) continue;
    for (const [i, x, y, z, f] of I) { const yan = 1 - Math.min(1, Math.abs(x) / (R * 1.15)) ** 2.5, w = Math.max(0, 1 - Math.max(0, f - en) / 0.75), d = (en + 0.28) * w * w * (3 - 2 * w) * yan, q = Math.max(Math.hypot(y, z), Math.sqrt(Math.max(0, R * R * 1.05 - x * x))), a = f - d; if (d < 0.01) continue; O[i * 3 + 1] = Math.sin(a) * q - y; O[i * 3 + 2] = Math.cos(a) * q - z; var_++; }
  }
  return var_ ? new THREE.BufferAttribute(O, 3) : null;
}
/* konuşma: alt dudak ve çene hafifçe aşağı iner */
function ceneAc(v, ten) {
  const P = ten.attributes.position, N = ten.attributes.normal, O = new Float32Array(P.count * 3), my = v.agiz; let on = -9; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < 0.012 && Math.abs(P.getY(i) - my) < 0.02) on = Math.max(on, P.getZ(i));
  const kis = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i); if (y > my + 0.004 || y < my - 0.075 || z < on - 0.075 || x > 0.055) continue; const alt = y < my - 0.0035 ? 1 : N.getY(i) > 0.15 ? 1 : 0, w = alt * kis(0.055, 0.020, x) * kis(on - 0.075, on - 0.03, z) * kis(my - 0.075, my - 0.045, y) * (1 - 0.75 * kis(0.012, 0.028, x) * kis(my - 0.02, my - 0.004, y)); O[i * 3 + 1] = -0.0068 * w; O[i * 3 + 2] = -0.0022 * w; }
  return new THREE.BufferAttribute(O, 3);
}
function kisi(tip, renk, isik, pencere = 0) {                     // renk: { ust, alt, ayak, el: parmakların kıvrıklığı }
  if (tip !== 'kiz' && tip !== 'esmer') { const n = kacinci++; renk = { ...renk, stil: { kot: KOTSIRA[n % KOTSIRA.length], orgu: ORGUSIRA[n % ORGUSIRA.length], yan: n % 2 ? 1 : -1, ...renk.stil } }; }      // siparişteki çift olduğu gibi kalır
  const v = veri[tip], g = new THREE.Group(), kem = v.eklem.map((e, i) => { const b = new THREE.Bone(); b.position.copy(e); if (ANA[i] >= 0) b.position.sub(v.eklem[ANA[i]]); return b; }); kem.forEach((b, i) => ANA[i] >= 0 ? kem[ANA[i]].add(b) : g.add(b)); g.updateMatrixWorld(true);
  const sk = new THREE.Skeleton(kem); let kirp = null, kirpik = null;
  for (const p of v.parca) {
    if (p.ad === 'kas') continue;                                  // yerine tel tel kaş geliyor
    const q = new THREE.BufferGeometry(); for (const a in p.g.attributes) q.setAttribute(a, p.g.attributes[a]); q.setIndex(p.g.index); if (renk.stil && p.ad === 'ten') { const [a, b] = gevsekEl(v, p.g, renk.el || 0.5); q.setAttribute('position', a); q.setAttribute('normal', b); }
    isikla(q, isik, pencere);
    if (p.ad === 'ten') { q.morphAttributes.position = [v.kapak || new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 3), 3), v.cene]; q.morphTargetsRelative = true; }
    const m = new THREE.SkinnedMesh(q, malzeme(p, renk[p.ad] || (p.tex.endsWith('bot.jpg') ? '#4a3527' : ''), tip, v, renk.stil)); m.name = p.ad; m.frustumCulled = false; if (q.morphTargetsRelative) kirp = m; m.bind(sk, new THREE.Matrix4()); g.add(m);
  }
  const teller = []; for (const [ad, G] of [['kas', v.kasG], ['kirpik', v.kirpikG], ['sac', v.telG]]) {
    if (!G) continue; const q = new THREE.BufferGeometry(); for (const a in G.attributes) q.setAttribute(a, G.attributes[a]); q.setIndex(G.index); isikla(q, isik, pencere);
    if (ad === 'kirpik' && v.kapak) { q.morphAttributes.position = [v.kirpikM]; q.morphTargetsRelative = true; }
    const m = new THREE.SkinnedMesh(q, telM(ad, ad === 'sac' ? renk.sac : '')); m.frustumCulled = false; m.bind(sk, new THREE.Matrix4()); if (ad !== 'kas') teller.push(m); g.add(m); if (q.morphTargetsRelative) kirpik = m;
  }
  if (!blob) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 3, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); blob = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); }
  const o = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75).rotateX(-PI / 2), blob); o.position.y = 0.012; o.renderOrder = 2; g.add(o);
  if (v.topuk) { kem[10].rotation.x = kem[13].rotation.x = v.topuk.egim; o.position.y -= v.topuk.kalk; kem[4].rotation.z = 0.10; kem[6].rotation.z = -0.10; }   // topuklu çizme: ayak öne eğik, gövde yukarıda
  return { g, stil: renk.stil, kem, kirp, kirpik, teller, kz: 1 + Math.random() * 4, kisiHiz: 0.86 + Math.random() * 0.28, e: v.eklem, faz: Math.random() * 20, y0: v.eklem[0].y, bacak: v.eklem[8].y };
}
/* ince gümüş çerçeveli, mavi camlı gözlük: göz küresinin yerine göre ölçülür, baş kemiğine bağlı olduğu için başla döner */
function gozluk(k, tip, isik) {
  const v = veri[tip], goz = v.parca.find(p => p.ad === 'goz').g.attributes.position, ten = v.parca.find(p => p.ad === 'ten').g.attributes.position; let gx = 0, gy = 0, gz = -9, n = 0, yan = 0;
  for (let i = 0; i < goz.count; i++) { gy += goz.getY(i); gz = Math.max(gz, goz.getZ(i)); if (goz.getX(i) > 0) { gx += goz.getX(i); n++; } } gy /= goz.count; gx /= n;
  for (let i = 0; i < ten.count; i++) { const x = ten.getX(i), z = ten.getZ(i); if (Math.abs(ten.getY(i) - gy) > 0.012) continue; if (z < gz - 0.03 && z > gz - 0.075) yan = Math.max(yan, x); }
  const mal = o => { const m = new THREE.MeshStandardMaterial(o); m.userData = {}; return lit(m, zones.salon); };
  const g = new THREE.Group(), cer = mal({ color: '#cfd4d9', roughness: 0.24, metalness: 0.9, envMapIntensity: 1.3 }), cam = mal({ color: '#1f63b5', roughness: 0.05, envMapIntensity: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }), W = 0.0245, H = 0.0195, z0 = gz + 0.012, x0 = Math.max(gx, 0.0325), y0 = gy - 0.001;
  const koy = (geo, m) => { const c = geo.attributes.position.count, A = new Uint8Array(c * 4), B = new Uint8Array(c * 4); for (let i = 0; i < c; i++) { rgbe(A, i * 4, ...isik[1]); rgbe(B, i * 4, ...isik[0]); } geo.setAttribute('bLamp', new THREE.BufferAttribute(A, 4, true)); geo.setAttribute('bDay', new THREE.BufferAttribute(B, 4, true)); const q = new THREE.Mesh(geo, m); g.add(q); return q; };
  // yukarı doğru genişleyen köşeli cam; dış üst köşe hafif kalkık
  const hat = (s, w, ust, alt) => { const P = []; for (let i = 0; i < 48; i++) { const t = i / 48 * PI * 2, c = Math.cos(t), d = Math.sin(t), X = Math.sign(c) * Math.abs(c) ** 0.55, Y = Math.sign(d) * Math.abs(d) ** 0.6, dis = Math.max(0, X); P.push(new THREE.Vector2(s * X * w * (0.93 + 0.08 * Y), Y * (Y > 0 ? ust : alt) + (Y > 0 ? 0.0028 * dis * Y : 0.002 * dis * -Y))); } return P; };
  const bar = (a, b, h, t) => { const q = koy(new THREE.BoxGeometry(t, h, a.distanceTo(b) + t * 0.6), cer); q.position.copy(a).add(b).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(V(0, 0, 1), b.clone().sub(a).normalize()); };
  for (const s of [-1, 1]) {
    const dis = new THREE.Shape(hat(s, W + 0.0011, H + 0.0011, H + 0.0011)); dis.holes.push(new THREE.Path(hat(s, W, H, H))); const c = koy(new THREE.ExtrudeGeometry(dis, { depth: 0.0008, bevelEnabled: true, bevelThickness: 0.0004, bevelSize: 0.0004, bevelSegments: 2 }), cer); c.position.set(s * x0, y0, z0); c.rotation.y = s * 0.1;
    const lg = new THREE.ShapeGeometry(new THREE.Shape(hat(s, W + 0.001, H + 0.001, H + 0.001))), lp = lg.attributes.position, ln = lg.attributes.normal; for (let i = 0; i < lp.count; i++) { const q = V(lp.getX(i) * 13, lp.getY(i) * 11, 1).normalize(); ln.setXYZ(i, q.x, q.y, q.z); }   // bombeli cam gibi yansısın
    const l = koy(lg, cam); l.position.set(s * x0, y0, z0 + 0.0005); l.rotation.y = s * 0.1;
    const m = V(s * (x0 + W + 0.0035), y0 + 0.0125, z0 - 0.001), u = V(s * (Math.max(yan, x0 + W) + 0.0035), y0 + 0.0125, z0 - 0.02), e = V(s * (yan + 0.0035), y0 + 0.007, z0 - 0.088); bar(m, u, 0.0024, 0.0016); bar(u, e, 0.0020, 0.0015); bar(e, V(e.x - s * 0.002, y0 - 0.013, z0 - 0.108), 0.0034, 0.0022);
  }
  bar(V(-(x0 - W - 0.001), y0 + 0.006, z0 + 0.0016), V(x0 - W - 0.001, y0 + 0.006, z0 + 0.0016), 0.0020, 0.0016);
  g.position.copy(v.eklem[3]).negate(); k.kem[3].add(g);
}
/* yön çiftiyle dönüş: (parmak yönü, avuç) */
const taban = (f, p) => { const a = f.clone().normalize(), b = p.clone().addScaledVector(a, -p.dot(a)).normalize(); return new THREE.Matrix4().makeBasis(a, b, a.clone().cross(b)); };
const DON = (f0, p0, f1, p1) => Q().setFromRotationMatrix(taban(f1, p1).multiply(taban(f0, p0).transpose()));
/* bileği hedefe götür (kişinin kendi uzayı, gövde dik) */
function kol(k, s, hedef, kutup, parmak, avuc) {
  const u = s > 0 ? 4 : 6, d = u + 1, w = s > 0 ? 14 : 15, S = k.e[u].clone().add(k.kay || V(0, 0, 0)), a = k.e[d].distanceTo(k.e[u]), b = k.e[w].distanceTo(k.e[d]), t = hedef.clone().sub(S), D = Math.min(t.length(), (a + b) * 0.995); t.normalize();
  const x = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - x * x)), p = kutup.clone().addScaledVector(t, -kutup.dot(t)).normalize(), E = S.clone().addScaledVector(t, x).addScaledVector(p, h), W = S.clone().addScaledVector(t, D);
  const q1 = Q().setFromUnitVectors(k.e[d].clone().sub(k.e[u]).normalize(), E.clone().sub(S).normalize()), q2 = Q().setFromUnitVectors(k.e[w].clone().sub(k.e[d]).normalize().applyQuaternion(q1), W.clone().sub(E).normalize()).multiply(q1);
  k.kem[u].quaternion.copy(q1); k.kem[d].quaternion.copy(q1.clone().invert().multiply(q2)); if (parmak) k.kem[w].quaternion.copy(q2.clone().invert().multiply(DON(V(s * 0.06, -1, 0.26), V(-s, 0, -0.12), parmak, avuc)));
}
function otur(k, otm = 0.47) {
  const kalca = otm + 0.075, [K, D, F] = [k.e[8], k.e[9], k.e[10]], ub = K.distanceTo(D), bb = D.distanceTo(F), dz = D.y - F.y; k.kem[0].position.y = k.y0 + kalca - K.y; k.kay = V(0, kalca - K.y, 0);
  const a = Math.asin(Math.max(-0.35, Math.min(0.35, (kalca - (F.y + bb * 0.985)) / ub))); for (const i of [8, 11]) { const s = i === 8 ? 1 : -1; k.kem[i].rotation.set(-PI / 2 + a, 0, 0); k.kem[i].rotation.z = 0; k.kem[i + 1].rotation.x = PI / 2 - a + 0.02 + s * 0.09; k.kem[i + 2].rotation.x = -s * 0.09; }
}
export function insanlar(scene, meshes, ground, live, colliders, az) {
  const Y = [], ekle = (k, x, y, z, ry, tur, o = {}) => { k.g.position.set(x, y, z); k.g.rotation.y = ry; scene.add(k.g); Object.assign(k, { tur }, o); Y.push(k); return k; };
  const kaldirim = ornekle(meshes, 3, 27.9, -1.03, 2.5) || [[1, 1.05, 1.15], [0.05, 0.04, 0.03]], yol = [kaldirim[0].map(c => c * 1.15), kaldirim[1].map(c => c * 0.8)], ic = (x, z) => { const q = ornekle(meshes, x, z, 0, 0.9) || [[0.2, 0.2, 0.2], [0.5, 0.42, 0.32]]; return [q[0].map(c => c * 0.72), q[1].map(c => c * 0.85)]; };
  /* yürüyenler: kafe kaldırımı, yaya geçidi, karşı kaldırım */
  const SERIT = (x, z) => z + 0.5 * Math.max(0, Math.min(1, (4.6 - Math.abs(x - 0.2)) / 2)), YOL = {
    a: { x0: -106, x1: 58, z: 26.18 }, b: { x0: -106, x1: 58, z: 26.66 }, c: { x0: -70, x1: 66, z: 61.95 }, d: { x0: -70, x1: 66, z: 62.55 } };
  const yur = (tip, renk, p, x, yon, hiz) => ekle(kisi(tip, { el: 1, ...renk }, p === 'a' || p === 'b' ? kaldirim : yol), x, -1.03, YOL[p].z, yon * PI / 2, 'yuru', { yol: p, x, yon, hiz, v: hiz, adim: Math.random() * 6 });
  const gec = (tip, renk, x, z, yon, hiz) => ekle(kisi(tip, { el: 1, ...renk }, yol), x, -1.15, z, yon > 0 ? 0 : PI, 'gec', { z, yon, hiz, v: hiz, adim: Math.random() * 6 });
  yur('kadin', { ust: '#b5533c' }, 'a', 9, -1, 1.28); yur('yasli', { ust: '#54616e', alt: '#4b4a47' }, 'b', -13.5, 1, 0.92); gec('genc', { ust: '#c9a24a' }, -9.3, 37, 1, 1.3); gec('palto', {}, -10.6, 52, -1, 1.18);
  if (!az) { yur('genc', { ust: '#6b7a52', stil: { kot: 0, orgu: 0, yan: 1 } }, 'b', -36, 1, 1.38); gec('kadin', { ust: '#3f5a73' }, -8.9, 33.5, 1, 1.22); yur('yasli', { ust: '#7a3b34', alt: '#33363a' }, 'c', -30, -1, 0.95); yur('kadin', { ust: '#d8cdb8' }, 'd', 6, 1, 1.25); yur('genc', { ust: '#26282c' }, 'c', 22, -1, 1.35); }
  /* durakta bekleyenler */
  const yolcu = (tip, renk, x, z, ry, sira) => ekle(kisi(tip, { el: 0.9, ...renk }, kaldirim), x, -1.03, z, ry, 'yolcu', { yer: [x, z, ry], hal: 'bekle', yol: [], v: 0, hiz: 1.2 - sira * 0.06, adim: 0, sira, t: 0 });
  yolcu('palto', {}, -22.35, 28.45, 0.25, 1); if (!az) { yolcu('genc', { ust: '#39424d' }, -24.0, 28.55, -0.5, 0); yolcu('kadin', { ust: '#6d7f5a' }, -21.7, 28.95, 0.1, 2); }
  /* ders: yaz = iki el tuşlarda, defter = sağ el yazar, sol el sayfayı tutar. Arada durup düşünür */
  const dersPoz = (k, t, dus) => { const y0 = 0.80, yz = 1 - dus;
    if (k.ders === 'yaz') { for (const s of [-1, 1]) { const v = yz * Math.max(0, Math.sin(t * 11 + s * 1.9)) * (Math.sin(t * 2.3 + s) > -0.4 ? 1 : 0); kol(k, s, V(s * 0.072 + 0.010 * Math.sin(t * 1.9 + s) * yz, y0 + 0.022 + 0.006 * v, 0.335 + 0.008 * Math.sin(t * 2.7 + s * 2) * yz), V(s * 0.80, -0.70, -0.35), V(-s * 0.18, -0.16, 0.95), V(-s * 0.10, -1, -0.12)); } return; }
    const st = (t * 0.16) % 1, x = -0.045 - 0.085 * st + 0.004 * Math.sin(t * 9) * yz, z = 0.345 + 0.004 * Math.sin(t * 13) * yz + 0.02 * dus; kol(k, -1, V(x, y0 + 0.008 + 0.03 * dus, z), V(-0.85, -0.65, -0.30), V(0.42, -0.22, 0.88), V(0.75, -0.55, 0.05)); kol(k, 1, V(0.16, y0 + 0.008, 0.33), V(0.80, -0.70, -0.30), V(-0.40, -0.10, 0.90), V(-0.05, -1, -0.10));
    if (k.kalem) { const p = V(x + 0.040, y0 - 0.026 + 0.03 * dus, z + 0.110), u = V(-0.32, 0.86, -0.36).normalize(); k.kalem.position.copy(p).addScaledVector(u, 0.0675); k.kalem.quaternion.setFromUnitVectors(V(0, 1, 0), u); } };
  /* oturanlar: sandalyelerin gerçek yerine */
  const otur1 = (z, uc, tip, renk) => { const c = live.sandalye?.find(q => q[4] === z && q[5] === uc); if (!c) return; const k = kisi(tip, renk, ic(c[0] - 0.9, c[1]), 0.45); otur(k, 0.475); const s = c[2]; ekle(k, c[0] - Math.sin(s) * 0.03, 0, c[1] - Math.cos(s) * 0.03, s, 'otur', { es2: z + uc * PI }); return k; };
  const eller = (k, a, b) => { if (!k) return; k.el = [[1, a], [-1, b]]; elKoy(k, 0, 0); }, elKoy = (k, g, t) => { for (const [s, [x0, y0, z0]] of k.el) { const h = g * (0.5 + 0.5 * Math.sin(t * 2.1 + s * 1.3 + k.faz)) * (s > 0 ? 1 : 0.35), x = x0 + s * 0.05 * h, y = y0 + 0.10 * h, z = z0 - 0.06 * h; kol(k, s, V(x, y, z), V(s * 0.75, -0.75, -0.35), V(-s * 0.55, -0.12 + 0.5 * h, 0.85), V(-s * (0.1 + 0.7 * h), -1 + 0.55 * h, -0.1)); } };
  eller(otur1(4.5, 1, 'kadin', { ust: '#8d9a6a' }), [0.13, 0.785, 0.37], [-0.12, 0.785, 0.4]); eller(otur1(4.5, 2, 'genc', { ust: '#2f3b4c' }), [0.17, 0.79, 0.36], [-0.1, 0.79, 0.39]); eller(otur1(0.1, 2, 'yasli', { ust: '#a88a5c', alt: '#3c3f44' }), [0.12, 0.79, 0.38], [-0.16, 0.79, 0.35]);
  if (!az) { eller(otur1(0.1, 1, 'palto', {}), [0.15, 0.785, 0.36], [-0.1, 0.785, 0.4]); eller(otur1(6.7, 2, 'kadin', { ust: '#c98a94' }), [0.1, 0.785, 0.4], [-0.14, 0.785, 0.37]); }
  /* arka salondaki masalarda ders çalışan iki kişi: kadın dizüstünün başında, erkek deftere yazıyor */
  { const ders = (tip, renk, x, z, s, tur) => { const k = kisi(tip, renk, ic(x, z), 0.2); otur(k, 0.475); ekle(k, x - Math.sin(s) * 0.03, 0, z - Math.cos(s) * 0.03, s, 'otur', { ders: tur, es2: x }); dersPoz(k, 0, 0); return k; };
    ders('kadin', { ust: '#5d7186', sac: '#3a281e', el: 1.1 }, -2.25, -14.7, PI / 2 - 0.02, 'yaz');
    const e = ders('genc', { ust: '#6b6f52', el: 1.3 }, -2.5, -9.812, PI - 0.04, 'defter'), L = ic(-2.5, -10.1), ek = (g, c, x, y, z, ry, o = {}) => { isikla(g, L, 0); const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o }); m.userData = {}; const q = new THREE.Mesh(g, lit(m, zones.salon)); q.position.set(x, y, z); q.rotation.y = ry; scene.add(q); return q; };
    const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d'); g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, 512, 360); g.strokeStyle = 'rgba(90,120,170,.35)'; for (let y = 34; y < 350; y += 17) { g.beginPath(); g.moveTo(12, y); g.lineTo(246, y); g.moveTo(268, y); g.lineTo(500, y); g.stroke(); } const gl = g.createLinearGradient(226, 0, 286, 0); gl.addColorStop(0, 'rgba(60,50,40,0)'); gl.addColorStop(0.5, 'rgba(60,50,40,.45)'); gl.addColorStop(1, 'rgba(60,50,40,0)'); g.fillStyle = gl; g.fillRect(226, 0, 60, 360);
    let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647; g.strokeStyle = '#25346b'; g.lineWidth = 1.6; for (const [x0, x1, n] of [[20, 236, 18], [276, 492, 9]]) for (let i = 0; i < n; i++) { let x = x0, y = 31 + i * 17; const u = x1 - (R() < 0.25 ? 90 * R() : 14 * R()); while (x < u) { const w = 10 + R() * 26; g.beginPath(); for (let q = 0; q <= w; q += 2) g.lineTo(x + q, y - 3 - Math.sin(q * 1.3 + i) * 2.6 - R() * 2.4); g.stroke(); x += w + 6; } }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; ek(new THREE.BoxGeometry(0.300, 0.007, 0.212), '#7a2f2b', -2.52, 0.7645, -10.185, PI + 0.05); ek(new THREE.PlaneGeometry(0.288, 0.200).rotateX(-PI / 2), '#ffffff', -2.52, 0.7685, -10.185, PI + 0.05, { map });
    ek(new THREE.BoxGeometry(0.165, 0.026, 0.235), '#2f4a63', -2.93, 0.774, -10.20, 0.25); ek(new THREE.BoxGeometry(0.150, 0.020, 0.215), '#b98a3a', -2.925, 0.797, -10.205, 0.42);
    const kal = new THREE.CylinderGeometry(0.0036, 0.0036, 0.135, 10); isikla(kal, L, 0); const km = new THREE.MeshStandardMaterial({ color: '#1b2c5e', roughness: 0.35 }); km.userData = {}; e.kalem = new THREE.Mesh(kal, lit(km, zones.salon)); e.g.add(e.kalem); dersPoz(e, 0, 0); }
  /* siparişteki çift: kasanın önünde, yüzleri tezgaha, el ele */
  const L = ic(-0.6, 0.7), cx = -0.86, kz = kisi('kiz', { ust: '#8f6a4e', alt: '#4c4d52', sac: KOYU, ten: '#efe0d6' }, L, 0.1), er = kisi('esmer', { ust: '#25272b', ten: '#c6bab0' }, L, 0.1), ara = 0.235; gozluk(er, 'esmer', L); ekle(er, cx, 0, 0.7 + ara, -PI / 2, 'cift', { es: 0.75, ad: 'esmer' }); ekle(kz, cx, veri.kiz.topuk.kalk, 0.7 - ara, -PI / 2, 'cift', { es: -0.75, ad: 'kiz' });
  // yüz -x: kişinin solu (+x yerel) dünyada +z. Erkek +z tarafında, kızın sol eli erkeğin sağ elinde.
const hy = 0.7; kol(er, -1, V(-ara + 0.02, hy + 0.05, 0.052), V(-0.5, 0, -1), V(-0.13, -1, 0.1), V(0.1, 0, -1)); kol(kz, 1, V(ara - 0.02, hy + 0.045, 0.012), V(0.5, 0, -1), V(0.13, -1, 0.12), V(-0.1, 0, 1)); colliders.push([cx - 0.22, cx + 0.2, 0.7 - 0.5, 0.7 + 0.52]);

  /* sırada bekleyen iki kişi; aralarında sohbet ediyorlar */
  { const a = kisi('kadin', { ust: '#2f5d5a' }, ic(0.2, 0.7), 0.15), b = kisi('genc', { ust: '#8a3f36' }, ic(1.0, 0.8), 0.25); ekle(a, 0.16, 0, 0.60, -PI / 2 + 0.10, 'sira', { ad: 'a', dn: 1 }); ekle(b, 1.02, 0, 0.84, -PI / 2 + 0.06, 'sira', { ad: 'b', dn: -1 }); colliders.push([-0.03, 0.35, 0.36, 0.84], [0.83, 1.21, 0.60, 1.08]); }
  let kasAg = null;
  { const p = a => live.person?.parts.find(q => q.name === a), [ks, tn, gz] = ['kas', 'ten', 'goz'].map(p); if (ks && tn && gz) { const q = kasEk(ks.geo, tn.geo, gz.geo, ks.mat.map); if (q) {
    q.applyMatrix4(new THREE.Matrix4().makeRotationY(PI / 2 + 0.12).setPosition(-2.86, 0, 0.12)); q.deleteAttribute('skinIndex'); q.deleteAttribute('skinWeight'); isikla(q, L.map(a => a.map(c => c * 0.8)), 0); const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.12, side: THREE.DoubleSide }); m.userData = { person: 1, sac: 1, tel: 1 }; scene.add(kasAg = new THREE.Mesh(q, lit(m, zones.salon))); } } }
  const OY = oyunKur({ scene, Y, kisi, ekle, kol, otur, isikla, lit, zones, az, orn: (x, z, y, r2) => ornekle(meshes, x, z, y, r2) || yol });
  if (!az) for (const [tip, renk, x, z, i] of [['kadin', { ust: '#8c5a6b' }, -18.7, 125.02, 0], ['yasli', { ust: '#5c6470', alt: '#44423e' }, -24.2, 125.02, 1]]) { const k = kisi(tip, renk, OY.parkI); otur(k, 0.48); ekle(k, x, 3.57 + yuk(i ? -24.5 : -18.5, i ? 124.5 : 124.9), z, 0, 'otur', { es2: i * 2, uzak: 60 }); eller(k, [0.13, 0.62, 0.34], [-0.13, 0.62, 0.36]); }
  /* parktaki öteki banklarda oturanlar: [tip, renk, bankın x, z, dönüşü, kenara kayma, bakış evresi] */
  if (!az) for (const [tip, renk, bx, bz, ry, u, i] of [['genc', { ust: '#3c5a4a', alt: '#3a3d44' }, -14.4, 129.6, PI / 2, -0.38, 0], ['kadin', { ust: '#c48a3c', sac: '#2e2320' }, -14.4, 129.6, PI / 2, 0.40, 2], ['yasli', { ust: '#5a5f73', alt: '#3b3a3d' }, -6.6, 129.6, -PI / 2, 0.05, 1], ['palto', {}, -3.4, 124.8, 0, -0.42, 3], ['kadin', { ust: '#8f3f4a', sac: '#6a4630' }, 9.6, 124.4, 0, 0.3, 1]]) { const x = bx + Math.cos(ry) * u + Math.sin(ry) * 0.12, z = bz - Math.sin(ry) * u + Math.cos(ry) * 0.12, k = kisi(tip, renk, OY.parkI); otur(k, 0.48); ekle(k, x, 3.57 + yuk(bx, bz), z, ry, 'otur', { es2: i * 1.7, uzak: 60 }); eller(k, [0.10, 0.66, 0.30], [-0.11, 0.64, 0.32]); }
  const ES = esnafKur({ durus: (...a) => durus(...a), ekle, kisi, kol, otur, eller, isikla, lit, zones, az, colliders, orn: (x, z, y, r2) => ornekle(meshes, x, z, y, r2) || kaldirim });
  /* tuvalet sırası: kapının önünde telefonuna bakarak bekleyen kadın */
  { const k = kisi('kadin', { ust: '#5a4a78', sac: '#4a3226' }, ic(0.3, -11.2), 0); ekle(k, 0.34, 0, -11.35, PI / 2 + 0.45, 'wc', {}); colliders.push([0.14, 0.54, -11.55, -11.15]);
    const q = new THREE.BoxGeometry(0.072, 0.15, 0.009); isikla(q, ic(0.3, -11.2), 0); const m = new THREE.MeshStandardMaterial({ color: '#17181b', roughness: 0.25 }); m.userData = {}; const tel = new THREE.Mesh(q, lit(m, zones.arka || zones.salon)); k.kem[15].add(tel); tel.position.set(0.0, -0.10, 0.035); }
  const bar = baristaKur(scene, meshes, live.person, kasAg, [-2.86, 0, 0.12, PI / 2 + 0.12]), sip = bar && siparisKur({ scene, bar, isikla, I: L, barista: [-2.86, 0, 0.12] });
  /* tezgahtaki sohbet: söz sırayla baristada, kızda ve erkekte; arada kısa susmalar */
  const SOH = { kim: 'kiz', kal: 2.5, i: 0 }, SIRA = [['kiz', 3.2], ['barista', 2.6], ['kiz', 2.2], ['', 0.7], ['esmer', 2.8], ['barista', 3.4], ['', 1.0], ['esmer', 1.6], ['kiz', 2.4], ['barista', 2.0], ['', 1.6]];
  const agizOyna = (k, konus, dt, t) => { const h = konus ? Math.max(0, Math.sin(t * 11.9 + k.faz) * 0.6 + Math.sin(t * 7.3 + k.faz * 2) * 0.5) * (Math.sin(t * 1.7 + k.faz) > -0.8 ? 1 : 0) : 0; k.ag = (k.ag || 0) + (h - (k.ag || 0)) * (1 - Math.exp(-dt * 22)); if (k.kirp) k.kirp.morphTargetInfluences[1] = k.ag; };

  const cam = new THREE.Frustum(), M = new THREE.Matrix4(), kure = new THREE.Sphere(V(0, 0, 0), 1.1), yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, yy = z => z < 29.25 ? -1.03 : z < 40.6 ? -1.15 : z < 48.8 ? -0.965 : -1.15; let T = 0, dtSon = 0;
  /* adım: basan ayak yere sabit kalır (topuk, düz taban, parmak ucu), havadaki ayak öne taşınır, bacak açıları buna göre çözülür */
  const BAS = 0.6, bacakAci = (k, i, p, C, dus) => {
    const [H, K, A] = [k.e[i], k.e[i + 1], k.e[i + 2]], hb = A.y, top = 0.05, uc = 0.13, z0 = C * BAS * 0.43;
    const tab = u => { const psi = -0.30 * (1 - yum(0, 0.2, u)) + 0.80 * yum(0.5, 1.12, u), pz = psi < 0 ? -top : uc; return [z0 - C * BAS * u + pz + hb * Math.sin(psi) - pz * Math.cos(psi), hb * Math.cos(psi) + pz * Math.sin(psi), psi]; };
    let z, y, psi; if (p < BAS) [z, y, psi] = tab(p / BAS); else { const w = (p - BAS) / (1 - BAS), a = tab(1), b = tab(0), h = 1e-3, a2 = tab(1 - h), b2 = tab(h), o = (1 - BAS) / BAS / h, w2 = w * w, w3 = w2 * w, her = j => (2 * w3 - 3 * w2 + 1) * a[j] + (w3 - 2 * w2 + w) * (a[j] - a2[j]) * o + (3 * w2 - 2 * w3) * b[j] + (w3 - w2) * (b2[j] - b[j]) * o; z = her(0); y = Math.max(hb * 0.95, her(1) * (1 - w) + b[1] * w + 0.045 * Math.sin(PI * w)); psi = a[2] + (b[2] - a[2]) * yum(0, 0.85, w); }
    const dz = z + A.z - H.z, dy = H.y - dus - y, l1 = Math.hypot(K.y - H.y, K.z - H.z), l2 = Math.hypot(A.y - K.y, A.z - K.z), d = Math.min((l1 + l2) * 0.9985, Math.hypot(dz, dy)), f0 = Math.atan2(dz, dy), f1 = f0 + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), f2 = Math.atan2(d * Math.sin(f0) - l1 * Math.sin(f1), d * Math.cos(f0) - l1 * Math.cos(f1));
    const r1 = Math.atan2(K.z - H.z, H.y - K.y) - f1, r2 = Math.atan2(A.z - K.z, K.y - A.y) - f2 - r1; return [r1, r2, psi - r1 - r2]; };
  const yuru = (k, dt, v) => {
    const ol = k.bacak / 0.92, C = 1.32 * ol * (0.5 + 0.5 * Math.min(1.08, v / 1.2)); k.adim += v * dt * PI * 2 / C; const G = yum(0, 0.3, v), G2 = Math.min(1, v / 1.0), f = k.adim, B = k.kem, S = Math.sin, dus = (0.036 - 0.013 * Math.cos(2 * f - 0.3)) * ol * G2;
    for (const [i, o] of [[8, 0], [11, PI]]) { const a = f + o, q = (a - PI / 2) / (2 * PI), R = bacakAci(k, i, q - Math.floor(q), C, dus); for (let j = 0; j < 3; j++) B[i + j].rotation.x = R[j] * G; const u = i === 8 ? 4 : 6; B[u].rotation.set(0.33 * S(a) * G2, 0, 0); B[u + 1].rotation.x = -(0.22 + 0.2 * Math.max(0, -S(a))) * G2; }
    B[0].position.y = k.y0 - dus * G; B[0].rotation.set(0, -0.07 * S(f) * G, 0.018 * Math.cos(f) * G); B[1].rotation.set(0.05, 0.13 * S(f) * G, -0.02 * Math.cos(f) * G); B[3].rotation.y = -0.05 * S(f) * G + Math.sin(T * 0.4 + k.faz) * 0.18;
    if (k.stil) {      // ağırlık basan bacağa geçer, omuzlar karşı yöne eğilir; kollar bedene yakın, iki yanı eş değil
      const h = k.stil, n = S(T * 0.61 + k.faz) * 0.5 + S(T * 0.23 + k.faz * 3) * 0.5, s = 0.052 * Math.cos(f) * G2; B[0].rotation.set(0.02, -0.10 * S(f) * G, s); B[0].position.x = k.e[0].x + 0.016 * Math.cos(f) * G2; for (const q of [8, 11]) { B[q].rotation.y = 0; B[q].rotation.z = -s; B[q + 1].rotation.z = 0; B[q + 2].rotation.y = B[q + 2].rotation.z = 0; } B[1].rotation.set(0.045 + 0.012 * S(2 * f), 0.17 * S(f) * G, -s * 1.25 + 0.022 * h.yan); B[2].rotation.set(0.05, 0, 0.012 * h.yan);
      for (const [u, a, y] of [[4, f, 1], [6, f + PI, -1]]) { const q = S(a - 0.25), k2 = y === h.yan ? 0.72 : 1; B[u].rotation.set(0.04 + 0.27 * k2 * q * G2, 0, y * (-0.055 + 0.018 * S(2 * f))); B[u + 1].rotation.set(-(0.16 + 0.24 * Math.max(0, -S(a - 0.55)) * k2) * G2 - 0.06, 0, -y * 0.05); const w = y > 0 ? 14 : 15; B[w].rotation.set(0.10 + 0.08 * S(a - 0.9), 0, y * 0.05); }
      B[3].rotation.set(-0.045 + 0.05 * n - 0.012 * S(2 * f), -0.10 * S(f) * G + 0.30 * n * Math.abs(n), 0.02 * h.yan - s * 0.4); }
  };
  /* ayakta duruş: ağırlık tek bacakta, o yanın kalçası yüksek, omuz ters yöne eğik, boştaki diz gevşek. Arada bir yan değiştirir, herkes kendi zamanında */
  const durus = (k, t, kg = 1) => {
    const B = k.kem, yn = k.stil?.yan || 1, P = 13 + (k.faz % 5), u = t / P, n = Math.floor(u), yon = m => (Math.sin((m + k.faz) * 91.7) > -0.35 ? yn : -yn), s = (yon(n) + (yon(n + 1) - yon(n)) * yum(0.86, 1, u - n)) * (0.86 + 0.10 * Math.sin(t * 0.55)) * kg;
    const th = 0.062 * s, sh = 0.030 * s, hx = Math.abs(k.e[8].x), L = k.e[8].y - k.e[10].y, a = Math.abs(s), bos = s > 0 ? 11 : 8, dolu = s > 0 ? 8 : 11, fz = -sh / L;
    B[0].position.set(k.e[0].x + sh, k.y0 - Math.abs(th) * hx - 0.0012 * a, k.e[0].z); B[0].rotation.set(0, 0.05 * s, th); const f = 0.17 * a, aks = 0.05 * a;
    B[dolu].rotation.set(0, 0, fz - th); B[dolu + 1].rotation.set(0, 0, 0); B[dolu + 2].rotation.set(0, 0, -fz);
    B[bos].rotation.set(-f - aks, 0, fz - th + (bos === 8 ? 0.05 : -0.05) * a); B[bos + 1].rotation.set(2 * f, 0, 0); B[bos + 2].rotation.set(-f + aks, (bos === 8 ? 0.16 : -0.16) * a, 0);
    B[1].rotation.z = -th * 1.55; B[2].rotation.z = -th * 0.35; k.eg = th * 0.75; return s;
  };
  /* yanda sarkan kol: gövdeye yakın, dirsek hafif kırık, iki kol eş değil */
  const kolSark = (k, s, t, nf = 0) => { const u = s > 0 ? 4 : 6, w = s > 0 ? 14 : 15, es = s === (k.stil?.yan || 1) ? 1 : 0.6, m = Math.sin(t * 0.47 + s * 1.7) * 0.02; k.kem[u].rotation.set(0.05 * es + nf * 0.6 + m, 0, -s * 0.045 - k.kem[1].rotation.z); k.kem[u + 1].rotation.set(-0.16 - 0.14 * es, 0, -s * 0.05); k.kem[w].rotation.set(0.06, 0, s * 0.05); };
  /* oyuncunun yanından geçiş: karşıdan gelen, oyuncunun sağına kayar; o yanda yer yoksa öbür yana. q: yana doğru yeni yer */
  const yanGec = (k, me, on, base, meY, ekX, alt, ust, dt) => { let h = base; if (on > -0.7 && on < 3.4 && Math.abs(base - meY) < 0.92) { if (!k.yan) { const s = ekX ? Math.cos(me.yaw) : -Math.sin(me.yaw); k.yan = Math.abs(s) > 0.25 ? Math.sign(s) : (base >= meY ? 1 : -1); } const sig = s => meY + s * 0.92 >= alt && meY + s * 0.92 <= ust; if (!sig(k.yan)) k.yan = sig(-k.yan) ? -k.yan : (alt + ust) / 2 < 40 ? 1 : -1; h = meY + k.yan * 0.92; } else k.yan = 0; k.kay2 = (k.kay2 || 0) + (h - base - (k.kay2 || 0)) * (1 - Math.exp(-dt * 2.6)); return base + k.kay2; };
  return Object.assign((dt, me, camera, sakin, akis) => {
    T += dt; dtSon = dt; DURAK.binen = Y.filter(k => k.tur === 'yolcu' && (k.hal === 'bin' || (k.hal === 'bekle' && DURAK.acik))).length; M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); cam.setFromProjectionMatrix(M);
    sip?.adim(dt); const sh = sip?.soh(me); if (sh) { SOH.kim = ''; SOH.kal = 0.6; bar.yuru(dt, sh, me); } else if (!sakin) { if ((SOH.kal -= dt) < 0) { SOH.i = (SOH.i + 1) % SIRA.length; SOH.kim = SIRA[SOH.i][0]; SOH.kal = SIRA[SOH.i][1] * (0.85 + Math.random() * 0.4); } bar?.yuru(dt, SOH, me); }
    if (!sakin) { for (const k of OY.SAT) OY.satici(k, dt, me, akis); if (me.z > 60) { OY.basket(dt, me); for (const k of Y) if (k.tur === 'kovala') OY.kovala(k, dt); for (const k of OY.BIS) OY.bisSur(k, dt, me); } } OY.top.visible = me.z > 60;
    const SIR = Math.floor(T / 3.1) % 3;
    for (const k of Y) {
      const p = k.g.position, t = T + k.faz, dx = me.x - p.x, dz = me.z - p.z, D = Math.hypot(dx, dz), B = k.kem;
      if (!sakin && k.tur === 'yuru') { const R = YOL[k.yol], on = dx * k.yon; let on2 = 9; for (const o of Y) if (o !== k && o.tur === 'yuru' && o.yol === k.yol && o.yon === k.yon) { const u = (o.x - k.x) * k.yon; if (u > 0) on2 = Math.min(on2, u); } for (const o of Y) if (o.tur === 'gec' && Math.abs(o.z - R.z) < 0.85 && R.z > 40) { const u = (o.x - k.x) * k.yon; if (u > 0) on2 = Math.min(on2, u); }   // önünden geçene yol ver
        const hv = k.hiz * (1 + 0.07 * Math.sin(t * 0.21) + 0.03 * Math.sin(t * 0.67)) * yum(0.7, 1.7, on2); k.v += (hv * (on > 0 && D < 1.6 ? 0.3 + 0.7 * yum(0.35, 0.8, Math.abs(dz)) : 1) - k.v) * (1 - Math.exp(-dt * 2.6)); const z0 = R.z < 40 ? SERIT(k.x, R.z) : R.z, zy = yanGec(k, me, on, z0, me.z, 0, R.z < 40 ? 25.95 : 61.0, R.z < 40 ? 27.35 : k.x > -23 && k.x < 6.5 ? 62.7 : 64.4, dt), za = p.z; k.x += k.yon * k.v * dt; if (k.yon > 0 ? k.x > R.x1 : k.x < R.x0) k.x = k.yon > 0 ? R.x0 : R.x1; p.set(k.x, R.z < 40 ? -0.93 : p.y + ((k.x > -15 && k.x < -6 ? -1.14 : -1.03) - p.y) * (1 - Math.exp(-dt * 10)), zy); const e0 = dt > 0 ? (zy - za) / Math.max(0.2, k.v) / dt * 0.4 : 0, e = Math.max(-0.5, Math.min(0.5, Math.abs(k.kay2) > 0.004 ? e0 : 0)) + (Math.abs(k.kay2) > 0.004 ? 0 : 1) * (SERIT(k.x + k.yon * 0.4, R.z) - SERIT(k.x, R.z)) * (R.z < 40 ? 1 : 0); k.g.rotation.y = Math.atan2(k.yon, e / 0.4); }
      if (!sakin && k.tur === 'gec') { const kal = k.yon > 0 ? 64.6 - k.z : k.z - 28.3; let yv = 1; for (const o of Y) if (o.tur === 'yuru' && o.v > 0.3 && YOL[o.yol].z > 40) { const u = (YOL[o.yol].z - k.z) * k.yon, w = (k.x - o.x) * o.yon; if (u > 0.2 && u < 1.1 && w > -0.6 && w < 0.75) yv = 0; } for (const [zz, yn, bo] of [[28.95, 1, 11.4], [47.9, 1, 11.2], [60.1, -1, 11.2], [41.4, -1, 11.4]]) { const u = (zz - k.z) * k.yon; if (yn === k.yon && u > -0.15 && u < 0.75 && !(TR.yaya && TR.kalan > bo / k.hiz + 0.8)) yv = 0; }   // kaldırım kenarında yeşili bekle
        k.v += ((k.dur > 0 || !yv ? 0 : k.hiz * (0.25 + 0.75 * yum(0, 1.1, kal)) * (1 + 0.06 * Math.sin(t * 0.33))) - k.v) * (1 - Math.exp(-dt * 3.2)); if (k.dur > 0 && (k.dur -= dt) <= 0) k.dur = 0; k.z += k.yon * k.v * dt; if (kal < 0.04 && !k.dur) { k.yon = -k.yon; k.dur = 2.5 + Math.random() * 4; k.v = 0; } const hd = k.yon > 0 ? 0 : PI; k.g.rotation.y += ((hd - k.g.rotation.y + PI * 3) % (PI * 2) - PI) * (1 - Math.exp(-dt * 2.4)); p.y += (yy(k.z) - p.y) * (1 - Math.exp(-dt * 10)); p.z = k.z; p.x = yanGec(k, me, k.v > 0.05 ? dz * k.yon : -9, k.x, me.x, 1, -11.25, -8.35, dt); }
      if (!sakin && k.tur === 'yolcu') {
        if (k.hal === 'bekle' && DURAK.acik && (k.t += dt) > 0.4 + k.sira * 1.5) { k.hal = 'bin'; k.yol = [[p.x + (k.yer[0] < -23 ? 0 : -0.2), 28.98], [DURAK.kapiX, 28.95], [DURAK.kapiX, 29.45], [DURAK.kapiX, 30.7]]; }
        else if (k.hal === 'icerde' && !DURAK.acik && (k.t += dt) > 7 + k.sira * 3.5) { k.hal = 'gel'; k.t = 0; p.set(AVMKAPI, -0.8, 21.75); k.yol = [[AVMKAPI, 24.6], [AVMKAPI + 1.6, 26.7 + k.sira * 0.3], [-28.6, 26.6 + k.sira * 0.35], [-26.6, 28.75], [k.yer[0], Math.max(28.95, k.yer[1])], [k.yer[0], k.yer[1]]]; }
        if (k.yol.length) { const [hx, hz] = k.yol[0], ax = hx - p.x, az2 = hz - p.z, m = Math.hypot(ax, az2); let yol2 = 9; for (const o of Y) if (o !== k && o.tur === 'yolcu' && o.hal === k.hal && o.sira < k.sira) { const u = Math.hypot(o.g.position.x - p.x, o.g.position.z - p.z); if (u < yol2) yol2 = u; }
          k.v += ((k.hal === 'bin' && yol2 < 0.75 ? 0 : k.hiz * (k.hal === 'bin' && k.yol.length === 1 ? 0.7 : 1)) - k.v) * (1 - Math.exp(-dt * 5)); const s = Math.min(m, k.v * dt); if (k.hal === 'gel' && D < 1.9 && dx * ax + dz * az2 > 0) { const yx = Math.cos(me.yaw), yz = -Math.sin(me.yaw), w = -az2 / m * yx + ax / m * yz >= 0 ? 1 : -1, f = yum(1.9, 0.8, D) * k.v * dt * 1.2; p.x += -az2 / m * w * f; p.z += ax / m * w * f; } if (m > 1e-4) { p.x += ax / m * s; p.z += az2 / m * s; const hd = Math.atan2(ax, az2); k.g.rotation.y += ((hd - k.g.rotation.y + PI * 5) % (PI * 2) - PI) * (1 - Math.exp(-dt * 7)); }
          p.y += ((p.z > 29.3 ? -0.62 : p.z < 25.8 ? -0.79 : -1.03) - p.y) * (1 - Math.exp(-dt * 8)); if (m < 0.06 || m <= s) { k.yol.shift(); if (!k.yol.length) { k.v = 0; k.t = 0; k.hal = k.hal === 'bin' ? 'icerde' : 'bekle'; } } }
        else if (k.hal === 'bekle') { k.g.rotation.y += ((k.yer[2] - k.g.rotation.y + PI * 5) % (PI * 2) - PI) * (1 - Math.exp(-dt * 4)); p.y += (-1.03 - p.y) * Math.min(1, dt * 8); if (!DURAK.acik) k.t = 0; }
      }
      kure.center.set(p.x, p.y + 0.9, p.z); { const var_ = !(k.tur === 'yolcu' && k.hal === 'icerde') && D < (k.uzak || 85) && !(me.z < -8.6 && p.z > 20), gor = var_ && cam.intersectsSphere(kure); k.g.visible = gor; k.g.userData.golgede = var_ && !gor && D < 9; if (!gor && !k.g.userData.golgede) continue; }      // kadraj dışındaki yakın kişi yalnız gölge haritasına çizilir (golge.js)
      { const yk = D < 6; if (yk !== k.yk) { k.yk = yk; for (const m of k.teller) m.visible = yk; } }   // tek tek teller yalnız yakında
      if (k.kirp) { k.kz -= dt; const q = k.kz < 0 ? Math.sin(Math.min(1, -k.kz / 0.19) * PI) : 0; k.kirp.morphTargetInfluences[0] = q; if (k.kirpik) k.kirpik.morphTargetInfluences[0] = q; if (k.kz < -0.19) k.kz = Math.random() < 0.15 ? 0.12 : 1.8 + Math.random() * 4.6; }
      if (k.tur === 'satici') { yuru(k, sakin ? 0 : dt, k.v); if (D < 45) OY.saticiPoz(k, T); if (D < 9) agizOyna(k, k.hal === 'ver', dt, t); continue; }
      if (ES.TUR.has(k.tur)) { if (!sakin && D < 40) ES.poz(k, T, dt); if (D < 9 && k.tur === 'soyle') agizOyna(k, k.sz > 0.5, dt, t); continue; }
      if (k.tur === 'wc') { const kapida = yum(-0.2, 0.4, Math.sin(t * 0.42)), w = k.e[14].y; durus(k, t); B[1].rotation.x = 0.03 + 0.008 * Math.sin(t * 1.5); B[3].rotation.set(0.42 * (1 - kapida) - 0.02, -0.42 * kapida + 0.05 * Math.sin(t * 0.7), k.eg); kol(k, 1, V(0.07, w + 0.26, 0.29), V(0.8, -0.7, -0.2), V(-0.35, 0.75, 0.6), V(-0.2, 0.4, -1)); kol(k, -1, V(-0.02, w + 0.13, 0.20), V(-0.8, -0.6, -0.1), V(0.95, 0.15, 0.2), V(0.1, 0.2, -1)); continue; }
      if (k.tur === 'top' || k.tur === 'kovala') { yuru(k, sakin ? 0 : dt, k.v / k.olc); if (k.tur === 'top') OY.topPoz(k); continue; }
      if (k.tur === 'bisiklet') { if (D < 60) OY.bisPoz(k, T); continue; }
      if (k.tur === 'salla') { const s = Math.sin(t * 2.1); B[1].rotation.x = 0.06 + 0.05 * s; for (const i of [9, 12]) B[i].rotation.x = 1.15 + 0.45 * s + (i === 12 ? 0.1 : 0); B[3].rotation.y = Math.sin(t * 0.5) * 0.4; for (const s2 of [-1, 1]) kol(k, s2, V(s2 * 0.26, k.e[4].y + 0.02 + (k.kay?.y || 0), 0.16), V(s2 * 0.7, -0.8, -0.2), V(0, 1, 0.1), V(-s2, 0, 0)); continue; }
      if (k.tur === 'yuru' || k.tur === 'gec' || (k.tur === 'yolcu' && k.hal !== 'bekle')) { yuru(k, sakin ? 0 : dt, k.v); continue; }
      const nf = Math.sin(t * 1.5 * k.kisiHiz) * 0.011; B[1].rotation.x = (k.tur === 'otur' ? 0.05 : 0.015) + nf; const ts = t * k.kisiHiz, bk = (a, b) => { const i = Math.floor(ts * a), f = ts * a - i, r = n => { const q = Math.sin((n + k.faz * 7.3) * b) * 43758.5; return (q - Math.floor(q)) * 2 - 1; }; return r(i) + (r(i + 1) - r(i)) * yum(0, 0.28, f); };   // bir noktaya bakıp bekler, sonra başka yere döner
      let ya = bk(0.23, 12.9) * 0.30 + Math.sin(ts * 0.83) * 0.025, eg = bk(0.17, 78.2) * 0.07 + Math.sin(ts * 0.9) * 0.01;
      if (k.ders) { const dus = yum(0.55, 0.85, Math.sin(ts * 0.23 + (k.es2 || 0) * 3)); if (!sakin && D < 14) dersPoz(k, ts, dus); B[1].rotation.x = 0.10 + 0.05 * (1 - dus) * (k.ders === 'defter' ? 1.6 : 0.6) + nf; ya = bk(0.23, 12.9) * (0.05 + 0.45 * dus); eg = (k.ders === 'defter' ? 0.42 : 0.24) * (1 - dus) - 0.05 * dus + Math.sin(ts * 0.9) * 0.01; } else if (k.tur === 'otur') { const an = yum(0.1, 0.5, Math.sin(T * 0.21 + (k.es2 || 0))); eg += 0.05 + (1 - an) * 0.09 + (1 - an) * Math.max(0, Math.sin(ts * 0.6)) * Math.sin(ts * 5.2) * 0.022; ya *= 1 - 0.55 * an; if (k.el && D < 16 && !sakin) elKoy(k, an, ts); if (D < 9 && !sakin) agizOyna(k, an > 0.6, dt, t); B[1].rotation.y = bk(0.09, 33.7) * 0.05; B[1].rotation.x += an * 0.04; } if (k.tur === 'cift') {   // konuşan baristaya ve eşine bakar, dinleyen konuşana döner
        const ko = SOH.kim === k.ad, es = SOH.kim && SOH.kim !== 'barista' && !ko, q = es ? 1 : ko ? (Math.sin(t * 0.7) > 0.72 ? 0.7 : 0) : 0, bx = k.es > 0 ? 0.28 : 0.18; k.dn = (k.dn || 0) + ((q ? -k.es * 0.85 * q : bx * (k.es > 0 ? 1 : -1)) - (k.dn || 0)) * (1 - Math.exp(-dt * 3.4)); k.sz = (k.sz || 0) + ((ko ? 1 : 0) - (k.sz || 0)) * (1 - Math.exp(-dt * 4));
        ya = ya * 0.18 + k.dn; eg += -0.10 + k.sz * Math.sin(ts * 3.3) * 0.035 + (ko ? 0 : Math.max(0, Math.sin(ts * 0.75) - 0.5) * Math.sin(ts * 6) * 0.09); agizOyna(k, ko, dt, t); B[1].rotation.x += k.sz * 0.025 * Math.sin(ts * 1.9);
        if (!sakin && D < 14) { const s = k.ad === 'esmer' ? 1 : -1, h = k.sz * (0.45 + 0.55 * Math.sin(ts * 2.2)); kol(k, s, V(s * (0.21 + 0.03 * k.sz), k.e[14].y + 0.02 + 0.30 * k.sz + 0.07 * h, 0.05 + 0.25 * k.sz + 0.03 * h), V(s * 0.6, -0.4, -0.9), V(-s * 0.35 * k.sz, -1 + 1.05 * k.sz + 0.3 * h, 0.1 + 0.85 * k.sz), V(-s, 0.15 + 0.5 * k.sz, 0)); } }
      if (k.tur === 'sira') { const ko = SIR === (k.ad === 'a' ? 0 : 1), q = SIR < 2 ? 1 : 0.15; k.dd = (k.dd || 0) + (q - (k.dd || 0)) * (1 - Math.exp(-dt * 3)); k.sz = (k.sz || 0) + ((ko ? 1 : 0) - (k.sz || 0)) * (1 - Math.exp(-dt * 4)); k.g.rotation.y = -PI / 2 + (k.ad === 'a' ? 0.75 * k.dd : 0.06); ya = ya * 0.25 + (k.ad === 'a' ? 1.05 * k.dd : 0.18 * k.dd); eg += k.sz * Math.sin(ts * 3.1) * 0.04 + (ko ? 0 : Math.max(0, Math.sin(ts * 0.9) - 0.4) * Math.sin(ts * 6) * 0.07); agizOyna(k, ko, dt, t);
        if (!sakin && D < 14) for (const s of [-1, 1]) { const h = k.sz * (0.5 + 0.5 * Math.sin(ts * 2.4 + s)) * (s > 0 ? 1 : 0.25); kol(k, s, V(s * 0.21, k.e[14].y + 0.02 + 0.32 * h, 0.05 + 0.25 * h), V(s * 0.6, -0.4, -0.9), V(-s * 0.3 * h, -1 + 1.1 * h, 0.1 + 0.8 * h), V(-s, 0.15 + 0.4 * h, 0)); } }
      B[2].rotation.y = ya * 0.35; B[3].rotation.set(eg, ya * 0.65, bk(0.13, 51.3) * 0.045);
      if (k.tur === 'sira') { durus(k, t); B[3].rotation.z += k.eg; }
      if (k.tur === 'cift') { const s = Math.sin(ts * 0.22) * 0.007; B[0].rotation.z = s; B[8].rotation.z = -s; B[11].rotation.z = -s; }
      if (k.tur === 'bekle' || k.tur === 'yolcu') { for (const q of [10, 13]) B[q].rotation.set(0, 0, 0); B[1].rotation.y = 0; durus(k, t); B[3].rotation.z += k.eg; for (const q of [1, -1]) kolSark(k, q, t, nf); }
    }
  }, { Y, OY, sip, vitrin: renderer => vitrinKisileri(renderer, { L: KISIYER, kisi, kol, otur, blob: () => blob }) });
}
