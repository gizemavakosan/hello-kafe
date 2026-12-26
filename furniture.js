// Mobilya, ekipman ve bitkiler. Hepsi yerel koordinatta: +z yönü "ön".
import * as THREE from 'three';
import * as T from './textures.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, V, at, texMat, add, box, soft, cyl, ball, plane, rod, pipe, chamfer, solid, shade, blade, tuft, rr, rnd, lathe, puff, fine, govde, govdeSec } from './kit.js';

const H2 = Math.PI / 2;
/* Deri, boru ayaklı sandalye (arka salon ve cam kenarı) */
export function cantilever(x, z, ry, leather = mat.leather) {
  at(x, 0, z, ry, () => {
    for (const s of [-0.21, 0.21]) pipe([V(s, 0.84, -0.27), V(s, 0.45, -0.21), V(s, 0.43, 0.23), V(s, 0.015, 0.25), V(s, 0.015, -0.25), V(s * 0.96, 0.015, -0.25)], 0.0125, mat.tube, 0.07);
    rod(V(-0.21, 0.015, -0.25), V(0.21, 0.015, -0.25), 0.0125, mat.tube);
    rod(V(-0.21, 0.415, 0.2), V(0.21, 0.415, 0.2), 0.01, mat.tube);
    puff(0.45, 0.058, 0.45, 0.027, leather, 0, 0.462, 0.02, 0, 0, 0, 0.012, x + z); pipe([V(-0.205, 0.462, 0.232), V(0.205, 0.462, 0.232)], 0.0035, mat.seam, 0.01, 5);
    puff(0.45, 0.34, 0.048, 0.023, leather, 0, 0.73, -0.245, -0.14, 0, 0, 0.012, x - z);
    solid(0.42, 0.46); shade(0.46, 0.5, 0.4);
  });
}
/* Dikey çubuklu metal koltuk, bej minder */
export function wireArm(x, z, ry, o = {}) {
  at(x, 0, z, ry, () => {
    const top = [], bot = [], n = 15;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (i / n), c = Math.cos(a), s = Math.sin(a), k = Math.sin(a) ** 0.55;
      top.push(V(-c * 0.36, 0.63 + 0.17 * s, 0.25 - k * 0.57)); bot.push(V(-c * 0.29, 0.33, 0.25 - k * 0.48));
    }
    for (let i = 0; i <= n; i++) {
      rod(bot[i], top[i], 0.006, mat.tube, 5);
      if (i < n) { rod(top[i], top[i + 1], 0.012, mat.tube, 6); rod(bot[i], bot[i + 1], 0.01, mat.tube, 6); }
    }
    rod(bot[0], bot[n], 0.01, mat.tube);
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) rod(V(sx * 0.27, 0.33, sz > 0 ? 0.24 : -0.13), V(sx * 0.31, 0, sz > 0 ? 0.29 : -0.27), 0.011, mat.tube);
    puff(0.55, 0.12, 0.52, 0.05, o.seat || mat.beige, 0, 0.4, 0.01, 0, 0, 0, 0.022, x + z);
    if (o.fur) fur(); else puff(0.52, 0.42, 0.12, 0.055, o.back || mat.beige, 0, 0.67, -0.19, -0.2, 0, 0, 0.03, x - z);
    solid(0.6, 0.58); shade(0.66, 0.62, 0.42);
  });
}
function fur() {
  soft(0.56, 0.5, 0.2, 0.09, mat.fur, 0, 0.66, -0.23, -0.18);
  for (let i = 0; i < 620; i++) {
    const u = rr(-0.27, 0.27), v = rr(-0.24, 0.27), s = rnd() < 0.45 ? 1 : -1, top = rnd() < 0.2;
    add(new THREE.ConeGeometry(0.011, rr(0.05, 0.1), 3, 1, true), mat.fur, u, top ? 0.91 : 0.66 + v, -0.23 + (top ? rr(-0.1, 0.1) : s * 0.1 - v * 0.17), top ? rr(-0.6, 0.6) : s * 1.9 + rr(-0.4, 0.4), 0, rr(-0.5, 0.5));
  }
}
/* Teras sandalyesi */
export function terraceChair(x, y, z, ry, back = mat.black) {
  at(x, y, z, ry, () => {
    for (const s of [-1, 1]) {
      rod(V(s * 0.15, 0.45, 0.14), V(s * 0.2, 0, 0.21), 0.011, mat.tube);
      pipe([V(s * 0.21, 0, -0.24), V(s * 0.155, 0.47, -0.17), V(s * 0.155, 0.82, -0.23)], 0.011, mat.tube, 0.05);
    }
    cyl(0.2, 0.195, 0.045, mat.leatherRed, 0, 0.47, 0, 22); cyl(0.165, 0.165, 0.02, mat.tube, 0, 0.44, 0, 14);
    soft(0.4, 0.17, 0.018, 0.009, back, 0, 0.75, -0.205, -0.17);
    solid(0.38, 0.42); shade(0.4, 0.42, 0.35);
  });
}
/* Masalar */
export function table(x, z, w, d, top, o = {}) {
  at(x, o.y || 0, z, o.ry || 0, () => {
    const h = o.h || 0.74;
    fine(0.1, () => {
    if (o.round) { cyl(w / 2, w / 2, 0.028, top, 0, h, 0, 40); cyl(w / 2 + 0.003, w / 2 + 0.003, 0.012, mat.plyEdge, 0, h - 0.006, 0, 40, true); }
    else { soft(w, 0.03, d, 0.008, top, 0, h, 0); box(w - 0.06, 0.02, d - 0.06, mat.black, 0, h - 0.025, 0); }
    });
    cyl(0.032, 0.032, h - 0.03, o.leg || mat.black, 0, h / 2, 0, 12);
    cyl(0.21, 0.23, 0.016, o.leg || mat.black, 0, 0.01, 0, 28);
    solid(w, d, -0.03); shade(w, d, 0.42, 0.3);
  });
}
/* Arka salonun uzun, kırık köşeli masası; ortasında saksı */
export function longTable(x, z, len, plant, ry = 0) {
  at(x, 0, z, ry, () => {
    fine(0.11, () => chamfer(1.02, len, 0.17, 0.034, mat.ply, 0.725)); for (const y of [0.729, 0.739, 0.749]) chamfer(1.023, len + 0.003, 0.17, 0.004, mat.plyEdge, y);
    for (const s of [-1, 1]) {
      const cz = s * (len / 2 - 0.5);
      soft(0.56, 0.03, 0.4, 0.014, mat.terra, 0, 0.018, cz);
      for (const [a, b] of [[-0.15, -0.09], [0.15, -0.09], [-0.15, 0.09], [0.15, 0.09]]) cyl(0.042, 0.042, 0.7, mat.terra, a, 0.375, cz + b, 16);
    }
    const L = len * 0.62, H = 0.15, w = 0.24, y = 0.76, R = (k, n) => -L / 2 + 0.1 + (L - 0.2) * (k + rr(0.25, 0.75)) / n;    // açık metal saksı
    for (const s of [-1, 1]) { box(0.006, H, L, mat.terra, s * w / 2, y + H / 2, 0); box(w, H, 0.006, mat.terra, 0, y + H / 2, s * L / 2); } box(w - 0.01, 0.01, L - 0.01, mat.soil, 0, y + H - 0.035, 0);
    for (let i = 0; i < 60; i++) ball(rr(0.006, 0.014), mat.soil, rr(-w / 2 + 0.02, w / 2 - 0.02), y + H - 0.03, rr(-L / 2 + 0.03, L / 2 - 0.03), 5);
    box(0.12, 0.005, 0.05, mat.steel, 0.3, 0.762, L * 0.18);                                    // priz kapağı
    const y0 = y + H - 0.04;
    const snake = z0 => { for (let i = 0; i < 9; i++) blade(mat.snake, rr(0.2, 0.42), 0.062, rr(1.15, 1.5), 0.12, rr(-0.03, 0.03), y0, z0 + rr(-0.05, 0.05), rr(0, 6.28)); };
    const palms = z0 => { for (let i = 0; i < 13; i++) blade(mat.palm, rr(0.36, 0.72), rr(0.13, 0.2), rr(1.0, 1.5), rr(0.45, 1.15), rr(-0.02, 0.02), y0, z0 + rr(-0.03, 0.03), rr(0, 6.28), rr(-0.3, 0.3)); };
    const zz = z0 => { for (let i = 0; i < 9; i++) blade(mat.palm, rr(0.32, 0.52), 0.11, rr(1.05, 1.45), 0.3, rr(-0.03, 0.03), y0, z0 + rr(-0.04, 0.04), rr(0, 6.28)); };
    if (plant === 'snake') [zz, snake, snake, zz, snake, snake].forEach((g, i) => g(R(i, 6))); else [palms, snake, palms, zz, palms].forEach((g, i) => g(R(i, 5)));
    solid(1.02, len, -0.04); shade(0.95, len, 0.45, 0.35);
  });
}
/* Kahverengi deri koltuk */
export function sofa(x, z, ry, W = 2.3, n = 2) {
  at(x, 0, z, ry, () => {
    for (let i = 0; i < n; i++) {
      const s = n > 1 ? i * 2 - 1 : 0.001, w = W / n;
      puff(w - 0.01, 0.22, 0.98, 0.085, mat.sofa, s * W / 4, 0.33, 0.08, 0, 0, 0, 0.03, s);
      puff(w - 0.02, 0.56, 0.18, 0.075, mat.sofa, s * W / 4, 0.68, -0.33, -0.24, 0, 0, 0.03, s * 2);
      box(w - 0.2, 0.006, 0.012, mat.seam, s * W / 4, 0.79, -0.226, -0.24);
      box(w - 0.03, 0.006, 0.006, mat.seam, s * W / 4, 0.36, 0.572);
    }
    for (const s of [-1, 1]) {
      puff(0.34, 0.15, 0.92, 0.07, mat.sofa, s * (W / 2 + 0.13), 0.53, 0.06, 0, 0, s * 0.42, 0.025, s * 3);
      box(0.05, 0.2, 0.34, mat.black, s * (W / 2 - 0.12), 0.1, 0.28, 0.5);
      box(0.05, 0.2, 0.2, mat.black, s * (W / 2 - 0.12), 0.1, -0.25);
    }
    box(W, 0.06, 0.8, mat.black, 0, 0.2, 0);
    solid(W + 0.45, 1.05); shade(W + 0.4, 1.05, 0.62, 0.28);
  });
}

