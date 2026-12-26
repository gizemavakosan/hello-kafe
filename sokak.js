// FSM Bulvarı: kafenin iki yanı, refüj, karşı sıra. Yürünen yer yalnızca öndeki kaldırım; gerisi manzara, o yüzden parçalar iri ve sade.
import { kasaMeyve, karpuz } from './meyve.js';
import * as THREE from 'three';
import * as T from './textures.js';
import * as F from './furniture.js';
import { oto as otomobil } from './arac.js';
import { lambalar } from './trafik.js';
import * as C from './cizim.js';
import { parkDevami, parkYol, bankKoy, oyunAlani, lamba as parkLamba } from './park.js';
import { yuk, PARK } from './arazi.js';
import { karsiDukkanlar, ziraatAtm } from './karsi.js';
import { mcTeras, isitme, komagene, copKutulari, dolgu, sokakSonu } from './ek.js';
import { grindCephe } from './grind.js';
import { parkDukkanlari } from './mahalle.js';
import { donerci, cikolataEvi, kasaCephe, rihtim } from './lezzet.js';
import { mat, V, at, texMat, add, box, span, soft, cyl, ball, plane, rod, pipe, wall, solid, rr, fine, egim, arazide, dik, govde, govdeSec } from './kit.js';
const H2 = Math.PI / 2, S = -1.03, RY = -1.15, u = 3.6;                     // u: bir pencere aksı
const lot = {}; export const blok = (id, wall, o = {}) => lot[id] || (lot[id] = Object.assign(new THREE.MeshStandardMaterial({ map: T.blok(wall, o), roughness: 0.9, emissive: '#000000' }), { userData: { tile: [2 * u, 6], blok: 1, cer: o.cerceve || CER[id] } }));
const CER = { kiremit: '#6b4a36', koyu: '#3a3c3f', panel: '#4a4d50', kahve: '#55402f', kahveren: '#d9d2c4', bej: '#efece4', pembe: '#e9e6df' };      // pencere doğraması: beyaz PVC, ahşap kaplama ya da füme
export const balkonCam = Object.assign(new THREE.MeshStandardMaterial({ map: T.beyaz(), roughness: 0.4, emissive: '#000000' }), { userData: { tile: [1.15, 3], blok: 2, cer: '#e9e7e1' } });
const kap = {}; export const kaplama = c => kap[c] || (kap[c] = Object.assign(new THREE.MeshStandardMaterial({ color: c, roughness: 0.62 }), { userData: { blok: 3 } }));      // zemin kat duvarlarındaki taş kaplama
const duz = {}; export const renk = (c, r = 0.8) => duz[c] || (duz[c] = Object.assign(new THREE.MeshStandardMaterial({ color: c, roughness: r }), { userData: { det: [0.10, 0.10, 0.03, 1.4, 0.12] } }));

