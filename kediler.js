// Altı kedi: gövdeleri yumuşak birleşen basit hacimlerden örülür, renkleri köşe başına boyanır. İkisi kafenin önünde dolaşır.
import * as THREE from 'three';
import { lit, zones } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);

/* ---- hacim: uçları farklı yarıçaplı kapsüller, yumuşak birleşim ---- */
export const kap = (a, b, r1, r2, k = 0.022) => ({ a, b, r1, r2, k });
export function uzaklik(P, x, y, z) {
  let d = 1;
  for (const { a, b, r1, r2, k } of P) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)));
    const e = Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r1 + (r2 - r1) * t), h = Math.max(0, Math.min(1, 0.5 + 0.5 * (d - e) / k)); d = d * (1 - h) + e * h - k * h * (1 - h);
  }
  return d;
}
const yu = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* göz çukurunun yeri hacimden bulunur, göz tüyün altında kalmasın */
let GOZ = null; const gozYeri = () => { if (GOZ) return GOZ; const d = [0.46, 0.06, 0.885], p = q => [0.004 + d[0] * q, 0.0055 + d[1] * q, d[2] * q]; let q = 0; while (q < 0.07 && uzaklik(KAFA, ...p(q)) < 0) q += 0.0004; return GOZ = p(q - 0.0028); };
/* tüy boyu: yüzde ve patide kısa, göz ve burun çevresinde yok, yanakta ve gövdede uzun */
const tuyBoyu = (p, x, y, z) => { if (p === 'pati') return 0.26 + 0.14 * yu(-0.05, 0, y); if (p === 'kulak') return z > 0.001 ? 0.10 : 0.22; if (p === 'kuyruk') return 0.85; if (p !== 'kafa') return y < 0.026 ? 0.34 : 0.62 + 0.45 * yu(0.05, 0.13, z) * yu(0.05, 0.12, y); const q = gozYeri(), g = Math.min(Math.hypot(Math.abs(x) - q[0], (y - q[1]) * 1.15, z - q[2]) - 0.0108, Math.hypot(x, y + 0.0040, z - 0.0525) - 0.0052); return g < 0 ? 0 : Math.min(1, g / 0.008) * (z > 0.026 ? 0.17 : 0.28 + 0.55 * yu(0.012, -0.006, z) * yu(0.012, -0.012, y)); };
export function ag(P, boya, s = 0.0068, ad = '', tb = tuyBoyu) {
  const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const { a, b, r1, r2 } of P) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], a[i] - r1, b[i] - r2); hi[i] = Math.max(hi[i], a[i] + r1, b[i] + r2); }
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / s) + 5), o = lo.map(v => v - 2 * s), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, k)] = uzaklik(P, o[0] + i * s, o[1] + j * s, o[2] + k * s);
  const vi = new Int32Array(F.length).fill(-1), p = [], q = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, sx = 0, sy = 0, sz = 0; const f = (a, b, d) => F[id(i + a, j + b, k + d)];
    for (const [a, b] of KEN) { const u = f(...a), v = f(...b); if (u < 0 !== v < 0) { const t = u / (u - v); sx += a[0] + (b[0] - a[0]) * t; sy += a[1] + (b[1] - a[1]) * t; sz += a[2] + (b[2] - a[2]) * t; c++; } }
    if (c) { vi[id(i, j, k)] = p.length / 3; p.push(o[0] + (i + sx / c) * s, o[1] + (j + sy / c) * s, o[2] + (k + sz / c) * s); }
  }
  const quad = (a, b, c, d, ters) => ters ? q.push(a, c, b, a, d, c) : q.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = F[id(i, j, k)] < 0;
    if (v !== F[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !v);
    if (v !== F[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !v);
    if (v !== F[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !v);
  }
  const N = p.length / 3, nn = new Float32Array(p.length), cc = new Float32Array(p.length), uv = new Float32Array(N * 2), bb = new Float32Array(N), e = 0.004, col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], g = V(uzaklik(P, x + e, y, z) - uzaklik(P, x - e, y, z), uzaklik(P, x, y + e, z) - uzaklik(P, x, y - e, z), uzaklik(P, x, y, z + e) - uzaklik(P, x, y, z - e)).normalize();
    g.toArray(nn, i * 3); boya(col, x, y, z, g); const t = 0.93 + 0.14 * Math.abs(Math.sin(x * 911 + y * 523 + z * 677) * 43.7 % 1); cc.set([col.r * t, col.g * t, col.b * t], i * 3); uv.set([(x + z) * 9, y * 9], i * 2); bb[i] = tb(ad, x, y, z);
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); G.setAttribute('color', new THREE.BufferAttribute(cc, 3)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G.setAttribute('boy', new THREE.BufferAttribute(bb, 1)); G.setIndex(q); return G;
}
const KEN = (() => { const L = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) L.push([[i & 1, i >> 1 & 1, i >> 2 & 1], [(i | b) & 1, (i | b) >> 1 & 1, (i | b) >> 2 & 1]]); return L; })();