/* ---- Masa üstü ---- */
export function cup(x, y, z, s = 1) {
  at(x, y, z, rr(0, 6), () => {
    cyl(0.078 * s, 0.05 * s, 0.012, mat.ceramic, 0, 0.007, 0, 24);
    cyl(0.047 * s, 0.03 * s, 0.056, mat.ceramic, 0, 0.041, 0, 22); cyl(0.042 * s, 0.042 * s, 0.003, mat.dough2, 0, 0.069, 0, 20);
    ball(0.016, mat.cream, 0, 0.066, 0, 8);
    add(new THREE.TorusGeometry(0.018, 0.005, 6, 12), mat.ceramic, 0.052 * s, 0.044, 0);
  });
}
export const paperCup = (x, y, z) => { add(new THREE.CylinderGeometry(0.042, 0.03, 0.1, 18), mat.cup, x, y + 0.05, z); cyl(0.044, 0.044, 0.006, mat.ceramic, x, y + 0.101, z, 18, true); };
const dish = (r = 0.095) => { cyl(r, r * 0.92, 0.016, mat.ceramic, 0, 0.008, 0, 28); add(new THREE.TorusGeometry(r, 0.0022, 5, 36), mat.choc, 0, 0.017, 0, Math.PI / 2); };
export const pastry = {
  tart() { cyl(0.042, 0.036, 0.026, mat.custard, 0, 0.013, 0, 20); for (let i = 0; i < 6; i++) { const a = i * 1.05; add(new THREE.SphereGeometry(0.016, 7, 5).scale(1.25, 0.5, 0.8), i % 2 ? mat.fig : mat.berry, Math.cos(a) * 0.02, 0.03 + i * 0.001, Math.sin(a) * 0.02, 0.3, a); } },
  bun() { add(new THREE.SphereGeometry(0.05, 16, 8, 0, 6.3, 0, 1.75).scale(1, 0.62, 1), mat.dough, 0, 0.008, 0); ball(0.024, mat.cream, 0, 0.038, 0, 9); ball(0.01, mat.pist, 0.012, 0.058, 0.006, 6); ball(0.007, mat.berry, -0.01, 0.057, -0.01, 6); },
  muffin() { cyl(0.036, 0.026, 0.046, mat.paper, 0, 0.023, 0, 12); add(new THREE.SphereGeometry(0.04, 12, 7, 0, 6.3, 0, 1.6).scale(1, 0.75, 1), mat.dough2, 0, 0.044, 0); },
  croissant() { for (let i = -3; i <= 3; i++) add(new THREE.SphereGeometry(0.03 - Math.abs(i) * 0.0055, 9, 6).scale(0.75, 0.85, 1.2), i % 2 ? mat.dough : mat.dough2, i * 0.021, 0.022, Math.abs(i) ** 1.6 * 0.006, 0, i * 0.18); },
  brownie() { box(0.075, 0.03, 0.05, mat.choc, 0, 0.015, 0); box(0.075, 0.006, 0.05, mat.berry, 0, 0.032, 0); },
  cookie() { add(new THREE.SphereGeometry(0.05, 18, 8).scale(1, 0.24, 1), mat.dough, 0, 0.009, 0); for (let i = 0; i < 9; i++) { const a = rr(0, 6.28), r = rr(0, 0.036); ball(rr(0.004, 0.008), i % 3 ? mat.choc : mat.cream, Math.cos(a) * r, 0.019 - r * 0.1, Math.sin(a) * r, 6); } },
  pie() { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.095, 0.034); s.lineTo(0.095, -0.034); s.closePath(); add(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).translate(-0.05, 0, 0), mat.custard, 0, 0.032, 0, H2); for (let i = 0; i < 22; i++) { const u = rr(0.012, 0.09); ball(rr(0.004, 0.009), i % 4 ? mat.dough : mat.dough2, u - 0.05, 0.034, rr(-0.33, 0.33) * u, 6); } },
  slice() { box(0.05, 0.05, 0.08, mat.custard, 0, 0.025, 0); box(0.052, 0.01, 0.082, mat.pist, 0, 0.054, 0); },
};
export function plate(kind, x, y, z) { at(x, y, z, rr(0, 6), () => { dish(); at(0, 0.017, 0, 0, pastry[kind]); }); }
export function tray(kind, x, y, z, w, d, nx, nz) {
  at(x, y, z, 0, () => {
    box(w, 0.006, d, mat.steel, 0, 0.003, 0);
    for (const s of [-1, 1]) { box(w, 0.018, 0.005, mat.steel, 0, 0.009, s * d / 2); box(0.005, 0.018, d, mat.steel, s * w / 2, 0.009, 0); }
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) at((i - (nx - 1) / 2) * w / nx, 0.006, (k - (nz - 1) / 2) * d / nz, rr(-0.4, 0.4), pastry[Array.isArray(kind) ? kind[i % kind.length] : kind]);
  });
}
export function kraftBox(x, y, z, ry = 0) { at(x, y, z, ry, () => { box(0.17, 0.004, 0.12, mat.kraft, 0, 0.002, 0); for (const s of [-1, 1]) { box(0.19, 0.06, 0.003, mat.kraft, 0, 0.03, s * 0.066, s * 0.2); box(0.003, 0.06, 0.13, mat.kraft, s * 0.09, 0.03, 0, 0, 0, -s * 0.2); } box(0.165, 0.002, 0.115, mat.ceramic, 0, 0.01, 0); }); }