export let gece = null;
function tabela(t, bg, fg, x, y, z, w, h, ry, d = 0.18) {
  at(x, y, z, ry, () => { box(w, h, d, mat.glossBlack, 0, 0, 0); const m = texMat(T.tabela(t, bg, fg, w / h), 0.95); gece.push([m, 0.95, 0.75]); plane(w - 0.04, h - 0.04, m, 0, 0, d / 2 + 0.006); });
}
/* Cephe ayrıntıları: hiçbiri rr() çağırmaz, rastgelelik binanın yerinden gelir */
const klima = (x, y, z, yuz) => { box(0.78, 0.54, 0.28, mat.whiteMetal, x, y, z + yuz * 0.20); add(new THREE.CircleGeometry(0.20, 12).rotateY(yuz > 0 ? 0 : Math.PI), renk('#4a4d50', 0.6), x - 0.12, y, z + yuz * 0.343); box(0.70, 0.03, 0.34, renk('#8d9194', 0.5), x, y - 0.29, z + yuz * 0.17); box(0.03, 0.5, 0.03, renk('#d6d4ce', 0.7), x + 0.45, y + 0.12, z + yuz * 0.02); };
const canak = (x, y, z, yuz) => { add(new THREE.SphereGeometry(0.42, 12, 4, 0, Math.PI * 2, 0, 0.75).rotateX(yuz * -1.0), renk('#c9cac8', 0.55), x, y - 0.1, z); rod(V(x, y - 0.45, z), V(x, y + 0.12, z + yuz * 0.05), 0.018, mat.tube, 5); };
function balkon(c, y, zf, yuz, w, bm, tip, h1, h2, h3) {
  const q = zf + yuz * 0.7, on = zf + yuz * 1.36, koyu = renk('#3b3e41', 0.45), kenar = w / 2 - 0.045; box(w, 0.2, 1.4, bm, c, y, q); box(w + 0.02, 0.05, 0.05, renk('#a9a59b', 0.85), c, y - 0.085, zf + yuz * 1.39);
  const dolu = (h, m) => { box(w, h, 0.09, m, c, y + 0.075 + h / 2, on); for (const s of [-1, 1]) box(0.09, h, 1.36, m, c + s * kenar, y + 0.075 + h / 2, q); }, kol = (yy, r) => { box(w, r, r, koyu, c, y + yy, on); for (const s of [-1, 1]) box(r, r, 1.32, koyu, c + s * kenar, y + yy, q); };
  if (tip === 1) { dolu(0.55, bm); for (const h of [0.80, 1.02]) kol(h, 0.04); for (const s of [-1, 0, 1]) box(0.04, 0.42, 0.04, koyu, c + s * kenar, y + 0.82, on); }
  else if (tip === 2) { for (const h of [0.22, 0.38, 0.54, 0.70, 0.86]) kol(h, 0.022); kol(1.03, 0.05); const n = Math.max(2, Math.round(w / 1.3)); for (let i = 0; i <= n; i++) box(0.045, 0.95, 0.045, koyu, c - kenar + i * 2 * kenar / n, y + 0.56, on); }
  else { dolu(0.95, bm); box(w + 0.04, 0.045, 0.15, tip === 3 ? koyu : mat.stone, c, y + 1.045, on); for (const s of [-1, 1]) box(0.14, 0.045, 1.3, tip === 3 ? koyu : mat.stone, c + s * kenar, y + 1.045, q); }
  if (h1 < 0.20) { const cz = zf + yuz * 1.0, N = 5; for (const d of [0, 0.35]) rod(V(c - w / 2 + 0.2, y + 1.62, cz - d * yuz), V(c + w / 2 - 0.2, y + 1.62, cz - d * yuz), 0.008, mat.tube, 4); for (let i = 0; i < N; i++) { const b = 0.42 + ((i * 37 + (h2 * 100 | 0)) % 5) * 0.09, g = 0.32 + (i % 3) * 0.12; box(g, b, 0.015, renk(['#d9dde0', '#5f7fa3', '#b5564a', '#e2d3b0', '#6d7f69', '#383d47'][(i * 5 + (h3 * 60 | 0)) % 6], 0.95), c - w / 2 + 0.55 + i * (w - 1.1) / (N - 1), y + 1.62 - b / 2, cz - (i % 2) * 0.35 * yuz); } }
  else if (h1 < 0.44) for (let i = 0; i < 3; i++) { const x = c - w / 2 + 0.45 + i * 0.42, r = 0.17 + ((h2 * 10 + i) % 3) * 0.05; cyl(0.12, 0.09, 0.2, renk('#9a5638', 0.85), x, y + 1.15, on, 8); add(new THREE.IcosahedronGeometry(r, 1), renk(i % 2 ? '#4c6b32' : '#5d7a3b', 0.95), x, y + 1.27 + r * 0.6, on); }
  if (h2 < 0.32) klima(c + (h3 < 0.5 ? -1 : 1) * (w / 2 - 0.55), y + 2.42, zf, yuz); if (h3 > 0.84) canak(c + w / 2 - 0.4, y + 1.45, on, yuz);
}
function cepheEk(x0, x1, zf, yuz, y, k, n, bal, kr) {
  for (let i = 0; i < n; i++) if (kr(k * 3 + 2, i) < 0.26 && !bal.some(([a, b]) => i + 0.45 > a - 0.1 && i < b)) klima(x0 + (i + 0.13) * u, y + 0.62, zf, yuz);
}
function catiEk(x0, x1, z0, z1, top, zf, yuz, bm, kr) {
  const bo = renk('#b9b7b0', 0.6), h = top - 3; for (const x of [x0 + 0.16, x1 - 0.16]) { cyl(0.055, 0.055, h, bo, x, 3 + h / 2, zf + yuz * 0.08, 7); for (let y = 4.5; y < top; y += 3) box(0.16, 0.05, 0.05, bo, x, y, zf + yuz * 0.05); box(0.2, 0.2, 0.18, bo, x, top - 0.12, zf + yuz * 0.09); }
  const T1 = top + 0.7, W = x1 - x0, Z = z1 - z0; for (let i = 0; i < 3; i++) { const x = x0 + W * (0.35 + 0.5 * kr(i, 31)), z = z0 + Z * (0.2 + 0.6 * kr(i, 47)); box(0.55, 1.5, 0.7, renk('#a39a8c', 0.95), x, T1 + 0.75, z); box(0.7, 0.08, 0.85, mat.stone, x, T1 + 1.52, z); for (const s of [-0.15, 0.15]) cyl(0.09, 0.09, 0.3, renk('#8a4a34', 0.9), x, T1 + 1.7, z + s, 8); }
  for (let i = 0; i < 4; i++) { const x = x0 + W * (0.12 + 0.76 * kr(i, 61)), z = zf - yuz * (0.6 + 1.2 * kr(i, 67)); if (i % 2) canak(x, T1 + 0.62, z, yuz); else { rod(V(x, T1, z), V(x, T1 + 2.3, z), 0.02, mat.tube, 5); for (let j = 0; j < 4; j++) box(0.75 - j * 0.12, 0.02, 0.02, mat.tube, x, T1 + 1.5 + j * 0.22, z); } }
  if (kr(9, 9) < 0.6) for (let i = 0; i < 2; i++) { const x = x0 + W * (0.62 + i * 0.2), z = zf - yuz * 2.2; box(1.8, 0.05, 1.1, renk('#23303f', 0.18), x, T1 + 0.55, z, 0.7 * yuz); cyl(0.26, 0.26, 1.7, renk('#cfd2d3', 0.35), x, T1 + 1.15, z - yuz * 0.55, 10); }
}
/* Blok: katlar 3'er metre, yüz +1 caddeye uzak taraftan (kafe sırası, +z), -1 karşı sıra (-z). bal: balkonların aks aralıkları */
export function bina(n0, n1, z0, z1, kat, m, yuz, bal = [], bm = mat.white, o = {}) {
  const x0 = n0 * u, x1 = n1 * u, top = 3 + kat * 3, zf = yuz > 0 ? z1 : z0, kr = (i, j) => { const s = Math.sin(i * 12.99 + j * 78.23 + n0 * 3.71 + z0 * 0.917) * 43758.5; return s - Math.floor(s); }, tip = Math.floor(kr(5, 1) * 4);
  fine(5, () => span(x0, x1, -1.4, top, z0, z1, m)); fine(9, () => {
    span(x0 - 0.15, x1 + 0.15, top, top + 0.7, z0 - 0.15, z1 + 0.15, o.sacak || bm); span(x0 + 3, x0 + 6.5, top + 0.7, top + 2.6, (z0 + z1) / 2 - 2, (z0 + z1) / 2 + 2, bm);
    for (let k = o.k0 || 0; k < kat; k++) { const y = 3 + k * 3;
      for (const [a, b] of bal) { const c = (x0 + a * u + x0 + b * u) / 2, w = (b - a) * u - 0.2, q = zf + yuz * 0.7;
        balkon(c, y, zf, yuz, w, bm, tip, kr(k, a + 3), kr(k, a + 9), kr(k, a + 21));
        plane(w - 0.3, 2.2, o.cam || balkonCam, c, y + 1.25, zf + yuz * 0.03, 0, yuz > 0 ? 0 : Math.PI); }
      if (k > 1 || !o.dukkan) cepheEk(x0, x1, zf, yuz, y, k, n1 - n0, o.dukkan ? [[3, 3.9]] : bal, kr); }
    catiEk(x0, x1, z0, z1, top, zf, yuz, bm, kr); });
}
/* Zemin kattaki dükkanlar: [metin, zemin, yazı, genişlik, gövde rengi, tente]. Camların arkasında derinliği olan içler (cizim.js) */
const TUR = { KAHVE: 'kafe', MARKET: 'market', 'MOBİLYA': 'mobilya', FIRIN: 'firin', ECZANE: 'eczane', 'KIRTASİYE': 'kitap', 'OPTİK': 'optik', PASTANE: 'firin', 'İŞİTME': 'ofis', KOMAGENE: 'restoran', 'KAPTAN TATTOO': 'kuafor', 'GARANTİ BANKASI': 'banka', 'ZİRAAT BANKASI': 'banka', 'KUAFÖR': 'kuafor', BANKA: 'banka', TELEFON: 'telefon', 'ÇİÇEK': 'cicek', 'BUTİK': 'giyim', AYAKKABI: 'giyim', 'KİTAP': 'kitap' };
let camNo = 0, gunes = null; const icler = {};
/* yüzü ry'ye bakan cam; geniş camlar 6 metrelik odalara bölünür */
export function camekan(tur, x, y, z, w, h, ry, d) {
  const n = Math.max(1, Math.round(w / 5.4)), q = w / n, no = camNo++ % 2, k = [tur, q.toFixed(1), h.toFixed(1), ry.toFixed(2), no].join(), m = icler[k] || (icler[k] = C.vitrin(tur, q, h, ry, gunes, no, d)); if (!m.userData.kayit) { m.userData.kayit = 1; gece.push([m, 0.62, 0.55]); }
  at(x, y, z, ry, () => { for (let i = 0; i < n; i++) plane(q, h, m, -w / 2 + (i + 0.5) * q, 0, 0); });
}
/* cam çerçevesi ve kapı; yerel eksen: +z dışarı, y=0 camın altı */
export function dograma(w, h, m, kapi, saydam = 0) {
  const f = 0.07, kw = 1.0, kh = Math.min(2.3, h - 0.1), n = Math.max(2, Math.round(w / 1.9));
  box(w, f, 0.1, m, 0, h - f / 2, 0.03); box(w, 0.12, 0.1, m, 0, 0.06, 0.03); box(w, 0.05, 0.08, m, 0, kh + 0.03, 0.03); for (let i = 0; i <= n; i++) { const a = -w / 2 + f / 2 + (w - f) * i / n; if (Math.abs(a - kapi) > kw / 2 - 0.05) box(i % n ? 0.05 : f, h, 0.1, m, a, h / 2, 0.03); }
  for (const s of [-1, 1]) box(0.075, kh, 0.13, m, kapi + s * kw / 2, kh / 2, 0.045); box(kw, 0.24, 0.05, m, kapi, 0.12, 0.05); box(kw, 0.09, 0.05, m, kapi, kh - 0.04, 0.05); rod(V(kapi + kw / 2 - 0.13, 0.75, 0.12), V(kapi + kw / 2 - 0.13, 1.5, 0.12), 0.016, mat.steel, 8); for (const y of [0.8, 1.45]) rod(V(kapi + kw / 2 - 0.13, y, 0.06), V(kapi + kw / 2 - 0.13, y, 0.12), 0.011, mat.steel, 6); box(0.16, 0.10, 0.012, mat.white, kapi - 0.1, 1.55, 0.035);
}
/* yokuşun sağındaki podyumun yan yüzü: granit etek, çerçeveli pencereler ve apartman girişi (yola, +x'e bakar) */
const YS = z => RY + Math.max(0, z - 67) * 0.1054 + 0.10;
function yanYuz() {
  const X = -4.35 * u, gr = renk('#4b4642', 0.5), so = renk('#b9a884', 0.9), al = renk('#2c2623', 0.45), Zk = 78.8;
  egim(0, RY, 67, -0.105, () => fine(5, () => { for (const [a, b] of [[-0.6, 9.9], [13.9, 25.1]]) { box(0.07, 0.95, b - a, gr, X + 0.02, 0.42, (a + b) / 2); box(0.10, 0.05, b - a, so, X + 0.03, 0.92, (a + b) / 2); } }));
  fine(5, () => { box(0.22, 0.22, 26, so, X + 0.06, 5.0, 79); box(0.10, 0.06, 26, gr, X + 0.03, 4.84, 79); });
    /* podyumun uzun boş duvarı: yokuşla birlikte eğilen büyük duvar resmi; ilerideki duvarlarda küçük yazılar */
  { const spr = i => Object.assign(new THREE.MeshStandardMaterial({ map: C.grafiti(i), roughness: 0.82, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), { userData: { noShadow: true, det: [0.18, 0.1, 0.2, 0.8, 0] } }), koy = (i, x, y, z, w, h, s) => add(new THREE.PlaneGeometry(w, h, Math.ceil(w * 2), Math.ceil(h * 2)).rotateY(s * H2), spr(i), x, y, z); egim(0, RY, 67, -0.105, () => { koy(0, X + 0.012, 2.30, 19.4, 10.6, 2.65, 1); koy(3, X + 0.012, 2.55, 5.25, 2.5, 1.17, 1); koy(1, -4.46 * u + 0.05, 1.45, 29.0, 3.0, 1.4, 1); koy(2, -1.36 * u - 0.02, 1.35, 14.2, 2.9, 1.35, -1); }); }
  for (const z of [70, 74.4]) at(X, YS(z) + 1.22, z, H2, () => fine(4, () => { box(1.7, 2.1, 0.05, mat.glassDark, 0, 1.05, 0.01); for (const s of [-1, 1]) box(0.10, 2.2, 0.12, so, s * 0.9, 1.05, 0.03); box(1.9, 0.12, 0.14, so, 0, 2.15, 0.04); box(2.0, 0.07, 0.22, so, 0, -0.04, 0.08); for (const a of [-0.82, 0, 0.82]) box(0.05, 2.1, 0.06, al, a, 1.05, 0.03); for (const b of [0.03, 1.5, 2.07]) box(1.66, 0.05, 0.06, al, 0, b, 0.03); }));
  const y0 = YS(Zk + 1.5); camekan('ofis', X + 0.05, y0 + 1.32, Zk, 2.3, 2.56, H2); camNo--;
  at(X, y0, Zk, H2, () => { fine(4, () => {
      for (const s of [-1, 1]) { box(0.55, 3.35, 0.20, gr, s * 1.45, 1.55, 0.06); box(0.05, 3.2, 0.02, so, s * 1.17, 1.55, 0.17); } box(3.45, 0.62, 0.22, gr, 0, 2.95, 0.07); box(3.6, 0.07, 0.30, so, 0, 3.29, 0.10);
      box(3.5, 0.50, 1.05, mat.stone, 0, -0.24, 0.55); box(2.0, 0.30, 0.34, mat.stone, -0.6, -0.26, 1.22); });
    /* iki kanatlı kapı: koyu alüminyum, camın önünde dikey çubuklar */
    for (const s of [-1, 1]) { box(0.09, 2.6, 0.10, al, s * 1.12, 1.32, 0.12); at(s * 0.56, 0, 0.13, 0, () => { for (const q of [-1, 1]) box(0.075, 2.12, 0.055, al, q * 0.50, 1.08, 0); box(1.07, 0.28, 0.055, al, 0, 0.16, 0); box(1.07, 0.09, 0.055, al, 0, 2.10, 0); for (let i = 0; i < 6; i++) rod(V(-0.375 + i * 0.15, 0.30, 0.012), V(-0.375 + i * 0.15, 2.06, 0.012), 0.009, al, 7); add(new THREE.TorusGeometry(0.16, 0.009, 7, 28), al, 0, 1.42, 0.012); }); rod(V(s * 0.12, 0.85, 0.22), V(s * 0.12, 1.55, 0.22), 0.017, mat.steel, 10); for (const h of [0.92, 1.48]) rod(V(s * 0.12, h, 0.15), V(s * 0.12, h, 0.22), 0.011, mat.steel, 7); }
    box(2.3, 0.07, 0.11, al, 0, 2.20, 0.13); box(2.3, 0.06, 0.11, al, 0, 2.60, 0.13); box(1.3, 0.012, 0.6, mat.black, 0, 0.017, 0.55);
    /* cam saçak, askı çubukları, altında ışık */
    fine(3, () => { box(3.0, 0.03, 1.15, mat.glassDark, 0, 2.76, 0.74, 0.05); for (const s of [-1.5, 0, 1.5]) box(0.05, 0.07, 1.18, al, s, 2.73, 0.74, 0.05); box(3.05, 0.07, 0.05, al, 0, 2.70, 1.32); }); for (const s of [-1.35, 1.35]) rod(V(s, 3.75, 0.05), V(s, 2.76, 1.20), 0.011, mat.steel, 7); box(1.6, 0.02, 0.05, mat.led, 0, 2.655, 0.26);
    isimHarf('ÇINAR APARTMANI', { font: 'Georgia, "Times New Roman", serif', agir: '700', renk: '#e2c88c', bosluk: 0.06 }, 2.3, 0.22, 0, 3.02, 0.19, 0.5, 3);
    box(0.30, 0.20, 0.012, renk('#1d4f9c', 0.3), 1.45, 2.18, 0.17); isimHarf('14', { font: 'Arial', agir: '700', renk: '#ffffff' }, 0.22, 0.14, 1.45, 2.18, 0.176, 0.5, 1);
    box(0.17, 0.46, 0.03, mat.steel, -1.45, 1.42, 0.175); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box(0.045, 0.022, 0.008, mat.white, -1.45 + s * 0.035, 1.28 + i * 0.045, 0.192); cyl(0.022, 0.022, 0.012, mat.glossBlack, -1.45, 1.60, 0.19, 12, 0); });
  wall(X - 0.3, X + 0.12, Zk - 1.8, Zk + 1.8);
}
/* sokağın ağzı: genişleyen kaldırımın yuvarlak köşesi, babalar */
function sokakBasi() {
  const k = Array.from({ length: 13 }, (_, i) => i / 12 * H2), sh = new THREE.Shape(); sh.moveTo(-15.02, 67.1); sh.lineTo(-13.36, 67.1); sh.lineTo(-13.36, 61.2); for (const a of k) sh.lineTo(-15.02 + 1.66 * Math.cos(a), 61.2 - 1.66 * Math.sin(a)); sh.closePath();
  const kat = (s2, y0, y1, m) => fine(4, () => add(new THREE.ExtrudeGeometry(s2, { depth: y1 - y0, bevelEnabled: false }).rotateX(H2), m, 0, y1, 0)); kat(sh, RY - 0.3, S + 0.004, mat.stone);
  const ic = new THREE.Shape(); ic.moveTo(-15.02, 67.1); ic.lineTo(-13.50, 67.1); ic.lineTo(-13.50, 61.2); for (const a of k) ic.lineTo(-15.02 + 1.52 * Math.cos(a), 61.2 - 1.52 * Math.sin(a)); ic.closePath(); kat(ic, S - 0.1, S + 0.010, mat.pave);
  for (const [x, z] of [[-13.75, 61.6], [-13.75, 63.2], [-13.75, 64.8]]) { cyl(0.055, 0.062, 0.85, mat.frame, x, S + 0.42, z, 14); ball(0.062, mat.frame, x, S + 0.86, z, 12); cyl(0.058, 0.058, 0.07, mat.white, x, S + 0.70, z, 14); wall(x - 0.06, x + 0.06, z - 0.06, z + 0.06); }
}
function saksi(x, z, r = 0.2) { cyl(r, r * 0.76, r * 2, renk('#3a3b3c', 0.8), x, r, z, 18); cyl(r * 0.9, r * 0.9, 0.02, mat.soil, x, r * 2 - 0.02, z, 14); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.5; F.yaprak(x + Math.cos(a) * q, r * 2 + 0.12 + (i % 4) * 0.13, z + Math.sin(a) * q, 0.42); } }
function dukkanlar(x, z, yuz, list, h = 3.9) {
  for (let [t, bg, fg, w, govde, tente] of list) {
    if (!t) [t, bg, fg] = yuz > 0 ? ['BUTİK', '#e9e4da', '#2a2422'] : ['AYAKKABI', '#2b3a44', '#f1ece0'];
    const c = x + w / 2, ry = yuz > 0 ? 0 : Math.PI, tur = TUR[t] || 'giyim', cw = w - 0.7, ch = h - 1.45, no = camNo, ger = renk(govde), cer = no % 3 ? mat.frame : mat.whiteMetal, sise = new THREE.Color(govde).multiplyScalar(0.62).getStyle();
    camekan(tur, c, S + 0.14 + ch / 2, z - yuz * 0.10, cw, ch, ry);
    at(c, S, z, ry, () => fine(6, () => {
      for (const s of [-1, 1]) { box(0.35, h, 0.34, ger, s * (w / 2 - 0.175), h / 2, -0.13); box(0.37, 0.4, 0.38, renk(sise), s * (w / 2 - 0.175), 0.2, -0.13); } box(w, h - ch - 0.14, 0.30, ger, 0, (h + ch + 0.14) / 2, -0.15); box(w, 0.14, 0.42, mat.stone, 0, 0.07, -0.10); box(w + 0.04, 0.09, 0.44, renk(sise), 0, h + 0.01, -0.08);
      const kapi = (no % 2 ? -1 : 1) * cw * 0.25; at(0, 0.14, -0.09, 0, () => dograma(cw, ch, cer, kapi));
      box(1.2, 0.05, 0.5, mat.stone, kapi, 0.05, 0.3); box(0.95, 0.015, 0.5, mat.black, kapi, 0.083, 0.32);
      for (let i = 0; i < Math.floor(w / 2); i++) { const a = -w / 2 + (i + 0.5) * w / Math.floor(w / 2); pipe([V(a, h - 0.02, 0.05), V(a, h + 0.1, 0.32), V(a, h - 0.03, 0.46)], 0.012, mat.black, 0.06, 5); cyl(0.03, 0.075, 0.09, mat.black, a, h - 0.07, 0.47, 12); box(0.06, 0.008, 0.06, mat.led, a, h - 0.118, 0.47); }
      if (no % 3 === 1) { box(0.8, 0.55, 0.28, mat.whiteMetal, w / 2 - 0.9, h + 0.45, 0.12); add(new THREE.TorusGeometry(0.19, 0.012, 6, 20), mat.black, w / 2 - 1.0, h + 0.45, 0.265); add(new THREE.CircleGeometry(0.18, 18), mat.frame, w / 2 - 1.0, h + 0.45, 0.262); }
      if (['kafe', 'restoran', 'firin', 'giyim', 'ofis', 'optik'].includes(tur)) for (const s of [-1, 1]) saksi(s * (w / 2 - 0.45), 0.42, 0.2);
      if (tur === 'market' || tur === 'cicek') for (let i = 0; i < 4; i++) { const a = -kapi * 0.9 - 1.1 + i * 0.75; at(a, 0, 0.55, 0, () => { box(0.68, 0.05, 0.55, renk('#7a5736'), 0, 0.5, 0, 0.35); box(0.68, 0.5, 0.04, renk('#6a4a2e'), 0, 0.25, 0.2); if (tur === 'market') at(0, 0.51, 0, 0, () => kasaMeyve(i * 3, 0.64, 0.52, 0.35, false)); else for (let k = 0; k < 24; k++) { const u = (k % 6 - 2.5) * 0.105, v = ((k / 6 | 0) - 1.5) * 0.12; if (tur === 'cicek') { rod(V(u, 0.5 - v * 0.3, v), V(u * 1.2, 0.82 - v * 0.3, v), 0.006, mat.green, 4); ball(0.045, renk(['#d8435c', '#f2c0cb', '#f0d94f', '#f6f3ec'][i], 0.8), u * 1.2, 0.85 - v * 0.3, v, 6); } else ball(0.052, renk(['#c8322b', '#e08a26', '#6f9a3a', '#e3bd2c'][i], 0.5), u, 0.56 - v * 0.34, v, 7); } }); }
      if ((tur === 'kafe' || tur === 'restoran') && w > 7) for (const a of [-1.5, 1.2]) at(-kapi * 0.8 + a, 0, 1.0, 0, () => { cyl(0.33, 0.33, 0.025, mat.white, 0, 0.74, 0, 24); rod(V(0, 0, 0), V(0, 0.73, 0), 0.025, mat.black, 8); cyl(0.2, 0.2, 0.02, mat.black, 0, 0.01, 0, 18); for (const s of [-1, 1]) at(s * 0.62, 0, 0, s * H2, () => { box(0.42, 0.03, 0.42, mat.wood, 0, 0.45, 0); box(0.42, 0.24, 0.025, mat.wood, 0, 0.74, 0.2); for (const p of [-0.18, 0.18]) for (const q of [-0.18, 0.18]) rod(V(p, 0, q), V(p, q > 0 ? 0.84 : 0.45, q), 0.012, mat.black, 5); }); });
    }));
    at(c, S + h - 0.52, z + yuz * 0.02, ry, () => { const sw = w - 0.3; fine(6, () => { box(sw, 0.84, 0.2, mat.glossBlack, 0, 0, 0.05); box(sw + 0.06, 0.04, 0.26, mat.steel, 0, 0.43, 0.06); box(sw + 0.06, 0.04, 0.26, mat.steel, 0, -0.43, 0.06); }); const m = texMat(T.tabela(t, bg, fg, (sw - 0.04) / 0.8), 0.9); gece.push([m, 0.9, 0.5]); plane(sw - 0.04, 0.8, m, 0, 0, 0.156); });
    if (tente) at(c, S, z, ry, () => fine(6, () => { const L = 2.2, y1 = h - 1.0, n = Math.round(w / 0.5); for (let i = 0; i < n; i++) { const mm = i % 2 ? renk('#ece6d8', 0.95) : renk(tente, 0.95), a = -w / 2 + (i + 0.5) * w / n; box(w / n, 0.025, L, mm, a, y1, 1.15, 0.2); box(w / n, 0.22, 0.02, mm, a, y1 - 0.32, 2.23); } for (const s of [-1, 1]) rod(V(s * (w / 2 - 0.1), y1 - 0.75, 0.05), V(s * (w / 2 - 0.1), y1 - 0.24, 2.2), 0.02, mat.steel, 6); }));
    x += w;
  }
}
/* Ağaç dibi: kaldırımın içinde taş çerçeveli kare toprak, birkaç ot ve dökülmüş yaprak */
export function agacDibi(x, y, z, a = 1.36) {
  at(x, y, z, 0, () => fine(0.7, () => { const h = a / 2, k = 0.11; for (const s of [-1, 1]) { box(a, 0.10, k, mat.stone, 0, 0.012, s * (h - k / 2)); box(k, 0.10, a - 2 * k, mat.stone, s * (h - k / 2), 0.012, 0); }
    box(a - 2 * k, 0.02, a - 2 * k, mat.toprak, 0, 0.022, 0); add(new THREE.ConeGeometry(0.46, 0.09, 18, 2, true), mat.toprak, 0, 0.07, 0);
    for (let i = 0; i < 16; i++) { const f = i * 2.39996, q = 0.24 + (i * 0.618 % 1) * (h - 0.44); add(new THREE.DodecahedronGeometry(0.018 + (i % 4) * 0.007), i % 3 ? mat.toprak : mat.stone, Math.cos(f) * q, 0.04, Math.sin(f) * q); }
    for (let i = 0; i < 26; i++) { const f = i * 2.39996 + 1, q = 0.2 + (i * 0.7548 % 1) * (h - 0.36), X = Math.cos(f) * q, Z = Math.sin(f) * q, e = 0.07 + (i % 5) * 0.022; rod(V(X, 0.03, Z), V(X + Math.cos(i) * 0.04, 0.03 + e, Z + Math.sin(i) * 0.04), 0.0035, mat.green, 4); }
    for (let i = 0; i < 12; i++) { const f = i * 1.7, q = 0.3 + (i * 0.37 % 1) * 0.6; add(new THREE.CircleGeometry(0.034, 5).scale(1.35, 0.8, 1), mat.kuru, Math.cos(f) * q, q > h - 0.16 ? 0.07 : 0.045, Math.sin(f) * q, -H2 + 0.12, 0, i); } }));
}
function cinar(x, z, H, n = 620) { F.planeTree(x, S, z, H, { n, trunk: mat.kabuk, sari: 0.35 }); agacDibi(x, S, z); }
let jm_ = null; const jantM = () => jm_ || (jm_ = Object.assign(new THREE.MeshStandardMaterial({ map: C.jant(6), roughness: 0.4, metalness: 0.4 }), { userData: { L: 9 } }));
export function kamyonet(m, uzun = 5.4, h = 2.3) {                               // ön -x; tek parça gövde, eğik ön cam, tekerlek yuvaları oyuk
  const a = uzun / 2, W = 0.95, R = 0.42, TY = 0.35, TK = [-a + 0.95, a - 1.05], alt = 0.26, ust = [[-a, 0.86], [-a + 0.08, 0.98], [-a + 0.35, 1.08], [-a + 0.72, 1.17], [-a + 1.45, h - 0.12], [-a + 1.75, h - 0.02], [-a + 2.1, h], [a - 0.2, h], [a - 0.04, h - 0.07], [a, h - 0.2]], yari = [[-a, 0.78], [-a + 0.08, 0.87], [-a + 0.35, 0.93], [-a + 0.8, W], [a - 0.1, W], [a, 0.91]];
  const ara = (K, x) => { for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const [p, q] = K[i - 1], [r, s] = K[i]; return q + (s - q) * Math.max(0, (x - p) / (r - p)); } return K[K.length - 1][1]; };
  const HP = [[0, 1], [0.5, 1], [0.8, 0.995], [0.885, 0.98], [0.93, 0.945], [0.96, 0.85], [0.985, 0.6], [1, 0.42], [0.99, 0.1], [0.95, 0]];
  const ag = (sat, mt) => { const pos = [], idx = [], k = sat[0].length; for (const s of sat) for (const p of s) pos.push(...p); for (let i = 0; i < sat.length - 1; i++) for (let j = 0; j < k - 1; j++) { const p = i * k + j, q = p + k; idx.push(p, p + 1, q, q, p + 1, q + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); fine(9, () => add(g, mt)); };
  const zy = (x, y) => { const T0 = ara(ust, x), b = (y - alt) / (T0 - alt); let i = 0; while (i < HP.length - 2 && b < HP[i + 1][1]) i++; const [p, q] = HP[i], [r, s] = HP[i + 1], f = Math.max(0, Math.min(1, (q - b) / (q - s || 1))); return (p + (r - p) * f) * ara(yari, x); };
  const X = [...ust.map(q => q[0]), ...yari.map(q => q[0])]; for (let i = 1; i < 14; i++) X.push(-a + uzun * i / 14); for (const c of TK) for (let i = 0; i <= 10; i++) X.push(c - Math.cos(i / 10 * Math.PI) * R); const xs = X.sort((p, q) => p - q).filter((v, i, A) => !i || v - A[i - 1] > 0.008);
  ag(xs.map(x => { let y0 = alt; for (const c of TK) { const q = Math.abs(x - c); if (q < R) y0 = Math.max(y0, TY + Math.sqrt(R * R - q * q)); } const T0 = ara(ust, x), w = ara(yari, x), P = HP.map(([p, q]) => [x, Math.max(y0, alt + (T0 - alt) * q), p * w]); return [...P.slice(1).reverse().map(([p, q, r]) => [p, q, -r]), ...P]; }), m);
  box(0.02, 0.6, 1.56, m, -a, 0.56, 0); box(0.02, h - 0.46, 1.74, m, a, (h + 0.06) / 2, 0); box(uzun - 0.3, 0.5, 1.2, mat.black, 0, 0.5, 0);
  ag([0.78, 0.95, 1.12, 1.29, 1.45].map(d => { const x = -a + d, y = ara(ust, x) + 0.007, w = ara(yari, x) * 0.86; return [-1, -0.6, 0, 0.6, 1].map(q => [x - 0.007, y - 0.012 * q * q, q * w]); }), mat.glassDark);   // ön cam
  for (const s of [-1, 1]) {
    const yama = (P, mt, e = 0.006) => ag(P.map(([x, y0, y1]) => { const S = [0, 1, 2, 3].map(k => { const y = y1 + (y0 - y1) * k / 3; return [x, y, s * (zy(x, y) + e)]; }); return s > 0 ? S : S.reverse(); }), mt), y1 = h - 0.32, cz = (x, y0, yb) => { for (let i = 0; i < 3; i++) { const p = y0 + (yb - y0) * i / 3, q = y0 + (yb - y0) * (i + 1) / 3; rod(V(x, p, s * (zy(x, p) + 0.001)), V(x, q, s * (zy(x, q) + 0.001)), 0.004, mat.glossBlack, 5); } };
    yama([[-a + 1.08, 1.24, 1.34], [-a + 1.3, 1.24, Math.min(y1, 1.24 + (h - 1.4) * 0.72)], [-a + 1.5, 1.24, y1], [-a + 1.95, 1.24, y1]], mat.glassDark); if (m === mat.black) for (let x = -a + 2.12; x + 0.9 < a - 0.1; x += 1.08) yama([[x, 1.24, y1], [Math.min(x + 1, a - 0.2), 1.24, y1]], mat.glassDark);
    cz(-a + 2.03, 0.4, h - 0.2); cz(-a + 3.15, 0.4, h - 0.2); rod(V(-a + 2.1, 1.12, s * (W - 0.004)), V(a - 0.15, 1.12, s * (W - 0.004)), 0.012, mat.black, 5); rod(V(TK[0] + R + 0.05, 0.42, s * (W - 0.012)), V(TK[1] - R - 0.05, 0.42, s * (W - 0.012)), 0.03, mat.black, 6);
    soft(0.12, 0.2, 0.16, 0.04, mat.black, -a + 1.05, 1.34, s * 1.05); box(0.07, 0.03, 0.14, mat.black, -a + 1.07, 1.26, s * 0.95); soft(0.05, 0.2, 0.3, 0.02, mat.ceramic, -a + 0.0, 0.76, s * 0.58); soft(0.05, 0.5, 0.13, 0.02, mat.tail, a - 0.0, 1.2, s * 0.8);
    for (const x of TK) { add(new THREE.LatheGeometry([[0.2, -0.11], [0.32, -0.11], [TY, -0.06], [TY, 0.06], [0.32, 0.11], [0.225, 0.11], [0.21, 0]].map(q => new THREE.Vector2(...q)), 26).rotateX(s * H2), mat.tyre, x, TY, s * 0.82); add(new THREE.CircleGeometry(0.228, 28), jantM(), x, TY, s * 0.905, 0, s > 0 ? 0 : Math.PI); }
  }
  soft(0.06, 0.2, 1.62, 0.025, mat.black, -a - 0.01, 0.40, 0); soft(0.03, 0.13, 0.8, 0.012, mat.black, -a - 0.005, 0.76, 0); soft(0.06, 0.16, 1.7, 0.025, mat.black, a + 0.01, 0.40, 0); box(0.01, 0.11, 0.52, mat.white, -a - 0.045, 0.42, 0); box(0.01, 0.11, 0.52, mat.white, a + 0.015, 0.75, 0); box(0.012, 0.62, 1.4, mat.glassDark, a + 0.012, h - 0.68, 0); box(0.014, h - 0.62, 0.008, mat.black, a + 0.012, h / 2 + 0.2, 0);
}
function motor(x, z, ry) {                                          // sepetli scooter
  const kirmizi = renk('#b3202a', 0.35), govde = renk(['#1d1f22', '#d8d6d0', '#2b4a6b'][Math.abs(x * 10 | 0) % 3], 0.3);
  at(x, RY, z, ry, () => { fine(9, () => { for (const a of [-0.62, 0.60]) { add(new THREE.TorusGeometry(0.2, 0.055, 8, 20), mat.tyre, a, 0.255, 0); for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.165, 18), jantM(), a, 0.255, s * 0.03, 0, s > 0 ? 0 : Math.PI); }
    soft(0.5, 0.09, 0.30, 0.03, govde, -0.08, 0.32, 0); soft(0.66, 0.30, 0.28, 0.10, govde, 0.38, 0.55, 0); soft(0.60, 0.10, 0.27, 0.05, mat.black, 0.28, 0.745, 0); add(new THREE.CapsuleGeometry(0.13, 0.42, 4, 12).scale(0.55, 1, 1.25).rotateZ(-0.28), govde, -0.40, 0.66, 0); soft(0.26, 0.05, 0.13, 0.02, govde, -0.64, 0.48, 0);
    rod(V(-0.62, 0.26, 0.07), V(-0.46, 0.86, 0.03), 0.02, mat.steel, 6); rod(V(-0.44, 0.94, -0.33), V(-0.44, 0.94, 0.33), 0.016, mat.black, 6); soft(0.13, 0.13, 0.2, 0.05, govde, -0.50, 0.93, 0); soft(0.03, 0.08, 0.12, 0.012, mat.ceramic, -0.575, 0.93, 0); for (const s of [-1, 1]) { rod(V(-0.44, 0.95, s * 0.22), V(-0.42, 1.13, s * 0.30), 0.007, mat.black, 4); soft(0.02, 0.07, 0.11, 0.01, mat.black, -0.42, 1.15, s * 0.32); }
    soft(0.42, 0.40, 0.42, 0.04, kirmizi, 0.62, 1.03, 0); box(0.43, 0.02, 0.43, mat.white, 0.62, 1.12, 0); soft(0.03, 0.06, 0.14, 0.01, mat.tail, 0.72, 0.60, 0); rod(V(0.2, 0.27, -0.12), V(0.62, 0.30, -0.14), 0.035, mat.steel, 8); rod(V(0.1, 0.27, 0.1), V(0.16, 0.0, 0.22), 0.012, mat.steel, 5); }); });
}