/* ---- pozlar (metre, ön +z) ---- */
export const iki = f => [-1, 1].flatMap(f);
const AYAKTA = [kap([0, 0.236, 0.105], [0, 0.232, 0.0], 0.040, 0.041, 0.030), kap([0, 0.198, 0.112], [0, 0.200, 0.0], 0.041, 0.040, 0.030), kap([0, 0.232, 0.0], [0, 0.236, -0.118], 0.041, 0.039, 0.030), kap([0, 0.200, 0.0], [0, 0.216, -0.095], 0.040, 0.031, 0.030), kap([0, 0.236, -0.118], [0, 0.230, -0.165], 0.039, 0.028, 0.028),
  kap([0, 0.228, 0.120], [0, 0.300, 0.190], 0.040, 0.031, 0.030), kap([0, 0.198, 0.132], [0, 0.270, 0.186], 0.030, 0.027, 0.028),
  ...iki(s => [kap([s * 0.022, 0.254, 0.092], [s * 0.034, 0.196, 0.128], 0.022, 0.022, 0.022), kap([s * 0.035, 0.194, 0.126], [s * 0.037, 0.166, 0.106], 0.022, 0.0165, 0.016), kap([s * 0.024, 0.232, -0.130], [s * 0.040, 0.170, -0.112], 0.040, 0.024, 0.024), kap([s * 0.028, 0.214, -0.158], [s * 0.042, 0.166, -0.142], 0.025, 0.0155, 0.020)])];
const PATI4 = (x, y, z, r = 1) => [-0.0105, -0.0036, 0.0036, 0.0105].map((u, i) => kap([x + u * 0.7 * r, y, z], [x + u * r, y - 0.0012, z + (i % 3 ? 0.0155 : 0.0115) * r], 0.0066 * r, 0.0058 * r, 0.0026));
const OTURAN = [kap([0, 0.078, -0.060], [0, 0.150, -0.012], 0.062, 0.056, 0.03), kap([0, 0.150, -0.012], [0, 0.212, 0.032], 0.056, 0.043, 0.03), kap([0, 0.205, 0.034], [0, 0.288, 0.070], 0.043, 0.031, 0.03), kap([0, 0.150, 0.048], [0, 0.212, 0.058], 0.036, 0.035, 0.028),
  ...iki(s => [kap([s * 0.026, 0.225, 0.028], [s * 0.034, 0.165, 0.062], 0.020, 0.021, 0.022), kap([s * 0.046, 0.088, -0.045], [s * 0.060, 0.058, 0.026], 0.046, 0.030, 0.024), kap([s * 0.060, 0.060, 0.024], [s * 0.058, 0.026, 0.008], 0.028, 0.016, 0.018), kap([s * 0.058, 0.016, 0.004], [s * 0.054, 0.0125, 0.066], 0.0145, 0.0120, 0.012), ...PATI4(s * 0.053, 0.0095, 0.072), kap([s * 0.029, 0.160, 0.068], [s * 0.023, 0.090, 0.082], 0.0215, 0.0135, 0.014), kap([s * 0.023, 0.090, 0.082], [s * 0.021, 0.022, 0.094], 0.0130, 0.0108, 0.012), kap([s * 0.021, 0.0125, 0.094], [s * 0.021, 0.0118, 0.104], 0.0125, 0.0120, 0.007), ...PATI4(s * 0.021, 0.0095, 0.104)]),
  ...[[-0.02, -0.11], [0.05, -0.115], [0.098, -0.07], [0.115, -0.005], [0.105, 0.06], [0.07, 0.112], [0.02, 0.135]].slice(0, -1).map(([x, z], i, A) => { const b = [[0.05, -0.115], [0.098, -0.07], [0.115, -0.005], [0.105, 0.06], [0.07, 0.112], [0.02, 0.135]][i]; return kap([x, 0.0145, z], [b[0], 0.0135, b[1]], 0.0132 - i * 0.0006, 0.0126 - i * 0.0006, 0.010); })];
const YATAN = [kap([0, 0.066, 0.090], [0, 0.068, 0.0], 0.052, 0.056, 0.03), kap([0, 0.068, 0.0], [0, 0.074, -0.090], 0.056, 0.060, 0.03), kap([0, 0.090, 0.110], [0, 0.146, 0.160], 0.042, 0.031, 0.03), kap([0, 0.060, 0.120], [0, 0.100, 0.152], 0.032, 0.028, 0.028), ...iki(s => [kap([s * 0.028, 0.105, 0.070], [s * 0.038, 0.060, 0.105], 0.021, 0.022, 0.022), kap([s * 0.042, 0.072, -0.095], [s * 0.062, 0.050, -0.030], 0.046, 0.029, 0.024), kap([s * 0.062, 0.018, -0.045], [s * 0.060, 0.0125, 0.014], 0.0150, 0.0120, 0.012), ...PATI4(s * 0.060, 0.0095, 0.018), kap([s * 0.037, 0.045, 0.100], [s * 0.032, 0.020, 0.130], 0.021, 0.0135, 0.014), kap([s * 0.032, 0.0165, 0.128], [s * 0.026, 0.0125, 0.182], 0.0130, 0.0118, 0.010), ...PATI4(s * 0.0255, 0.0095, 0.186)]),
  ...[[0, -0.15], [0.06, -0.165], [0.105, -0.12], [0.12, -0.05], [0.112, 0.02]].map(([x, z], i) => { const b = [[0.06, -0.165], [0.105, -0.12], [0.12, -0.05], [0.112, 0.02], [0.09, 0.07]][i]; return kap([x, 0.0145, z], [b[0], 0.0135, b[1]], 0.0135 - i * 0.0006, 0.0129 - i * 0.0006, 0.01); })];