/* ---- Bar ekipmanı (önü +z, bakan kişinin sağı +x) ---- */
const TT = {}; const sign = (k, mk, e = 0.6, g = 1.4) => TT[k] || (TT[k] = texMat(mk(), g, {}, e));
// 3 gruplu siyah espresso makinesi, kırmızı göstergeli
export function espresso(x, y, z, ry) {
  at(x, y, z, ry, () => {
    const K = mat.glossBlack, W = 0.98;
    for (const s of [-1, 1]) for (const d of [-0.18, 0.16]) cyl(0.022, 0.026, 0.07, mat.chrome, s * 0.42, 0.035, d, 14);
    soft(W, 0.07, 0.5, 0.012, mat.steel, 0, 0.1, 0.02); box(W - 0.1, 0.008, 0.26, mat.black, 0, 0.138, 0.13); for (let i = 0; i < 26; i++) box(0.006, 0.01, 0.25, mat.chrome, -0.43 + i * 0.0345, 0.144, 0.13);
    soft(W - 0.04, 0.2, 0.2, 0.015, mat.steel, 0, 0.24, -0.13); soft(W, 0.17, 0.46, 0.03, K, 0, 0.42, -0.01); soft(W + 0.02, 0.018, 0.48, 0.008, mat.chrome, 0, 0.513, -0.01);
    for (const s of [-1, 1]) soft(0.03, 0.42, 0.46, 0.012, K, s * (W / 2 + 0.008), 0.3, -0.01);
    for (const s of [-0.29, 0, 0.29]) {
      box(0.13, 0.045, 0.004, mat.black, s, 0.43, 0.222); plane(0.1, 0.036, sign('000', () => T.textSign(['000'], '#ff3a24', '700 190px "Courier New", monospace')), s, 0.43, 0.2255);
      for (let i = 0; i < 4; i++) cyl(0.008, 0.008, 0.005, mat.steel, s - 0.045 + i * 0.03, 0.39, 0.222, 10);
      cyl(0.043, 0.043, 0.07, mat.chrome, s, 0.31, 0.1, 22); cyl(0.048, 0.048, 0.022, mat.chrome, s, 0.272, 0.1, 22); cyl(0.038, 0.032, 0.03, mat.chrome, s, 0.25, 0.1, 20);
      rod(V(s, 0.255, 0.13), V(s + 0.01, 0.235, 0.29), 0.0135, K, 12); pipe([V(s - 0.02, 0.236, 0.1), V(s - 0.02, 0.215, 0.115)], 0.006, mat.chrome, 0.01, 8); pipe([V(s + 0.02, 0.236, 0.1), V(s + 0.02, 0.215, 0.115)], 0.006, mat.chrome, 0.01, 8);
    }
    for (const s of [-1, 1]) { pipe([V(s * 0.44, 0.35, 0.18), V(s * 0.45, 0.33, 0.25), V(s * 0.44, 0.17, 0.27)], 0.006, mat.chrome, 0.03, 9); add(new THREE.TorusGeometry(0.02, 0.007, 8, 18), K, s * 0.45, 0.385, 0.245); }
    for (const s of [-1, 1]) rod(V(-W / 2 + 0.02, 0.56, s * 0.2), V(W / 2 - 0.02, 0.56, s * 0.2), 0.005, mat.chrome);
    for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) for (let h = 0; h < (i < 6 ? 2 : 1); h++) if (rnd() < 0.9 && i < 6) lathe([[0, 0], [0.02, 0], [0.036, 0.024], [0.04, 0.05], [0.037, 0.05], [0, 0.012]], k === 3 && i % 2 ? mat.stone : mat.ceramic, -0.43 + i * 0.088 + rr(-0.004, 0.004), 0.522 + h * 0.034, -0.16 + k * 0.1, 18);
    for (const s of [0.24, 0.39]) teapot(s, 0.522, -0.02);
  });
}
// iki katlı çaydanlık
function teapot(x, y, z) {
  const C = mat.chrome; lathe([[0, 0], [0.066, 0], [0.074, 0.02], [0.07, 0.085], [0.052, 0.1], [0.05, 0.105], [0.056, 0.115], [0.058, 0.165], [0.042, 0.185], [0.012, 0.19], [0, 0.19]], C, x, y, z, 32); ball(0.011, mat.black, x, y + 0.2, z, 10);
  pipe([V(x - 0.066, y + 0.04, z + 0.02), V(x - 0.1, y + 0.075, z + 0.03), V(x - 0.115, y + 0.1, z + 0.034)], 0.008, C, 0.03, 9); for (const [q, r] of [[0.03, 0.08], [0.12, 0.17]]) pipe([V(x + 0.06, y + r, z), V(x + 0.1, y + r - 0.005, z), V(x + 0.096, y + q, z), V(x + 0.062, y + q, z)], 0.007, mat.black, 0.02, 8);
}
// beyaz, büyük cam hazneli toptan öğütücü
export function ek43(x, y, z, ry) {
  at(x, y, z, ry, () => {
    const W = mat.whiteMetal, B = mat.black; soft(0.22, 0.045, 0.34, 0.018, W, 0, 0.022, 0.02); soft(0.13, 0.4, 0.15, 0.03, W, 0, 0.23, -0.06);
    add(new THREE.CylinderGeometry(0.088, 0.088, 0.31, 36).rotateX(H2), W, 0, 0.45, -0.02); add(new THREE.CylinderGeometry(0.093, 0.093, 0.035, 36).rotateX(H2), W, 0, 0.45, 0.09); add(new THREE.CylinderGeometry(0.066, 0.07, 0.04, 36).rotateX(H2), B, 0, 0.45, 0.145); add(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 24).rotateX(H2), mat.steel, 0, 0.45, 0.17);
    for (let i = 0; i < 24; i++) box(0.0016, 0.009, 0.002, mat.white, Math.sin(i / 24 * 6.283) * 0.058, 0.45 + Math.cos(i / 24 * 6.283) * 0.058, 0.166, 0, 0, -i / 24 * 6.283);
    box(0.045, 0.07, 0.05, B, 0, 0.35, 0.08); pipe([V(0.05, 0.33, 0.07), V(0.13, 0.31, 0.09), V(0.17, 0.33, 0.09)], 0.007, B, 0.02, 9); box(0.012, 0.09, 0.03, mat.coral || mat.safety, -0.067, 0.24, -0.05);
    cyl(0.04, 0.04, 0.06, B, 0, 0.565, -0.02, 24); lathe([[0.035, 0], [0.05, 0.03], [0.1, 0.2], [0.11, 0.29], [0.107, 0.29], [0.097, 0.2], [0.047, 0.03]], mat.acryl, 0, 0.59, -0.02, 36); lathe([[0, 0.005], [0.044, 0.03], [0.062, 0.08], [0.03, 0.095], [0, 0.1]], mat.coffee, 0, 0.592, -0.02, 28); cyl(0.114, 0.114, 0.014, B, 0, 0.887, -0.02, 36); ball(0.013, B, 0, 0.9, -0.02, 10);
  });
}
// yuvarlak krom gövdeli küçük öğütücü
export function roundGrinder(x, y, z, ry) {
  at(x, y, z, ry, () => {
    soft(0.24, 0.02, 0.26, 0.008, mat.steel, 0, 0.01, 0.02); add(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 40).rotateX(H2), mat.steel, 0.01, 0.16, -0.01); add(new THREE.CylinderGeometry(0.092, 0.1, 0.02, 40).rotateX(H2), mat.chrome, 0.01, 0.16, 0.1); add(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 28).rotateX(H2), mat.steel, 0.01, 0.16, 0.116); cyl(0.034, 0.034, 0.008, mat.black, 0.01, 0.16, 0.128, 6);
    box(0.05, 0.08, 0.09, mat.steel, 0, 0.05, -0.03); soft(0.15, 0.13, 0.13, 0.012, mat.black, -0.02, 0.32, -0.02); cyl(0.05, 0.05, 0.03, mat.black, 0.0, 0.258, -0.02, 20); box(0.04, 0.04, 0.05, mat.black, -0.08, 0.06, 0.08);
  });
}
// çift hazneli Türk kahvesi makinesi
export function turkishCoffee(x, y, z, ry) {
  at(x, y, z, ry, () => {
    soft(0.33, 0.025, 0.25, 0.008, mat.steel, 0, 0.0125, 0); soft(0.33, 0.2, 0.09, 0.012, mat.steel, 0, 0.11, -0.08); soft(0.33, 0.055, 0.24, 0.012, mat.steel, 0, 0.215, -0.005); box(0.3, 0.012, 0.2, mat.chrome, 0, 0.246, -0.005);
    for (const s of [-0.08, 0.08]) { lathe([[0, 0], [0.047, 0], [0.05, 0.02], [0.041, 0.075], [0.046, 0.09], [0.043, 0.09], [0.036, 0.075], [0, 0.01]], mat.glossBlack, s, 0.026, 0.03, 28); rod(V(s, 0.085, 0.07), V(s, 0.1, 0.15), 0.008, mat.black, 10); }
    box(0.014, 0.004, 0.002, mat.mirrorLed, 0.0, 0.222, 0.116); for (const s of [-0.08, 0.08]) cyl(0.009, 0.009, 0.004, mat.black, s, 0.246, 0.07, 14);
  });
}
// termoslu filtre kahve makinesi
export function carafeBrewer(x, y, z, ry) {
  at(x, y, z, ry, () => {
    soft(0.19, 0.03, 0.3, 0.01, mat.black, 0, 0.015, 0); soft(0.17, 0.4, 0.09, 0.012, mat.black, 0, 0.22, -0.1); soft(0.18, 0.1, 0.28, 0.014, mat.black, 0, 0.45, 0); soft(0.182, 0.018, 0.282, 0.006, mat.steel, 0, 0.395, 0); lathe([[0.02, 0], [0.05, 0.02], [0.062, 0.08], [0.06, 0.08], [0.045, 0.024], [0, 0.01]], mat.black, 0, 0.305, 0.04, 28);
    lathe([[0, 0], [0.06, 0], [0.066, 0.01], [0.066, 0.15], [0.05, 0.19], [0.042, 0.21], [0, 0.21]], mat.steel, 0, 0.032, 0.05, 36); cyl(0.044, 0.044, 0.03, mat.black, 0, 0.255, 0.05, 28); pipe([V(0.05, 0.225, 0.05), V(0.105, 0.22, 0.05), V(0.1, 0.09, 0.05), V(0.066, 0.075, 0.05)], 0.0095, mat.black, 0.03, 10);
  });
}
// tezgah öğütücüsü, şeffaf hazneli
export function grinder(x, y, z, ry, body = mat.glossBlack) {
  at(x, y, z, ry, () => {
    soft(0.19, 0.025, 0.28, 0.008, body, 0, 0.0125, 0.02); soft(0.165, 0.33, 0.17, 0.03, body, 0, 0.19, -0.04); soft(0.15, 0.09, 0.22, 0.025, body, 0, 0.345, -0.005); box(0.06, 0.03, 0.003, mat.black, 0, 0.352, 0.107); plane(0.045, 0.02, sign('09', () => T.textSign(['9.0'], '#ff4a2e', '700 170px "Courier New", monospace')), 0, 0.352, 0.1092);
    cyl(0.022, 0.028, 0.05, mat.steel, 0, 0.29, 0.07, 18); for (const s of [-1, 1]) rod(V(s * 0.022, 0.2, 0.04), V(s * 0.022, 0.2, 0.115), 0.005, mat.steel, 8); cyl(0.034, 0.034, 0.02, mat.steel, 0, 0.21, 0.09, 20); rod(V(0, 0.21, 0.12), V(0, 0.2, 0.22), 0.011, mat.black, 10);
    cyl(0.05, 0.05, 0.03, mat.black, 0, 0.405, -0.03, 24); lathe([[0.043, 0], [0.05, 0.02], [0.085, 0.13], [0.088, 0.2], [0.085, 0.2], [0.081, 0.13], [0.046, 0.02]], mat.acryl, 0, 0.42, -0.03, 32); lathe([[0, 0], [0.042, 0.005], [0.066, 0.075], [0.05, 0.092], [0, 0.1]], mat.coffee, 0, 0.423, -0.03, 26); cyl(0.09, 0.09, 0.012, mat.black, 0, 0.626, -0.03, 30);
  });
}
// kaşıklık, cam bardaklar, kutular
export function tools(x, y, z, ry) {
  at(x, y, z, ry, () => {
    lathe([[0, 0], [0.042, 0], [0.045, 0.1], [0.042, 0.1], [0.039, 0.006], [0, 0.005]], mat.steel, -0.09, 0, 0, 26); for (let i = 0; i < 8; i++) { const a = rr(0, 6.28), p = V(-0.09 + Math.cos(a) * 0.05, rr(0.17, 0.22), Math.sin(a) * 0.05); rod(V(-0.09 + Math.cos(a) * 0.015, 0.02, Math.sin(a) * 0.015), p, 0.0025, i % 3 ? mat.steel : mat.bambooWood, 6); if (i % 3 === 0) ball(0.011, mat.steel, p.x, p.y, p.z, 8); }
    for (let i = 0; i < 6; i++) lathe([[0, 0], [0.026, 0], [0.033, 0.12], [0.031, 0.12], [0.025, 0.006], [0, 0.006]], mat.acryl, 0.02 + (i % 3) * 0.075, 0, -0.05 + (i / 3 | 0) * 0.085, 24);
  });
}
export function canister(x, y, z, r, h, m) { cyl(r, r, h, m, x, y + h / 2, z, 40); cyl(r + 0.002, r + 0.002, 0.024, mat.black, x, y + h - 0.004, z, 40); }
export function kettle(x, y, z, ry, m = mat.chrome) {
  at(x, y, z, ry, () => { cyl(0.05, 0.078, 0.13, m, 0, 0.065, 0, 20); cyl(0.03, 0.05, 0.02, m, 0, 0.14, 0, 18); ball(0.012, mat.black, 0, 0.16, 0, 8); pipe([V(0.07, 0.03, 0), V(0.13, 0.05, 0), V(0.12, 0.13, 0), V(0.17, 0.15, 0)], 0.007, m, 0.03); pipe([V(-0.055, 0.12, 0), V(-0.13, 0.13, 0), V(-0.12, 0.03, 0)], 0.009, mat.black, 0.03); });
}
export function dripper(x, y, z) {
  at(x, y, z, 0, () => {
    soft(0.16, 0.022, 0.16, 0.005, mat.ply, 0, 0.011, 0); box(0.1, 0.004, 0.02, mat.glossBlack, 0, 0.024, 0.066);
    lathe([[0, 0], [0.05, 0], [0.066, 0.02], [0.062, 0.06], [0.036, 0.1], [0.04, 0.12], [0.037, 0.12], [0.033, 0.1], [0.059, 0.06], [0.063, 0.02], [0, 0.004]], mat.acryl, 0, 0.022, 0, 36); lathe([[0, 0.004], [0.05, 0.004], [0.061, 0.02], [0.06, 0.038], [0, 0.038]], mat.coffee, 0, 0.022, 0, 30); cyl(0.042, 0.042, 0.03, mat.black, 0, 0.127, 0, 26, true);
    lathe([[0.012, 0], [0.024, 0.012], [0.062, 0.085], [0.06, 0.085], [0.021, 0.014]], mat.acryl, 0, 0.142, 0, 36); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; rod(V(Math.cos(a) * 0.024, 0.156, Math.sin(a) * 0.024), V(Math.cos(a + 0.5) * 0.06, 0.225, Math.sin(a + 0.5) * 0.06), 0.0013, mat.ceramic, 4); } cyl(0.05, 0.05, 0.006, mat.black, 0, 0.143, 0, 28);
  });
}
export function brewer(x, y, z) { at(x, y, z, Math.PI / 2, () => { box(0.34, 0.16, 0.3, mat.white, 0, 0.42, 0); box(0.34, 0.5, 0.08, mat.white, 0, 0.25, -0.11); box(0.34, 0.03, 0.3, mat.white, 0, 0.015, 0); box(0.2, 0.05, 0.004, mat.black, 0, 0.43, 0.152); for (let i = 0; i < 4; i++) cyl(0.012, 0.012, 0.01, mat.mirrorLed, -0.07 + i * 0.047, 0.43, 0.155, 8); dripper(0, 0.03, 0.03); }); }
export function register(x, y, z, ry) { at(x, y, z, ry, () => { box(0.2, 0.02, 0.18, mat.black, 0, 0.01, 0); box(0.04, 0.16, 0.03, mat.black, 0, 0.1, -0.03); box(0.38, 0.26, 0.02, mat.black, 0, 0.29, 0, -0.25); box(0.35, 0.23, 0.002, mat.glassDark, 0, 0.291, 0.012, -0.25); }); }