/* Durak: açık yüzü +z. Otobüs: ön -x, kapılar -z (kaldırım) tarafında */
function durak(w = 3.4) {
  const d = 1.25, a = w / 2, koyu = renk('#2c3136', 0.45); fine(3, () => {
    for (const x of [-a, a]) for (const z of [-d / 2, d / 2 - 0.12]) box(0.08, 2.45, 0.08, koyu, x, 1.22, z); box(w + 0.35, 0.09, d + 0.35, koyu, 0, 2.5, 0.04); box(w + 0.35, 0.2, 0.05, renk('#17489a', 0.5), 0, 2.45, d / 2 + 0.22); box(w, 0.06, 0.06, koyu, 0, 0.35, -d / 2); box(w, 0.06, 0.06, koyu, 0, 2.2, -d / 2);
    plane(w - 0.1, 1.8, mat.vitrin, 0, 1.28, -d / 2); plane(d - 0.25, 1.8, mat.vitrin, a, 1.28, -0.06, 0, H2); box(0.12, 1.95, d - 0.2, koyu, -a, 1.25, -0.06);
    for (let i = 0; i < 4; i++) box(w - 1.1, 0.035, 0.085, renk('#8a5c39', 0.6), 0.2, 0.47, -0.42 + i * 0.1); for (const x of [-0.8, 1.2]) box(0.06, 0.45, 0.34, koyu, x, 0.22, -0.27); });
  const p = texMat(T.afis('#e0a21c'), 0.95); gece.push([p, 0.95, 0.75]); for (const s of [-1, 1]) plane(d - 0.36, 1.75, p, -a + s * 0.068, 1.25, -0.06, 0, s * H2); box(w - 0.6, 0.02, 0.05, mat.led, 0, 2.44, -0.1);
  const l = texMat(T.durakLevha(), 0.95); gece.push([l, 0.95, 0.5]); at(a + 0.75, 0, d / 2 - 0.2, H2, () => { cyl(0.035, 0.035, 2.7, mat.tube, 0, 1.35, 0, 10); box(0.52, 0.76, 0.03, koyu, 0, 2.4, 0.05); for (const s of [-1, 1]) plane(0.5, 0.74, l, 0, 2.4, 0.05 + s * 0.02, 0, s > 0 ? 0 : Math.PI); });
  solid(w + 0.1, 1.2);
}
export const KAPI = [-4.55, 0.35];                                          // kapı kanatları trafik.js içinde hareketli
/* otobüsün gövdesi ve kapı kanatları otobus.js içinde */

const boya = (c, mt = 0.35) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.16, metalness: mt * 0.35, envMapIntensity: 1.2 }); m.userData = { toz: 1 }; return m; }, P = { gri: boya('#5a5d61', 0.6), kirmizi: boya('#8f1a1e'), lacivert: boya('#1c2c52'), gumus: boya('#b4b8bb', 0.65), beyaz: boya('#e2e3e2', 0.05), siyah: boya('#101113'), taksi: boya('#e2a90c', 0.05), yesil: boya('#33463c'), puma: boya('#a81013', 0.35) };
let arac = 0; const TIPLER = ['hatch', 'sedan', 'suv', 'hatch', 'sedan', 'hatch', 'suv'];
export const koyArac = (c, o = {}) => { const i = arac++; otomobil(P[c], { tip: TIPLER[i * 5 % 7], no: i, ...o }); };
/* Yokuşun tepesindeki park: sağda telle çevrili basketbol sahası, solda yumuşak zeminli oyun alanı */
export const SAHA = { x0: 8, x1: 30, z0: 128.2, z1: 140.4, y: RY + 4.72 - 1.25, pota: [[9.35, 1], [28.65, -1]], pz: 134.3 };
function park(y) {
  const { x0, x1, z0, z1, pz } = SAHA, bey = renk('#e6e4dc', 0.8), cx = (x0 + x1) / 2, Y = y + 0.03, cizgi = (w, d, x, z) => box(w, 0.006, d, bey, x, Y + 0.004, z), yay = (x, z, r, a, b, n = 28) => { for (let i = 0; i < n; i++) { const f = a + (b - a) * (i + 0.5) / n; at(x + Math.cos(f) * r, Y + 0.004, z + Math.sin(f) * r, -f, () => box(0.07, 0.006, r * Math.abs(b - a) / n + 0.02, bey, 0, 0, 0)); } };
  fine(5, () => { span(x0, x1, y - 0.2, Y, z0, z1, renk('#3d6b86', 0.85)); }); fine(9, () => { for (const [x, s] of SAHA.pota) { const k = s > 0 ? x0 + 0.5 : x1 - 0.5; box(5.2, 0.004, 3.6, renk('#b4573a', 0.85), k + s * 2.6, Y + 0.002, pz); cizgi(5.2, 0.07, k + s * 2.6, pz - 1.8); cizgi(5.2, 0.07, k + s * 2.6, pz + 1.8); cizgi(0.07, 3.6, k + s * 5.2, pz); yay(k + s * 5.2, pz, 1.7, s > 0 ? -H2 : H2, s > 0 ? H2 : 3 * H2); yay(x, pz, 5.4, s > 0 ? -1.35 : Math.PI - 1.35, s > 0 ? 1.35 : Math.PI + 1.35, 44); }
    for (const z of [z0 + 0.5, z1 - 0.5]) cizgi(x1 - x0 - 1, 0.07, cx, z); for (const x of [x0 + 0.5, cx, x1 - 0.5]) cizgi(0.07, z1 - z0 - 1, x, pz); yay(cx, pz, 1.7, 0, Math.PI * 2, 40);
    for (const [x, s] of SAHA.pota) at(x, y, pz, s > 0 ? H2 : -H2, () => { cyl(0.09, 0.11, 3.5, mat.frame, 0, 1.75, -0.98, 12); rod(V(0, 3.4, -0.98), V(0, 3.35, -0.3), 0.06, mat.frame, 8); soft(1.8, 1.05, 0.05, 0.02, mat.white, 0, 3.42, -0.27); for (const [w, h, a, b] of [[0.6, 0.05, 0, 3.55], [0.6, 0.05, 0, 3.14], [0.05, 0.45, -0.28, 3.345], [0.05, 0.45, 0.28, 3.345]]) box(w, h, 0.01, renk('#c4302b'), a, b, -0.24); add(new THREE.TorusGeometry(0.23, 0.014, 8, 24).rotateX(H2), renk('#e0561e', 0.4), 0, 3.05, 0);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = (i + 1) * Math.PI / 6; for (const [m, n] of [[a, q], [q, a]]) rod(V(Math.cos(m) * 0.23, 3.05, Math.sin(m) * 0.23), V(Math.cos(n) * 0.14, 2.65, Math.sin(n) * 0.14), 0.005, mat.white, 3); } });
    /* tel çit, kapısı yola bakan köşede */
    const tel = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 2.4), m = Math.round(L / 0.24); for (let i = 0; i <= n; i++) cyl(0.035, 0.035, 2.6, renk('#1d2a26', 0.6), ax + (bx - ax) * i / n, y + 1.3, az + (bz - az) * i / n, 6); for (const h of [0.12, 1.3, 2.55]) rod(V(ax, y + h, az), V(bx, y + h, bz), 0.018, renk('#1d2a26', 0.6), 5); for (let i = 0; i < m; i++) { const f = (i + 0.5) / m; rod(V(ax + (bx - ax) * f, y + 0.12, az + (bz - az) * f), V(ax + (bx - ax) * f, y + 2.55, az + (bz - az) * f), 0.005, renk('#28403a', 0.6), 3); } wall(Math.min(ax, bx) - 0.05, Math.max(ax, bx) + 0.05, Math.min(az, bz) - 0.05, Math.max(az, bz) + 0.05); };
    tel(x0, z0, x1, z0); tel(x0, z1, x1, z1); tel(x1, z0, x1, z1); tel(x0, z0, x0, 132.4); tel(x0, 134.6, x0, z1); });
  oyunAlani(y);
}