const KAFA = [kap([0, 0.008, -0.010], [0, 0.006, 0.008], 0.0355, 0.0335, 0.012), ...iki(s => [kap([s * 0.017, -0.009, 0.004], [s * 0.014, -0.011, 0.018], 0.0215, 0.0185, 0.014), kap([s * 0.0085, -0.0145, 0.030], [s * 0.0074, -0.0155, 0.0420], 0.0118, 0.0098, 0.007), kap([s * 0.0125, 0.0165, 0.026], [s * 0.0170, 0.0165, 0.023], 0.0085, 0.0080, 0.009)]), kap([0, 0.006, 0.026], [0, -0.0040, 0.0460], 0.0094, 0.0066, 0.009), kap([0, -0.024, 0.018], [0, -0.0255, 0.0350], 0.0120, 0.0084, 0.007)];
/* kulak: öne bakan, içi oyuk üçgen külah */
const KULAK = s => [kap([s * -0.0085, 0.000, 0], [s * 0.004, 0.036, -0.001], 0.0052, 0.0016, 0.005), kap([s * 0.0105, -0.003, -0.002], [s * 0.004, 0.036, -0.001], 0.0052, 0.0016, 0.005), kap([0, 0.000, -0.005], [s * 0.003, 0.030, -0.0045], 0.0070, 0.0014, 0.008)];
const ON = [[kap([0, 0.012, 0.002], [0, -0.026, -0.002], 0.0180, 0.0135, 0.012), kap([0, -0.026, -0.002], [0, -0.078, -0.004], 0.0135, 0.0102, 0.010)], [kap([0, 0.002, 0], [0, -0.006, 0.001], 0.0108, 0.0108, 0.006), kap([0, -0.004, 0], [0, -0.068, 0.004], 0.0104, 0.0092, 0.008), kap([0, -0.0800, 0.004], [0, -0.0805, 0.014], 0.0118, 0.0112, 0.007), ...PATI4(0, -0.0840, 0.015)]];
const ARKA = [[kap([0, 0.012, 0.004], [0, -0.030, -0.012], 0.0235, 0.0150, 0.014), kap([0, -0.030, -0.012], [0, -0.070, -0.036], 0.0145, 0.0098, 0.010)], [kap([0, 0.006, -0.006], [0, -0.002, -0.003], 0.0092, 0.0104, 0.006), kap([0, -0.002, -0.001], [0, -0.070, 0.015], 0.0100, 0.0090, 0.008), kap([0, -0.0815, 0.018], [0, -0.0820, 0.031], 0.0116, 0.0110, 0.007), ...PATI4(0, -0.0855, 0.032)]];
/* tüyün yönü: sırtta geriye, göğüs ve boyunda aşağı, bacakta aşağı, yüzde burundan geriye */
const TARA = (p, x, y, z, poz) => p === 'govde' ? (poz === 'oturan' && y > 0.05 ? [Math.sign(x) * 0.15, -1, z > 0.02 ? -0.05 : -0.45] : [Math.sign(x) * 0.12, z > 0.12 ? -1 : -0.35, z > 0.12 ? -0.3 : -1]) : p === 'kafa' ? [Math.sign(x) * 0.35, z > 0.025 ? 0.10 : -0.25, -1] : p === 'kulak' ? [0, 1, -0.2] : p === 'kuyruk' ? [0, -0.2, -1] : [0, -1, -0.2];