/* Beyaz matcha hazırlama seti */
export function matchaSet(x, y, z) {
  at(x, y, z, 0, () => {
    soft(0.92, 0.018, 0.36, 0.009, mat.white, 0, 0.009, 0); soft(0.88, 0.006, 0.32, 0.003, mat.ceramic, 0, 0.019, 0);
    const Y = 0.021, C = mat.ceramic;
    // chawan ve içindeki matcha
    lathe([[0, 0], [0.032, 0], [0.032, 0.008], [0.05, 0.016], [0.063, 0.038], [0.066, 0.074], [0.063, 0.075], [0.06, 0.04], [0.046, 0.02], [0, 0.017]], C, -0.02, Y, 0.04, 48);
    cyl(0.0605, 0.0605, 0.003, mat.matcha, -0.02, Y + 0.05, 0.04, 40);
    // çırpıcı, beyaz ayağında
    lathe([[0, 0], [0.034, 0], [0.03, 0.006], [0.018, 0.02], [0.02, 0.044], [0.026, 0.06], [0.022, 0.06], [0, 0.045]], C, 0.15, Y, 0.05, 32);
    at(0.15, Y + 0.04, 0.05, 0, () => { for (let i = 0; i < 56; i++) { const a = i / 56 * 6.283, r = i % 2 ? 0.027 : 0.017; pipe([V(Math.cos(a) * 0.012, 0.062, Math.sin(a) * 0.012), V(Math.cos(a) * r, 0.03, Math.sin(a) * r), V(Math.cos(a) * r * 0.8, 0.004, Math.sin(a) * r * 0.8)], 0.0009, mat.bambooWood, 0.02, 4); } cyl(0.012, 0.013, 0.045, mat.bambooWood, 0, 0.083, 0, 18); });
    // sürahi
    lathe([[0, 0], [0.042, 0], [0.05, 0.02], [0.05, 0.06], [0.038, 0.095], [0.04, 0.115], [0.037, 0.115], [0.034, 0.095], [0.045, 0.06], [0, 0.01]], C, -0.19, Y, -0.03, 40);
    pipe([V(-0.236, Y + 0.1, -0.03), V(-0.285, Y + 0.095, -0.03), V(-0.28, Y + 0.035, -0.03), V(-0.24, Y + 0.03, -0.03)], 0.006, C, 0.025, 10);
    // çay kutusu, elek, kepçe
    cyl(0.04, 0.04, 0.085, C, -0.35, Y + 0.0425, 0.02, 40); cyl(0.0415, 0.0415, 0.026, C, -0.35, Y + 0.098, 0.02, 40); cyl(0.0407, 0.0407, 0.003, mat.steel, -0.35, Y + 0.0845, 0.02, 40);
    lathe([[0.04, 0.03], [0.044, 0.03], [0.044, 0.004], [0.034, -0.004], [0, -0.012]], C, 0.27, Y + 0.036, -0.02, 36); cyl(0.036, 0.036, 0.012, mat.matchaDark, 0.27, Y + 0.044, -0.02, 28); rod(V(0.312, Y + 0.058, -0.02), V(0.4, Y + 0.05, -0.02), 0.005, C, 10); cyl(0.034, 0.03, 0.03, C, 0.27, Y + 0.012, -0.02, 32, true);
    box(0.05, 0.012, 0.02, C, 0.05, Y + 0.006, 0.135); pipe([V(-0.06, Y + 0.012, 0.135), V(0.07, Y + 0.016, 0.135), V(0.095, Y + 0.026, 0.135)], 0.003, mat.bambooWood, 0.03, 8);
    // iki küçük bardak
    for (const [a, b, f] of [[0.38, 0.09, 1], [0.29, 0.11, 0]]) { lathe([[0, 0], [0.026, 0], [0.033, 0.03], [0.035, 0.062], [0.032, 0.062], [0.03, 0.03], [0, 0.006]], C, a, Y, b, 32); if (f) cyl(0.031, 0.031, 0.003, mat.matcha, a, Y + 0.046, b, 28); }
  });
}
/* Metal peçetelik */
export function napkins(x, y, z, ry) {
  at(x, y, z, ry, () => {
    soft(0.17, 0.012, 0.1, 0.005, mat.steel, 0, 0.006, 0);
    for (const s of [-1, 1]) { soft(0.16, 0.1, 0.004, 0.002, mat.steel, 0, 0.06, s * 0.042); }
    for (let i = 0; i < 20; i++) box(0.15, 0.142 + rr(-0.003, 0.003), 0.0026, mat.napkin, rr(-0.002, 0.002), 0.083, -0.036 + i * 0.0038, 0, 0, rr(-0.012, 0.012));
  });
}

