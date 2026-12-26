// Sipariş veren kız: açık omuzlu ince siyah üst, kemer, pileli mini etek, ince çorap, topuklu çizme, öne düşen dalgalı uzun saç.
// Eldeki yaya parçalarından açılışta bir kez kurulur; hareketli figür olduğu için ışık hesabına dokunmaz.
import * as THREE from 'three';
import { piksel } from './yuz.js';
const kis = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, PI = Math.PI, AD = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight'];
const BEL = 0.948, ETEK = 0.64, CIZME = 0.425, EGIM = 0.40;

/* h(i) > 0 olan tarafı bırak, kesik kenarı düzgün olsun */
function kes(g, h) {
  const D = AD.map(a => Array.from(g.attributes[a].array)), B = AD.map(a => g.attributes[a].itemSize), P = D[0], ix = g.index.array, yeni = [], orta = new Map(), H = i => h(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
  const ara = (i, j) => { const k = i < j ? i + '|' + j : j + '|' + i; if (orta.has(k)) return orta.get(k); const a = H(i), f = a / (a - H(j)), n = P.length / 3; D.forEach((d, q) => { const s = B[q]; for (let c = 0; c < s; c++) d.push(q > 2 ? d[(f < 0.5 ? i : j) * s + c] : d[i * s + c] * (1 - f) + d[j * s + c] * f); }); orta.set(k, n); return n; };
  for (let i = 0; i < ix.length; i += 3) { const T = [ix[i], ix[i + 1], ix[i + 2]], u = T.map(q => H(q) > 0), c = []; for (let e = 0; e < 3; e++) { const a = T[e], b = T[(e + 1) % 3]; if (u[e]) c.push(a); if (u[e] !== u[(e + 1) % 3]) c.push(ara(a, b)); } for (let e = 2; e < c.length; e++) yeni.push(c[0], c[e - 1], c[e]); }
  /* kullanılmayan köşeleri at */
  const es = new Map(), G = new THREE.BufferGeometry(), sira = []; const son = yeni.map(q => { if (!es.has(q)) { es.set(q, sira.length); sira.push(q); } return es.get(q); });
  AD.forEach((a, q) => { const o = g.attributes[a], s = B[q], A = new o.array.constructor(sira.length * s); sira.forEach((v, i) => { for (let c = 0; c < s; c++) A[i * s + c] = D[q][v * s + c]; }); G.setAttribute(a, new THREE.BufferAttribute(A, s, o.normalized)); }); G.setIndex(son); return G;
}
/* sıradan three geometrisine kemik ağırlığı ver: f(x,y,z) → [kemik1, kemik2, kemik1'in payı] */
function bagla(g, f) {
  const p = g.attributes.position, n = p.count, I = new Uint8Array(n * 4), W = new Uint8Array(n * 4); if (!g.index) g.setIndex([...Array(n).keys()]);
  for (let i = 0; i < n; i++) { const [a, b, w] = f(p.getX(i), p.getY(i), p.getZ(i)), k = Math.round(w * 255); I[i * 4] = a; I[i * 4 + 1] = b; W[i * 4] = k; W[i * 4 + 1] = 255 - k; }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4, true)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g;
}
/* birinci ağın dizi türlerini koruyarak uca ekle; uv sabitse hepsine aynı nokta */
function ekle(g, U, uvSabit) {
  const n = g.attributes.position.count, m = U.attributes.position.count, k = g.attributes.uv.array instanceof Int16Array ? 32767 : 1;
  for (const a of AD) { const o = g.attributes[a], s = o.itemSize, A = new o.array.constructor((n + m) * s); A.set(o.array); const u = U.attributes[a]; for (let i = 0; i < m; i++) for (let c = 0; c < s; c++) A[(n + i) * s + c] = a === 'uv' ? (uvSabit ? uvSabit[c] : u.array[i * 2 + c] * k) : u.array[i * s + c]; g.setAttribute(a, new THREE.BufferAttribute(A, s, o.normalized)); }
  g.setIndex([...g.index.array, ...Array.from(U.index.array, q => q + n)]);
}