/* Akuğur Alışveriş Merkezi: üç katlı camlı cephe ve sol yanında açık otopark. Tabela düz yazı, logo yok */
/* manav tezgahı: arkaya doğru yükselen üç sıra kasa */
function manav(n) {
  const kasa = renk('#a9793f', 0.9); if (!kasa.map) { kasa.map = mat.wood.map; kasa.color.set('#d8b07a'); kasa.userData.tile = mat.wood.userData.tile; } const ay = renk('#5c3b22', 0.9);
  fine(3, () => { for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) at((i - (n - 1) / 2) * 0.56, 0.50 + r * 0.20, 0.42 - r * 0.42, 0, () => { box(0.53, 0.02, 0.40, kasa, 0, 0, 0, 0.22); for (const s of [-1, 1]) { box(0.53, 0.11, 0.015, kasa, 0, 0.045 - s * 0.043, s * 0.195, 0.22); box(0.015, 0.11, 0.40, kasa, s * 0.258, 0.045, 0, 0.22); }
      kasaMeyve(i * 3 + r * 5, 0.50, 0.38, 0.22); }); });
  fine(6, () => { for (const s of [-1, 1]) for (const z of [0.5, -0.5]) box(0.05, z > 0 ? 0.46 : 0.9, 0.05, ay, s * (n * 0.28 - 0.04), z > 0 ? 0.23 : 0.45, z); box(n * 0.56, 0.36, 0.02, ay, 0, 0.27, 0.6); }); solid(n * 0.56, 1.3);
}
/* AKUĞUR: kahverengi tuğla apartmanın altında köşeyi saran beyaz tabelalı market, kırmızı tenteli manav, yanında açık otopark */
/* DÜNYAGÖZ'den sonraki beş dükkan: her birinin yazı tipi, malzemesi, tentesi ve süsü ayrı */
const neonM = {}; const neon = r => neonM[r] || (neonM[r] = (m => { m.userData = { noShadow: true, base: m.color.clone(), emit: 1.2 }; gece.push([m, 0.8, 0.95, r]); return m; })(new THREE.MeshBasicMaterial({ color: r })));
/* kabartma harf: aynı yazının arka arkaya koyu katmanları kenar kalınlığı verir */
export const isimHarf = (...a) => harf(...a);
function harf(t, o, w, h, x, y, z, yan = 0.35, kat = 5, gc = 0.8) { const map = C.isim(t, { oran: w / h, ...o }), on = texMat(map, 0.95, { transparent: true, depthWrite: false }), ar = texMat(map, yan, { alphaTest: 0.5 }); gece.push([on, 0.95, gc], [ar, yan, yan * 0.15]); for (let i = 0; i < kat; i++) plane(w, h, ar, x, y, z + i * 0.012); plane(w, h, on, x, y, z + kat * 0.012 + 0.002); }
function farkli() {
  const Z = 21, kur = (c, w, h, ch, tur, gv, tb, cer, kapi, sutun, ic) => { const cw = w - 2 * sutun; camekan(tur, c, S + 0.14 + ch / 2, Z - 0.10, cw, ch, 0); camNo--; at(c, S, Z, 0, () => { fine(6, () => { for (const s of [-1, 1]) box(sutun, h, 0.34, gv, s * (w / 2 - sutun / 2), h / 2, -0.13); box(w, h - ch - 0.14, 0.30, gv, 0, (h + ch + 0.14) / 2, -0.15); box(w, 0.14, 0.42, tb, 0, 0.07, -0.10); at(0, 0.14, -0.09, 0, () => dograma(cw, ch, cer, kapi)); box(1.2, 0.05, 0.5, mat.stone, kapi, 0.05, 0.3); }); ic(w, h, ch, cw); }); };
  const cicek = (x, y, z, n, R) => { for (let i = 0; i < n; i++) { const X = x + ((i * 0.618) % 1 - 0.5) * 1.0, Y = y + (i % 4) * 0.035, W = z + (i % 3 - 1) * 0.07; F.tutam(X, Y, W); ball(0.032, renk(R[i % R.length], 0.8), X + 0.03, Y + 0.08, W + 0.03, 6); } };
  /* 1. eczane: beyaz levhalar, ince kırmızı çizgiler, cam saçak, dikine E tabelası */
  kur(33.5, 9, 4.15, 2.75, 'eczane', renk('#eceeed', 0.45), mat.steel, mat.whiteMetal, 0, 0.45, (w, h, ch, cw) => { const kz = renk('#c3141c', 0.45); fine(6, () => { for (let i = 1; i < 6; i++) box(0.012, h - ch - 0.2, 0.01, mat.steel, -w / 2 + i * w / 6, (h + ch + 0.14) / 2, 0.004); for (const y of [ch + 0.24, h - 0.10]) box(w, 0.06, 0.05, kz, 0, y, 0.02);
      box(w - 1.0, 0.025, 1.15, mat.glassDark, 0, ch + 0.10, 0.6, 0.04); for (const a of [-3.2, -1.1, 1.1, 3.2]) { rod(V(a, ch + 0.95, 0.02), V(a, ch + 0.14, 1.0), 0.011, mat.steel, 6); box(0.05, 0.05, 1.12, mat.steel, a, ch + 0.07, 0.58); } box(cw - 0.4, 0.02, 0.05, mat.led, 0, ch + 0.05, 0.12); });
    harf('şifa eczanesi', { font: '"Avenir Next", Futura, "Century Gothic", "Segoe UI", sans-serif', agir: '500', renk: '#c3141c', bosluk: 0.05 }, 5.6, 0.62, -0.6, ch + 0.80, 0.03);
    at(w / 2 - 0.35, ch + 0.75, 0.62, 0, () => { box(0.16, 1.0, 1.0, renk('#f4f4f2', 0.4), 0, 0, 0); box(0.18, 1.04, 0.05, kz, 0, 0, 0.5); box(0.18, 1.04, 0.05, kz, 0, 0, -0.5); box(0.18, 0.05, 1.04, kz, 0, 0.5, 0); box(0.18, 0.05, 1.04, kz, 0, -0.5, 0); const m = texMat(C.isim('E', { font: 'Arial, sans-serif', agir: '900', renk: '#d0121b', oran: 1, zemin: '#f8f8f6' }), 0.95); gece.push([m, 0.95, 0.85]); for (const s of [-1, 1]) plane(0.9, 0.9, m, s * 0.084, 0, 0, 0, s * H2); }); for (const s of [-1, 1]) saksi(s * (w / 2 - 0.45), 0.5, 0.24); });
  /* 2. kırtasiye: turkuaz ahşap, dev kurşun kalemler, cetvel, renkli harfler, kara tahta */
  kur(44, 12, 4.0, 2.55, 'kitap', renk('#1c7f86', 0.75), renk('#125a60'), renk('#f3efe2', 0.6), -2.6, 0.62, (w, h, ch, cw) => { fine(6, () => { for (let i = 0; i < 48; i++) box(0.012, h - ch - 0.2, 0.012, renk('#135c62'), -w / 2 + 0.12 + i * 0.25, (h + ch + 0.14) / 2, 0.003);
      const R = ['#e2542d', '#efb521', '#3f9b4c', '#c43a78']; [-w / 2 + 0.31, -w / 2 + 0.31 + 0, w / 2 - 0.31].forEach((x, i) => { if (i === 1) return; const m = renk(R[i], 0.45); add(new THREE.CylinderGeometry(0.19, 0.19, 2.65, 6), m, x, 1.55, 0.2); add(new THREE.ConeGeometry(0.19, 0.42, 6), renk('#e3c08d', 0.8), x, 3.085, 0.2); add(new THREE.ConeGeometry(0.066, 0.146, 6), mat.black, x, 3.226, 0.2); cyl(0.195, 0.195, 0.16, mat.steel, x, 0.32, 0.2, 18); cyl(0.185, 0.185, 0.20, renk('#e58c98', 0.8), x, 0.15, 0.2, 18); });
      const sr = renk('#f0c22e', 0.6); box(w - 0.1, 0.24, 0.07, sr, 0, h + 0.10, 0.03); for (let i = 0; i <= 118; i++) box(0.012, i % 10 ? i % 5 ? 0.05 : 0.09 : 0.14, 0.008, mat.black, -w / 2 + 0.1 + i * 0.1, h + 0.21 - (i % 10 ? i % 5 ? 0.025 : 0.045 : 0.07), 0.068); });
    harf('Kalem Kutusu', { font: '"Marker Felt", "Chalkboard SE", "Comic Sans MS", cursive', agir: '700', renk: ['#ffd23f', '#ff7a4d', '#f7f3e6', '#8fe0c0', '#ff9ec4'], bosluk: 0.03 }, 6.4, 0.95, -1.4, ch + 0.76, 0.012, 0.22); harf('kırtasiye · kitap · oyuncak', { font: '"American Typewriter", "Courier New", monospace', agir: '600', renk: '#f7f3e6' }, 3.3, 0.24, 3.9, ch + 0.70, 0.016, 0.3, 0);
    at(3.6, 0, 1.15, -0.25, () => { const tb = renk('#26302c', 0.9), ah = renk('#a87546', 0.8); for (const s of [-1, 1]) at(0, 0.5, s * 0.17, 0, () => { box(0.62, 0.98, 0.03, tb, 0, 0, 0, s * -0.17); for (const q of [-1, 1]) box(0.05, 1.04, 0.05, ah, q * 0.32, 0, 0, s * -0.17); box(0.68, 0.05, 0.05, ah, 0, 0.5, -s * 0.085); }); const m = texMat(C.isim('okula hazır!', { font: 'Chalkduster, "Marker Felt", cursive', agir: '400', renk: '#f5f1df', oran: 2.6 }), 0.9, { alphaTest: 0.4 }); gece.push([m, 0.9, 0.12]); plane(0.54, 0.21, m, 0, 0.62, 0.178, -0.17); solid(0.7, 0.5); });
    at(0.6, 0, 0.55, 0, () => { cyl(0.24, 0.2, 0.42, renk('#a87546', 0.8), 0, 0.21, 0, 16); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.05 + 0.012 * i; rod(V(Math.cos(a) * q, 0.2, Math.sin(a) * q), V(Math.cos(a) * q * 1.7, 0.95 + (i % 3) * 0.08, Math.sin(a) * q * 1.7), 0.032, renk(['#e2542d', '#efb521', '#3f9b4c', '#c43a78', '#4a78b8'][i % 5], 0.6), 10); } solid(0.5, 0.5); }); });
  /* 3. butik: koyu yeşil kasetli ahşap, altın serifli yazı, yuvarlak bordo tenteler, top şimşirler */
  kur(55, 10, 4.35, 2.8, 'giyim', renk('#1b3a30', 0.5), renk('#10241e', 0.5), renk('#b8924a', 0.35), 0, 0.7, (w, h, ch, cw) => { const al = renk('#b8924a', 0.35), kasa = (x, y, a, b) => { for (const s of [-1, 1]) { box(a, 0.022, 0.03, al, x, y + s * b / 2, 0.05); box(0.022, b, 0.03, al, x + s * a / 2, y, 0.05); } }; fine(6, () => { for (const s of [-1, 1]) { kasa(s * (w / 2 - 0.35), 0.75, 0.44, 0.9); kasa(s * (w / 2 - 0.35), 2.05, 0.44, 1.45); } [0.16, 0.28, 0.40].forEach((d, i) => box(w + d * 0.5, 0.10, 0.3 + d, renk('#1b3a30', 0.5), 0, h - 0.02 + i * 0.10, -0.12 + d / 2)); box(w + 0.1, 0.03, 0.42, al, 0, ch + 0.26, -0.06);
      for (const s of [-1, 1]) at(s * 2.75, ch - 0.38, 0.0, 0, () => { const L = 2.9, n = 12; for (let i = 0; i < n; i++) add(new THREE.CylinderGeometry(0.72, 0.72, L / n, 14, 1, true, 0, H2).rotateZ(H2).rotateX(0), renk(i % 2 ? '#efe7d6' : '#6d1a2b', 0.95), -L / 2 + (i + 0.5) * L / n, 0, 0); });
      for (const s of [-1, 1]) at(s * (w / 2 - 0.35), 3.25, 0.16, 0, () => { box(0.16, 0.26, 0.16, mat.led, 0, 0, 0); for (const y of [-0.15, 0.15]) box(0.22, 0.03, 0.22, al, 0, y, 0); add(new THREE.ConeGeometry(0.13, 0.14, 4).rotateY(Math.PI / 4), al, 0, 0.23, 0); }); });
    harf('NAR BUTİK', { font: 'Didot, "Bodoni 72", "Playfair Display", Georgia, serif', agir: '700', renk: '#e2be74', bosluk: 0.16 }, 5.2, 0.74, 0, ch + 0.83, 0.02, 0.30);
    for (const s of [-1, 1]) at(s * 1.05, 0, 0.65, 0, () => { box(0.44, 0.44, 0.44, mat.black, 0, 0.22, 0); rod(V(0, 0.44, 0), V(0, 0.85, 0), 0.025, mat.trunk, 8); fine(2, () => { add(new THREE.SphereGeometry(0.27, 14, 10), mat.hedgeCore, 0, 1.05, 0); }); for (let i = 0; i < 46; i++) { const a = i * 2.39996, y = 1 - 2 * (i + 0.5) / 46, q = Math.sqrt(1 - y * y); F.tutam(Math.cos(a) * q * 0.27, 1.05 + y * 0.27, Math.sin(a) * q * 0.27); } solid(0.45, 0.45); }); });
  /* 4. gözlükçü: tuğla, demir putrel, neon gözlük */
  kur(65.5, 11, 4.75, 2.7, 'optik', mat.brick, renk('#2b2a2a'), mat.frame, 2.4, 0.8, (w, h, ch, cw) => { fine(6, () => { for (const y of [ch + 0.17, ch + 0.43]) box(cw + 0.5, 0.035, 0.2, mat.frame, 0, y, 0.06); box(cw + 0.5, 0.26, 0.04, mat.frame, 0, ch + 0.30, 0.02); for (let i = 0; i < 14; i++) ball(0.02, mat.steel, -cw / 2 + (i + 0.5) * cw / 14, ch + 0.30, 0.045, 6); box(w + 0.1, 0.12, 0.46, mat.frame, 0, h + 0.05, -0.1);
      for (const s of [-1, 1]) for (const y of [1.6, 3.0]) { box(0.12, 0.3, 0.12, mat.black, s * (w / 2 - 0.4), y, 0.12); box(0.08, 0.02, 0.08, mat.led, s * (w / 2 - 0.4), y - 0.16, 0.12); } });
    const y = ch + 1.18, p = neon('#4fe3ff'), q = neon('#ff5a8a'); fine(9, () => { for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 2 * Math.PI, c = Math.cos(a), d = Math.sin(a); L.push(V(-3.5 + s * 0.56 + 0.45 * Math.sign(c) * Math.abs(c) ** 0.75, y + 0.36 * Math.sign(d) * Math.abs(d) ** 0.8, 0.10)); } for (let i = 0; i < 28; i++) rod(L[i], L[i + 1], 0.021, p, 7); rod(V(-3.5 + s * 1.01, y + 0.14, 0.10), V(-3.5 + s * 1.28, y + 0.30, 0.10), 0.021, p, 7); } rod(V(-3.61, y + 0.10, 0.10), V(-3.5, y + 0.16, 0.10), 0.021, p, 7); rod(V(-3.5, y + 0.16, 0.10), V(-3.39, y + 0.10, 0.10), 0.021, p, 7); box(6.0, 0.022, 0.022, q, 1.5, y - 0.46, 0.08); });
    harf('MERCEK', { font: '"Futura", "Avenir Next Condensed", Impact, sans-serif', agir: '700', renk: '#f7f4ee', bosluk: 0.22 }, 3.9, 0.72, 0.4, y, 0.02, 0.25); harf('optik', { font: '"Futura", "Avenir Next", sans-serif', agir: '500', renk: '#ff8fb0', bosluk: 0.1 }, 1.6, 0.52, 3.5, y - 0.03, 0.02, 0.25, 3, 1.0);
    at(-2.6, 0, 0.7, 0, () => { box(1.7, 0.07, 0.4, renk('#a87546', 0.7), 0, 0.45, 0); for (const s of [-1, 1]) { box(0.05, 0.43, 0.36, mat.frame, s * 0.7, 0.215, 0); } solid(1.7, 0.4); }); saksi(-4.6, 0.5, 0.26); });
  /* 5. pastane: pembe cephe, dilimli nane tente, el yazısı, dev dondurma, küçük masalar */
  kur(77.5, 13, 4.1, 2.6, 'firin', renk('#e2a9a6', 0.85), renk('#f1e7da'), mat.white, -3.3, 0.6, (w, h, ch, cw) => { const nane = renk('#8cc7b0', 0.9), kr = renk('#f6efe3', 0.9), br = renk('#8c2f45', 0.6); fine(6, () => { [0.10, 0.22].forEach((d, i) => box(w + d, 0.10, 0.34 + d, kr, 0, h + i * 0.10, -0.12 + d / 2)); for (let i = 0; i < 43; i++) box(0.13, 0.10, 0.07, kr, -w / 2 + 0.2 + i * 0.3, h - 0.12, 0.02);
      const n = 26, q = w / n, L = 1.55, y1 = ch + 0.02; for (let i = 0; i < n; i++) { const mm = i % 2 ? kr : nane, a = -w / 2 + (i + 0.5) * q; box(q, 0.025, L, mm, a, y1, 0.78, 0.3); add(new THREE.CylinderGeometry(q / 2, q / 2, 0.022, 14, 1, false, -H2, Math.PI).rotateX(H2), mm, a, y1 - 0.235, 1.525); } });
    fine(6, () => add(new THREE.CylinderGeometry(1, 1, 0.07, 44).rotateX(H2).scale(3.1, 0.52, 1), kr, 0, ch + 0.86, 0.06)); harf('Badem Pastanesi', { font: '"Snell Roundhand", "Brush Script MT", "Segoe Script", cursive', agir: '700', renk: '#8c2f45' }, 5.0, 0.86, 0, ch + 0.86, 0.10, 0.5, 2);
    at(w / 2 - 0.6, 3.2, 0.95, 0, () => { rod(V(0, 0.95, -0.95), V(0, 0.95, 0), 0.02, mat.black, 6); rod(V(0, 0.95, 0), V(0, 0.62, 0), 0.008, mat.black, 5); add(new THREE.ConeGeometry(0.22, 0.62, 16).rotateX(Math.PI), renk('#d39a55', 0.8), 0, -0.22, 0); [[0.25, 0.13, '#f2b8c2'], [0.20, 0.31, '#f6efe3'], [0.13, 0.46, '#f2b8c2']].forEach(([a, y, c]) => add(new THREE.SphereGeometry(a, 18, 12).scale(1, 0.72, 1), renk(c, 0.55), 0, y, 0)); ball(0.055, br, 0, 0.58, 0, 10); });
    for (const a of [0.6, 3.4]) at(a, 0, 1.0, 0, () => { cyl(0.33, 0.33, 0.03, kr, 0, 0.74, 0, 26); rod(V(0, 0, 0), V(0, 0.73, 0), 0.025, mat.white, 8); cyl(0.2, 0.2, 0.02, mat.white, 0, 0.01, 0, 18); cyl(0.045, 0.03, 0.06, mat.white, 0.1, 0.79, 0.05, 12); for (const s of [-1, 1]) at(s * 0.64, 0, 0, s * H2, () => { cyl(0.21, 0.21, 0.035, nane, 0, 0.45, 0, 20); add(new THREE.TorusGeometry(0.18, 0.014, 7, 22), mat.white, 0, 0.74, 0.19); rod(V(0, 0.45, 0.19), V(0, 0.92, 0.19), 0.012, mat.white, 5); for (const u of [-1, 1]) for (const v of [-1, 1]) rod(V(u * 0.14, 0.45, v * 0.14), V(u * 0.19, 0, v * 0.19), 0.012, mat.white, 5); }); solid(1.7, 0.6); });
    for (const x of [-5.6, -1.3, 5.6]) { box(1.1, 0.2, 0.24, kr, x, 0.30, 0.24); cicek(x, 0.42, 0.24, 22, ['#f2b8c2', '#d8435c', '#f6f3ec']); } });
}
/* refüj yüzeyi: kenarda bordürle aynı, ortaya doğru kabaran, tümsekli toprak. Yaya geçidinde düz. TARH: [x, z, en, boy] çiçek tarhları */
export const TARH = [-22, -2.5, 8, 20, 34, -36].map(x => [x, 43.1, 2.8, 1.0]);
export const refujY = (x, z) => { const d = Math.min(z - 40.85, 48.55 - z, Math.abs(x + 9.8) - 1.62), f = Math.max(0, Math.min(1, (d - 0.15) / 2.3)), k = f * f * (3 - 2 * f), t = Math.max(0, Math.min(1, d / 0.5)); return -1.15 + 0.145 + 0.27 * k + t * (0.030 * Math.sin(x * 1.3 + z * 0.9) + 0.022 * Math.sin(x * 2.9 - z * 2.1) + 0.014 * Math.sin(x * 5.3 + z * 4.7) + 0.010 * Math.sin(z * 8.1 - x * 3.7)); };
function refuj() {
  const [a, b] = C.refujDoku(), m = Object.assign(new THREE.MeshStandardMaterial({ map: a, bumpMap: b, bumpScale: 3.2, roughness: 1 }), { userData: { tile: [2.4, 2.4], det: [0.3, 0, 0.3, 0.6, 0] } }), dilim = (x0, x1, q) => { const nx = Math.ceil((x1 - x0) / q), nz = 22, g = new THREE.PlaneGeometry(x1 - x0, 7.7, nx, nz).rotateX(-H2).translate((x0 + x1) / 2, 0, 44.7), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, refujY(p.getX(i), p.getZ(i))); g.computeVertexNormals(); fine(9, () => add(g, m)); };
  dilim(-108, -46, 1.6); dilim(-46, -11.42, 0.42); dilim(-8.18, 40, 0.42); dilim(40, 108, 1.6);
}
/* solda Kasa Kahve, sağda Rıhtım Pastanesi; cepheleri lezzet.js içinde */
function kasaKahve() {
  const G = -0.8, Z = 21.5, bj = renk('#8f8474', 0.8), koyu = renk('#232224', 0.6), kr = renk('#ece6d8', 0.92), du = renk('#8a6656', 0.9), yz = '#f7f4ec';
  camekan('kafe', -33.5, 0.75, Z - 0.16, 4.5, 2.9, 0); camekan('firin', -28.05, 0.75, Z - 0.16, 5.3, 2.9, 0); camNo--;
  fine(6, () => { for (const [a, b] of [[-36, -35.72], [-31.25, -30.72], [-25.4, -25]]) span(a, b, S, 3.0, Z - 0.3, Z + 0.06, koyu); span(-36, -25, 2.2, 3.9, Z - 0.3, Z + 0.02, du); span(-36, -25, S, G + 0.08, Z - 0.3, Z + 0.1, mat.stone); at(-33.5, G + 0.02, Z - 0.12, 0, () => dograma(4.5, 3.0, renk('#c4500f', 0.55), 1.1)); at(-28.05, G + 0.02, Z - 0.12, 0, () => dograma(5.3, 3.0, renk('#f4ead9', 0.6), -1.5));
  });
  kasaCephe({ x: -33.5, y: G, z: Z, gece, harf, neon }); rihtim({ x: -28.06, y: G, z: Z, gece, harf });
}
const saksi_ = (x, z) => at(x, -0.8, z, 0, () => saksi(0, 0, 0.22));
export const AVMKAPI = -43.4;
function avm() {
  const kr = renk('#d8c79f', 0.85), kir = renk('#a81f2a', 0.55), yes = renk('#7f8a78', 0.7), bal = renk('#66725f', 0.75), ser = renk('#cdbd9f', 0.85), asf = mat.road, bey = renk('#dcdcd6', 0.85), x0 = -58.15, x1 = -36.0, B = -46.8, Z = 21.5, G = -0.8, TOP = 6.0;
  if (!lot.akugur) lot.akugur = Object.assign(new THREE.MeshStandardMaterial({ map: C.tuglaBlok(), roughness: 0.9, emissive: '#000000' }), { userData: { tile: [2 * u, 6], blok: 1, cer: '#efece4' } }); const tug = lot.akugur;
  /* apartman: L biçiminde iki kol, iç köşesi otoparka bakıyor */
  const UST = TOP + 24, K1 = [x0 + 0.05, B, 13.05, 18.0], K2 = [B, x1, 13.05, Z - 0.1];
  fine(5, () => { for (const [a, b, c, d] of [K1, K2]) { span(a, b, TOP, UST, c, d, tug); span(a - 0.18, b + 0.18, UST, UST + 0.85, c - 0.1, d + 0.18, yes); } span(-50.4, -45.0, UST + 0.85, UST + 3.0, 13.6, 16.6, ser); });
  fine(8, () => { for (let k = 0; k < 8; k++) { const y = TOP + k * 3; for (const [a, b, c, d] of [K1, K2]) span(a - 0.035, b + 0.035, y + 2.62, y + 3.0, c, d + 0.035, ser);
    /* balkonlar: birinci kolun otopark köşesinde, ikinci kolun cadde köşesinde; kimi camla kapatılmış */
    for (const [a, b, c, d, cam] of [[x0 - 1.05, x0 + 2.0, 15.2, 19.05, k % 3 === 1], [-39.4, x1 + 0.35, Z - 0.1, Z + 1.15, k % 3 === 2], [B - 0.1, B + 3.0, Z - 0.1, Z + 1.15, k % 4 === 1]]) { span(a, b, y - 0.12, y + 0.08, c, d, ser); span(a, b, y + 0.08, y + 0.98, d - 0.08, d, bal); if (a < x0) span(a, a + 0.08, y + 0.08, y + 0.98, c, d, bal); else span(b - 0.08, b, y + 0.08, y + 0.98, c, d, bal); span(a < x0 ? a : a, a < x0 ? x0 + 0.05 : a + 0.08, y + 0.08, y + 0.98, a < x0 ? c : c, a < x0 ? c + 0.08 : d, bal); if (a < x0) span(b - 0.08, b, y + 0.08, y + 0.98, 18.0, d, bal);
      if (cam) { const e = a < x0; for (let i = 0; i <= 5; i++) box(0.05, 1.65, 0.05, mat.whiteMetal, a + 0.05 + (b - a - 0.1) * i / 5, y + 1.8, d - 0.05); span(a + 0.05, b - 0.05, y + 0.98, y + 2.62, d - 0.06, d - 0.045, balkonCam); if (e) span(a + 0.045, a + 0.06, y + 0.98, y + 2.62, c, d - 0.05, balkonCam); } } } });
  /* market katı: krem sıva, kırmızı kolonlar, asma kat pencereleri, yeşilimsi saçak */
  fine(5, () => { span(x0, x1, S, TOP - 0.02, 13.0, Z - 0.9, kr); span(x0, x1, 4.15, TOP - 0.02, Z - 0.9, Z, kr); span(x0 - 0.35, x1 + 0.05, TOP - 0.16, TOP + 0.06, 13.0, Z + 0.62, yes); span(x0, x0 + 0.25, S, 4.2, Z - 0.9, Z, kr); });
  fine(6, () => { for (const x of [x0 + 0.27, -52.6, -46.9, -40.2, x1 - 0.27]) span(x - 0.27, x + 0.27, S, 4.3, Z - 0.3, Z + 0.14, kir); span(x0 - 0.12, x0 + 0.02, S, 4.3, Z - 0.75, Z + 0.14, kir); span(x0 - 0.10, x0 + 0.02, S, 4.3, 13.0, 14.3, kir); span(x0, x1, 2.36, 2.80, Z - 0.3, Z + 0.05, kr); span(x0 - 0.04, x0 + 0.02, S, G + 0.5, 14.3, Z - 0.75, renk('#8f8570', 0.9));
    for (let i = 0; i < 3; i++) { const z = 15.6 + i * 1.95; span(x0 - 0.02, x0 + 0.02, 2.45, 4.0, z - 0.85, z + 0.85, mat.glassDark); for (const s of [-1, 0, 1]) box(0.06, 1.6, 0.06, mat.frame, x0 - 0.03, 3.22, z + s * 0.85); for (const y of [2.42, 4.02]) box(0.06, 0.06, 1.76, mat.frame, x0 - 0.03, y, z); }
    span(x0 + 0.5, x1 - 0.5, 2.80, 4.15, Z - 0.16, Z - 0.14, mat.glassDark); for (let i = 0; i <= 18; i++) box(0.06, 1.35, 0.08, mat.frame, x0 + 0.55 + i * (x1 - x0 - 1.1) / 18, 3.47, Z - 0.11);
    span(x0 + 0.6, x1 - 0.6, 2.80, 3.02, Z - 0.05, Z + 0.24, renk('#7a4a2f', 0.9)); for (const z of [14.75, 20.0]) at(x0 - 0.2, 0.9 + (z > 18 ? 0.5 : 0), z, -H2, () => { box(0.85, 0.6, 0.3, mat.whiteMetal, 0, 0, 0); add(new THREE.TorusGeometry(0.21, 0.012, 6, 20), mat.black, -0.12, 0, 0.155); add(new THREE.CircleGeometry(0.2, 18), mat.frame, -0.12, 0, 0.152); }); });
  for (let i = 0; i < 80; i++) F.yaprak(x0 + 0.8 + i * 0.255, 3.12 + (i % 3) * 0.05, Z + 0.10 + (i % 2) * 0.06, 0.34); for (let i = 0; i < 96; i++) ball(0.035, renk(['#c93345', '#efe6df', '#e0a93a'][i % 3], 0.8), x0 + 0.75 + i * 0.216, 3.14 + (i * 0.618 % 1) * 0.16, Z + 0.22, 6);
  camekan('market', (x0 + x1) / 2, 0.86, Z - 0.16, x1 - x0 - 1.05, 3.0, 0); camNo++; at((x0 + x1) / 2, G + 0.02, Z - 0.13, 0, () => fine(6, () => dograma(x1 - x0 - 1.05, 3.1, mat.frame, AVMKAPI - (x0 + x1) / 2))); span(x0, x1, S, G + 0.06, Z - 0.3, Z + 0.1, mat.stone);
  const levha = (x, z, w, ry) => at(x, 5.02, z, ry, () => { fine(6, () => box(w, 1.62, 0.34, kir, 0, 0, 0)); const m = texMat(C.avmTabela((w - 0.1) / 1.5), 0.95); gece.push([m, 0.95, 0.72]); plane(w - 0.1, 1.5, m, 0, 0, 0.177); }); levha((x0 + x1) / 2 - 0.1, Z + 0.27, x1 - x0 + 0.5, 0); levha(x0 - 0.18, 18.35, 6.9, -H2);
  /* kırmızı tente ve manav */
  fine(5, () => { const a = x0 + 0.1, b = -47.1, n = 22, w = (b - a) / n; for (let i = 0; i < n; i++) { box(w - 0.008, 0.03, 2.78, i % 2 ? kir : renk('#8e1a24', 0.6), a + (i + 0.5) * w, 2.22, Z + 1.44, 0.17); box(w - 0.008, 0.20, 0.02, i % 2 ? kir : renk('#8e1a24', 0.6), a + (i + 0.5) * w, 1.88, Z + 2.81); } for (const x of [a + 0.06, a + (b - a) / 3, a + (b - a) * 2 / 3, b - 0.06]) { box(0.09, 2.78, 0.09, kir, x, G + 1.39, Z + 2.72); wall(x - 0.08, x + 0.08, Z + 2.62, Z + 2.82); box(0.05, 0.05, 2.7, kir, x, 2.16, Z + 1.44, 0.17); } box(b - a, 0.08, 0.08, kir, (a + b) / 2, 1.98, Z + 2.72); for (const x of [a + 1.7, (a + b) / 2, b - 1.7]) box(1.3, 0.03, 0.10, mat.led, x, 2.12, Z + 1.3); });
  at(-56.3, G, Z + 1.95, 0, () => manav(5)); at(-52.6, G, Z + 1.95, 0, () => manav(6)); at(-49.3, G, Z + 1.95, 0, () => manav(4)); at(-56.6, G, Z + 0.55, 0, () => manav(4));
  for (const [px, pz] of [[-54.4, 25.0], [-46.2, 24.3]]) at(px, G, pz, 0, () => { const mv = renk('#2a62a8', 0.8); fine(6, () => { cyl(0.025, 0.025, 2.35, mat.steel, 0, 1.17, 0, 10); cyl(0.26, 0.28, 0.08, renk('#8f9296', 0.9), 0, 0.04, 0, 20); }); fine(1.5, () => { const g = new THREE.ConeGeometry(1.15, 0.42, 8, 1, true); add(g, mv, 0, 2.34, 0); add(new THREE.CylinderGeometry(1.15, 1.17, 0.14, 8, 1, true), mv, 0, 2.06, 0); }); solid(0.3, 0.3);
    for (let i = 0; i < 17; i++) { const k = i < 10 ? 0 : i < 15 ? 1 : 2, n = [10, 5, 2][k], q = i - [0, 10, 15][k], f = q / n * 6.283 + k, r = [0.62, 0.36, 0.14][k]; add(new THREE.SphereGeometry(0.155, 12, 9).scale(1.12, 1, 1), karpuz(), Math.cos(f) * r, 0.15 + k * 0.22, Math.sin(f) * r, 0, f, 0); } solid(1.5, 1.5); });
  /* büyük açık otopark: binanın solunda, caddeye açık; arkada dik, önde yola paralel sıra, çoğu beyaz arabalar */
  const Y = -0.785, L = -97, Rr = x0 - 0.35, R0 = -68.4, R1 = -64.0; fine(4, () => { span(L, Rr, -1.0, Y, 13.2, 25.55, asf); span(R0, R1, -1.0, Y, 25.55, 25.87, asf); span(R0, R1, S - 0.2, S + 0.013, 26.85, 29.36, asf); });
  { const g = new THREE.BufferGeometry(), a = R0, b = R1; g.setAttribute('position', new THREE.Float32BufferAttribute([a, Y, 25.86, a, S + 0.014, 26.9, b, Y, 25.86, b, S + 0.014, 26.9, a, S - 0.02, 25.86, b, S - 0.02, 25.86], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 2, 1, 3, 0, 4, 1, 2, 3, 5]); g.computeVertexNormals(); fine(4, () => add(g, asf)); }
  const N = 13, AR = 2.62, X0 = Rr - 2.4 - N * AR; fine(9, () => { for (let i = 0; i <= N; i++) box(0.1, 0.006, 4.8, bey, X0 + i * AR, Y + 0.004, 16.0); box(N * AR, 0.006, 0.1, bey, X0 + N * AR / 2, Y + 0.004, 13.62); for (let i = 0; i <= 4; i++) box(0.1, 0.006, 2.2, bey, -71.4 - i * 5.5, Y + 0.004, 24.35); box(22, 0.006, 0.1, bey, -82.4, Y + 0.004, 23.25);
    for (const [x, y] of [[-66.2, -1], [-80, 1], [-89, 1]]) at(x, Y + 0.004, 20.8, y < 0 ? 0 : H2, () => { box(0.14, 0.006, 1.6, bey, 0, 0, 0); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.12, 0.006, 0.7).translate(0, 0, 0.3).rotateY(s * 0.6), bey, 0, 0, -0.8); }); });
  'beyaz lacivert beyaz gumus - beyaz siyah beyaz beyaz gri - beyaz beyaz'.split(' ').forEach((c, i) => { if (c !== '-') at(X0 + (i + 0.5) * AR, Y, 16.05, i % 3 ? H2 : -H2, () => { otomobil(P[c], { tip: ['sedan', 'hatch', 'suv', 'hatch'][i * 3 % 4], no: 5 + i, yakin: i > 9 }); solid(4.4, 1.8); }); });
  'beyaz gumus - beyaz'.split(' ').forEach((c, i) => { if (c !== '-') at(-74.15 - i * 5.5, Y, 24.4, 0, () => { otomobil(P[c], { tip: ['hatch', 'sedan', 'suv', 'suv'][i], no: 20 + i }); solid(4.4, 1.8); }); }); at(x0 - 1.7, Y, 20.0, H2, () => { otomobil(P.lacivert, { tip: 'sedan', no: 31, yakin: true }); solid(4.4, 1.8); });
  fine(5, () => { span(L, Rr, Y, Y + 0.9, 13.05, 13.25, kr); span(L - 0.2, L, Y, Y + 0.9, 13.05, 25.5, kr); });
  at(-62.9, Y, 24.6, 0.3, () => { box(0.34, 0.03, 0.34, mat.black, 0, 0.015, 0); const g = renk('#d8421f', 0.6); cyl(0.035, 0.13, 0.62, g, 0, 0.34, 0, 18); cyl(0.074, 0.093, 0.12, mat.white, 0, 0.40, 0, 18); solid(0.34, 0.34); });
  at(-69.2, Y, 25.7, 0, () => { cyl(0.05, 0.05, 3.0, mat.tube, 0, 1.4, 0, 10); solid(0.16, 0.16); }); tabela('P', '#1d56a8', '#ffffff', -69.2, 2.05, 25.77, 0.86, 0.86, 0, 0.05); tabela('OTOPARK', '#1d56a8', '#ffffff', -69.2, 1.42, 25.77, 1.5, 0.32, 0, 0.05);
  for (const x of [-70.4, -86]) at(x, Y, 18.9, H2, () => { cyl(0.05, 0.08, 4.6, mat.tube, 0, 2.3, 0, 8); for (const s of [-1, 1]) { box(0.7, 0.07, 0.2, mat.tube, s * 0.4, 4.6, 0); box(0.5, 0.02, 0.14, mat.led, s * 0.45, 4.555, 0); } solid(0.2, 0.2); });
}
/* kargo otomatı: iki yanda üçer sütun dolap kapağı, ortada ekranlı sütun */
function kargoOtomati() {
  const tur = renk('#f27a1a', 0.42), ak = renk('#eeece8', 0.45), gri = renk('#55585c', 0.5), W = 2.9, H = 2.16, d = 0.6, on = d / 2; fine(6, () => { soft(W, H - 0.1, d, 0.02, tur, 0, 0.1 + (H - 0.1) / 2, 0); box(W - 0.06, 0.1, d - 0.06, gri, 0, 0.05, 0); soft(W + 0.1, 0.05, d + 0.34, 0.012, gri, 0, H + 0.03, 0.12); });
  fine(9, () => { const sut = [[-1.21, 0.40], [-0.79, 0.40], [-0.37, 0.40], [0.55, 0.40], [0.97, 0.40], [1.29, 0.20]].map(([x, w]) => [x, w]), say = [[0.18, 0.18, 0.28, 0.28, 0.38, 0.38], [0.28, 0.28, 0.18, 0.18, 0.38, 0.38], [0.38, 0.38, 0.28, 0.28, 0.18, 0.18]];
    sut.forEach(([x, w], i) => { let y = 0.16; for (const h of say[i % 3]) { box(w - 0.016, h - 0.014, 0.014, ak, x, y + h / 2, on + 0.007); box(0.05, 0.016, 0.006, gri, x + (w / 2 - 0.05), y + h / 2, on + 0.016); y += h; } }); });
  box(0.40, 1.68, 0.02, ak, 0.09, 1.0, on + 0.008); box(0.34, 0.29, 0.03, mat.glossBlack, 0.09, 1.38, on + 0.018); { const m = texMat(C.ekran('kargo'), 0.95); gece.push([m, 0.95, 0.8]); plane(0.31, 0.245, m, 0.09, 1.38, on + 0.0345); }
  box(0.14, 0.09, 0.02, mat.glossBlack, 0.09, 1.14, on + 0.022); box(0.10, 0.006, 0.004, mat.led, 0.09, 1.14, on + 0.034); box(0.05, 0.05, 0.05, mat.glossBlack, 0.09, 1.73, on + 0.03);
  tabela('trendyol', '#f27a1a', '#ffffff', -0.62, 1.975, on + 0.012, 1.56, 0.25, 0, 0.012); tabela('KARGO OTOMATI', '#f27a1a', '#ffffff', 0.86, 1.975, on + 0.012, 1.06, 0.15, 0, 0.012); box(W - 0.2, 0.012, 0.03, mat.led, 0, H - 0.002, on + 0.14); solid(W, d);
}
/* ayaklı bankamatik */
function bankamatik(ad = 'YAPI KREDİ', kr = '#12307a') {
  const lac = renk(kr, 0.4), ak = renk('#e9ebef', 0.4), gri = renk('#80868e', 0.45), W = 1.16, H = 2.42, d = 0.86, on = d / 2;
  fine(6, () => { box(W - 0.05, 0.08, d - 0.05, mat.black, 0, 0.04, 0); soft(W, 1.74, d, 0.03, lac, 0, 0.95, -0.02); soft(W + 0.10, 0.50, d + 0.30, 0.04, lac, 0, H - 0.25, 0.10); for (const s of [-1, 1]) soft(0.06, 1.9, d + 0.22, 0.02, lac, s * (W / 2 - 0.0), 1.0, 0.09); });
  soft(W - 0.16, 1.66, 0.05, 0.015, ak, 0, 0.98, on - 0.01); const z = on + 0.018; box(0.52, 0.42, 0.03, mat.glossBlack, -0.12, 1.42, z); { const m = texMat(C.ekran('atm', ad === 'YAPI KREDİ' ? undefined : kr), 0.95); gece.push([m, 0.95, 0.85]); plane(0.46, 0.36, m, -0.12, 1.42, z + 0.0165); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(0.028, 0.026, 0.02, gri, -0.12 + s * 0.29, 1.29 + i * 0.085, z); box(0.16, 0.055, 0.045, mat.glossBlack, 0.36, 1.50, z); box(0.10, 0.006, 0.004, mat.led, 0.36, 1.50, z + 0.025); box(0.15, 0.03, 0.02, mat.glossBlack, 0.36, 1.32, z);
  at(-0.12, 1.06, on + 0.10, 0, () => { box(0.56, 0.035, 0.24, gri, 0, 0, 0, -0.0); box(0.24, 0.012, 0.18, mat.steel, 0, 0.022, 0); for (let i = 0; i < 16; i++) box(0.036, 0.010, 0.028, i % 4 === 3 ? renk(['#b8322b', '#d3a92c', '#2f8a4a', '#d9dce0'][i >> 2], 0.5) : ak, -0.078 + (i % 4) * 0.052, 0.032, -0.06 + (i >> 2) * 0.04); });
  box(0.44, 0.07, 0.05, mat.glossBlack, -0.12, 0.90, z); box(0.36, 0.012, 0.02, mat.steel, -0.12, 0.90, z + 0.03); box(0.9, 0.018, 0.03, mat.led, 0, H - 0.506, on + 0.14);
  tabela(ad, kr, '#ffffff', 0, H - 0.20, on + 0.255, 1.10, 0.23, 0, 0.012); tabela('ATM', kr, '#ffffff', 0, H - 0.395, on + 0.255, 0.40, 0.13, 0, 0.012); for (const s of [-1, 1]) tabela('ATM', kr, '#ffffff', s * (W / 2 + 0.056), H - 0.25, 0.1, 0.8, 0.34, s * H2, 0.012); solid(W, d);
}
/* çam: eğik gövde, katmanlı koyu iğne kümeleri */
export function cam_(x, y, z, H, eg = 0.06) {
  at(x, y, z, rr(0, 6), () => { const E = h => V(eg * h * h / H * 1.4, h, eg * h * 0.4); const [tk, hs] = govdeSec(x, z); govde([V(0, -0.06, 0), E(H * 0.25), E(H * 0.5), E(H * 0.75), E(H)], (0.10 + 0.010 * H) * (0.85 + 0.35 * hs), 0.03, tk, { kok: 0.7, n: 14, s: 12, faz: hs * 40 });
    for (let k = 0; k < 19; k++) { const f = 0.30 + 0.70 * k / 18, h = H * f, a = k * 2.4, q = (1 - f) * H * 0.34 + 0.25, c = E(h), X = c.x + Math.cos(a) * q * 0.72, Z = c.z + Math.sin(a) * q * 0.72, s = 0.55 + (1 - f) * 0.85; if (k < 17) rod(E(h - 0.25), V(X, h - 0.05, Z), 0.035, tk, 5); fine(2, () => add(new THREE.SphereGeometry(0.24 * s, 7, 5).scale(1.4, 0.6, 1.4), mat.hedgeCore, X, h, Z)); for (let i = 0; i < 34; i++) { const b = i * 2.4, w = 0.30 + (i % 7) * 0.12; F.igne(mat.cam, 0.82 * (0.7 + s * 0.4), X + Math.cos(b) * s * w, h + (i % 5 - 1.4) * 0.17 * s * (1.15 - w * 0.5), Z + Math.sin(b) * s * w); } } }); solid0(x, z, 0.3);
}
export const solid0 = (x, z, r) => wall(x - r, x + r, z - r, z + r);
function lavanta(x, y, z, r, h) { fine(2, () => add(new THREE.SphereGeometry(0.70, 10, 6).scale(r, h * 0.8, r * 0.78), mat.hedgeCore, x, y + h * 0.25, z)); const n = Math.round(190 * r); for (let i = 0; i < n; i++) { const a = i * 2.39996, f = ((i * 0.618) % 1) * 1.75 - 0.40; F.tutam(x + Math.cos(a) * Math.cos(f) * r * 0.86, y + h * 0.28 + Math.sin(f) * h * 0.66, z + Math.sin(a) * Math.cos(f) * r * 0.7); } }
/* kemer çatılı blok: üstte yay biçimli çatı, altında çerçeveli pencere kutuları, ortada koyu cam şerit */
export function kemer(x0, x1, z0, z1, y, cati, cer = '#a8623c') {
  const w = x1 - x0, H = w * 0.17, m = renk(cati, 0.7), n = 14, sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.4, 0); for (let i = 0; i <= n; i++) { const a = -1 + 2 * i / n; sh.lineTo(a * (w / 2 + 0.4), 0.5 + H * (1 - a * a)); } sh.lineTo(w / 2 + 0.4, 0);
  fine(4, () => add(new THREE.ExtrudeGeometry(sh, { depth: z1 - z0 + 1.0, bevelEnabled: false, steps: 1 }), m, (x0 + x1) / 2, y + 0.02, z0 - 0.7));
  fine(8, () => { box(1.5, y - 5, 0.12, mat.glassDark, (x0 + x1) / 2, (y + 5) / 2 - 0.4, z0 - 0.05); if (cer) for (const s of [-1, 1]) for (const k of [0, 1]) { const c = (x0 + x1) / 2 + s * w * 0.27, h = [2.7, 5.7][k], e = w * (k ? 0.30 : 0.36), M = renk(cer, 0.7); for (const q of [-1, 0, 1]) box(0.35, 3, 0.30, M, c + q * e / 2, y - h, z0 - 0.12); box(e + 0.35, 0.35, 0.30, M, c, y - h + 1.5, z0 - 0.12); } });
}
/* köşedeki yeşil kahveci: önünde korkuluklu teras, masalar, köşede yuvarlak tabela, yan yüzde uzun camlar */
/* Starbucks ve Garanti sokak ağzından üç basamak yukarıda. Yürüme yüksekliği mekan.js ground() içinde aynı sayılarla */
const BAS = 0.48;
const basamakli = (x0, x1, z0, m, us) => { for (let i = 0; i < 2; i++) { span(x0, x1, S - 0.1, S + 0.16 * (i + 1) - 0.035, z0 + i * 0.3, z0 + (i + 1) * 0.3 + 0.02, m); span(x0, x1, S + 0.16 * (i + 1) - 0.035, S + 0.16 * (i + 1), z0 + i * 0.3 - 0.022, z0 + (i + 1) * 0.3 + 0.02, us); box(x1 - x0 - 0.1, 0.003, 0.035, mat.black, (x0 + x1) / 2, S + 0.16 * (i + 1) + 0.0015, z0 + i * 0.3 + 0.05); } box(x1 - x0 - 0.1, 0.003, 0.035, mat.black, (x0 + x1) / 2, S + BAS + 0.0015, z0 + 0.65); };
const tutamak = (x, z0, m = mat.steel) => { pipe([V(x, S + 0.02, z0 - 0.12), V(x, S + 0.88, z0 - 0.12), V(x, S + 0.92, z0 - 0.06), V(x, S + 0.90 + BAS, z0 + 0.72), V(x, S + 0.90 + BAS, z0 + 0.95), V(x, S + BAS, z0 + 0.95)], 0.021, m, 0.05, 10); rod(V(x, S + 0.45, z0 - 0.12), V(x, S + 0.45 + BAS, z0 + 0.95), 0.012, m, 7); for (const [y, z] of [[S + 0.008, z0 - 0.12], [S + BAS + 0.008, z0 + 0.95]]) cyl(0.045, 0.045, 0.016, m, x, y, z, 14); };
function kahveSahni() {
  const ko = renk('#4a4f4c', 0.9), a = -5.42, b = 4.98, zf = 62.93, us = mat.stone; fine(4, () => { for (const [p, q, z] of [[a, 0.16, zf], [0.16, 1.84, zf + 0.62], [1.84, b, zf]]) { span(p, q, S - 0.1, S + BAS - 0.045, z, 66.25, ko); span(p, q, S + BAS - 0.045, S + BAS, z - (z > 63 ? 0.02 : 0.025), z + 0.30, us); span(p, q, S + BAS - 0.045, S + BAS - 0.002, z + 0.30, 66.25, mat.pave); } basamakli(0.16, 1.84, zf + 0.02, ko, us); });
  for (let i = 0; i < 9; i++) for (const [p, q] of [[a, 0.16], [1.84, b]]) { const x = p + (q - p) * (i + 0.5) / 9; box(0.012, BAS - 0.07, 0.006, mat.black, x, S + BAS / 2 - 0.02, zf - 0.002); }
  for (const x of [0.22, 1.78]) tutamak(x, zf + 0.02, mat.frame);
  wall(a - 0.05, 0.22, 62.9, 63.1); wall(1.78, b, 62.9, 63.1); wall(a - 0.08, a + 0.1, 62.9, 66.2); wall(b - 0.06, b + 0.06, 62.9, 65.7); for (const [x, z] of [[-4.0, 64.4], [-1.6, 64.6], [3.4, 64.5]]) wall(x - 0.85, x + 0.85, z - 0.3, z + 0.3);
}
function bankaSahni() {
  const a = -21.42, b = -15.62, z0 = 63.6, ko = renk('#8f8a80', 0.9), us = renk('#b9b3a6', 0.7); fine(4, () => { span(a, b, S - 0.1, S + BAS - 0.04, z0 + 0.6, 66.1, ko); span(a, b, S + BAS - 0.04, S + BAS, z0 + 0.578, z0 + 0.95, us); span(a, b, S + BAS - 0.04, S + BAS - 0.002, z0 + 0.95, 66.1, mat.pave); basamakli(a, b, z0, ko, us); });
  for (const x of [a + 0.08, -18.7, b - 0.08]) tutamak(x, z0);
  for (const x of [a + 0.08, b - 0.08]) { rod(V(x, S + BAS + 0.90, z0 + 0.95), V(x, S + BAS + 0.90, 65.5), 0.021, mat.steel, 10); rod(V(x, S + BAS + 0.45, z0 + 0.95), V(x, S + BAS + 0.45, 65.5), 0.012, mat.steel, 7); rod(V(x, S + BAS, 65.45), V(x, S + BAS + 0.9, 65.45), 0.021, mat.steel, 10); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) box(0.03, 0.004, 0.03, renk('#d8b63a', 0.7), a + 2.2 + i * 0.12, S + BAS + 0.002, z0 + 0.98 + j * 0.10);
  wall(a, a + 0.12, z0 - 0.1, 65.5); wall(b - 0.12, b, z0 - 0.1, 65.5); wall(-18.75, -18.65, z0 - 0.12, z0 + 0.97);
}
function yesilKose() {
  const ys = renk('#0f5a3c', 0.7), a = -5.35, b = 4.7, zf = 63.0; fine(6, () => { span(-5.44, -5.38, S - BAS, 5.4, 66.2, 78, renk('#2f3b34')); for (let i = 0; i < 4; i++) { box(0.06, 1.7, 2.1, mat.glassDark, -5.45, 4.0, 67.8 + i * 2.7); box(0.06, 1.9, 2.1, mat.glassDark, -5.45, 1.1, 67.8 + i * 2.7); } box(0.09, 0.62, 11.6, ys, -5.45, 2.62, 72.1); span(-5.5, 5.05, 5.4, 5.62, 66.1, 78.1, ys);
    const kr = (x, z) => box(0.02, 0.84, 0.02, mat.frame, x, S + 0.52, z); for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; if (Math.abs(x - 1.0) > 0.86) kr(x, zf); } for (const [p, q] of [[a, 0.14], [1.86, b]]) for (const [h, k] of [[0.11, 0.035], [0.95, 0.05]]) box(q - p, k, 0.05, mat.frame, (p + q) / 2, S + h, zf); for (let i = 0; i <= 23; i++) kr(a, zf + i * 0.135); for (const [h, k] of [[0.11, 0.035], [0.95, 0.05]]) box(0.05, k, 3.1, mat.frame, a, S + h, zf + 1.55); });
  for (const [x, z] of [[-4.0, 64.4], [-1.6, 64.6], [3.4, 64.5]]) at(x, S, z, 0, () => { cyl(0.34, 0.34, 0.03, mat.frame, 0, 0.74, 0, 24); rod(V(0, 0, 0), V(0, 0.73, 0), 0.025, mat.black, 8); cyl(0.2, 0.2, 0.02, mat.black, 0, 0.01, 0, 18); cyl(0.036, 0.028, 0.10, mat.white, 0.1, 0.81, 0.05, 14); for (const s of [-1, 1]) at(s * 0.66, 0, 0, s * H2, () => { box(0.42, 0.03, 0.42, ys, 0, 0.45, 0); box(0.42, 0.26, 0.025, ys, 0, 0.76, 0.2); for (const p of [-0.18, 0.18]) for (const q of [-0.18, 0.18]) rod(V(p, 0, q), V(p, q > 0 ? 0.88 : 0.45, q), 0.012, mat.black, 5); }); });
  { const m = texMat(C.yuvarlakBardak(), 0.95); gece.push([m, 0.95, 0.75]); at(-5.15, 3.75, 65.2, 0, () => { add(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 36).rotateZ(H2), mat.frame, 0, 0, 0); for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.57, 36).rotateY(s * H2), m, s * 0.084, 0, 0); rod(V(0, 0.2, 0), V(0, 0.2, 1.0), 0.03, mat.frame, 8); }); }
}
/* yokuşun tepesindeki enine sokak: park boyunca dizili arabalar, köşede beyaz kafe, karşı köşede dükkan; parkın çamları, resimli küçük bina */
function ustSokak(y) {
  const asf = mat.road, tas = mat.stone, by = renk('#eceae4', 0.8), koyu = mat.frame, cz = renk('#dcdcd6', 0.85), YR = y + 0.0, YK = y + 0.10;
  fine(4, () => { span(-54.9, 41.2, y - 0.4, YR, 112.9, 119.0, asf); span(-14.9, -6.1, y - 0.4, YR, 111.2, 112.9, asf); for (const [a, b] of [[-57.2, -14.9], [-6.1, 43.3]]) { span(a, b, y - 1.6, YK, 110.4, 112.75, mat.pave); span(a, b, y - 0.4, YK + 0.01, 112.75, 112.9, tas); } for (const [a, b] of [[-48.1, -13.2], [-7.8, 34.4]]) { span(a, b, y - 0.4, YK, 119.0, 119.15, tas); } span(-13.2, -7.8, y - 0.4, y + 0.03, 119.0, 119.3, mat.pave); });
  fine(9, () => { for (let x = -46; x < 33; x += 6.4) box(2.4, 0.006, 0.12, cz, x, YR + 0.004, 115.6); });
  'siyah - beyaz gri beyaz lacivert beyaz - - gumus beyaz beyaz kirmizi beyaz gri'.split(' ').forEach((c, i) => { const x = -44.6 + i * 5.15; if (c !== '-' && (x < -15.6 || x > -5.4)) { const van = i === 11 || i === 2; at(x, YR, 118.0, van || i % 2 ? 0 : Math.PI, () => van ? (arac++, kamyonet(mat.white, i === 2 ? 5.0 : 5.05, i === 2 ? 2.2 : 2.65)) : koyArac(c)); wall(x - 2.25, x + 2.25, 117.1, 118.9); } });
  /* köşedeki beyaz kafe: çizgili tente, ızgaralı camlar, kaldırımda masalar */
  at(-16.2, YK, 111.0, 0, () => { fine(5, () => { span(-13.2, 0, -1.4, 4.3, -1.2, 0, by); span(-13.3, 0.1, 4.3, 4.45, -1.2, 0.12, koyu); }); for (const c of [-3.2, -9.6]) { camekan('kafe', c, 1.62, 0.03, 4.6, 2.7, 0); fine(8, () => { for (let i = 0; i <= 5; i++) box(0.06, 2.8, 0.08, koyu, c - 2.3 + i * 0.92, 1.62, 0.06); for (const h of [0.25, 1.15, 2.05, 3.0]) box(4.66, 0.06, 0.08, koyu, c, h, 0.06); }); }
    fine(5, () => { for (const c of [-3.2, -9.6]) for (let i = 0; i < 20; i++) box(0.255, 0.03, 1.55, renk(i % 2 ? '#e8e2d2' : '#55504a', 0.95), c - 2.42 + i * 0.255, 3.12, 0.76, 0.36); });
    const ku = renk('#7a1f2a', 0.45); for (const x of [-1.6, -3.8, -8.2, -10.6]) at(x, 0, 0.78, 0, () => { box(0.6, 0.03, 0.6, mat.glossBlack, 0, 0.74, 0); rod(V(0, 0, 0), V(0, 0.73, 0), 0.035, mat.black, 8); box(0.42, 0.03, 0.42, mat.black, 0, 0.015, 0); for (const s of [-1, 1]) at(s * 0.62, 0, 0, -s * H2, () => { cyl(0.21, 0.21, 0.03, ku, 0, 0.45, 0, 20); add(new THREE.TorusGeometry(0.19, 0.016, 7, 20, Math.PI), ku, 0, 0.72, -0.2); for (const p of [-0.19, 0, 0.19]) rod(V(p, 0.45, -0.19), V(p * 0.96, p ? 0.72 : 0.90, -0.2), 0.012, ku, 5); for (const p of [-1, 1]) for (const q of [-1, 1]) rod(V(p * 0.15, 0.45, q * 0.15), V(p * 0.20, 0, q * 0.2), 0.013, ku, 5); }); solid(1.7, 0.6); });
    for (const x of [-0.5, -6.4, -12.6]) saksi(x, 0.45, 0.22); });
  { const m = texMat(C.grindup(), 0.95); gece.push([m, 0.95, 0.8]); at(-22.6, y + 4.18, 111.12, 0, () => { fine(3, () => { add(new THREE.CylinderGeometry(0.66, 0.66, 0.14, 48).rotateX(H2), koyu, 0, 0, 0.07); add(new THREE.TorusGeometry(0.655, 0.022, 8, 56), mat.steel, 0, 0, 0.14); }); add(new THREE.CircleGeometry(0.63, 48), m, 0, 0, 0.145); for (const s of [-0.45, 0.45]) pipe([V(s, 0.62, -0.02), V(s, 0.86, 0.12), V(s, 0.84, 0.42)], 0.012, koyu, 0.06, 6); box(1.0, 0.03, 0.05, mat.led, 0, 0.80, 0.42); }); { const no = camNo, toh = T.getSeed(); grindCephe({ renk, camekan, harf }); camNo = no; T.setSeed(toh); } }
  { const m = texMat(C.yuvarlakBardak('#f4f2ec', '#2a2826'), 0.95); gece.push([m, 0.95, 0.6]); at(-15.75, y + 3.5, 111.2, 0, () => { add(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 32).rotateZ(H2), koyu, 0, 0, 0); for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.47, 32).rotateY(s * H2), m, s * 0.064, 0, 0); }); }
  /* öbür köşe: camlı dükkan, dik asılı tabela, girilmez levhası, çiçeklik */
  at(-4.6, YK, 111.05, 0, () => { fine(5, () => { span(0, 16.4, -1.4, 4.1, -1.2, 0, by); span(-0.1, 16.5, 4.1, 4.28, -1.2, 0.2, renk('#cfc9bc', 0.9)); }); camekan('restoran', 4.2, 1.55, 0.03, 7.4, 2.7, 0); at(4.2, 0.12, 0.04, 0, () => fine(6, () => dograma(7.4, 2.8, mat.whiteMetal, 1.4))); camekan('ofis', 12.3, 1.55, 0.03, 7.2, 2.7, 0); at(12.3, 0.12, 0.04, 0, () => fine(6, () => dograma(7.2, 2.8, mat.whiteMetal, -1.2)));
    for (const x of [8.4, 16.1]) { fine(2, () => box(0.7, 0.5, 0.45, renk('#6d6a64'), x, 0.25, 0.5)); for (let i = 0; i < 12; i++) F.tutam(x + (i % 4 - 1.5) * 0.16, 0.62 + (i % 3) * 0.13, 0.5 + (i % 2 - 0.5) * 0.2); solid0(-4.6 + x, 111.55, 0.4); } });
  for (const s of [-1, 1]) tabela('PAKET SERVİS', '#b3202a', '#ffffff', 3.9 + s * 0.05, y + 3.6, 111.9, 1.5, 0.95, s * H2, 0.08);
  for (const [x, z] of [[-5.6, 111.9]]) { cyl(0.03, 0.03, 2.6, mat.tube, x, YK + 1.3, z, 8); at(x, YK + 2.35, z + 0.04, 0, () => { add(new THREE.CylinderGeometry(0.32, 0.32, 0.02, 32).rotateX(H2), renk('#b3202a', 0.5), 0, 0, 0); box(0.46, 0.10, 0.006, mat.white, 0, 0, 0.013); }); solid0(x, z, 0.05); }
  /* park girişi: lavantalar, çamlar, resimli küçük bina, pano */
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -10.5 + s * (3.9 + i * 1.55); if (s > 0 && i > 4) continue; lavanta(x, y, 120.6 + (i % 2) * 0.35, 0.95, 0.75 + (i % 3) * 0.12); } wall(-23, -13.6, 119.9, 121.5); wall(-7.3, -0.1, 119.9, 121.5);
  for (const [x, z, h, e] of [[-0.6, 123.2, 10.5, 0.13], [9.4, 121.6, 11.5, 0.05], [12.8, 123.4, 10.2, 0.08], [16.4, 121.4, 11.8, 0.04], [20.6, 123.0, 10.6, 0.07], [24.6, 121.5, 11.2, 0.05], [28.6, 123.2, 10, 0.08], [-37, 122.6, 10.4, 0.05], [-43.5, 121.8, 9.8, 0.07]]) cam_(x, y, z, h, e);
  dik(4.2, 122.0, () => { const a = 1.0, b = 7.4, c = 120.7, d = 124.4, h = 3.3, sv = renk('#d3b57e', 0.9), m = Object.assign(new THREE.MeshStandardMaterial({ map: C.duvarResmi(), roughness: 0.85 }), { userData: {} }); fine(4, () => { span(a, b, y - 0.7, y + h, c, d, sv); box(b - a + 0.5, 0.14, d - c + 0.5, renk('#8d8375'), (a + b) / 2, y + h + 0.06, (c + d) / 2); add(new THREE.ConeGeometry(3.05, 0.9, 4, 1).rotateY(Math.PI / 4).scale(1.52, 1, 0.92), renk('#9a5a3c', 0.9), (a + b) / 2, y + h + 0.55, (c + d) / 2); });
    fine(1.5, () => { plane(b - a - 0.5, 2.7, m, (a + b) / 2, y + 1.45, c - 0.012, 0, Math.PI); plane(d - c - 0.3, 2.7, m, a - 0.012, y + 1.45, (c + d) / 2, 0, -H2); }); wall(a, b, c, d); at(-0.1, y, 120.2, 0, () => { soft(0.62, 1.15, 0.36, 0.02, renk('#a9aca6', 0.6), 0, 0.6, 0); solid(0.6, 0.4); }); });
}
export function sokak(live, uDay) {
  gunes = uDay;
  T.setSeed(4101); T.yananPencere();
  T.setSeed(75160875); gece = live.night;
  /* yol: park şeridi + üç şerit, çimenli refüj, karşı yön, karşı kaldırım */
  fine(4, () => {
    span(-108, 108, RY - 0.1, RY, 29.38, 40.6, mat.road); span(-108, 108, RY - 0.1, RY + 0.13, 40.6, 40.85, mat.stone); span(-108, 108, RY - 0.1, RY + 0.10, 40.85, 48.55, mat.toprak); span(-108, 108, RY - 0.1, RY + 0.13, 48.55, 48.8, mat.stone); span(-108, 108, RY - 0.1, RY, 48.8, 59.2, mat.road);
    span(-108, 108, RY - 0.1, S + 0.01, 59.2, 59.4, mat.stone); span(-108, -15, S - 0.3, S, 59.4, 67, mat.pave); span(-6, 108, S - 0.3, S, 59.4, 67, mat.pave); span(-15, -6, RY - 0.1, RY + 0.004, 59.2, 67.2, mat.road);
    for (const s of [-1, 1]) { const a = s < 0 ? -108 : 40, b = s < 0 ? -40 : 108; span(a, b, S - 0.3, S, 25.85, 29.2, mat.pave); span(a, b, RY - 0.1, S + 0.01, 29.2, 29.38, mat.stone); span(a, b, -1.2, -0.8, 6, 25.85, mat.pave); }
    span(-108, -15, -1.3, -1.12, 62, 160, mat.stone); span(-6, 108, -1.3, -1.12, 62, 130, mat.stone);
  });
  const cizgi = renk('#dcdcd6', 0.85); fine(9, () => { for (let x = -104; x < 106; x += 6) { for (const z of [33.9, 37.2]) box(2.6, 0.006, 0.13, cizgi, x, RY + 0.003, z); for (const z of [52.2, 55.6]) box(2.6, 0.006, 0.13, cizgi, x + 2, RY + 0.003, z); } for (const z of [40.3, 49.1]) box(214, 0.006, 0.12, cizgi, 0, RY + 0.003, z); });
  refuj();
  /* refüj: direkler, tabela, levha */
  for (const x of [-88, -60, -32, -4, 24, 52, 80]) at(x, RY + 0.15, 44.7, 0, () => { cyl(0.07, 0.12, 9.4, mat.tube, 0, 4.7, 0, 10); for (const s of [-1, 1]) { rod(V(0, 9.3, 0), V(0, 9.75, s * 1.7), 0.045, mat.tube, 6); box(0.24, 0.1, 0.62, mat.tube, 0, 9.78, s * 1.95); box(0.18, 0.02, 0.5, mat.led, 0, 9.72, s * 1.95); } });
  at(-12.6, RY + 0.15, 44.6, H2 + 0.22, () => { for (const x of [-1.95, 1.95]) box(0.16, 3.6, 0.16, mat.tube, x, 1.8, 0); box(3.8, 2.3, 0.22, mat.tube, 0, 2.35, 0); const t = new THREE.TextureLoader().load(new URL('crash.jpg', import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; const m = texMat(t, 0.95); gece.push([m, 0.95, 0.62]); plane(3.6, 2.1, m, 0, 2.35, 0.12); plane(3.6, 2.1, m, 0, 2.35, -0.12, 0, Math.PI);
    for (const s of [-1, 1]) { box(3.8, 0.07, 0.05, mat.frame, 0, 3.47, s * 0.13); box(3.8, 0.07, 0.05, mat.frame, 0, 1.24, s * 0.13); for (const x of [-1.86, 1.86]) box(0.07, 2.3, 0.05, mat.frame, x, 2.35, s * 0.13); for (const x of [-1.2, 0, 1.2]) { pipe([V(x, 3.48, s * 0.06), V(x, 3.72, s * 0.22), V(x, 3.70, s * 0.52)], 0.016, mat.frame, 0.08, 7); soft(0.26, 0.05, 0.11, 0.02, mat.frame, x, 3.68, s * 0.55); box(0.22, 0.008, 0.08, mat.led, x, 3.652, s * 0.55); } } });
  at(-7.4, RY + 0.15, 41.7, H2 - 0.12, () => { cyl(0.055, 0.055, 3.4, mat.steel, 0, 1.7, 0, 10); const a = texMat(T.levha('yaya'), 0.95, { transparent: true }), b = texMat(T.levha('30'), 0.95, { transparent: true }); gece.push([a, 0.95, 0.3], [b, 0.95, 0.3]); plane(0.86, 0.86, a, 0, 3.05, 0.065); plane(0.66, 0.66, b, 0, 2.3, 0.065); });

  /* kafe sırası, sol: beyaz tabelalı mağaza, arkasında pembemsi blok */
  fine(5, () => { box(17.6, 1.35, 0.7, mat.white, -14.75, 3.7, 24.65); });
  tabela('BOSCH', '#eef0f1', '#2a2f36', -15.2, 3.7, 25.02, 7.2, 1.0, 0, 0.04);
  for (const [x, c, d] of [[-21.6, '#4fae3a', 2.2], [-17.6, '#8c1546', 1.7], [-15.6, '#8c1546', 1.7], [-10.4, '#b9d9e6', 2]]) at(x, 0, 24.2, 0, () => { const m = texMat(T.afis(c), 0.9); gece.push([m, 0.9, 0.5]); plane(d, 2.5, m, 0, 0.75, 0); });
  /* mağazanın içi: buzdolapları, çamaşır makineleri, fırınlar, arkada ekranlar */
  { const by = -0.64, buz = (x, z, m) => at(x, by, z, 0, () => { soft(0.72, 1.9, 0.68, 0.025, m, 0, 0.97, 0); box(0.725, 0.008, 0.69, mat.black, 0, 1.22, 0.002); for (const [y, l] of [[1.52, 0.4], [0.9, 0.5]]) rod(V(-0.29, y - l / 2, 0.375), V(-0.29, y + l / 2, 0.375), 0.012, mat.chrome, 8); box(0.12, 0.05, 0.01, mat.glossBlack, 0.12, 1.62, 0.342); }), cam = (x, z, m) => at(x, by, z, 0, () => { soft(0.6, 0.85, 0.58, 0.02, m, 0, 0.44, 0); add(new THREE.TorusGeometry(0.185, 0.028, 10, 32), mat.chrome, 0, 0.40, 0.295); add(new THREE.CircleGeometry(0.17, 28), mat.glassDark, 0, 0.40, 0.298); box(0.56, 0.1, 0.012, mat.glossBlack, 0, 0.77, 0.291); cyl(0.028, 0.028, 0.001, mat.chrome, 0, 0.77, 0.3); }), fir = (x, z) => at(x, by, z, 0, () => { soft(0.6, 0.86, 0.58, 0.015, mat.steel, 0, 0.44, 0); box(0.52, 0.4, 0.012, mat.glassDark, 0, 0.38, 0.291); rod(V(-0.24, 0.63, 0.32), V(0.24, 0.63, 0.32), 0.011, mat.chrome, 8); for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.02, 0.022, 0.025, 12).rotateX(H2), mat.black, -0.2 + i * 0.1, 0.78, 0.3); box(0.58, 0.01, 0.56, mat.glossBlack, 0, 0.876, 0); });
    fine(3, () => { for (let i = 0; i < 6; i++) buz(-22.6 + i * 0.86, 20.6, [mat.whiteMetal, mat.steel, mat.glossBlack][i % 3]); for (let i = 0; i < 7; i++) cam(-16.2 + i * 0.74, 21.6, i % 3 === 2 ? mat.steel : mat.whiteMetal); for (let i = 0; i < 4; i++) fir(-10.2 + i * 0.74, 21.0); for (let i = 0; i < 6; i++) cam(-21.8 + i * 0.74, 17.2, mat.whiteMetal); for (let i = 0; i < 5; i++) buz(-14.6 + i * 0.86, 15.4, i % 2 ? mat.steel : mat.whiteMetal);
      for (let i = 0; i < 4; i++) { box(2.1, 1.22, 0.06, mat.glossBlack, -20.6 + i * 3.6, 1.35, 8.86); } box(2.2, 1.0, 0.7, mat.white, -8.4, by + 0.5, 16.5); box(2.3, 0.04, 0.8, mat.wood, -8.4, by + 1.02, 16.5); });
    [['#2f6fb0', '#d9e8f2'], ['#c4551c', '#f2d9a8'], ['#2f7a4c', '#cfe6c4'], ['#5b3a8c', '#e4cfe8']].forEach(([a, b], i) => { const c = document.createElement('canvas'); c.width = 128; c.height = 72; const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 128, 72); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(0, 0, 128, 72); const e = texMat(new THREE.CanvasTexture(c), 0.9); e.map.colorSpace = THREE.SRGBColorSpace; gece.push([e, 0.9, 0.7]); plane(2.02, 1.14, e, -20.6 + i * 3.6, 1.35, 8.895); }); }
  at(-25.2, S, 27.2, 0, () => { box(1.0, 3.6, 0.4, mat.white, 0, 1.8, 0); box(1.02, 0.5, 0.42, renk('#33539c'), 0, 3.3, 0); box(0.5, 1.6, 0.42, renk('#c4161c'), 0, 2.1, 0); });
  bina(-12, -7, -3, 13, 9, blok('pembe', '#a88b7b'), 1, [[0, 1], [3, 4.6]], renk('#8b9a92'));
  camNo++; kasaKahve(); fine(6, () => { span(-36, -25, S, 2.95, 13, 21.3, kaplama('#77736b')); });
  avm();
  bina(-19, -13, -6, 11, 9, blok('bej', '#c9ad86'), 1, [[0, 1.2], [2.4, 3.6], [4.8, 6]], renk('#84958c'), { sacak: renk('#6f8279') });
  bina(-27, -20, -4, 13, 8, blok('kiremit', '#bd8b6c'), 1, [[1, 2.4], [4.6, 6]], mat.white);
  camNo += 3;
  /* sağ */
  bina(8, 14, -4, 12, 8, blok('bej', ''), 1, [[0, 1.2], [4.8, 6]], mat.white); bina(16, 22, -2, 13, 9, blok('pembe', ''), 1, [[1, 2.2], [3.8, 5]], renk('#8b9a92')); bina(23, 29, -4, 12, 8, blok('krem', '#ddd3bf'), 1, [[0, 1.4], [4.6, 6]], mat.white);
  camNo += 5; farkli(); fine(6, () => span(29, 84, S, 2.95, 12.5, 20.8, kaplama('#85807a')));

  /* karşı sıra, ara sokağın solu (kafeden bakınca): köşede camlı kahveci, yanında burgerci, arkada turuncu şeritli kule */
  fine(5, () => { span(-5.4, 5, S, 5.4 + BAS, 66.2, 78, renk('#3a3633')); span(5, 16.5, S, 4.9 + BAS, 66.4, 80, renk('#5a2f26')); });
  at(0, BAS, 0, 0, () => { for (const y of [1.0, 4.0]) camekan('kafe', -0.2, y - (y > 2 ? 0 : 0.35), 66.17, 9.8, y > 2 ? 1.9 : 2.7, Math.PI); }); camekan('restoran', 12.4, 0.62 + BAS, 66.37, 7.8, 2.9, Math.PI); at(12.4, S + 0.2 + BAS, 66.38, Math.PI, () => fine(6, () => dograma(7.8, 2.9, mat.frame, 1.2))); at(0, BAS, 0, 0, () => { at(-0.2, S + 0.33, 66.18, Math.PI, () => fine(6, () => dograma(9.8, 2.7, mat.frame, -1.6))); fine(6, () => { for (let i = 0; i < 6; i++) box(0.07, 6.0, 0.06, mat.frame, -5.1 + i * 1.97, 2.1, 66.15); box(10.3, 0.08, 3.4, renk('#1c7a54', 0.9), -0.35, 2.55, 64.6, -0.1); box(10.3, 0.3, 0.05, renk('#0f5a3c', 0.9), -0.35, 2.25, 62.93); }); }); fine(6, () => { box(11.6, 0.08, 3.2, renk('#6c5a48', 0.95), 10.7, 2.5 + BAS, 64.9, -0.1); });
  for (const x of [-5.3, -1.8, 1.95, 4.7, 5.25, 8.6, 12.4, 16.3]) rod(V(x, S, 63.1), V(x, 2.35 + BAS, 63.1), 0.04, mat.frame, 6);
  tabela('STARBUCKS', '#0b6b47', '#ffffff', -0.2, 2.96 + BAS, 65.95, 7.4, 0.72, Math.PI); at(0, BAS, 0, 0, yesilKose); kahveSahni(); tabela("McDonald's", '#b3161c', '#ffc72c', 12.2, 2.95 + BAS, 66.1, 5.2, 0.7, Math.PI); mcTeras(basamakli, tutamak); fine(6, () => { box(1.5, 5.6, 0.5, renk('#b3161c', 0.5), 7.4, 1.9 + BAS, 66.2); for (let i = 0; i < 12; i++) box(11.3, 0.03, 0.04, renk('#43221b'), 10.7, 3.4 + BAS + i * 0.13, 66.38); });
  bina(-1, 3, 84, 100, 11, blok('beyaz', '#e9e6dd'), -1, [[0, 1.4], [2.6, 4]], renk('#dcd9d0')); fine(6, () => span(1.45 * u - u, 1.45 * u + 0.4, 3, 36.4, 83.6, 84.1, renk('#c0663c')));
  isitme(); komagene(); dukkanlar(30.3, 67, -1, [['KAPTAN TATTOO', '#17191f', '#dfe3ea', 6, '#3f4146', '#1d2230'], ['KUAFÖR', '#191816', '#e5b62f', 7, '#59534a']]); fine(6, () => span(16.8, 43.3, S, 2.95, 67.3, 74, kaplama('#8d897f')));
  bina(5, 12, 74, 90, 10, blok('kahveren', '#80583f'), -1, [[0, 1.6], [2.8, 4.2], [5.6, 7]], renk('#b79a80'));
  fine(6, () => { span(45, 62, S, 4.2, 67, 76, mat.white); camekan('telefon', 53.5, 0.62, 66.96, 15.5, 2.9, Math.PI); at(53.5, S + 0.2, 66.97, Math.PI, () => dograma(15.5, 2.9, mat.whiteMetal, 1.5)); box(1.6, 3.4, 0.12, renk('#26408c'), 47, 1.6, 66.7); }); bina(13, 19, 78, 93, 9, blok('krem', ''), -1, [[0, 1.4], [2.3, 3.7], [4.6, 6]], mat.white); bina(20, 28, 74, 90, 8, blok('bej', ''), -1, [[1, 2.5], [5.5, 7]], mat.white);
  /* ara sokağın sağı: taş podyumlu bankalar, üstünde beyaz blok; yan yüzü koyu */
  fine(5, () => { span(-9 * u, -4.35 * u, S, 6.4, 66, 92, kaplama('#cbbd9f')); }); yanYuz();
  ziraatAtm({ S, renk, harf, bankamatik }); camNo++;
  dukkanlar(-26.6, 65.80, -1, [['ZİRAAT BANKASI', '#f2f0ea', '#c5161d', 5.2, '#b3161c']], 3.7); bankaSahni(); at(0, BAS, 0, 0, () => dukkanlar(-21.4, 65.80, -1, [['GARANTİ BANKASI', '#eef2ee', '#1b7a4c', 5.0, '#dfe5de']], 3.7));
  bina(-9, -5, 68, 88, 10, blok('beyaz', ''), -1, [[0, 1], [3, 4]], mat.white, { k0: 1 }); fine(6, () => { span(-5 * u, -5 * u + 0.35, 6.3, 33.2, 67.6, 88.2, blok('koyu', '#7a6a5c')); });
  bina(-16, -10, 70, 88, 10, blok('panel', '#e4ddcf', { serit: '#c76a36' }), -1, [[0, 1.1], [4.7, 6]], mat.white); karsiDukkanlar({ S, renk, camekan, dograma, harf, neon, gece }); at(-17.05, S + BAS, 65.32, Math.PI, () => bankamatik('GARANTİ BANKASI', '#1b7a4c')); T.setSeed(185836676);   // eski dükkanların bıraktığı tohum: gerideki rastgele sıra kaymasın
  fine(6, () => span(-57, -36, S, 2.95, 66.8, 71, kaplama('#8d897f')));
  bina(-23, -17, 72, 88, 9, blok('krem', ''), -1, [[0, 1.4], [4.6, 6]], mat.white); bina(-29, -24, 72, 88, 10, blok('kiremit', ''), -1, [[1, 2.4], [3.6, 5]], mat.white);
  /* bankanın solundaki yokuş, tepesinde park, parkın arkasında beyaz bina */
  egim(0, RY, 67, -0.105, () => {
    fine(5, () => { box(9, 6, 46, mat.road, -10.5, -3 + 0.004, 23); box(2.8, 6.20, 46, mat.pave, -14.9, -3, 23); box(1.4, 6.12, 46, mat.pave, -5.4, -3, 23); box(0.14, 6.23, 46, mat.stone, -13.43, -3, 23); box(0.14, 6.15, 46, mat.stone, -6.07, -3, 23); });
    for (let i = 0; i < 7; i++) box(0.12, 0.01, 2.4, cizgi, -10.5, 0.01, 4 + i * 6.4);
    [[5, 'lacivert'], [10.6, 'beyaz'], [16.2, 'gumus'], [21.8, 'kirmizi'], [27.6, 'siyah'], [33.4, 'beyaz']].forEach(([z, c]) => z === 10.6 ? arac++ : at(-7.3, 0, z, H2, () => koyArac(c)));   // 10.6: park etmeye çalışan aracın yeri (trafik.js)
  });
  sokakBasi();
  { const y = RY + 4.72, bank = (x, z, ry) => bankKoy(x, y, z, ry);
    fine(5, () => span(-73, 58, -1.3, y - 0.3, 110.6, 119.1, mat.grass)); arazide(yuk, () => parkYol(y, koyArac)); parkDukkanlari({ K: y + 0.10, camekan, dograma, harf, neon, gece }); camNo = 27; arazide(yuk, () => { fine(1, () => span(-13.2, -7.8, y - 0.2, y + 0.035, 119.3, 142.9, mat.pave)); ustSokak(y); parkDevami(y); });
    arazide(yuk, () => { for (const [x, z, h] of [[-15.8, 122.6, 5.4], [-17.2, 131, 7.2], [-19.4, 138.6, 7], [-25, 122.4, 5.8]]) F.planeTree(x, y, z, h, { n: 230, trunk: mat.trunk, sari: 0.15 });
    bank(-14.4, 129.6, H2); bank(-6.6, 129.6, -H2); bank(-18.5, 124.9, 0); bank(-24.5, 124.5, 0); bank(-3.4, 124.8, 0); bank(9.6, 124.4, 0);
    bank(7.38, 131.3, -H2); bank(7.38, 135.75, -H2);   // sahayla spor alanı arasındaki çimende, yolun iki yanında
    for (const [x, z, r] of [[-41.5, 130.6, H2], [-41.5, 135.8, H2], [-35, 139.55, Math.PI], [-26, 139.55, Math.PI], [-28.6, 124.0, 0], [19.9, 124.3, 0], [-14.4, 136.2, H2], [-6.6, 135.5, -H2], [1.0, 140.33, Math.PI]]) bank(x, z, r);   // parkın çevresi
    for (const [x, z] of [[-13.7, 133]]) { cyl(0.05, 0.07, 3.6, mat.frame, x, y + 1.8, z, 8); box(0.3, 0.3, 0.3, mat.warm, x, y + 3.7, z); }
    park(y);
    });
    bina(-6.2, -0.2, 152, 166, 9, blok('camli', '#eceef0', { cerceve: '#4f7f8f' }), -1, [], mat.white, { dukkan: 1 }); kemer(-6.2 * u, -0.2 * u, 152, 166, 30, '#6d5c58', 0); arac = 21; camNo = 30; T.setSeed(2009344174); }
  /* kaldırımın yola bakan kenarında dar bisiklet yolu: kaldırımdan biraz koyu gri, beyaz çizgili */
  { const yol = renk('#7f7d79', 0.92), bm = texMat(C.bisiklet(), 0.8, { transparent: true, depthWrite: false }); gece.push([bm, 0.8, 0.10]);
    for (const [x0, x1] of [[-98, -26.6], [-19.6, -12.9], [-6.9, 104]]) { fine(1.4, () => span(x0, x1, S - 0.02, S + 0.008, 28.44, 29.17, yol)); fine(4, () => { box(x1 - x0, 0.006, 0.06, cizgi, (x0 + x1) / 2, S + 0.010, 28.47); for (let x = x0 + 0.6; x < x1 - 0.6; x += 1.8) box(0.8, 0.006, 0.035, cizgi, x, S + 0.010, 29.12); });
      for (let x = x0 + 2.6; x < x1 - 1; x += 13) add(new THREE.PlaneGeometry(0.54, 0.81).rotateX(-H2).rotateY(-H2), bm, x, S + 0.016, 28.80); } }

  /* hello'nun hemen sağı: koyu kahverengi bina. Gölge düşürmüyor ki terasın ve salonun güneşi değişmesin */
  const gsiz = m => { m.userData.noShadow = true; return m; }, koyu = gsiz(renk('#3b2a22')), lata = gsiz(renk('#70492f')), cam = gsiz(renk('#16181b', 0.12)), sove = gsiz(renk('#2b1f1a'));
  bina(2.25, 7.25, 9.4, 21.4, 6, gsiz(blok('kahve', '#5b4235', { cerceve: '#2a1f1a' })), 1, [[0, 1.3], [1.95, 3.05], [3.7, 5]], koyu, { cam });
  fine(5, () => { for (const x of [13.6, 20.2]) for (let i = 0; i < 9; i++) box(0.09, 17.6, 0.12, lata, x - 0.6 + i * 0.15, 12.1, 21.47); for (const z of [11.2, 18.6]) for (let i = 0; i < 9; i++) box(0.12, 17.6, 0.09, lata, 8.03, 12.1, z - 0.6 + i * 0.15); });
  fine(4, () => { box(8.95, 0.35, 0.9, koyu, 21.68, 2.95, 21.75); box(9.1, 0.35, 0.3, koyu, 12.6, 2.95, 21.45); box(18, 0.3, 0.2, sove, 17.1, S + 0.1, 21.5);
    [['DEMİRAMCA DÖNER', 'doner', 10.8, 4.2, 1.55, '#9c1c16', '#fff1d2'], ['ÇİKOLATA EVİ', 'cikolata', 15.0, 4.2, 1.35, '#2a2f45', '#f0e4c8'], ['DÜNYAGÖZ OPTİK', 'optik', 21.3, 8.4, 0.35, '#f2f4f5', '#0f5c8c']].forEach(([ad, tur, cx, w, kapi, bg, fg]) => {
      camekan(tur, cx, 0.77, 21.42, w - 0.4, 3.04, 0); at(cx, -0.75, 21.45, 0, () => dograma(w - 0.4, 3.04, sove, kapi)); for (const s of [-1, 1]) box(0.24, 3.6, 0.2, lata, cx + s * (w / 2 - 0.1), 0.95, 21.5);
      if (tur === 'doner') return donerci({ x: cx, y: S + 0.13, z: 21.5, gece }); if (tur === 'cikolata') return cikolataEvi({ x: cx, y: S + 0.13, z: 21.5, gece, harf });
      box(w - 0.5, 0.62, 0.1, sove, cx, 2.66, 22.24); const m = texMat(T.tabela(ad, bg, fg, (w - 0.56) / 0.56), 0.9); gece.push([m, 0.9, 0.5]); plane(w - 0.56, 0.56, m, cx, 2.66, 22.295); box(1.3, 0.06, 0.6, gsiz(renk('#8d8375')), cx + kapi, S + 0.16, 21.85); });
    span(7.96, 8.12, -1.2, 2.80, 9.35, 21.55, gsiz(renk('#5e4738', 0.95))); span(7.93, 8.12, -1.2, -0.45, 9.35, 21.56, koyu); });   // bahçeye bakan yan yüz düz sıva; dükkanların içi yalnız yoldan görünür
  for (const [x, z] of [[9.0, 22.35], [25.1, 22.35]]) at(x, S + 0.13, z, 0, () => saksi(0, 0, 0.2));
  for (const x of [19.4, 23.8]) at(x, S + 0.13, 22.7, 0, () => { box(2.2, 0.55, 0.6, sove, 0, 0.27, 0); for (let i = 0; i < 26; i++) F.tutam(rr(-1, 1), 0.62 + rr(-0.08, 0.16), rr(-0.25, 0.25)); });
  T.setSeed(1895496504); camNo = 33; arac = 21;   // yukarıda ne değişirse değişsin gerideki rastgele sıra aynı kalsın
  /* çınarlar */
  for (const [x, n] of [[-19.4, 620], [-27.6, 420], [-35.6, 300], [-43.8, 260], [-52, 240], [-61, 200], [-71, 200], [-82, 180], [15.8, 620], [24, 420], [32.4, 300], [41, 260], [50.4, 220], [60.5, 200], [72, 180], [85, 180]]) cinar(x, 27.7, rr(7.2, 8.6), n);
  for (let x = -96, i = 0; x < 98; x += 7.4, i++) if (x < -17 || x > -4) { const z = 61.2 + rr(-0.3, 0.3); cinar(x, z, rr(6.6, 8.4), 230); wall(x - 0.3, x + 0.3, z - 0.3, z + 0.3); }
  /* park edenler; akan trafik trafik.js içinde */
  const oto = (x, z, c, ry, q) => at(x, RY, z, ry, () => koyArac(c, { yakin: q > 0.5 }));
  [[-86.6, 'beyaz', 0.6], [-92, 'lacivert'], [-40.2, 'beyaz'], [-45, 'gumus'], [-56, 'siyah'], [-62, 'beyaz'], [-50.5, 'gri'], [-74.5, 'beyaz'], [-81, 'lacivert'], [18.4, 'gumus', 0.6], [24.2, 'beyaz', 0.6], [30, 'gumus', 0.6], [36.4, 'kirmizi'], [43, 'beyaz'], [52, 'siyah'], [62, 'gumus'], [74, 'beyaz']].forEach(([x, c, q = 0.4]) => oto(x, 30.55, c, rr(-0.02, 0.02), q));
  [[-1.2, 'gumus'], [26.7, 'lacivert'], [32, 'siyah'], [40, 'beyaz'], [-44, 'gri'], [-51, 'beyaz'], [70, 'gri']].forEach(([x, c]) => oto(x, 58.0, c, Math.PI, 0.4));
  at(20.5, RY, 57.7, Math.PI, () => kamyonet(mat.black, 6.4, 2.6)); at(4.6, RY, 57.9, Math.PI, () => kamyonet(mat.white, 4.4, 1.95)); at(-36.4, RY, 57.9, Math.PI, () => kamyonet(mat.white, 5.2, 2.2));
  for (const [x, a] of [[9.2, 1.3], [10.2, 1.5], [11.3, 1.7], [13.2, 1.4], [1.4, 1.6]]) motor(x, 58.4, a);
  /* yaya geçidi ve trafik ışığı */
  fine(9, () => { for (let z = 29.75; z < 40.4; z += 1.0) box(3.2, 0.007, 0.5, cizgi, -9.8, RY + 0.004, z); for (let z = 49.1; z < 59; z += 1.0) box(3.2, 0.007, 0.5, cizgi, -9.8, RY + 0.004, z); box(0.32, 0.007, 8.2, cizgi, -7.4, RY + 0.004, 36.1); box(0.32, 0.007, 9.4, cizgi, -12.2, RY + 0.004, 54); box(3.2, 0.03, 7.9, mat.pave, -9.8, RY + 0.17, 44.7); });
  const IS = lambalar();
  const lamba = (x, y, z, ry, yaya) => at(x, y, z, ry, () => { const n = yaya ? 2 : 3, h = n * 0.27 + 0.06; box(0.3, h, 0.2, mat.glossBlack, 0, 0, 0); for (let i = 0; i < n; i++) { const m = yaya ? (i ? IS.yy : IS.yk) : [IS.k, IS.s, IS.y][i]; add(new THREE.CircleGeometry(0.095, 20), m, 0, h / 2 - 0.165 - i * 0.27, 0.104); add(new THREE.CylinderGeometry(0.115, 0.115, 0.13, 18, 1, true, -1.7, 3.4).rotateX(H2), mat.glossBlack, 0, h / 2 - 0.165 - i * 0.27, 0.16, 0, 0, 0); } });
  for (const [x, z, k, y] of [[-7.7, 28.95, 1, S], [-11.9, 48.2, -1, RY + 0.15]]) { cyl(0.075, 0.1, 5.8, mat.tube, x, y + 2.9, z, 12); rod(V(x, y + 5.6, z), V(x, y + 5.85, z + 6.3), 0.05, mat.tube, 8); lamba(x, y + 5.4, z + 6.2, k * H2); lamba(x, y + 5.35, z + 3.1, k * H2); lamba(x + k * 0.05, y + 2.9, z + 0.02, k * H2); lamba(x - k * 0.22, y + 2.5, z + 0.12, 0, 1); }
  for (const [x, z, ry] of [[-11.9, 41.4, Math.PI], [-7.7, 59.9, Math.PI]]) { cyl(0.05, 0.05, 2.9, mat.tube, x, RY + 1.6, z, 10); lamba(x, RY + 2.75, z - 0.12, ry, 1); }

  /* duraklar: biri mağazanın önünde (95 yanaşmış), biri karşıda bankanın önünde */
  at(-38.3, -0.8, 22.18, 0, kargoOtomati); at(-26.1, -0.8, 24.72, 0, () => bankamatik());
  at(-23, S, 28.12, 0, () => durak()); at(-25.7, S, 60.6, Math.PI, () => durak(3.8));
  const sariCizgi = renk('#e2b21f', 0.8); for (const [x0, x1, z0, z1] of [[-27.4, -14.6, 29.55, 32.2], [-32.6, -19.4, 56.4, 59.0]]) fine(9, () => { for (const z of [z0, z1]) box(x1 - x0, 0.006, 0.12, sariCizgi, (x0 + x1) / 2, RY + 0.004, z); for (const x of [x0, x1]) box(0.12, 0.006, z1 - z0, sariCizgi, x, RY + 0.004, (z0 + z1) / 2); });
  /* öndeki kaldırım yürünüyor: x -59..22 */
  wall(-25, -6.1, 8, 25.1); wall(5.05, 30, 13.3, 25.5); 
  /* yokuş, park ve çevresindeki sokaklar: x -62..48, z 112..151.8 */
  wall(-60, -32.9, 95, 110.9); wall(23.9, 46, 95, 110.9); wall(-72, -56.9, 105, 142.2); wall(43.0, 58, 105, 142.2); wall(-74, 60, 151.8, 160); wall(-74, -62, 142, 152); wall(48, 60, 142, 152); for (const z of [5, 16.2, 21.8, 27.6, 33.4]) wall(-8.25, -6.35, 67 + z - 2.3, 67 + z + 2.3); wall(-16.2, -15, 65.45, 66.4);
  wall(-58.35, -25, 8, 21.9); wall(-100, -58, 8, 13.3); wall(-104, -96.9, 8, 32); for (const x of [-27.6, -35.6, -43.8, -52, -61, -71, -82]) wall(x - 0.3, x + 0.3, 27.4, 28.0);
  /* cadde her yerden aşılır (x -59..24). Kapalı olanlar: park etmiş araçlar, refüjdeki direk, pano, tabela ve çiçek tarhları; ağaç ve çalılar cevre.js içinde */
  wall(-104, -59, 29.25, 59.35); wall(24, 40, 29.25, 59.35);
  for (const [x, z, w] of [[-5.7, 30.55, 2.15], [1.3, 30.55, 2.1], [12.4, 30.5, 2.25], [-40.2, 30.55, 2.2], [-34.6, 30.52, 2.3], [-45, 30.55, 2.2], [-56, 30.55, 2.2], [-50.5, 30.55, 2.2], [18.4, 30.55, 2.2], [24.2, 30.55, 2.2], [-1.2, 58.0, 2.2], [26.7, 58, 2.2], [-44, 58, 2.2], [-51, 58, 2.2], [4.6, 57.9, 2.2], [-36.4, 57.9, 2.6]]) wall(x - w, x + w, z - 0.86, z + 0.86);
  wall(-31.95, -30.3, 29.6, 31.2); wall(17.3, 23.7, 56.4, 59.0); wall(8.9, 13.6, 57.6, 59.2); wall(1.0, 1.8, 57.6, 59.2);
  for (const x of [-32, -4]) wall(x - 0.12, x + 0.12, 44.58, 44.82); wall(-13.15, -12.05, 42.6, 46.6); wall(-7.46, -7.34, 41.64, 41.76); for (const [x, z, w, d] of TARH) if (x > -60 && x < 25) wall(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  wall(-70, -33, 59.3, 72); wall(31.5, 40, 59.3, 72); wall(24, 31.5, 65.7, 72); wall(-33, -16.1, 65.45, 110.9);  wall(-4.9, 24, 65.7, 110.9); wall(-7.8, -7.6, 59.8, 60); wall(-30.7, -28.1, 60.4, 61.4); for (const x of [5.25, 8.6, 12.4, 16.3]) wall(x - 0.05, x + 0.05, 63.05, 63.15);
   wall(-25.8, -24.6, 26.9, 27.5); wall(22, 30, 20, 32); for (const x of [-19.4, -11.5, 7.6, 15.8]) wall(x - 0.3, x + 0.3, x === 7.6 ? 27 : x === -11.5 ? 27.6 : 27.4, x === 7.6 ? 27.6 : 28.1);
}
/* cevre() bitince çağrılır: sonradan istenen dolgu binalar, küçük park, çöp kutuları, yolu kesen arabalar */
export function ekler() { const y = RY + 4.72; dolgu(y, fn => arazide(yuk, fn), parkLamba, bankKoy); arazide(yuk, () => copKutulari(y)); sokakSonu(y, y + 0.10, koyArac, motor); }