/* ---- Bitkiler ---- */
export function pot(r, h, m = mat.terra) { cyl(r, r * 0.82, h, m, 0, h / 2, 0, 28); cyl(r * 0.9, r * 0.9, 0.01, mat.soil, 0, h + 0.001, 0, 24); }
export function araucaria(x, z, H = 3.7) {
  at(x, 0, z, 0.3, () => {
    pot(0.32, 0.5, mat.beige2); rod(V(0, 0.45, 0), V(0.03, H, 0.02), 0.026, mat.trunk);
    for (let l = 0; l < 10; l++) {
      const t = l / 9, y = 0.85 + (H - 1) * t, L = 1.5 * (1 - t) ** 0.8 + 0.3, n = l > 7 ? 5 : 9;
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + l * 0.7 + rr(-0.12, 0.12); blade(mat.frond, L * rr(0.88, 1.08), L * 0.55, 0.42 + t * 0.45, 1.15 - t * 0.5, 0, y + rr(-0.05, 0.05), 0, a, rr(-0.18, 0.18)); }
    }
    blade(mat.frond, 0.4, 0.2, 1.5, 0.1, 0, H - 0.15, 0, 0);
    solid(0.62, 0.62); shade(1.1, 1.1, 0.5, 0.5);
  });
}
export function areca(x, y, z, H = 1.7, n = 22, o = {}) {
  at(x, y, z, rr(0, 6), () => {
    if (!o.bare) { pot(o.r || 0.24, 0.42, o.pot || mat.terra); solid(0.46, 0.46); shade(0.6, 0.6, 0.45, 0.3); }
    const y0 = o.bare ? 0 : 0.4;
    for (let i = 0; i < n; i++) { const a = rr(0, 6.28), L = H * rr(0.6, 1); blade(mat.palm, L, L * 0.34, rr(0.95, 1.42), rr(0.5, 1.15), Math.cos(a) * 0.05, y0, Math.sin(a) * 0.05, a, rr(-0.2, 0.2)); }
  });
}
export function ficus(x, z, H = 2.2) {
  at(x, 0, z, rr(0, 6), () => {
    pot(0.22, 0.38, mat.beige2);
    for (let i = 0; i < 4; i++) rod(V(rr(-0.05, 0.05), 0.35, rr(-0.05, 0.05)), V(rr(-0.25, 0.25), H * 0.85, rr(-0.25, 0.25)), 0.011, mat.trunk, 5);
    for (let i = 0; i < 120; i++) { const t = rnd(), y = 0.7 + (H - 0.7) * t, r = 0.4 * Math.sin(Math.min(1, t * 1.2 + 0.25) * 2.6) + 0.08, a = rr(0, 6.28); tuft(mat.broad, rr(0.22, 0.36), Math.cos(a) * r * rr(0.4, 1), y, Math.sin(a) * r * rr(0.4, 1)); }
    solid(0.42, 0.42); shade(0.65, 0.65, 0.42, 0.35);
  });
}
/* salon tipi klima: yerden yükselen dar gövde, üstte üfleme ağzı, altta emiş ızgarası */
const kgri = Object.assign(new THREE.MeshStandardMaterial({ color: '#3b3e42', roughness: 0.42, metalness: 0.25 }), { userData: {} });
export function klima(x, y, z, ry) {                                       // salon tipi, koyu gri: 0.68 en, 2.2 boy
  at(x, y, z, ry, () => {
    const b = kgri, on = 0.202; box(0.68, 0.06, 0.44, mat.frame, 0, 0.03, 0); soft(0.68, 2.14, 0.40, 0.032, b, 0, 1.13, 0);
    box(0.55, 0.38, 0.012, mat.glossBlack, 0, 1.91, on); for (let i = 0; i < 8; i++) box(0.53, 0.007, 0.040, b, 0, 1.75 + i * 0.045, on + 0.012, 0.55); for (const a of [-0.17, 0, 0.17]) box(0.006, 0.35, 0.02, mat.steel, a, 1.91, on + 0.006);
    box(0.64, 0.004, 0.004, mat.black, 0, 1.66, on); box(0.64, 0.004, 0.004, mat.black, 0, 0.78, on); box(0.26, 0.105, 0.006, mat.glossBlack, 0, 1.52, on); box(0.014, 0.014, 0.003, mat.led, 0.10, 1.52, on + 0.004); for (let i = 0; i < 3; i++) box(0.017, 0.005, 0.003, mat.white, -0.09 + i * 0.036, 1.52, on + 0.004);
    for (let i = 0; i < 17; i++) box(0.56, 0.011, 0.015, i % 2 ? b : mat.steel, 0, 0.17 + i * 0.034, on + 0.002, 0.4); box(0.57, 0.60, 0.006, mat.black, 0, 0.445, on - 0.002);
    for (const s of [-1, 1]) box(0.013, 1.98, 0.013, mat.steel, s * 0.318, 1.15, on - 0.004);
    solid(0.70, 0.46); shade(0.86, 0.6, 0.45, 0.3);
  });
}
export function bamboo(x, y, z, H, spread, n) {
  at(x, y, z, 0, () => {
    for (let i = 0; i < n; i++) {
      const bx = rr(-spread, spread), bz = rr(-spread, spread), h = H * rr(0.7, 1), lx = rr(-0.35, 0.35), lz = rr(-0.35, 0.35);
      rod(V(bx, 0, bz), V(bx + lx, h, bz + lz), 0.012, mat.bambooStalk, 5);
      for (let k = 0; k < 11; k++) { const t = rr(0.18, 1.02); tuft(mat.bamboo, rr(0.45, 0.8), bx + lx * t + rr(-0.3, 0.3), h * t, bz + lz * t + rr(-0.3, 0.3)); }
    }
  });
}
export function hedge(x0, x1, y, z0, z1, h) {
  const w = x1 - x0, d = z1 - z0;
  box(w * 0.9, h * 0.92, d * 0.96, mat.hedgeCore, (x0 + x1) / 2, y + h * 0.46, (z0 + z1) / 2);
  for (let i = 0; i < (w + d) * h * 34 + w * d * 26; i++) {
    const top = rnd() < w * d / (w * d + 2 * (w + d) * h), side = rnd() < d / (w + d);
    const px = top || !side ? rr(x0, x1) : (rnd() < 0.5 ? x0 : x1), pz = top || side ? rr(z0, z1) : (rnd() < 0.5 ? z0 : z1);
    tuft(mat.box, rr(0.24, 0.38), px, y + (top ? h : rr(0.08, h)), pz);
  }
}
export function planeTree(x, y, z, H, o = {}) {
  const N = o.n || 620, [tk, hs] = govdeSec(x, z), R0 = (0.105 + 0.013 * H) * (0.82 + 0.42 * hs), fz = hs * 40, eg = 0.10 + 0.22 * hs;
  at(x, y, z, 0, () => {
    govde([V(0, -0.06, 0), V(eg * Math.cos(fz) * 0.6, H * 0.18, eg * 0.4 * Math.sin(fz)), V(0.08 + 0.05 * Math.sin(fz * 2), H * 0.36, 0.05 * Math.cos(fz)), V(0, H * 0.68, 0)], R0, R0 * 0.30, tk, { kok: 0.75, n: 13, s: 13, faz: fz });
    const ends = [];
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = rr(1, 2.6), e = V(Math.cos(a) * r, H * rr(0.55, 1), Math.sin(a) * r); const y0 = H * rr(0.32, 0.6), yk = 0.10 * Math.sin(fz + i * 2.1); govde([V(0.06, y0 - 0.08, 0), V(e.x * 0.34 + yk, y0 + (e.y - y0) * 0.24, e.z * 0.34 - yk), V(e.x * 0.70 - yk * 0.6, y0 + (e.y - y0) * 0.62, e.z * 0.70 + yk * 0.6), e], R0 * (0.40 - 0.10 * (y0 / H)), 0.014, tk, { n: 5, s: 6, faz: fz + i }); ends.push(e); }
    const k = Math.sqrt(620 / N) ** 0.85;
    for (let i = 0; i < N; i++) { const e = ends[i % ends.length]; tuft(i % 20 < 20 * (o.sari || 0) ? mat.guz : mat.broad, rr(0.5, 0.95) * k, e.x + rr(-1, 1), e.y + rr(-0.8, 0.8), e.z + rr(-1, 1)); }
  });
}
export function papyrus(H, n = 38, spread = 0.2) {               // yerel: saksının içinden
  for (let i = 0; i < n; i++) {
    const a = rr(0, 6.28), r = rr(0, spread), h = H * rr(0.55, 1), lean = rr(0.1, 0.42), b = V(Math.cos(a) * r, 0, Math.sin(a) * r), t = V(b.x + Math.cos(a) * lean * h * 0.6, h, b.z + Math.sin(a) * lean * h * 0.6);
    rod(b, t, 0.0045, mat.bambooStalk, 5);
    for (const [tx, tz] of [[rr(-0.35, 0.35), rr(-0.35, 0.35)], [rr(0.4, 0.8), rr(-0.4, 0.4)]]) { const g = new THREE.PlaneGeometry(1, 1), s = rr(0.42, 0.62), N = g.attributes.normal; g.scale(s, s, 1); g.rotateX(-H2 + tx); g.rotateZ(tz); g.rotateY(rr(0, 6.28)); for (let k = 0; k < 4; k++) N.setXYZ(k, 0.2, 1, 0.1); add(g, mat.whorl, t.x, t.y, t.z); }
  }
}
export function grille(w, d, y, m = mat.rust) {                   // ızgara yüzey (basamak, bank)
  for (let i = 0, n = Math.round(w / 0.042); i <= n; i++) box(0.009, 0.034, d, m, -w / 2 + i * w / n, y, 0);
  for (const s of [-1, 0, 1]) box(w, 0.036, 0.012, m, 0, y, s * (d / 2 - 0.006)); for (const s of [-1, 1]) box(0.014, 0.036, d, m, s * w / 2, y, 0);
}
export function bench(len) { grille(len, 0.46, 0.45); for (const s of [-1, 1]) for (const d of [-0.17, 0.17]) box(0.06, 0.43, 0.06, mat.rust, s * (len / 2 - 0.22), 0.215, d); box(len - 0.3, 0.05, 0.05, mat.rust, 0, 0.405, 0); solid(len, 0.46); }
export function lowTable() { cyl(0.27, 0.27, 0.024, mat.terrazzoW, 0, 0.62, 0, 40); cyl(0.272, 0.272, 0.01, mat.plyEdge, 0, 0.614, 0, 40, true); cyl(0.036, 0.036, 0.6, mat.terra, 0, 0.31, 0, 18); cyl(0.2, 0.215, 0.022, mat.terra, 0, 0.011, 0, 36); lathe([[0, 0.004], [0.036, 0.004], [0.04, 0.03], [0.045, 0.03], [0.046, 0], [0, 0]], mat.glossBlack, 0.06, 0.632, 0.04, 28); solid(0.42, 0.42); }
export function umbrella(w, H, hello) {                           // kare, orta direkli büyük şemsiye
  const top = H, low = H - 0.55, h = w / 2, C = [[-h, -h], [h, -h], [h, h], [-h, h]];
  /* gergin kumaş: kaburgalar arasında hafif çökük, etek ucu dalgalı */
  const N = 7, bez = (U, V2, W, cok) => { const pos = [], idx = [], id = (i, j) => i * (i + 1) / 2 + j; for (let i = 0; i <= N; i++) for (let j = 0; j <= i; j++) { const r = i / N, s = i ? j / i : 0, w = [1 - r, r * (1 - s), r * s]; pos.push(...[0, 1, 2].map(k => U[k] * w[0] + V2[k] * w[1] + W[k] * w[2] - (k === 1 ? cok * 4 * s * (1 - s) * r * (1.25 - 0.5 * r) : 0))); } for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) { idx.push(id(i, j), id(i + 1, j), id(i + 1, j + 1)); if (j < i) idx.push(id(i, j), id(i + 1, j + 1), id(i, j + 1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); fine(0.45, () => add(g, mat.umbrella)); };
  for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; bez([0, top, 0], [m[0], low + 0.03, m[1]], [a[0], low, a[1]], 0.038); bez([0, top, 0], [b[0], low, b[1]], [m[0], low + 0.03, m[1]], 0.038);
    { const K = 28, pos = [], idx = [], ex = Math.sign(m[0]), ez = Math.sign(m[1]); for (let j = 0; j <= K; j++) { const s = j / K, x = a[0] + (b[0] - a[0]) * s, z = a[1] + (b[1] - a[1]) * s, kn = Math.sin(s * Math.PI), y = low + 0.03 * (1 - Math.abs(2 * s - 1)), dl = (Math.sin(s * 40 + i) * 0.006 + Math.sin(s * 23) * 0.007) * kn; for (let k = 0; k < 4; k++) pos.push(x + ex * dl * k / 3, y - 0.2 * k / 3 - (k === 3 ? Math.abs(Math.sin(s * Math.PI * 8)) * 0.006 : 0), z + ez * dl * k / 3); if (j < K) for (let k = 0; k < 3; k++) { const q = j * 4 + k; idx.push(q, q + 4, q + 5, q, q + 5, q + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); fine(0.45, () => add(g, mat.umbrella)); }
    for (const q of [a, m]) { rod(V(0, top - 0.04, 0), V(q[0], low - 0.02, q[1]), 0.012, mat.steel, 8); rod(V(0, low - 0.18, 0), V(q[0] * 0.5, top - 0.3, q[1] * 0.5), 0.009, mat.steel, 8); }
    rod(V(a[0] * 0.2, top - 0.2, a[1] * 0.2), V(a[0] * 0.52, top - 0.38, a[1] * 0.52), 0.012, mat.led, 10); }
  box(0.075, top, 0.075, mat.steel, 0, top / 2, 0); soft(0.82, 0.1, 0.82, 0.02, mat.steel, 0, 0.06, 0); box(0.13, 0.2, 0.13, mat.steel, 0, 0.2, 0); solid(0.8, 0.8);
  if (hello) plane(0.5, 0.17, hello, 0, low - 0.085, h + 0.018);
}
/* Yaşanmışlık: buruşuk peçete, prizler, dizüstü, tepsi */
export function crumple(x, y, z, s = 0.035) { const g = new THREE.IcosahedronGeometry(s, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 0.72 + 0.3 * Math.sin(v.x * 190 + z * 9) * Math.sin(v.y * 230 + x * 7) + 0.18 * Math.sin(v.z * 310); p.setXYZ(i, v.x * k, Math.max(-s * 0.5, v.y * k * 0.7), v.z * k); } g.computeVertexNormals(); add(g, mat.napkin, x, y + s * 0.5, z, 0, x * 9); }
export function socket(x, y, z, ry) { at(x, y, z, ry, () => { soft(0.085, 0.085, 0.012, 0.004, mat.white, 0, 0, 0.004); add(new THREE.CylinderGeometry(0.024, 0.024, 0.006, 24).rotateX(H2), mat.ceramic, 0, 0, 0.0105); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.0032, 0.0032, 0.004, 8).rotateX(H2), mat.black, s * 0.0095, 0, 0.0128); }); }
export function laptop(x, y, z, ry) { at(x, y, z, ry, () => { soft(0.31, 0.012, 0.215, 0.005, mat.steel, 0, 0.007, 0); box(0.26, 0.002, 0.1, mat.black, 0, 0.0135, -0.03); box(0.1, 0.0015, 0.06, mat.tube, 0, 0.0133, 0.065); at(0, 0.012, -0.107, 0, () => { soft(0.31, 0.2, 0.006, 0.003, mat.steel, 0, 0.098, -0.026, -0.27); box(0.292, 0.182, 0.002, mat.glassDark, 0, 0.099, -0.0215, -0.27); }); }); }
export { plane };
const BANT = T.BANT;