export function giydir(C, doku) {
  const k = C.kiz, o = C.kadin, al = (v, a) => v.parca.find(p => p.ad === a), ten = al(k, 'ten'), alt = al(k, 'alt'), bot = al(k, 'ayak'), sac = al(k, 'sac'), ust0 = al(o, 'ust');
  /* üst: ince kazağı kemik kemik bu gövdeye taşı, tene yaklaştır */
  const u = new THREE.BufferGeometry(); for (const a of AD) u.setAttribute(a, ust0.g.attributes[a].clone()); u.setIndex(ust0.g.index.clone());
  const P = u.attributes.position, N = u.attributes.normal, I = u.attributes.skinIndex.array, W = u.attributes.skinWeight.array, kol = new Uint8Array(P.count);
  for (let i = 0; i < P.count; i++) {
    let x = 0, y = 0, z = 0, t = 0, kl = 0; for (let c = 0; c < 4; c++) { const w = W[i * 4 + c], b = I[i * 4 + c]; if (!w) continue; const A = o.eklem[b], B = k.eklem[b]; x += w * (B.x + 0.9 * (P.getX(i) - A.x)); y += w * (B.y + 0.905 * (P.getY(i) - A.y)); z += w * (B.z + 0.9 * (P.getZ(i) - A.z)); t += w; if (b >= 4 && b <= 7 || b > 13) kl += w; }
    x /= t; y /= t; z /= t; kol[i] = kl > t * 0.5 ? 1 : 0; const d = kol[i] ? 0.0065 : 0.006 + 0.008 * kis(1.06, 0.97, y) + 0.006 * kis(1.235, 1.275, y);
    P.setXYZ(i, x - N.getX(i) * d, y - N.getY(i) * d, z - N.getZ(i) * d);
  }
  const yaka = (x, y) => y - 1.203 - 0.030 * Math.min(1.6, (x / 0.15) ** 2);
  const omuz = kes(u, (x, y) => yaka(x, y)), ust = kes(kes(u, (x, y) => -yaka(x, y)), (x, y) => Math.abs(x) > 0.15 ? 1 : y - 0.915);
  /* boynun renginde omuz ve göğüs üstü */
  { const p = ten.g.attributes.position, uv = ten.g.attributes.uv; let e = 0, en = 9; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i) - 1.285, p.getZ(i) - 0.045); if (d < en) { en = d; e = i; } } const sabit = [uv.array[e * 2], uv.array[e * 2 + 1]];
    ekle(ten.g, omuz, sabit); ekle(ten.g, bagla(new THREE.SphereGeometry(1, 28, 20).scale(0.083, 0.11, 0.05).translate(0, 1.188, 0.008), () => [1, 0, 1]), sabit); ten.nv = ten.g.attributes.position.count; }

  /* gövdenin çevresi: verilen yükseklikte a yönündeki en dış nokta */
  const zc = 0.018, G = []; for (const [g, d] of [[ust, 1], [alt.g, 0]]) { const p = g.attributes.position, s = g.attributes.skinIndex.array; for (let i = 0; i < p.count; i++) { const b = s[i * 4]; if (b >= 4 && b <= 7 || b > 13) continue; const y = p.getY(i); if (d ? y < 0.99 : y > ETEK - 0.02 && y < 0.93) G.push([p.getX(i), y, p.getZ(i) - zc]); } }
  const cevre = (y, a, pay) => { const s = Math.sin(a), c = Math.cos(a); let r = 0; for (const q of G) if (Math.abs(q[1] - y) < 0.022) r = Math.max(r, q[0] * s + q[2] * c); return r + pay; };
  const NA = 26 * 8, NY = 12, kal = []; for (let j = 0; j <= NY; j++) { const y = BEL - (BEL - ETEK) * j / NY, L = []; for (let i = 0; i < NA; i++) L.push(cevre(Math.max(y, 0.76), i / NA * 2 * PI, 0.004)); kal.push(L); }
  for (let j = 1; j <= NY; j++) for (let i = 0; i < NA; i++) kal[j][i] = Math.max(kal[j][i], kal[j - 1][i]);                       // kumaş kalçadan aşağı içeri girmez
  for (let i = 0; i < NA; i++) for (let j = 1; j < 6; j++) kal[j][i] = Math.max(kal[j][i], kal[0][i] + (kal[6][i] - kal[0][i]) * (j / 6) ** 0.85);   // belden kalçaya yumuşak iniş
  for (let i = 0; i < NA; i++) for (let q = 0; q < 3; q++) for (let j = 1; j < NY; j++) kal[j][i] = Math.max(kal[j][i], (kal[j - 1][i] + kal[j + 1][i]) / 2);
  const ep = [], eu = [], ei = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) { const t = j / NY, a = i / NA * 2 * PI, f = (i % 8) / 8, kat = (f < 0.8 ? f / 0.8 : (1 - f) / 0.2), r = kal[j][i % NA] + 0.030 * t ** 1.3 + (kat - 0.45) * 0.017 * kis(0, 0.55, t), y = BEL - (BEL - ETEK) * t - 0.004 * kat * t; ep.push(Math.sin(a) * r, y, zc + Math.cos(a) * r); eu.push(i / NA * 6, t * 2); if (i < NA && j < NY) { const q = j * (NA + 1) + i; ei.push(q, q + NA + 1, q + 1, q + 1, q + NA + 1, q + NA + 2); } }
  const etek = new THREE.BufferGeometry(); etek.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3)); etek.setAttribute('uv', new THREE.Float32BufferAttribute(eu, 2)); etek.setIndex(ei); etek.computeVertexNormals(); bagla(etek, (x, y) => [0, 1, kis(BEL, BEL - 0.1, y)]);
  /* kemer ve toka */
  const kp = [], ki = [], KH = [[-0.0135, 0], [-0.0125, 0.0035], [0.0125, 0.0035], [0.0135, 0]], ky = BEL - 0.010; for (let i = 0; i <= 96; i++) { const a = i / 96 * 2 * PI, r = Math.max(cevre(ky, a, 0.006), 0.05); KH.forEach(([y, d], j) => { kp.push(Math.sin(a) * (r + d), ky + y, zc + Math.cos(a) * (r + d)); if (i < 96 && j < 3) { const q = i * 4 + j; ki.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); } }); }
  const kemer = new THREE.BufferGeometry(); kemer.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3)); kemer.setIndex(ki); kemer.computeVertexNormals(); const bl = () => [1, 0, 0.6]; bagla(kemer, bl);
  const tz = zc + cevre(ky, 0, 0.0115), kutu = L => { const T = L.map(([w, h, d, x, y]) => bagla(new THREE.BoxGeometry(w, h, d).translate(x, ky + y, tz), bl)), g = T[0]; T.slice(1).forEach(q => ekle(g, q)); return g; };
  const toka = kutu([[0.004, 0.034, 0.004, -0.02, 0], [0.004, 0.034, 0.004, 0.02, 0], [0.044, 0.004, 0.004, 0, 0.017], [0.044, 0.004, 0.004, 0, -0.017], [0.022, 0.003, 0.004, 0.008, 0]]);

  /* çizme: burnu sivrilt, bacağın çevresine konç, altına ince topuk */
  const bg = new THREE.BufferGeometry(); for (const a of AD) bg.setAttribute(a, bot.g.attributes[a].clone()); bg.setIndex(bot.g.index.clone()); const bp = bg.attributes.position, orta = (s, a, b) => { let t = 0, n = 0; for (let i = 0; i < bp.count; i++) if (bp.getX(i) * s > 0 && bp.getZ(i) > a && bp.getZ(i) < b && bp.getY(i) < 0.06) { t += bp.getX(i); n++; } return t / n; };
  const mk = {}; for (const s of [-1, 1]) mk[s] = [orta(s, -0.02, 0.05), orta(s, 0.11, 0.2)];
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), [a, b] = mk[Math.sign(x) || 1], m = a + (b - a) * (z - 0.015) / 0.13, q = kis(0.07, 0.165, z); bp.setX(i, m + (x - m) * (0.92 - 0.55 * q)); bp.setZ(i, z + 0.028 * q); }
  { const I = bg.attributes.skinIndex, W = bg.attributes.skinWeight; for (let i = 0; i < bp.count; i++) { const s = bp.getX(i) > 0, w = Math.round(255 * kis(0.070, 0.150, bp.getY(i))); I.array.set([s ? 9 : 12, s ? 10 : 13, 0, 0], i * 4); W.array.set([w, 255 - w, 0, 0], i * 4); } }   // bilek yumuşak bükülsün
  const konc = kes(kes(alt.g, (x, y) => CIZME + 0.006 * Math.cos(x * 40) - y), (x, y) => y - 0.105), cp = konc.attributes.position, cn = konc.attributes.normal; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i), d = 0.0045 + 0.004 * kis(0.13, 0.24, y) + 0.004 * kis(0.36, CIZME, y) + 0.0016 * Math.sin(y * 95 + cp.getX(i) * 60) * kis(0.34, 0.16, y); cp.setXYZ(i, cp.getX(i) + cn.getX(i) * d, y, cp.getZ(i) + cn.getZ(i) * d); }
  ekle(bg, konc);
  for (const s of [-1, 1]) { const T = new THREE.CylinderGeometry(0.0165, 0.0052, 0.088, 16).translate(0, -0.044, 0).rotateX(-EGIM).translate(mk[s][0], 0.022, -0.001); ekle(bg, bagla(T, () => [s > 0 ? 10 : 13, 0, 1])); }
  let alcak = 9; for (let i = 0; i < bp.count; i++) { const y = bp.getY(i) - 0.104, z = bp.getZ(i) - 0.027; alcak = Math.min(alcak, 0.104 + y * Math.cos(EGIM) - z * Math.sin(EGIM)); }
  k.topuk = { egim: EGIM, kalk: -alcak };

  /* ince kolye */
  const on = (x, y, L) => { let z = -9; for (const g of L) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - x) < 0.017 && Math.abs(p.getY(i) - y) < 0.017) z = Math.max(z, p.getZ(i)); } return z; };
  const kk = []; for (let i = 0; i <= 20; i++) { const t = i / 10 - 1, x = 0.05 * t, y = 1.232 + 0.045 * t * t; kk.push(new THREE.Vector3(x, y, Math.max(on(x, y, [omuz]), 0.02) + 0.0015)); } const kolye = bagla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kk), 60, 0.0008, 6), () => [1, 0, 1]); ekle(kolye, bagla(new THREE.SphereGeometry(0.0034, 12, 10).translate(0, 1.229, kk[10].z + 0.001), () => [1, 0, 1]));

  /* saç: sırttaki uzunluk hafif dalgalı, iki omuzdan öne dalgalı tutamlar */
  const sp = sac.g.attributes.position; for (let i = 0; i < sp.count; i++) { const y = sp.getY(i), w = kis(1.32, 1.08, y), x = sp.getX(i); sp.setXYZ(i, x * (1 - 0.10 * w) + 0.007 * w * Math.sin(y * 34 + x * 14), y, sp.getZ(i) + 0.034 * kis(1.34, 1.12, y) + 0.005 * w * Math.sin(y * 34 + 1.3 + x * 9)); }
  const px = piksel(doku[sac.tex]); let u0 = 0.5, enk = -1; for (let i = 0; i < 48; i++) { let n = 0; for (let a = 0; a < 5; a++) for (let b = 0; b < 12; b++) n += px((i + a) / 52, 0.25 + b * 0.045)[3] > 200; if (n > enk) { enk = n; u0 = i / 52; } }
  for (const s of [-1, 1]) for (const [dx, en, uc, faz] of [[0, 1, 0.985, 0], [0.017, 0.8, 1.02, 1.5]]) {
    const M = 34, R = 18, p = [], uv = [], ix = [], y0 = 1.375; for (let j = 0; j <= M; j++) { const t = j / M, y = y0 + (uc - y0) * t, w = kis(0.15, 0.6, t), xx = 0.066 + 0.020 * kis(0, 0.35, t) + dx * kis(0, 0.4, t) + (0.013 * Math.sin(t * 13 + faz) - 0.012 * kis(0.6, 1, t)) * w, zg = on(s * xx, y, [ust, omuz]), z = Math.max(0.030 + 0.036 * kis(0, 0.3, t) - dx * 0.8, zg > -5 ? zg + 0.013 : 0) + 0.006 * w * Math.sin(t * 13 + faz + 1.4), a = (0.024 + 0.016 * kis(0.02, 0.34, t)) * en * (1 - 0.62 * kis(0.72, 1, t)), b = (0.012 + 0.006 * kis(0, 0.3, t)) * (1 - 0.6 * kis(0.75, 1, t));
      p.push([s * xx, y, z, a, b]); }
    for (let i = 0; i < 2; i++) for (let j = 1; j < M; j++) p[j][2] = Math.max(p[j][2], (p[j - 1][2] + p[j + 1][2]) / 2);
    const V = []; p.forEach(([x, y, z, a, b], j) => { for (let i = 0; i <= R; i++) { const q = i / R * 2 * PI, bk = 1 + 0.10 * Math.sin(q * 5 + s) ; V.push(x + Math.cos(q) * a * bk, y, z + Math.sin(q) * b * bk); uv.push(u0 + 0.09 * Math.abs((i / R * 2) % 2 - 1), 0.75 - 0.5 * j / M); if (i < R && j < M) { const e = j * (R + 1) + i; ix.push(e, e + 1, e + R + 1, e + 1, e + R + 2, e + R + 1); } } });
    const T = new THREE.BufferGeometry(); T.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); T.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); T.setIndex(ix); T.computeVertexNormals(); const nn = T.attributes.normal, vp = T.attributes.position; for (let i = 0, e = 0; e < p.length; e++) for (let q = 0; q <= R; q++, i++) if (nn.getX(i) * (vp.getX(i) - p[e][0]) + nn.getZ(i) * (vp.getZ(i) - p[e][2]) < 0) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i));
    ekle(sac.g, bagla(T, (x, y) => [3, 1, kis(1.17, 1.36, y)]));
  }
  sac.nv = sp.count;
  const siyah = '#0c0b0d';
  k.parca = [ten, sac, al(k, 'goz'), al(k, 'kas'),
    { ad: 'ust', tex: ust0.tex, g: ust, mal: { color: '#100f12', roughness: 0.9, det: 1 } },
    { ad: 'alt', tex: 'corap', g: alt.g, mal: { color: '#ffffff', roughness: 0.62, corap: 1 } }, { ad: 'etek', tex: 'etek', g: etek, mal: { color: '#0d0c0f', roughness: 0.85, iki: 1 } },
    { ad: 'kemer', tex: 'deri', g: kemer, mal: { color: siyah, roughness: 0.32 } }, { ad: 'toka', tex: 'toka', g: toka, mal: { color: '#c9c7c4', roughness: 0.25, metalness: 0.9 } }, { ad: 'kolye', tex: 'kolye', g: kolye, mal: { color: '#d9d6d0', roughness: 0.25, metalness: 0.9 } },
    { ad: 'ayak', tex: 'cizme', g: bg, mal: { color: siyah, roughness: 0.2, iki: 1 } }];
}
