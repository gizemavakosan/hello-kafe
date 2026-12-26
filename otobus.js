// Belediye otobüsü: ön -x, yer y=0, kapılar -z yanında. Hesaplanmış ışığa girmez (trafik.js, parca), rastgele sayı kullanmaz.
// Gövde bir çevre çizgisinin yükseklik boyunca kaydırılmasıdır; pencere, kapı ve tekerlek yuvaları gerçek boşluktur, içerisi görünür.
import * as THREE from 'three';
import { mat, V, add, box, soft, rod, plane, texMat, cyl, ball } from './kit.js';
import { renk, KAPI } from './sokak.js';
import * as T from './textures.js';
import { plaka } from './cizim.js';
const H2 = Math.PI / 2, PI = Math.PI, W = 1.25, XS = 5.2, TEKER_ = [-3.25, 3.1], KY = 0.485, KR = 0.60; export const TEKER = TEKER_;
const std = (o, u = {}) => { const m = new THREE.MeshStandardMaterial(o); m.userData = { L: 99, ...u }; return m; }; let M = null; const BOYA = {};
const malz = () => M ||= { alt: std({ color: '#1b1c1e', roughness: 0.62 }, { toz: 1 }), lastik: std({ color: '#0d0d0e', roughness: 0.5 }), cam: std({ color: '#1c2624', roughness: 0.035, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 2.1, side: THREE.DoubleSide }), camK: std({ color: '#0b0f10', roughness: 0.04, envMapIntensity: 1.9 }), dis: std({ color: '#17181a', roughness: 0.84 }), jant: std({ color: '#a4a6a8', roughness: 0.42, metalness: 0.7 }, { toz: 1 }), koyuJant: std({ color: '#3a3b3d', roughness: 0.6, metalness: 0.5 }), far: std({ color: '#f3f5f7', roughness: 0.12, metalness: 0.85, envMapIntensity: 1.8 }), lens: std({ color: '#dfe8ee', roughness: 0.03, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 2.4 }), sinyal: std({ color: '#d9720f', roughness: 0.2 }), stop: std({ color: '#7d0d0c', roughness: 0.16, envMapIntensity: 1.4 }), derz: std({ color: '#101112', roughness: 0.9 }), cizgi: std({ color: '#0c0b08', roughness: 0.9, transparent: true, opacity: 0.50, depthWrite: false }), beyaz: std({ color: '#e8e8e4', roughness: 0.42 }, { toz: 1 }), kuyu: std({ color: '#0a0a0b', roughness: 0.95 }),
  zemin: std({ color: '#4d5257', roughness: 0.7 }), koltuk: std({ color: '#27406b', roughness: 0.85 }), koltukS: std({ color: '#2b2d31', roughness: 0.5 }), tutamak: std({ color: '#d9a41c', roughness: 0.35 }), tavan: std({ color: '#c9ccce', roughness: 0.7 }), kayis: std({ color: '#1d1e20', roughness: 0.6 }), ten: std({ color: '#a87558', roughness: 0.6 }), gomlek: std({ color: '#8fa7c0', roughness: 0.9 }), sacM: std({ color: '#1e1815', roughness: 0.9 }) };