/* İçi karton bardak dolu, kehribar ışıklı cam kutu; yüzlerinde hello yazısı. Taban y=0, ön yüz +z.
   Yerleşim kendi tohumunu kullanır, gerideki rastgele sırayı kaydırmaz. */
export function cupBox(w, h, d, hello) {
  const a = w / 2, c = d / 2, k = 0.0275, f = 0.055, y0 = f, y1 = h - f;
  for (const x of [-a + k, a - k]) for (const z of [-c + k, c - k]) box(f, h, f, mat.rust, x, h / 2, z);
  for (const y of [k, h - k]) { for (const z of [-c + k, c - k]) box(w - 2 * f, f, f, mat.rust, 0, y, z); for (const x of [-a + k, a - k]) box(f, f, d - 2 * f, mat.rust, x, y, 0); }
  box(w - 0.02, 0.012, d - 0.02, mat.rust, 0, h - 0.008, 0); box(w - 0.02, 0.012, d - 0.02, mat.rust, 0, 0.012, 0);
  box(w - 0.26, y1 - y0, d - 0.26, mat.arka, 0, h / 2, 0);
  // bardak: yan yüz + dip; bazılarında kapak. uv'ler gece ışığı dokusuna göre
  const uvK = (g, fn) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, ...fn(u.getX(i), u.getY(i))); return g; };
  const daire = (x, y) => [0.75 + (x - 0.5) * 0.46, y];
  const yan = uvK(new THREE.CylinderGeometry(0.061, 0.044, 0.142, 18, 3, true), (a, b) => [0.02 + a * 0.46, b]), dip = uvK(new THREE.CircleGeometry(0.044, 18).rotateX(H2).translate(0, -0.07, 0), daire), kapak = uvK(new THREE.CylinderGeometry(0.058, 0.064, 0.016, 18).translate(0, 0.075, 0), daire), agiz = uvK(new THREE.TorusGeometry(0.061, 0.0032, 5, 18).rotateX(H2).translate(0, 0.071, 0), () => [0.75, 0.97]);
  const open = mergeGeometries([yan, dip, agiz].map(g => g.toNonIndexed())), shut = mergeGeometries([yan, dip, kapak].map(g => g.toNonIndexed()));
  const face = (W, D0, ry, x, z) => at(x, 0, z, ry, () => {
    const nx = Math.round(W / 0.122), ny = Math.round((y1 - y0) / 0.116);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const px = (i + 0.5 + (j % 2 ? 0.2 : -0.2)) * W / nx - W / 2, py = y0 + 0.04 + (j + 0.5) * (y1 - y0 - 0.06) / ny, e = W / 2 - 0.07, uc = rnd() < 0.27;
      const Q = new THREE.Matrix4().makeRotationZ(rr(-3.14, 3.14)).multiply(new THREE.Matrix4().makeRotationX(uc ? rr(1.15, 1.8) * (rnd() < 0.5 ? -1 : 1) : rr(-0.4, 0.4))).multiply(new THREE.Matrix4().makeRotationY(rr(-3.14, 3.14)));
      add((rnd() < 0.45 ? shut : open).clone().applyMatrix4(Q), mat.bardak, Math.max(-e, Math.min(e, px + rr(-0.025, 0.025))), py + rr(-0.02, 0.02), D0 + rr(-0.035, 0.01));
    }
    // bardakların arasından geçen sarı ışık bandı: T.isikBandi ile aynı yollar
    if (W > 0.6) for (const y of BANT) { const n = 5, q = i => { const s = i / n, u = 1 - s; return V((u * u * y[0][0] + 2 * u * s * y[1][0] + s * s * y[2][0] - 0.5) * W, y1 - (u * u * y[0][1] + 2 * u * s * y[1][1] + s * s * y[2][1]) * (y1 - y0), D0 + 0.012); }; for (let i = 0; i < n; i++) rod(q(i), q(i + 1), 0.0075, mat.neonY, 6); }
  });
  face(w - 0.1, 0, 0, 0, c - 0.094); face(w - 0.1, 0, Math.PI, 0, -c + 0.094); face(d - 0.1, 0, H2, a - 0.094, 0); face(d - 0.1, 0, -H2, -a + 0.094, 0);
  for (const s of [-1, 1]) { box(w - 0.1, y1 - y0, 0.006, mat.acryl, 0, h / 2, s * (c - 0.012)); box(0.006, y1 - y0, d - 0.1, mat.acryl, s * (a - 0.012), h / 2, 0); }
  for (const [x, z, ry, W] of [[-0.03, c - 0.006, 0, 0.86], [0.03, -c + 0.006, Math.PI, 0.86], [a - 0.006, 0, H2, d * 0.74], [-a + 0.006, 0, -H2, d * 0.74]]) plane(W, W / 2, hello, x, h * 0.525, z, 0, ry);
}

