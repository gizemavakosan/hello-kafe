// Çevre dolgusu: arka sokaklar, ikinci sıra binalar, parklar, refüj ağaçları. En son çağrılır; kendi rastgele tohumunu kurar.
import * as THREE from 'three';
import * as T from './textures.js';
import * as F from './furniture.js';
import { mat, wall, V, at, add, box, span, soft, cyl, ball, plane, rod, rr, fine } from './kit.js';
import { bina, blok, renk, agacDibi, kemer, refujY, TARH, ekler } from './sokak.js';
const S = -1.03, RY = -1.15, G = -0.2, u = 3.6;
/* yayvan çalı kümesi */
function cali(x, y, z, r = 0.6, h = 0.7) { add(new THREE.SphereGeometry(0.8, 9, 6).scale(r, h * 0.85, r), mat.hedgeCore, x, y + h * 0.35, z); const n = Math.round(44 * r * (1 + h)); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), f = rr(0, 1.45), q = 0.82; F.tutam(x + Math.cos(a) * Math.cos(f) * r * q, y + h * 0.35 + Math.sin(f) * h * 0.72, z + Math.sin(a) * Math.cos(f) * r * q); } }
function cicek(x, y, z, w, d, n = 60) { box(w, 0.06, d, mat.soil, x, y + 0.02, z); const R = ['#d9485f', '#f0d458', '#f4f0e6', '#a65fae'].map(c => renk(c, 0.8)); for (let i = 0; i < n; i++) { const a = x + rr(-w / 2, w / 2), b = z + rr(-d / 2, d / 2), h = rr(0.12, 0.28); add(new THREE.ConeGeometry(0.07, h, 5), mat.green, a, y + h / 2, b); ball(0.045, R[i % 4], a, y + h + 0.02, b, 5); } }
/* çiçek tarhı: kabarık kara toprak, dört çeşit çiçek; taç yaprakları, göbek, sap ve yapraklar ayrı */
const tac = {}; const yp = c => tac[c] || (tac[c] = Object.assign(new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, side: THREE.DoubleSide }), { userData: {} }));
function tarh(x, y, z, w, d) {
  { const g = new THREE.PlaneGeometry(w + 0.3, d + 0.3, 26, 12).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / (w / 2 + 0.15), b = p.getZ(i) / (d / 2 + 0.15), e = Math.max(0, 1 - a ** 4) * Math.max(0, 1 - b ** 4); p.setY(i, refujY(x + p.getX(i), z + p.getZ(i)) - y - 0.03 + 0.12 * Math.sqrt(e) + 0.02 * Math.sin(i * 12.9) * e); } g.computeVertexNormals(); fine(9, () => add(g, mat.soil, x, y, z)); }
  const n = Math.round(w * d * 34), ys = yp('#4d7a34'), ys2 = yp('#6b9444'); let i = 0;
  for (let q = 0; q < n; q++) { const a = ((q * 0.61803) % 1 - 0.5) * w, b = ((q * 0.75488) % 1 - 0.5) * d, X = x + a, Z = z + b, Y = refujY(X, Z) + 0.06, tur = Math.floor(((q * 0.61803) % 1) * 4 + (q % 5 === 0 ? 1 : 0)) % 4, h = [0.20, 0.17, 0.15, 0.24][tur] * (0.8 + 0.45 * ((q * 0.37) % 1)), eg = q * 2.4, tx = Math.cos(eg) * 0.05, tz = Math.sin(eg) * 0.05; i++;
    rod(V(X, Y - 0.05, Z), V(X + tx, Y + h, Z + tz), 0.0045, ys, 4); for (let k = 0; k < 4; k++) { const f = eg + k * 1.7, L = 0.055 + 0.02 * (k % 2); add(new THREE.CircleGeometry(L, 6).scale(1, 0.36, 1).translate(L, 0, 0).rotateX(-1.2).rotateZ(0.45).rotateY(f), k % 2 ? ys : ys2, X + tx * 0.3, Y + h * (0.12 + k * 0.16), Z + tz * 0.3); }
    at(X + tx, Y + h, Z + tz, eg, () => { const yap = (m, s, L, en, kalk, y0 = 0) => { for (let k = 0; k < s; k++) add(new THREE.CircleGeometry(L, 7).scale(1, en, 1).translate(L * 0.95, 0, 0).rotateX(-Math.PI / 2).rotateZ(kalk).rotateY(k * 6.2832 / s + y0 * 9), m, 0, y0, 0); };
      if (tur === 0) { yap(yp('#f5f2e8'), 11, 0.021, 0.36, 0.12); add(new THREE.SphereGeometry(0.013, 8, 5).scale(1, 0.6, 1), yp('#e2a91c'), 0, 0.004, 0); }
      else if (tur === 1) { yap(yp(q % 2 ? '#b3204f' : '#d9587e'), 5, 0.024, 0.85, 0.5); add(new THREE.SphereGeometry(0.008, 6, 4), yp('#f2dc7a'), 0, 0.006, 0); }
      else if (tur === 2) { const m = yp(q % 2 ? '#e58a1a' : '#edb52a'); yap(m, 9, 0.019, 0.6, 0.05); yap(m, 7, 0.015, 0.7, 0.5, 0.008); yap(m, 5, 0.010, 0.8, 0.95, 0.016); }
      else for (let k = 0; k < 7; k++) { const m = yp(k % 2 ? '#6d4a9e' : '#8a66b8'), r = 0.022 * (1 - k * 0.10); for (let j = 0; j < 4; j++) add(new THREE.ConeGeometry(0.009, 0.026, 5).rotateZ(-1.1).translate(r * 0.7, 0, 0).rotateY(j * 1.571 + k * 0.6), m, 0, -0.09 + k * 0.021, 0); } }); }
}
function bank(x, y, z, ry) { at(x, y, z, ry, () => { for (let i = 0; i < 4; i++) box(1.7, 0.035, 0.09, renk('#8a5c39'), 0, 0.45, -0.15 + i * 0.11); for (let i = 0; i < 3; i++) box(1.7, 0.09, 0.03, renk('#8a5c39'), 0, 0.6 + i * 0.13, -0.24 - i * 0.02); for (const s of [-0.7, 0.7]) { box(0.05, 0.45, 0.4, mat.frame, s, 0.22, 0); box(0.05, 0.5, 0.05, mat.frame, s, 0.7, -0.26); } }); }
const lamba = (x, y, z) => { cyl(0.045, 0.07, 3.8, mat.frame, x, y + 1.9, z, 8); cyl(0.17, 0.1, 0.3, mat.warm, x, y + 3.9, z, 12); cyl(0.05, 0.22, 0.1, mat.frame, x, y + 4.1, z, 12); };
const agac = (x, y, z, h, n = 230, sari = 0.12) => F.planeTree(x, y, z, h, { n, trunk: mat.trunk, sari });