/* ---- gövde yüzeyi: s yan (+1/-1), x boyuna, y yükseklik ---- */
const TAVAN = 2.72, R = 0.27, ka = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const zy = y => W - 0.055 * ka(1.15, 2.72, y) - 0.03 * ka(0.62, 0.32, y);
const yan = s => (x, y) => { const e = y > TAVAN ? Math.min(1, (y - TAVAN) / (R * H2)) * H2 : 0; return [x, y > TAVAN ? TAVAN + R * Math.sin(e) : y, s * (zy(Math.min(y, TAVAN)) - R * (1 - Math.cos(e)))]; };
/* ön/arka yüz: a −1..1 enine; ön cam geriye yatık, köşeler yuvarlak, orta hafif bombeli */
const uc = on => (a, y) => { const e = y > TAVAN ? Math.min(1, (y - TAVAN) / (R * H2)) * H2 : 0, i = R * (1 - Math.cos(e)), hw = zy(Math.min(y, TAVAN)) - i, f = a * H2, yy = y > TAVAN ? TAVAN + R * Math.sin(e) : y, d = on ? 0.30 - 0.155 * ka(1.02, 2.9, y) + 0.012 * ka(0.7, 0.45, y) : 0.30 - 0.05 * ka(1.2, 2.7, y), n = 0.42, c = Math.pow(Math.max(0, Math.cos(f)), n), z = Math.sign(a) * Math.pow(Math.abs(Math.sin(f)), n) * hw; return [(on ? -1 : 1) * (XS - i + d * c * (0.93 + 0.07 * (1 - (z / hw) ** 2))), yy, z]; };
/* ön/arka yüzde enine metreden parametreye */
const az = z => Math.sign(z) * Math.asin(Math.min(1, Math.pow(Math.abs(z) / 1.225, 1 / 0.42))) / H2;
/* parametre uzayındaki üçgen/dörtgen ızgarayı yüzeye oturtur; normal sonlu farkla */
function ser(f, S, m, ters, kal = 0) {
  const P = [], N = [], U = [], I = [], a = V(), b = V(), e = 1e-3, k = S[0].length; for (const s of S) for (const [u, v] of s) { const p = f(u, v), p1 = f(u + e, v), p0 = f(u - e, v), q1 = f(u, v + e), q0 = f(u, v - e); a.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); b.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]); a.cross(b); if (a.lengthSq() < 1e-14) a.set(0, 1, 0); a.normalize(); if (ters) a.negate(); P.push(p[0] + a.x * kal, p[1] + a.y * kal, p[2] + a.z * kal); N.push(a.x, a.y, a.z); U.push(u, v); }
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < k - 1; j++) { const q = i * k + j, r = q + k; for (const t of [[q, r, q + 1], [r, r + 1, q + 1]]) { const [A, B, C] = t.map(i => V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])), n = B.clone().sub(A).cross(C.clone().sub(A)); if (n.lengthSq() < 1e-14) continue; n.dot(V(N[t[0] * 3], N[t[0] * 3 + 1], N[t[0] * 3 + 2])) < 0 ? I.push(t[0], t[2], t[1]) : I.push(...t); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); add(g, m);
}
const ara = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const dolu = (f, m, u0, u1, v0, v1, nu, nv, t, kal) => ser(f, ara(u0, u1, nu).map(u => ara(v0, v1, nv).map(v => [u, v])), m, t, kal);
/* yuvarlak köşeli pencere; köşe yarıçapı uv oranına göre (ku: u biriminin metre karşılığı) */
const NK = 40, hat = (cx, cy, w, h, r, ku) => Array.from({ length: NK + 1 }, (_, i) => { const t = i / NK * 2 * PI + PI / 4, c = Math.cos(t), s = Math.sin(t), k = 1 / Math.max(Math.abs(c), Math.abs(s)), W2 = w * ku, X = c * k * W2, Y = s * k * h, dx = Math.abs(X) - (W2 - r), dy = Math.abs(Y) - (h - r); let x = X, y = Y; if (dx > 0 && dy > 0) { const l = Math.hypot(dx, dy); x = Math.sign(X) * (W2 - r + dx / l * r); y = Math.sign(Y) * (h - r + dy / l * r); } return [cx + x / ku, cy + y]; });
function pencere(f, boya, u0, u1, v0, v1, w0, w1, y0, y1, t, { r = 0.09, ku = 1, fit = 0.035, cam = 0 } = {}) {
  const cx = (w0 + w1) / 2, cy = (y0 + y1) / 2, w = (w1 - w0) / 2, h = (y1 - y0) / 2, H = hat(cx, cy, w, h, r, ku), F = hat(cx, cy, w + fit / ku, h + fit, r + fit, ku), m = malz();
  const D = H.map((_, i) => { const a = i / NK * 2 * PI + PI / 4, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c), Math.abs(s)), X = c * k, Y = s * k; return [X > 0 ? cx + X * (u1 - cx) : cx + X * (cx - u0), Y > 0 ? cy + Y * (v1 - cy) : cy + Y * (cy - v0)]; });
  const ar = (A, B, n) => ara(0, 1, n).map(q => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * q, p[1] + (B[i][1] - p[1]) * q]));
  ser(f, ar(F, D, 5), boya, t); ser(f, ar(H, F, 1), m.lastik, t, 0.004);
  (cam ? KATI : CAM).push([f, ar(H.map(() => [cx, cy]), H, 6), t]);
}
let CAM = [], KATI = [];
/* tekerlek yuvası: alt kenarı açık yarım daire */
function yuva(f, boya, u0, u1, v0, v1, cx, t, s) {
  const n = 28, A = ara(0, 1, n).map(q => { const a = PI * (1 - q) * 1.0; return [cx + Math.cos(a) * KR, KY + Math.sin(a) * KR]; }), D = ara(0, 1, n).map(q => { const l1 = v1 - KY, l2 = u1 - u0, L = 2 * l1 + l2, d = q * L; return d < l1 ? [u0, KY + d] : d < l1 + l2 ? [u0 + d - l1, v1] : [u1, v1 - (d - l1 - l2)]; });
  ser(f, ara(0, 1, 3).map(q => A.map((p, i) => [p[0] + (D[i][0] - p[0]) * q, p[1] + (D[i][1] - p[1]) * q])), boya, t);
  dolu(f, boya, u0, cx - KR, v0, KY, 1, 2, t); dolu(f, boya, cx + KR, u1, v0, KY, 1, 2, t);
  /* çamurluk dudağı ve içerideki kuyu */
  ser(f, [0, 1].map(q => A.map(([x, y]) => [cx + (x - cx) * (1 + 0.055 * q), KY + (y - KY) * (1 + 0.055 * q)])), malz().alt, t, 0.007);
  add(new THREE.CylinderGeometry(KR, KR, 0.5, 26, 1, true, H2, PI).rotateX(H2).scale(-1, 1, 1), malz().kuyu, cx, KY, s * (W - 0.27)); plane(1.3, 1.0, malz().kuyu, cx, 0.75, s * (W - 0.52), 0, s > 0 ? 0 : PI);
}
export function otobus(no, renkli = '#eab312') {
  const m = malz(), boya = BOYA[renkli] ||= std({ color: renkli, roughness: 0.24, metalness: 0.08, envMapIntensity: 1.35 }, { toz: 1 }); CAM = []; KATI = [];
  const [k0, k1] = KAPI, SUT = [[-XS, -3.92, 0], [-3.92, -2.58, 'T'], [-2.58, -1.43], [-1.43, -0.28], [-0.28, 0.98, 1], [0.98, 2.43], [2.43, 3.77, 'T'], [3.77, XS]], ETEK = 0.32, BEL = 1.16;
  for (const s of [-1, 1]) {
    const f = yan(s), t = s > 0 ? 0 : 1;
    for (const [a, b, tip] of SUT) {
      const kx = tip === 0 ? k0 : tip === 1 ? k1 : null;
      if (s < 0 && kx !== null) {      // kapı boşluğu: iki yanda dikme, üstte alın
        dolu(f, boya, a, kx - 0.60, ETEK, 2.66, 1, 5, t); dolu(f, boya, kx + 0.60, b, ETEK, 2.66, 1, 5, t); dolu(f, boya, a, b, 2.66, TAVAN, 1, 1, t);
        for (const x of [-1, 1]) dolu(f, m.lastik, kx + x * 0.60 - 0.018, kx + x * 0.60 + 0.018, 0.42, 2.66, 1, 5, t, 0.004); dolu(f, m.lastik, kx - 0.6, kx + 0.6, 2.62, 2.66, 1, 1, t, 0.004); dolu(f, boya, kx - 0.60, kx + 0.60, ETEK, 0.40, 1, 1, t); box(1.2, 0.03, 0.30, m.tutamak, kx, 0.405, -W + 0.17); box(1.0, 0.05, 0.02, mat.led, kx, 2.60, -W + 0.05); continue; }
      if (tip === 'T') yuva(f, boya, a, b, ETEK, BEL, a < 0 ? TEKER_[0] : TEKER_[1], t, s); else dolu(f, boya, a, b, ETEK, BEL, 1, 6, t);
      pencere(f, boya, a, b, BEL, TAVAN, a + (a < -5 ? 0.12 : 0.028), b - (b > 5 ? 0.16 : 0.028), 1.42, 2.58, t);
      if (!(a < -5)) { dolu(f, m.lastik, a + 0.06, b - (b > 5 ? 0.19 : 0.06), 2.245, 2.265, 1, 1, t, 0.006); }      // açılır üst pencere kaydı
    }
    dolu(f, boya, -XS, XS, TAVAN, TAVAN + R * H2, 12, 8, t);
    /* panel birleşimleri, etek kapakları, beyaz şerit, reflektörler */
    const kapida = x => s < 0 && KAPI.some(k => Math.abs(x - k) < 0.68), yuvada = (x, y) => TEKER_.some(k => Math.hypot(x - k, y - KY) < KR + 0.035);
    for (const x of [-3.92, -2.52, -1.43, -0.33, 1.02, 2.37, 3.83, 4.55]) if (!kapida(x)) dolu(f, m.cizgi, x - 0.0022, x + 0.0022, ETEK, BEL + 0.14, 1, 4, t, 0.0015);
    const boyu = (y0, y1, mm, kal) => { let bas = null; for (let x = -XS; x <= XS + 0.01; x += 0.04) { const b = kapida(x) || yuvada(x, (y0 + y1) / 2); if (!b && bas === null) bas = x; if (bas !== null && (b || x > XS - 0.03)) { if (x - bas > 0.05) dolu(f, mm, bas, x - (b ? 0.04 : 0), y0, y1, 1, 1, t, kal); bas = null; } } };
    boyu(1.275, 1.345, m.beyaz, 0.002); boyu(0.780, 0.784, m.cizgi, 0.0015); boyu(1.158, 1.162, m.cizgi, 0.0015); boyu(2.698, 2.702, m.cizgi, 0.0015); boyu(ETEK - 0.01, 0.40, m.alt, 0.006);
    for (const x of [-2.0, 1.7, 4.2]) if (!kapida(x)) dolu(f, m.sinyal, x - 0.055, x + 0.055, 0.63, 0.665, 1, 1, t, 0.006);
    for (const [x, w] of [[4.55, 0.44], [1.72, 0.40]]) if (!kapida(x)) { for (let i = 0; i < 7; i++) dolu(f, m.derz, x - w / 2 + 0.05, x + w / 2 - 0.05, 0.86 + i * 0.034, 0.874 + i * 0.034, 1, 1, t, 0.002); dolu(f, m.derz, x + w / 2 - 0.035, x + w / 2 - 0.015, 0.62, 0.65, 1, 1, t, 0.003); }
  }
  /* ön yüz */
  const f = uc(true), g = uc(false), KU = 0.95, yay = (y0, y1, a = 1, n = 30) => [-a, a, y0, y1, n];
  dolu(f, boya, -1, 1, 0.62, 1.10, 34, 5, 0); dolu(f, m.alt, -1, 1, 0.28, 0.62, 34, 4, 0, 0.012); dolu(f, boya, -1, 1, TAVAN, TAVAN + R * H2, 34, 8, 0);
  pencere(f, m.camK, -0.90, 0.90, 1.10, TAVAN, -0.80, 0.80, 1.16, 2.40, 0, { r: 0.10, ku: KU, fit: 0.02 }); for (const q of [-1, 1]) dolu(f, boya, q * 0.90, q, 1.10, TAVAN, 5, 8, q < 0 ? 1 : 0);
  dolu(f, m.derz, -0.96, 0.96, 0.617, 0.624, 34, 1, 0, 0.014); dolu(f, m.derz, -0.9, 0.9, 1.096, 1.102, 34, 1, 0, 0.002);
  dolu(f, m.camK, az(-0.55), az(0.55), 0.76, 0.98, 12, 2, 0, 0.004); for (let i = 0; i < 4; i++) dolu(f, m.alt, az(-0.53), az(0.53), 0.785 + i * 0.05, 0.80 + i * 0.05, 12, 1, 0, 0.010); for (let i = 0; i < 3; i++) dolu(f, m.derz, -0.34, 0.34, 0.40 + i * 0.05, 0.42 + i * 0.05, 12, 1, 0, 0.014);
  /* arka yüz */
  dolu(g, boya, -1, 1, 0.62, 1.55, 34, 8, 1); dolu(g, m.alt, -1, 1, 0.28, 0.62, 34, 4, 1, 0.012); dolu(g, boya, -1, 1, TAVAN, TAVAN + R * H2, 34, 8, 1); pencere(g, boya, -1, 1, 1.55, TAVAN, -0.52, 0.52, 1.68, 2.45, 1, { r: 0.10, ku: KU, cam: 1 });
  dolu(g, m.derz, -0.55, 0.55, 0.72, 1.46, 14, 4, 1, 0.002); dolu(g, boya, -0.545, 0.545, 0.727, 1.453, 14, 4, 1, 0.004); for (let i = 0; i < 11; i++) dolu(g, m.derz, -0.42, 0.42, 0.80 + i * 0.045, 0.822 + i * 0.045, 12, 1, 1, 0.006);
  /* tavan */
  { const n = 26, L = []; for (const [F, d] of [[f, 1], [g, -1]]) for (let i = 0; i <= n; i++) { const p = F(d * (-1 + 2 * i / n), TAVAN + R * H2); L.push([p[0], p[2]]); } const sh = new THREE.Shape(L.map(([x, z]) => new THREE.Vector2(x, -z))); add(new THREE.ShapeGeometry(sh).rotateX(-H2), m.beyaz, 0, TAVAN + R - 0.002, 0); }
  soft(2.6, 0.24, 1.7, 0.07, m.beyaz, 1.6, 3.10, 0); for (let i = 0; i < 6; i++) box(0.03, 0.02, 1.3, m.derz, 0.75 + i * 0.32, 3.215, 0); soft(0.7, 0.07, 0.6, 0.03, m.beyaz, -2.6, 3.0, 0);
  /* farlar: karanlık yuva içinde iki reflektör, turuncu sinyal, gündüz ışığı; üstlerinde saydam kapak */
  for (const q of [-1, 1]) {
    const lv = (F, mm, z0, z1, y0, y1, n, k, kal) => { const S = ara(z0, z1, n).map(z => ara(y0, y1, k).map(y => [az(q * z), y])); ser(F, S, mm, F === f ? 0 : 1, kal); }, yon = (F, z, y) => { const p = F(az(q * z), y), p1 = F(az(q * (z + 0.02)), y), d = V(p1[0] - p[0], 0, p1[2] - p[2]).normalize(), n = V(d.z, 0, -d.x); if ((F === f) === (n.x > 0)) n.negate(); return [V(...p), n, Math.atan2(-n.z, n.x)]; };
    lv(f, m.camK, 0.60, 1.13, 0.70, 0.95, 12, 3, 0.004); lv(f, m.alt, 0.59, 1.14, 0.69, 0.70, 12, 1, 0.012); lv(f, m.alt, 0.59, 1.14, 0.95, 0.96, 12, 1, 0.012);
    for (const [z, r] of [[0.72, 0.092], [0.92, 0.084]]) { const [p, n, ry] = yon(f, z, 0.81); add(new THREE.LatheGeometry([[0.001, 0.0], [r * 0.45, 0.006], [r * 0.8, 0.026], [r, 0.052]].map(([a, b]) => new THREE.Vector2(a, b)), 28).rotateZ(-H2), m.far, p.x + n.x * 0.006, p.y, p.z + n.z * 0.006, 0, ry); add(new THREE.TorusGeometry(r, 0.006, 8, 30).rotateY(H2), m.jant, p.x + n.x * 0.055, p.y, p.z + n.z * 0.055, 0, ry); add(new THREE.SphereGeometry(0.024, 14, 10), mat.led, p.x + n.x * 0.018, p.y, p.z + n.z * 0.018); add(new THREE.SphereGeometry(r * 1.6, 22, 8, 0, 2 * PI, 0, 0.66).rotateZ(-H2), m.lens, p.x + n.x * (0.055 - r * 1.26), p.y, p.z + n.z * (0.055 - r * 1.26), 0, ry); }
    lv(f, m.sinyal, 1.03, 1.11, 0.745, 0.865, 4, 2, 0.010); lv(f, mat.led, 0.62, 1.10, 0.918, 0.930, 10, 1, 0.010);
    { const [p, n, ry] = yon(f, 0.86, 0.46); add(new THREE.CylinderGeometry(0.056, 0.056, 0.02, 20).rotateZ(H2), m.far, p.x + n.x * 0.014, p.y, p.z + n.z * 0.014, 0, ry); add(new THREE.TorusGeometry(0.060, 0.008, 8, 22).rotateY(H2), m.derz, p.x + n.x * 0.024, p.y, p.z + n.z * 0.024, 0, ry); }
    /* arka lambalar */
    lv(g, m.camK, 0.80, 1.10, 0.80, 1.46, 12, 4, 0.004); lv(g, m.stop, 0.83, 1.07, 1.21, 1.43, 10, 2, 0.012); lv(g, m.sinyal, 0.83, 1.07, 1.02, 1.19, 10, 1, 0.012); lv(g, m.far, 0.83, 1.07, 0.83, 1.00, 10, 1, 0.012); lv(g, m.stop, 0.92, 1.08, 2.57, 2.62, 4, 1, 0.008);
    /* ayna: kol, gövde, ayna camı */
    const k = V(-XS - 0.16, 2.56, q * 1.05), e = V(-XS - 0.42, 2.50, q * 1.30); rod(k, e, 0.022, m.alt, 8); rod(e, V(-XS - 0.42, 2.34, q * 1.32), 0.018, m.alt, 8); soft(0.10, 0.40, 0.22, 0.045, m.alt, -XS - 0.42, 2.18, q * 1.33); plane(0.17, 0.33, m.far, -XS - 0.367, 2.19, q * 1.33, 0, H2);
    /* silecek */
    const s0 = f(q * 0.12, 1.13), s1 = f(q * 0.10 + 0.16, 1.62), s2 = f(q * 0.10 + 0.30, 2.05), o = 0.022; rod(V(s0[0] - o, s0[1], s0[2]), V(s1[0] - o * 1.4, s1[1], s1[2]), 0.010, m.alt, 6); { const b0 = f(q * 0.10 + 0.10, 1.26); rod(V(b0[0] - o, b0[1], b0[2]), V(s2[0] - o, s2[1], s2[2]), 0.007, m.lastik, 5); } add(new THREE.SphereGeometry(0.022, 10, 8), m.alt, s0[0] - 0.012, s0[1], s0[2]);
  }
  for (const [F, d] of [[f, -1], [g, 1]]) { const p = F(0, 0.52); box(0.012, 0.13, 0.55, m.derz, p[0] + d * 0.020, 0.52, 0); plane(0.52, 0.11, m['pl' + no] ||= std({ map: plaka('16 M 0' + (no === '95' ? 951 : 247)), roughness: 0.45 }), p[0] + d * 0.028, 0.52, 0, 0, d * H2); }
  /* hat numarası */
  const L1 = texMat(T.ledYazi(no + '  FSM BLV.', 768, 128, 92), 1.2), L2 = texMat(T.ledYazi(no, 192, 128, 104), 1.2), pf = f(0, 2.56), pg = g(0, 2.60);
  { const S = ara(-0.98, 0.98, 14).map(az), P = [], U = [], I = []; S.forEach((a, i) => [2.425, 2.70].forEach((y, j) => { const p = f(a, y); P.push(p[0] - 0.008, p[1], p[2]); U.push((p[2] + 0.98) / 1.96, j); })); for (let i = 0; i < 14; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); add(q, L1); }
  plane(0.42, 0.24, L2, pg[0] + 0.02, 2.60, 0, 0, H2); for (const s of [-1, 1]) { const x = s < 0 ? -2.0 : -2.0; plane(1.02, 0.17, L1, x, 2.47, s * (zy(2.47) - 0.045), 0, s > 0 ? 0 : PI); }
  for (const [F, S, t] of KATI) ser(F, S, m.camK, t, -0.004);
  /* alt şasi */
  box(9.6, 0.10, 2.1, m.kuyu, 0, 0.36, 0);
}
/* camlar ayrı çizilir: yarı saydam, sırası gövdeden sonra */
export function camlar() { const m = malz(); for (const [F, S, t] of CAM) ser(F, S, m.cam, t, -0.004); }
/* ---- içerisi: zemin, koltuklar, tutamaklar, sürücü ---- */
export function ic(no) {
  const m = malz(); box(10.2, 0.04, 1.72, m.zemin, 0, 0.44, 0); for (const s of [-1, 1]) for (const [a, b] of [[-5.1, -3.92], [-2.58, 2.43], [3.77, 5.1]]) box(b - a, 0.04, 0.30, m.zemin, (a + b) / 2, 0.44, s * 1.01); box(10.1, 0.03, 2.2, m.tavan, 0, 2.80, 0); for (const s of [-1, 1]) { box(9.4, 0.02, 0.10, mat.led, 0.2, 2.775, s * 0.62); for (const [a, b] of s > 0 ? [[-5.0, -3.95], [-2.55, 2.40], [3.80, 5.1]] : [[-2.55, -0.32], [1.0, 2.40], [3.80, 5.1]]) box(b - a, 0.72, 0.02, m.tavan, (a + b) / 2, 0.80, s * 1.17); }
  for (const x of TEKER_) for (const s of [-1, 1]) { soft(1.3, 0.66, 0.30, 0.05, m.koltukS, x, 0.78, s * 0.74); box(1.3, 0.03, 0.52, m.koltukS, x, 1.115, s * 0.92); };
  const koltuk = (x, z, y = 0.44) => { soft(0.44, 0.09, 0.42, 0.04, m.koltuk, x, y + 0.45, z); soft(0.08, 0.72, 0.42, 0.035, m.koltuk, x + 0.22, y + 0.80, z, 0, 0, -0.14); soft(0.05, 0.76, 0.44, 0.025, m.koltukS, x + 0.262, y + 0.78, z, 0, 0, -0.14); box(0.05, 0.42, 0.05, m.koltukS, x + 0.05, y + 0.21, z); rod(V(x + 0.28, y + 1.17, z - 0.16), V(x + 0.28, y + 1.17, z + 0.16), 0.013, m.tutamak, 6); };
  for (const x of [-2.15, -1.35, -0.55, 0.25, 1.05, 1.85, 3.0, 3.8, 4.55]) { const y = Math.abs(x - TEKER_[1]) < 1.1 ? 0.74 : 0.44; koltuk(x, 0.93, y); koltuk(x, 0.49, y); if (Math.abs(x - KAPI[1]) > 0.95) { koltuk(x, -0.93, y); if (x > 1) koltuk(x, -0.49, y); } }
  for (const s of [-1, 1]) { rod(V(-3.6, 2.12, s * 0.36), V(4.8, 2.12, s * 0.36), 0.016, m.tutamak, 8); for (const x of [-3.6, -1.9, 1.25, 3.0, 4.8]) rod(V(x, 2.12, s * 0.36), V(x, 2.79, s * 0.36), 0.014, m.tutamak, 8); for (let i = 0; i < 14; i++) { const x = -3.3 + i * 0.58; rod(V(x, 2.11, s * 0.36), V(x, 1.93, s * 0.36), 0.010, m.kayis, 5); add(new THREE.TorusGeometry(0.052, 0.010, 6, 16), m.kayis, x, 1.88, s * 0.36, 0, 0.25); } }
  for (const [x, z] of [[-3.75, -0.42], [-0.42, -0.62], [1.12, -0.62], [0.35, 0.18], [-1.9, 0.18]]) rod(V(x, 0.45, z), V(x, 2.78, z), 0.017, m.tutamak, 8);
  /* sürücü yeri: gösterge, direksiyon, bölme ve oturan sürücü */
  soft(0.42, 0.36, 2.0, 0.08, m.koltukS, -5.02, 1.04, 0); soft(0.30, 0.12, 0.62, 0.04, m.kayis, -4.98, 1.27, 0.62); add(new THREE.TorusGeometry(0.225, 0.016, 8, 30).rotateY(H2), m.kayis, -4.62, 1.24, 0.62, 0, 0, 0.95); rod(V(-4.64, 1.23, 0.62), V(-4.86, 1.02, 0.62), 0.03, m.kayis, 8);
  const sx = -4.12, sz = 0.62; soft(0.46, 0.12, 0.48, 0.05, m.koltukS, sx, 0.92, sz); soft(0.12, 0.86, 0.48, 0.05, m.koltukS, sx + 0.27, 1.32, sz, 0, 0, -0.10); box(0.35, 0.42, 0.35, m.koltukS, sx, 0.66, sz); box(0.03, 1.3, 1.0, m.koltukS, sx + 0.46, 1.10, 0.68);
  const kaps = (a, b, r, mm) => { const d = b.clone().sub(a), L = d.length(), q = new THREE.CapsuleGeometry(r, L, 5, 12); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); add(q, mm, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
  add(new THREE.SphereGeometry(0.17, 18, 14).scale(0.72, 1.55, 1.12), m.gomlek, sx + 0.10, 1.26, sz); kaps(V(sx + 0.09, 1.44, sz - 0.13), V(sx + 0.09, 1.44, sz + 0.13), 0.075, m.gomlek); kaps(V(sx + 0.07, 1.50, sz), V(sx + 0.05, 1.58, sz), 0.05, m.ten); add(new THREE.SphereGeometry(0.098, 20, 16).scale(1.02, 1.24, 0.84), m.ten, sx + 0.02, 1.70, sz); add(new THREE.SphereGeometry(0.104, 20, 12, 0, 2 * PI, 0, 1.45).scale(1.05, 1.18, 0.88), m.sacM, sx + 0.035, 1.715, sz, 0, 0, -0.38); add(new THREE.ConeGeometry(0.014, 0.04, 8).rotateZ(H2), m.ten, sx - 0.088, 1.69, sz);
  for (const q of [-1, 1]) { const o = V(sx + 0.08, 1.43, sz + q * 0.20), d = V(sx - 0.06, 1.20, sz + q * 0.27), e = V(-4.60, 1.30, sz + q * 0.17); kaps(o, d, 0.047, m.gomlek); kaps(d, e, 0.036, m.ten); ball(0.042, m.ten, e.x, e.y, e.z); kaps(V(sx + 0.04, 1.02, sz + q * 0.11), V(sx - 0.40, 1.02, sz + q * 0.14), 0.075, m.sacM); }
}
/* tekerlek: merkez orijinde, dış yüz s yönünde; döner */
export function teker(s) {
  const m = malz(), P = [[0.27, 0.13], [0.30, 0.145], [0.40, 0.15], [0.455, 0.135], [0.480, 0.10], [0.485, 0.05], [0.485, 0]], pr = [...P, ...P.slice(0, -1).reverse().map(([r, z]) => [r, -z])].map(([r, z]) => new THREE.Vector2(r, z)); add(new THREE.LatheGeometry(pr, 48).rotateX(H2), m.dis);
  for (const z of [-0.075, -0.025, 0.025, 0.075]) add(new THREE.TorusGeometry(0.484, 0.0045, 5, 48), m.kuyu, 0, 0, z); for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * PI; for (const q of [-1, 1]) add(new THREE.BoxGeometry(0.016, 0.016, 0.05), m.kuyu, Math.cos(a) * 0.4745, Math.sin(a) * 0.4745, q * 0.112, 0, 0, a); }
  const L = pts => new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 40).rotateX(H2); const J = L([[0.285, 0.13], [0.278, 0.138], [0.262, 0.125], [0.250, 0.05], [0.20, 0.035], [0.150, 0.075], [0.115, 0.080], [0.10, 0.135], [0.03, 0.15], [0.001, 0.15]]); if (s < 0) J.rotateY(PI); { const q = J.attributes.position, n = J.attributes.normal; void q; void n; }
  const jm = m.jant; jm.side = THREE.DoubleSide; add(J, jm); add(new THREE.TorusGeometry(0.40, 0.0025, 4, 48), m.kuyu, 0, 0, s * 0.151); add(new THREE.TorusGeometry(0.33, 0.0025, 4, 48), m.kuyu, 0, 0, s * 0.148);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; add(new THREE.CylinderGeometry(0.0145, 0.016, 0.04, 6).rotateX(H2), m.koyuJant, Math.cos(a) * 0.168, Math.sin(a) * 0.168, s * 0.078); const b = a + PI / 10; add(new THREE.CircleGeometry(0.021, 14).rotateY(s > 0 ? 0 : PI), m.kuyu, Math.cos(b) * 0.225, Math.sin(b) * 0.225, s * 0.0475); }
}
/* kapı kanadı: menteşe yerel orijinde, kanat -s yönünde uzanır */
export function kanat(s) {
  const m = malz(); box(0.53, 2.06, 0.010, m.cam, -s * 0.29, 0.0, 0); for (const y of [-1.06, 1.06]) box(0.585, 0.065, 0.034, m.alt, -s * 0.29, y, 0); for (const x of [0.015, 0.565]) box(0.045, 2.16, 0.034, m.alt, -s * x, 0, 0); box(0.014, 2.12, 0.040, m.lastik, -s * 0.592, 0, 0); rod(V(-s * 0.48, -0.5, 0.045), V(-s * 0.48, 0.35, 0.045), 0.013, m.tutamak, 8); for (const y of [-0.5, 0.35]) rod(V(-s * 0.48, y, 0.045), V(-s * 0.48, y, 0), 0.010, m.tutamak, 6);
}