/* Süsün ayağı: taban plakalı tek kutu profil. Kutunun altındaki gizli şerit duvarın başlığını aydınlatır */
export function ironPost(h) {
  box(0.26, 0.012, 0.22, mat.rust, 0, 0.006, 0); box(0.145, h, 0.1, mat.rust, 0, h / 2, 0);
  for (const s of [-1, 1]) { box(0.012, h, 0.112, mat.rust, s * 0.0725, h / 2, 0); for (const z of [-0.085, 0.085]) cyl(0.009, 0.009, 0.01, mat.steel, s * 0.105, 0.016, z, 8); }
  for (const s of [-1, 1]) box(0.36, 0.01, 0.014, mat.strip, 0, h - 0.006, s * 0.11);
}

export const yaprak = (x, y, z, s) => tuft(mat.broad, s, x, y, z);
export const igne = (m, s, x, y, z) => tuft(m, s, x, y, z);
export const tutam = (x, y, z) => tuft(mat.box, rr(0.26, 0.4), x, y, z);

/* Peçeteliklerin yanındaki siyah organizer: pipetler, stick şekerler, tahta karıştırıcılar, küçük poşetler */
export function organizer(x, y, z, ry) {
  at(x, y, z, ry, () => {
    const W = 0.3, D = 0.15, H = 0.105, B = mat.glossBlack, bol = [-W / 2, -0.062, 0.03, 0.09, W / 2];
    soft(W, 0.008, D, 0.003, B, 0, 0.004, 0); for (const s of [-1, 1]) { soft(W, H, 0.005, 0.002, B, 0, H / 2, s * (D / 2 - 0.0025)); soft(0.005, H, D, 0.002, B, s * (W / 2 - 0.0025), H / 2, 0); } for (const q of bol.slice(1, 4)) box(0.004, H - 0.01, D - 0.008, B, q, H / 2, 0);
    const goz = (i, m) => rr(bol[i] + m, bol[i + 1] - m), kl = () => rr(-D / 2 + 0.018, D / 2 - 0.018);
    for (let i = 0; i < 24; i++) { const a = goz(0, 0.012), b = kl(), u = rr(-0.022, 0.022), w = rr(-0.022, 0.022), m = [mat.white, mat.white, mat.leatherRed, mat.black][i % 4]; rod(V(a, 0.01, b), V(Math.max(-W / 2 + 0.006, a + u), 0.205 + rr(-0.006, 0.006), b + w), 0.003, m, 7); }
    for (let i = 0; i < 15; i++) soft(0.012, 0.118, 0.0052, 0.002, i % 3 ? mat.white : mat.beige2, bol[1] + 0.014 + (i % 5) * 0.0155, 0.068 + rr(-0.004, 0.006), -0.046 + (i / 5 | 0) * 0.046 + rr(-0.004, 0.004), rr(-0.12, 0.12), rr(-0.3, 0.3), rr(-0.07, 0.07));
    for (let i = 0; i < 16; i++) box(0.0055, 0.142, 0.0014, mat.ply, goz(2, 0.009), 0.078 + rr(-0.003, 0.004), kl(), rr(-0.09, 0.09), rr(-0.8, 0.8), rr(-0.06, 0.06));
    for (let i = 0; i < 12; i++) box(0.046, 0.062, 0.0032, i % 4 === 3 ? mat.leatherRed : i % 2 ? mat.beige2 : mat.white, (bol[3] + bol[4]) / 2, 0.078 + rr(-0.003, 0.005), -0.056 + i * 0.0102, rr(-0.16, -0.02), rr(-0.05, 0.05), 0);
    shade(W, D, 0.5, 0.05);
  });
}