/* ---- tüy renkleri ---- */
const gur = (x, y, z) => Math.sin(x * 23 + Math.sin(z * 19) * 1.4) + Math.sin(y * 27 + x * 11) + Math.sin(z * 21 - y * 9);
const tekir = (a, b, k) => (c, x, y, z, n, p) => { const t = Math.sin(z * 118 + Math.sin(y * 34) * 1.3 + Math.abs(x) * 26); c.set(a).lerp(C(b), Math.max(0, Math.min(1, (t - 0.15) * 2.2)) * Math.max(0, Math.min(1, 0.55 + n.y * 0.8)) * 0.85); if (n.y < -0.2) c.lerp(C(k), 0.75); if (p === 'kafa') { if (z > 0.03 && y < -0.004) c.lerp(C(k), 0.85); if (y > 0.016 && z > -0.01 && Math.sin(x * 330) > 0.2) c.lerp(C(b), 0.6); } if (p === 'pati' && y < -0.132) c.lerp(C(k), 0.7); };
const TUY = {
  sarman: tekir('#d9924a', '#a9591f', '#f3dfc2'), tekirgri: tekir('#8d867c', '#38332f', '#cfc7ba'),
  siyah: (c, x, y, z, n) => c.set('#1c1b1d').lerp(C('#3a3331'), Math.max(0, n.y) * 0.35),
  smokin: (c, x, y, z, n, p) => { c.set('#1d1c1e'); const g = p === 'kafa' ? z > 0.026 && Math.abs(x) < 0.012 + Math.max(0, -y) * 0.9 && y < 0.012 : p === 'pati' ? y < -0.108 : z > 0.06 && n.z > 0.15 && Math.abs(x) < 0.045 && y > 0.09 || y < 0.024 && z > 0.05; if (g) c.set('#f1ede6'); },
  ucrenk: (c, x, y, z, n, p) => { c.set('#f2ece2'); const o = p === 'kafa' ? 1.7 : 0, g = gur(x * 1.5 + o, y * 1.5, z * 1.5); if (n.y > -0.35 && p !== 'pati') { if (g > 0.75) c.set('#c9793a'); else if (g < -0.85) c.set('#2a2523'); } if (p === 'kafa' && z > 0.03 && Math.abs(x) < 0.014) c.set('#f2ece2'); },
  beyazgri: (c, x, y, z, n, p) => { c.set('#efebe4'); if (p === 'kafa' ? y > 0.008 && Math.abs(x) > 0.007 : p !== 'pati' && n.y > 0.25 && gur(x, y, z + 0.4) > -0.2) c.set('#7f7c7b'); },
};
const KARISIM = { sarman: '#b9803a', tekirgri: '#a7b24a', siyah: '#d2a52c', smokin: '#7fa04a', ucrenk: '#c98f2e', beyazgri: '#7fb0c4' };