export function cevre() {
  T.setSeed(6120417);
  /* zemin: arka mahalle ve caddenin iki ucu boşluğa açılmasın */
  fine(12, () => {
    span(-190, -20, -1.36, G - 0.03, -110, 6, mat.grass); span(-20, 20, -1.36, G - 0.06, -110, -38, mat.grass); span(20, 190, -1.36, G - 0.03, -110, 6, mat.grass);
    for (const s of [-1, 1]) { const a = s < 0 ? -190 : 108, b = s < 0 ? -108 : 190; span(a, b, RY - 0.1, RY, 29.38, 59.2, mat.road); span(a, b, RY - 0.1, RY + 0.14, 40.85, 48.55, mat.grass); span(a, b, S - 0.3, S, 6, 29.38, mat.pave); span(a, b, S - 0.3, S, 59.2, 67, mat.pave); span(a, b, -1.36, S - 0.02, 67, 170, mat.grass); }
    span(-190, 190, -1.4, G + 0.01, -48, -41, mat.road); for (const z of [-48.6, -40.9]) span(-190, 190, -1.4, G + 0.12, z, z + 0.5, mat.stone);           // arka sokak
  });
  /* ikinci ve üçüncü sıra binalar */
  const R = ['krem', 'bej', 'pembe', 'beyaz', 'kiremit'], C = [['#ddd3bf'], ['#c9ad86'], ['#a88b7b'], ['#e9e6dd'], ['#bd8b6c']], bm = [mat.white, renk('#8b9a92'), renk('#dcd9d0'), renk('#9aa39d')];
  const dizi = (n0, n1, z0, z1, yuz, atla = () => 0) => { for (let n = n0, i = 0; n < n1; i++) { const w = 5 + (i * 3 + Math.abs(z0 | 0)) % 3, k = (i * 2 + Math.abs(z0 | 0)) % 5; if (!atla(n * u, (n + w) * u)) bina(n, n + w, z0 + (i % 3) * 1.2, z1, 6 + (i * 5 + n0 * 0 + Math.abs(z1 | 0)) % 6, blok(R[k], C[k][0]), yuz, [[0, 1.3], [w - 1.4, w]], bm[(i + k) % 4]); n += w + 1 + i % 2; } };
  dizi(-48, 48, -76, -60, 1); dizi(-44, 44, 112, 127, -1, (a, b) => b > -74 && a < 59); dizi(-50, -16, -34, -20, 1); dizi(9, 50, -36, -22, 1);
  /* bankanın yanındaki yokuş: iki kenarı ve tepedeki parkın arkası binayla dolu, sokak açık */
  bina(-9.2, -4.45, 93.2, 110.8, 8, blok('bej', '#c9ad86'), -1, [[0, 1.3], [3.3, 4.7]], bm[1]); bina(-1.35, 2.2, 78.6, 83.4, 4, blok('kiremit', '#bd8b6c'), -1, [], bm[0]); bina(-1.35, 3.4, 101.2, 111, 7, blok('krem', '#ddd3bf'), -1, [[0, 1.3], [3.4, 4.7]], bm[2]); bina(4.6, 9.6, 95, 110, 9, blok('sariblok', '#dcc283', { cerceve: '#4a2f28' }), -1, [[0, 1.4], [3.6, 5]], bm[1]); bina(-15.4, -10.2, 94, 110, 9, blok('krem', '#ddd3bf'), -1, [[0, 1.4], [3.8, 5.2]], bm[0]);
  /* ana caddeye bakan blokların arasındaki boşluklar da dolu; yalnız yokuş açık */
  bina(3.03, 4.97, 80.2, 94, 9, blok('krem', '#ddd3bf'), -1, [[0.35, 1.6]], bm[1]); [[12.02, 12.98, 77, 7], [19.02, 19.98, 78, 8], [28.05, 30.95, 73, 9], [-9.98, -9.02, 71, 8], [-16.98, -16.02, 72, 9], [-23.98, -23.02, 73, 8]].forEach(([a, b, z, k], i) => bina(a, b, z, z + 14, k, blok(R[(i * 2 + 1) % 5], C[(i * 2 + 1) % 5][0]), -1, b - a > 2 ? [[0, 1.3]] : [], bm[i % 4]));
  /* parkın çevresi: iki yan ve ön köşeler */
  bina(-10.15, -9.25, 95, 110.5, 7, blok('kiremit', '#bd8b6c'), -1, [], bm[2]); bina(3.45, 4.55, 96, 110.5, 7, blok('beyaz', '#e9e6dd'), -1, [], bm[0]); bina(-20, -15.9, 111.5, 126, 9, blok('beyaz', '#e9e6dd'), 1, [[0, 1.3], [2.6, 3.9]], bm[1]); bina(-20, -16, 127, 142, 8, blok('krem', '#ddd3bf'), 1, [[0.4, 1.8]], bm[0]); bina(12.05, 16, 111.5, 126, 8, blok('beyaz', '#e9e6dd'), 1, [[0, 1.3]], bm[3]); bina(12.05, 16, 127.2, 142, 10, blok('bej', '#c9ad86'), 1, [[1, 2.4]], bm[2]);
  bina(-13.2, -7.2, 153, 167, 9, blok('beyaz', '#e9e6dd'), -1, [[0, 1.3], [4.7, 6]], mat.glassDark); kemer(-13.2 * u, -7.2 * u, 153, 167, 30, '#6d5552'); bina(0.8, 6.8, 153.2, 167, 8, blok('bej', '#c9ad86'), -1, [[0, 1.3], [4.7, 6]], bm[2], { k0: 2 }); fine(4, () => { span(2.4 * u, 5.2 * u, 27.7, 30.6, 154.5, 164, blok('bej', '')); at(3.8 * u, 31.5, 159.2, 0, () => add(new THREE.ConeGeometry(7.6, 2.2, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 1), renk('#9a5a3c', 0.9), 0, 0, 0)); }); bina(-19.6, -14, 154, 168, 9, blok('beyaz', '#e9e6dd'), -1, [[1, 2.4]], mat.glassDark); kemer(-19.6 * u, -14 * u, 154, 168, 30, '#6d5552'); bina(7.8, 13.6, 153.4, 167, 11, blok('beyaz', '#e9e6dd'), -1, [[0, 1.4], [4.2, 5.6]], bm[0]);
  for (let i = 0; i < 6; i++) for (const x of [-15.5, -5.5]) { const z = 71 + i * 7 - (x < -10 && i === 4 ? 3.3 : 0); if (!(x < -10 ? i === 0 || i === 4 : i === 3)) continue; F.planeTree(x < -10 ? -13.95 : x, RY + (z - 67) * 0.1054 + 0.1, z, 5 + (i % 3) * 0.6, { n: 170, trunk: mat.trunk, sari: 0.12 }); }
  bina(-17.7, -15.6, 93, 110.3, 8, blok('pembe', '#a88b7b'), -1, [], bm[2]); bina(9.75, 14.4, 95.5, 110.3, 8, blok('krem', '#ddd3bf'), -1, [[0, 1.3], [3.2, 4.5]], bm[1]); bina(-23.4, -21.1, 138, 158, 8, blok('kiremit', '#bd8b6c'), -1, [], bm[3]); bina(17.2, 19.6, 138, 158, 9, blok('krem', '#ddd3bf'), -1, [], bm[0]);
  /* caddenin iki ucu: cadde hafif kıvrılıp binaların arkasında kayboluyor */
  for (const s of [-1, 1]) { const X = (a, b) => s < 0 ? [-b, -a] : [a, b]; [[31, 37, 4, 22, 9], [38, 44, 2, 20, 11], [45, 51, 6, 24, 8], [31, 37, 70, 86, 10], [38, 44, 68, 84, 8], [45, 51, 70, 88, 11]].forEach(([a, b, z0, z1, k], i) => { const [p, q] = X(a, b); bina(p, q, z0, z1, k, blok(R[(i + (s > 0 ? 2 : 0)) % 5], C[(i + (s > 0 ? 2 : 0)) % 5][0]), z0 < 40 ? 1 : -1, [[0, 1.4], [4.6, 6]], bm[i % 4]); });
    for (let i = 0; i < 5; i++) { const [p, q] = X(50.5, 55); fine(20, () => { span(p * u, q * u, -1.3, 17 + (i * 7) % 11, 24 + i * 9.5, 31.5 + i * 9.5, blok(R[(i * 2) % 5], C[(i * 2) % 5][0])); }); }
    for (let i = 0; i < 7; i++) agac(s * (175 - (i % 2) * 4), S, 27 + i * 6, rr(8, 10), 200); }
  /* refüj: ağaçlar, çalılar, çiçek tarhları */
  for (let x = -102; x < 104; x += 9.33) { if (Math.abs(x + 11) < 7) continue; const az = 44.7 + rr(-0.5, 0.5); agac(x + 2.5, RY + 0.36, az, rr(5.4, 6.8), 200, 0.08); wall(x + 2.3, x + 2.7, az - 0.2, az + 0.2); if (Math.abs(x) < 64) for (const z of [42.6, 46.8]) { const cx = x + rr(-1.5, 1); cali(cx, refujY(x, z) - 0.03, z, rr(0.45, 0.7), rr(0.5, 0.8)); wall(cx - 0.25, cx + 0.25, z - 0.25, z + 0.25); } }
  for (const [x, z, w, d] of TARH) tarh(x, refujY(x, z), z, w - 0.2, d - 0.2);
  /* kafenin arkasındaki bahçe: çalışma alanının penceresinden görünür */
  for (const [x, z, h] of [[-3.6, -20.6, 5.4], [1.6, -23.5, 6.6], [-1.6, -26.6, 6], [-7, -25.5, 7], [6.6, -21, 6.4], [11.5, -14, 7], [12.2, -3, 6.6], [13, 4, 6.4], [-14, -22, 7.4], [-19, -10, 7]]) agac(x, G, z, h, 420, 0.06);
  for (const [x, z, r] of [[-2.2, -18.6, 0.55], [-0.2, -19.0, 0.6], [1.3, -18.7, 0.5], [-1.2, -20.4, 0.7], [0.6, -21.4, 0.75], [-3.4, -22.6, 0.8]]) cali(x, G, z, r, 0.75); cicek(-0.8, G, -18.2, 2.2, 0.5, 40); fine(6, () => span(-12, 14, G - 0.03, G + 0.012, -29.4, -27.8, mat.pave)); bank(0.6, G, -27.2, 0);
  /* yan mahalle parkları */
  for (const [x0, x1, z0, z1, n] of [[-104, -62, -16, 4, 14], [58, 104, -18, 4, 14], [-60, -22, -58, -50, 8], [22, 74, -58, -50, 9], [-170, -112, 92, 118, 10], [112, 170, 92, 118, 10]]) for (let i = 0; i < n; i++) agac(rr(x0, x1), z0 > 60 ? S : G, rr(z0, z1), rr(6, 9), 170);
  for (let x = -100; x < 100; x += 12) agac(x + rr(-2, 2), G, -38.5, rr(5.5, 7.5), 170);
  /* karşı sıranın arkası: bloklar arasında yeşil */
  fine(8, () => { span(-108, -61, -1.12, -1.08, 90, 111, mat.grass); span(36, 108, -1.12, -1.08, 94, 111, mat.grass); }); for (let i = 0; i < 9; i++) { agac(rr(-104, -64), -1.08, rr(92, 109), rr(6, 9), 170); agac(rr(40, 104), -1.08, rr(96, 109), rr(6, 9), 170); }
  for (const x of [-30, -48, 30, 44, 58]) { cali(x, S, 60.9, 0.55, 0.6); cali(x + 1.3, S, 60.9, 0.5, 0.55); }
  ekler();
}