/* Basamağın iki yanındaki çakıllı çiçeklik: yelpaze palmiye, basık çalılar, aralarında yerden vuran sıcak spotlar */
function yelpaze(x, y, z, h, n) {
  at(x, y, z, 0, () => {
    pipe([V(0, -0.05, 0), V(0.03, h * 0.5, 0.01), V(0.01, h, 0)], 0.065, mat.kabuk, 0.1, 9);
    for (let i = 0; i < 46; i++) { const a = i * 2.4, t = i / 46, b = V(Math.cos(a) * 0.06, h * t, Math.sin(a) * 0.06); rod(b, V(b.x * 2.1, b.y + 0.09, b.z * 2.1), 0.012, mat.kabuk, 5); }
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, e = 1.35 - 1.15 * (i / n) + rr(-0.1, 0.1), L = rr(0.42, 0.62), d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), u = V(-Math.sin(a), 0, Math.cos(a)), o = V(0.01, h, 0), c = o.clone().addScaledVector(d, L); rod(o, c, 0.006, mat.bambooStalk, 5);
      const nr = new THREE.Vector3().crossVectors(u, d).normalize(), P = [], N = [], R = rr(0.36, 0.48), m = 21; if (nr.y < 0) nr.negate();
      for (let k = 0; k < m; k++) { const q = (k / (m - 1) - 0.5) * 4.3, w = 0.5 * 4.3 / m, r = R * (1 - 0.16 * Math.abs(q) / 2), yon = (f, s) => c.clone().addScaledVector(d, Math.cos(f) * s).addScaledVector(u, Math.sin(f) * s), uc = yon(q, r); uc.y -= 0.09 * r / R + 0.03 * Math.abs(q); const A = yon(q - w, r * 0.55), B = yon(q + w, r * 0.55), M = yon(q, r * 0.58).addScaledVector(nr, -0.012); for (const T of [[c, A, M], [c, M, B], [A, uc, M], [M, uc, B]]) for (const v of T) { P.push(v.x, v.y, v.z); N.push(nr.x, nr.y, nr.z); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); add(g, mat.yelpaze);
    }
  });
}
function cali(x, y, z, w, h, d) {
  add(new THREE.SphereGeometry(0.5, 14, 9).scale(w * 0.86, h * 1.5, d * 0.86), mat.hedgeCore, x, y + h * 0.1, z);
  for (let i = 0, n = Math.round((w * d + (w + d) * h) * 150); i < n; i++) { const a = rr(0, 6.28), t = Math.sqrt(rnd()), k = Math.sqrt(1 - t * t * 0.96); tuft(mat.box, rr(0.15, 0.25), x + Math.cos(a) * t * w / 2, y + h * k * rr(0.8, 1.06) + 0.02, z + Math.sin(a) * t * d / 2); }
}
export function yatak(s, y) {
  const spot = (x, z) => { cyl(0.045, 0.045, 0.09, mat.black, x, y + 0.03, z, 14); add(new THREE.CircleGeometry(0.036, 16).rotateX(-H2 + 0.25), mat.warm, x, y + 0.078, z); };
  if (s < 0) { yelpaze(-3.95, y, 19.98, 0.62, 15); cali(-2.72, y, 20.02, 1.35, 0.52, 1.0); cali(-3.35, y, 20.42, 0.6, 0.3, 0.46); spot(-3.55, 19.72); spot(-3.6, 20.5); spot(-2.12, 20.52); }
  else { cali(3.3, y, 20.0, 1.5, 0.46, 0.95); cali(4.45, y, 19.95, 0.8, 0.62, 0.9); spot(2.5, 20.45); spot(3.95, 20.45); spot(3.98, 19.6); }
}