let kurk = null, katlar = null, GOZM = null; export const KAT = matchMedia('(pointer:coarse)').matches ? 9 : 16;
export function mat0(o, u = {}) { const m = new THREE.MeshStandardMaterial(o); m.userData = u; return lit(m, zones.dis); }
const rgbe = (r, g, b) => { const m = Math.max(r, g, b, 1e-6), e = Math.ceil(Math.log2(m)) , s = 256 / 2 ** e; return [Math.min(255, r * s), Math.min(255, g * s), Math.min(255, b * s), e + 128]; };
export function isik(g, gun, lamba) {                                    // gövdenin altı daha loş
  const n = g.attributes.normal, N = n.count, A = new Uint8Array(N * 4), B = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) { const k = 0.42 + 0.58 * Math.max(0, n.getY(i) * 0.5 + 0.5); A.set(rgbe(...lamba.map(v => v * k)), i * 4); B.set(rgbe(...gun.map(v => v * k)), i * 4); }
  g.setAttribute('bLamp', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('bDay', new THREE.BufferAttribute(B, 4, true)); return g;
}
function kedi(tuy, poz, L, olcek = 1) {
  const boya = p => (c, x, y, z, n) => TUY[tuy](c, x, y, z, n, p), post = kurk || (kurk = mat0({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.5 }, { kurk: 1, kat: 0, tara: 1 })), tuyler = [];
  katlar ||= Array.from({ length: KAT }, (_, i) => mat0({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.4 }, { kurk: 1, kat: (i + 1) / KAT, tara: 1 }));   // iç içe ince katmanlar: yakından tek tek tüy gibi görünür
  const mesh = (P, p, s, dy = 0) => { const G = isik(ag(P, dy ? (c, x, y, z, n) => boya(p)(c, x, y + dy, z, n) : boya(p), s, p), ...L), A = G.attributes.position, N = G.attributes.normal, Q = new Float32Array(A.count * 3), v = V(0, 0, 0), nn = V(0, 0, 0); for (let i = 0; i < A.count; i++) { nn.fromBufferAttribute(N, i); v.set(...TARA(p, A.getX(i), A.getY(i), A.getZ(i), poz)); v.addScaledVector(nn, -v.dot(nn)); if (v.lengthSq() < 1e-6) v.set(0, -1, 0); v.normalize().toArray(Q, i * 3); } G.setAttribute('tara', new THREE.BufferAttribute(Q, 3)); const m = new THREE.Mesh(G, post); for (const k of katlar) { const f = new THREE.Mesh(m.geometry, k); f.visible = false; m.add(f); tuyler.push(f); } return m; };
  const g = new THREE.Group(), govde = new THREE.Group(), kafa = new THREE.Group(); g.add(govde); govde.add(mesh(poz === 'ayakta' ? AYAKTA : poz === 'oturan' ? OTURAN : YATAN, 'govde', 0.0056));
  kafa.position.set(...(poz === 'ayakta' ? [0, 0.312, 0.21] : poz === 'oturan' ? [0, 0.305, 0.086] : [0, 0.165, 0.176])); kafa.scale.setScalar(1.24); kafa.add(mesh(KAFA, 'kafa', 0.0032)); govde.add(kafa);
  /* göz: kapak çizgisi, dikey gözbebekli ıslak küre; burun: küçük üçgen, altında ağız çizgisi */
  const koyuB = tuy === 'siyah' || tuy === 'smokin', kapakM = mat0({ color: '#15110f', roughness: 0.4 }), pembe = mat0({ color: koyuB ? '#2b2224' : '#b9756c', roughness: 0.42 }), koyM = (geo, m, x, y, z, u = kafa) => { const b = new THREE.Mesh(isik(geo, ...L), m); b.position.set(x, y, z); u.add(b); return b; }, kapak = [], ici = mat0({ color: koyuB ? '#3a2c2c' : '#b98a80', roughness: 0.8 });
  GOZM ||= mat0({ vertexColors: true, roughness: 0.03, envMapIntensity: 1.8 }, {});
  for (const s of [-1, 1]) { const [ex, ey, ez] = gozYeri(), hl = new THREE.Group(); hl.position.set(s * ex, ey, ez); hl.rotation.set(-0.08, s * 0.44, s * 0.26); kafa.add(hl);
    koyM(new THREE.TorusGeometry(0.0092, 0.0015, 10, 32).scale(1.08, 0.74, 0.9), kapakM, 0, 0, 0.0008, hl); koyM(new THREE.SphereGeometry(0.0097, 22, 16).scale(1.06, 0.74, 0.5), kapakM, 0, 0, -0.0024, hl);
    const g = new THREE.SphereGeometry(0.0094, 32, 26), A = g.attributes.position, c = new Float32Array(A.count * 3), kI = new THREE.Color(KARISIM[tuy]), kk = new THREE.Color(); for (let i = 0; i < A.count; i++) { const x = A.getX(i) / 0.0094, y = A.getY(i) / 0.0094, r = Math.hypot(x, y), b = Math.hypot(x / 0.34, y / 0.82); kk.copy(kI).multiplyScalar(A.getZ(i) < 0 || r > 0.93 ? 0.10 : b < 1 ? 0.012 : 0.62 + 0.55 * yu(0.35, 0.85, r) - 0.35 * yu(0.82, 0.93, r)); kk.toArray(c, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const b = koyM(g.scale(1, 0.80, 0.46), GOZM, 0, 0, 0.0004, hl); if (poz === 'yatan') { b.scale.y = 0.45; hl.scale.y = 0.62; } kapak.push(b);
    const h = new THREE.Group(); h.position.set(s * 0.0205, 0.0315, -0.004); h.rotation.set(-0.10, s * 0.30, s * -0.26); h.add(mesh(KULAK(s), 'kulak', 0.0026)); const u = new THREE.Shape(); u.moveTo(s * -0.0070, 0.002); u.lineTo(s * 0.0090, 0); u.lineTo(s * 0.0038, 0.029); u.closePath(); const im = koyM(new THREE.ShapeGeometry(u), ici, 0, 0, 0.0010, h); im.material.side = THREE.DoubleSide; kafa.add(h); }
  { const b = new THREE.SphereGeometry(0.0046, 20, 14), P = b.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 0.0046; P.setX(i, P.getX(i) * (1.15 + 0.35 * y)); P.setY(i, P.getY(i) * 0.72); P.setZ(i, P.getZ(i) * 0.62); } b.computeVertexNormals(); koyM(b, pembe, 0, -0.0040, 0.0520); koyM(new THREE.CapsuleGeometry(0.0005, 0.0055, 3, 6), kapakM, 0, -0.0110, 0.0512); for (const s of [-1, 1]) koyM(new THREE.TorusGeometry(0.0056, 0.0005, 5, 14, 1.9).rotateZ(s > 0 ? 3.5 : 4.02), kapakM, s * 0.0052, -0.0102, 0.0502); }
  const w = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) w.push(s * 0.012, -0.0115 - i * 0.002, 0.0480, s * (0.060 + i * 0.002), -0.004 - i * 0.008, 0.038 - i * 0.003); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); kafa.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#d9d4cc', transparent: true, opacity: 0.35 })));
  const bacak = [], kuyruk = [];
  if (poz === 'ayakta') {
    for (const [x, z, P] of [[-0.037, 0.105, ON], [0.037, 0.105, ON], [-0.043, -0.135, ARKA], [0.043, -0.135, ARKA]]) { const h = new THREE.Group(), d = new THREE.Group(); h.position.set(x, 0.1715, z); h.add(mesh(P[0], 'pati', 0.0044)); d.position.set(0, P === ON ? -0.078 : -0.073, P === ON ? -0.004 : -0.036); d.add(mesh(P[1], 'pati', 0.0030, P === ON ? -0.078 : -0.073)); h.add(d); govde.add(h); bacak.push([h, d, P === ON]); }
    let u = govde, y = 0.238, z = -0.178; for (let i = 0; i < 8; i++) { const k = new THREE.Group(); k.position.set(0, i ? 0 : y, i ? -0.034 : z); k.add(mesh([kap([0, 0, 0], [0, 0, -0.034], 0.0145 - i * 0.0006, 0.0139 - i * 0.0006)], 'kuyruk', 0.0052)); u.add(k); u = k; kuyruk.push(k); }
  }
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(poz === 'ayakta' ? 0.24 : 0.36, poz === 'ayakta' ? 0.5 : 0.42).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); golge.position.y = 0.006; golge.renderOrder = 2; g.add(golge);
  g.scale.setScalar(1.08 * olcek); return { g, tuyler, yakin: 0, hal: 'dur', sure: 2 + Math.random() * 5, ot: 0, ger: 0, yal: 0, govde, kafa, kapak, bacak, kuyruk, poz, faz: Math.random() * 9, kir: 2 + Math.random() * 4, bas: kafa.position.clone(), ya: 0 };
}

export const bosYol = hit => (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.15); for (let i = 1; i <= n; i++) if (hit(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false; return true; };
export const don = (a, b) => ((b - a + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI;

/* Güneşli açık alan ve gece için kaldırımdan ölçülmüş yaklaşık ışık */
const L = [[1.15, 1.2, 1.3], [0.05, 0.042, 0.03]];
/* sevilen kedinin üstünden yükselip kaybolan küçük kalpler */
function kalpler(scene) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(-18, 58, 18, 2, 64, 38); g.bezierCurveTo(110, 2, 146, 58, 64, 112); g.fillStyle = '#ffffff'; g.fill();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const RENK = ['#ff2f55', '#ff5f86', '#f0203f'], L = [];
  for (let i = 0; i < 16; i++) { const m = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }), s = new THREE.Sprite(m); s.visible = false; s.renderOrder = 5; s.onBeforeRender = r => { m.color.set(RENK[i % 3]).multiplyScalar(0.8 / r.toneMappingExposure); }; scene.add(s); L.push({ s, m, t: 9 }); }
  return { cikar(x, y, z) { const h = L.find(h => h.t > 1.7); if (h) Object.assign(h, { t: 0, x: x + (Math.random() - 0.5) * 0.16, y, z: z + (Math.random() - 0.5) * 0.16, f: Math.random() * 6, b: 0.045 + Math.random() * 0.035 }); },
    yuru(dt) { for (const h of L) { if (h.t > 1.7) { h.s.visible = false; continue; } h.t += dt; const u = Math.min(1, h.t / 1.7); h.s.visible = true; h.s.position.set(h.x + Math.sin(h.f + h.t * 3.2) * 0.022, h.y + 0.40 * (1 - (1 - u) ** 1.6), h.z); h.s.scale.setScalar(h.b * Math.min(1, u * 7) * (1 + 0.08 * Math.sin(h.t * 9))); h.m.opacity = Math.min(1, (1 - u) * 2.2); } } };
}
export function kediler(scene, hit, ground, isikNe) {
  const K = [], koy = (tuy, poz, x, y, z, ry, o) => { const k = kedi(tuy, poz, isikNe(x, z, ground(x, z)) || L, o); k.g.position.set(x, y, z); k.g.rotation.y = ry; scene.add(k.g); K.push(k); return k; };
  koy('tekirgri', 'oturan', -2.42, 0.22, 24.02, 0.2); koy('siyah', 'yatan', -5.55, 0.285, 30.55, -2.0); koy('ucrenk', 'oturan', -10.3, -1.03, 27.35, 0.9, 0.96); koy('beyazgri', 'yatan', 9.4, -0.76, 24.6, 0.5);
  const gez = [['sarman', 0.9, 14.6, [-3.4, 4.2, 10, 17.8]], ['smokin', 1.2, 27.9, [-7.5, 7, 26.7, 28.7]]].map(([t, x, z, R]) => Object.assign(koy(t, 'ayakta', x, ground(x, z), z, 1), { R, x, z, yon: 1, hedef: null, bekle: 1.5, hiz: 0, adim: 0 }));
  const bos = bosYol(hit), kalp = kalpler(scene);
  let T = 0;
  return Object.assign((dt, me, sakin) => {
    T += dt; kalp.yuru(dt); if (sakin && T > dt * 1.5) return;
    for (const k of K) {
      const p = k.g.position, dx = me.x - p.x, dz = me.z - p.z, D = Math.hypot(dx, dz), t = T + k.faz;
      const yk = D < 7; if (yk !== k.yakin) { k.yakin = yk; for (const f of k.tuyler) f.visible = yk; }
      /* ne yapıyor: etrafa bakma, yalanma, gerinme, oturma. Süreler her kedide ayrı */
      if ((k.sure -= dt) < 0) { const r = Math.random(), u = k.R && !k.hedef; k.hal = D < 2.2 ? 'dur' : k.poz === 'yatan' ? (r < 0.25 ? 'yalan' : 'uyu') : k.poz === 'oturan' ? (r < 0.4 ? 'yalan' : r < 0.6 ? 'uyu' : 'dur') : u ? (r < 0.5 ? 'otur' : r < 0.68 ? 'geri' : 'dur') : 'dur'; k.sure = { yalan: 4 + Math.random() * 5, uyu: 8 + Math.random() * 14, geri: 3.4, otur: 9 + Math.random() * 14, dur: 3 + Math.random() * 7 }[k.hal]; if (k.R && u && k.hal !== 'dur') k.bekle = k.sure + 0.8; k.yn = Math.random() < 0.5 ? 1 : -1; }
      /* sevilme (tıklanınca): gezen kedi yanına gelir, başını uzatıp sürter, gözlerini kısar, kuyruğu diker */
      if (k.sev > 0) { if ((k.kalp = (k.kalp || 0) - dt) < 0) { k.kalp = 0.32 + Math.random() * 0.25; const f = k.poz === 'ayakta' ? 0.24 : 0.09; kalp.cikar(p.x + Math.sin(k.g.rotation.y) * f, p.y + (k.poz === 'yatan' ? 0.27 : 0.42), p.z + Math.cos(k.g.rotation.y) * f); } k.sev -= dt; k.alis = 25; k.hal = 'dur'; k.sure = 2; k.kac = 0; } else if (k.alis > 0) k.alis -= dt; const sv = k.sv = (k.sv || 0) + ((k.sev > 0 && !(k.R && k.hedef) ? 1 : 0) - (k.sv || 0)) * (1 - Math.exp(-dt * 3));
      if (k.kac) { k.hal = 'dur'; k.sure = 3; }
      const gec = (ad, h, v) => { k[ad] += Math.max(-dt * v, Math.min(dt * v, (k.hal === h ? 1 : 0) - k[ad])); const q = k[ad]; return q * q * (3 - 2 * q); }, ot = gec('ot', 'otur', 0.95), ger = gec('ger', 'geri', 0.9), yal = gec('yal', 'yalan', 1.3), uy = k.poz === 'ayakta' ? 0 : k.ya += ((k.hal === 'uyu' ? 1 : 0) - k.ya) * (1 - Math.exp(-dt * 0.7));
      const nk = (a, b) => { const i = Math.floor(t * a), f = Math.min(1, (t * a - i) / 0.16), q = n => { const s = Math.sin((n + k.faz * 5.1) * b) * 43758.5; return (s - Math.floor(s)) * 2 - 1; }; return q(i) + (q(i + 1) - q(i)) * f * f * (3 - 2 * f); };   // kedi gibi: hızlı döner, sonra uzun uzun bakar
      let bak = nk(0.31, 12.9) * 0.75, egik = nk(0.24, 78.2) * 0.14;
      if (D < 3.2 && D > 0.3) { const a = don(k.g.rotation.y, Math.atan2(dx, dz)); if (Math.abs(a) < 1.7) { bak = Math.max(-1.05, Math.min(1.05, a)); egik = -Math.min(0.55, Math.atan2(me.y - p.y - 0.3, D) * 0.75); } }
      egik += k.sonKs || 0; if (yal > 0.01) { bak += (k.yn * (0.95 + Math.sin(t * 0.8) * 0.12) - bak) * yal; egik += (0.55 + Math.max(0, Math.sin(t * 9.5)) * 0.22 - egik) * yal; } if (uy > 0.01 && D > 2.4) { bak *= 1 - uy * 0.7; egik += uy * 0.24; }
      if (sv > 0.01) { const a = Math.max(-1, Math.min(1, don(k.g.rotation.y, Math.atan2(dx, dz)))); bak += (a * 0.7 + Math.sin(t * 2.6) * 0.42 - bak) * sv; egik += ((k.sonKs || 0) - 0.34 + Math.sin(t * 2.6 + 1.1) * 0.20 - egik) * sv; } k.kafa.rotation.z = Math.sin(t * 2.6 - 0.5) * 0.42 * sv; k.govde.rotation.z = Math.sin(t * 1.3) * 0.06 * sv;
      const s = 1 - Math.exp(-dt * (yal > 0.2 ? 11 : 6)); k.kafa.rotation.y += (bak - k.kafa.rotation.y) * s; k.kafa.rotation.x += (egik - k.kafa.rotation.x) * s;
      k.kir -= dt; const kp = k.kir < 0 ? 0.08 : 1 - 0.88 * Math.max(uy, yal * 0.75) * (D > 2.4 ? 1 : 0.3) - 0.72 * sv * (1 - uy); if (k.kir < -0.14) k.kir = 2 + Math.random() * 5; if (k.poz !== 'yatan') { k.kapak.forEach((g, i) => { g.scale.y = kp; }); }
      k.govde.scale.y = 1 + Math.sin(t * 2.1) * (k.R ? 0.004 : 0.011); k.govde.scale.x = 1 + Math.sin(t * 2.1 - 0.4) * 0.007;
      if (!k.R) continue;
      /* dolaşma: hedef seç, dön, yürü, dur; yaklaşan ziyaretçiden biraz uzaklaş */
      if (k.sev > 0) { const hx = me.x - dx / D * 0.62, hz = me.z - dz / D * 0.62; k.hedef = D > 0.8 && bos(k.x, k.z, hx, hz) ? [hx, hz] : null; k.bekle = 3; if (!k.hedef) k.yon += Math.max(-dt * 2, Math.min(dt * 2, don(k.yon, Math.atan2(dx, dz) + Math.sin(t * 0.9) * 0.5))); } else if (D < 0.75 && !k.kac && !(k.alis > 0)) { k.kac = 1; k.hedef = null; k.bekle = 0; } if (D > 1.6) k.kac = 0;
      if (!k.hedef && (k.bekle -= dt) < 0) for (let i = 0; i < 24; i++) { const x = k.R[0] + Math.random() * (k.R[1] - k.R[0]), z = k.R[2] + Math.random() * (k.R[3] - k.R[2]), u = Math.hypot(x - k.x, z - k.z); if (u < 1.2 || u > 6 || k.kac && Math.hypot(x - me.x, z - me.z) < D + 0.8 || !bos(k.x, k.z, x, z)) continue; k.hedef = [x, z]; break; }
      let v = 0;
      if (k.hedef) { const hx = k.hedef[0] - k.x, hz = k.hedef[1] - k.z, u = Math.hypot(hx, hz), a = don(k.yon, Math.atan2(hx, hz)); k.yon += Math.max(-dt * 2.6, Math.min(dt * 2.6, a)); v = ot + ger > 0.12 ? 0 : (Math.abs(a) > 1 ? 0.12 : k.kac ? 1.05 : k.sev > 0 ? 0.8 : 0.46 + 0.06 * Math.sin(t * 0.7)) * Math.min(1, 0.35 + u * 0.9); if (u < 0.15) { k.hedef = null; k.bekle = 2.5 + Math.random() * 6; } } else if (k.bekle < -1) k.bekle = 1;
      k.hiz += (v - k.hiz) * (1 - Math.exp(-dt * 3.4)); const nx = k.x + Math.sin(k.yon) * k.hiz * dt, nz = k.z + Math.cos(k.yon) * k.hiz * dt; if (!hit(nx, nz) || hit(k.x, k.z)) { k.x = nx; k.z = nz; } else { k.hedef = null; k.bekle = 0.4; k.hiz = 0; }
      p.set(k.x, p.y + (ground(k.x, k.z) + 0.012 - p.y) * (1 - Math.exp(-dt * 9)), k.z); k.g.rotation.y = k.yon;
      const G = Math.min(1, k.hiz / 0.45); k.adim += k.hiz * dt * 21; k.govde.position.y = Math.abs(Math.sin(k.adim)) * 0.004 * G; k.govde.rotation.z = Math.sin(k.adim) * 0.018 * G + Math.sin(t * 1.3) * 0.10 * sv; k.govde.rotation.y = Math.sin(k.adim) * 0.03 * G;
      /* oturma: arka iner, ön ayaklar dik kalır. gerinme: ön yere uzanır, arka yüksekte */
      const eg = -0.62 * ot + 0.36 * ger; k.govde.rotation.x = eg; k.govde.position.y += -0.052 * ot - 0.045 * ger; k.govde.position.z = 0.02 * ot - 0.03 * ger; k.kafa.rotation.x -= 0; k.kafa.position.set(k.bas.x, k.bas.y - Math.sin(k.adim * 2) * 0.004 * G, k.bas.z); const ks = eg * 0.9;
      k.bacak.forEach(([h, d, on], i) => { const f = k.adim + [0, Math.PI, Math.PI * 0.55, Math.PI * 1.55][i], w = Math.sin(f), up = Math.max(0, Math.cos(f)); h.rotation.x = (-w * 0.42 - (on ? up * 0.18 : -up * 0.1)) * G; d.rotation.x = (on ? up * 0.75 : -up * 0.55 + Math.max(0, w) * 0.12) * G; if (on) { h.rotation.x += 0.60 * ot - 1.35 * ger; d.rotation.x += 0.02 * ot + 0.10 * ger; } else { h.rotation.x += -0.72 * ot - 0.36 * ger; d.rotation.x += 1.62 * ot; } }); k.sonKs = -ks;
      k.kuyruk.forEach((q, i) => { q.rotation.x = (i ? 0.17 - (i > 5 ? 0.3 : 0) : 0.55) * (1 - ot) + (i ? 0.03 : 0.55) * ot + (i ? -0.10 : -0.5) * ger + ((i ? 0.10 : 0.85) - (i ? 0.17 : 0.55)) * sv * (1 - ot) + Math.sin(t * 1.3 + i * 0.4) * 0.03; q.rotation.y = Math.sin(t * (1.1 + 0.5 * Math.sin(k.faz)) - i * 0.55) * (0.07 + 0.07 * Math.max(0, nk(0.4, 21.7))) + (i ? 0.16 * ot : 0.3 * ot); });
    }
  }, { K });
}
