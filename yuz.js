// Yüz ve saç ayrıntısı: yüzün çukur gölgesi, sakal gölgesi, allık; tel tel kaş, kirpik ve saç.
// Hepsi yüklenen baş ağından, duruş pozunda bir kez çıkarılır. Kendi rastgelesini kullanır, ışık hesabına dokunmaz.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), kis = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let tohum = 1; const R = () => (tohum = tohum * 16807 % 2147483647) / 2147483647, L8 = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

/* tip başına: goz = iris rengi (doğrusal), kas = [renk, en, kavis, sıklık], sakal, akış: saçın ışıdığı nokta (baş merkezine göre) + sabit yön, tel = [adet, boy, dağınıklık] */
export const YUZ = {
  genc:  { goz: [0.15, 0.115, 0.045], kas: [[0.052, 0.035, 0.025], 0.0112, 0.0006, 620, -0.0014, 0.0003], kirpik: 0.0055, sakal: 0.62, akis: [[0, 0.02, 0.16], [0, -0.35, -0.9]], tel: [2900, 0.045, 0.34, 0.013, 3400] },
  yasli: { goz: [0.11, 0.16, 0.20], kas: [[0.24, 0.225, 0.21], 0.0090, 0.0012, 420, -0.0008, 0.0003], kirpik: 0.0045, sakal: 0.34, akis: [[0.01, 0.13, -0.03], [0, -0.25, 0.1]], tel: [4200, 0.036, 0.7, 0] },
  kadin: { goz: [0.16, 0.12, 0.04], kas: [[0.050, 0.024, 0.012], 0.0062, 0.0030, 420, -0.0006, 0.0003], kirpik: 0.0085, sakal: 0, akis: [[0, 0.16, 0.01], [0, -1.1, -0.15]], tel: [4200, 0.15, 0.34, 0] },
  palto: { goz: [0.085, 0.043, 0.018], kas: [[0.020, 0.012, 0.009], 0.0064, 0.0028, 420, -0.0006, 0.0003], kirpik: 0.0085, sakal: 0, akis: [[0.035, 0.15, -0.02], [-0.1, -0.6, 0]], tel: [4200, 0.10, 0.28, 0] },
  kiz:   { goz: [0.060, 0.032, 0.015], kas: [[0.016, 0.009, 0.006], 0.0070, 0.0030, 420], kirpik: 0.0100, sakal: 0, ruj: 0.85, akis: [[0, 0.16, 0.01], [0, -1.1, -0.15]], tel: [4600, 0.14, 0.2, 0] },
  esmer: { goz: [0.075, 0.038, 0.016], kas: [[0.010, 0.007, 0.006], 0.0090, 0.0020, 380], kirpik: 0.0050, sakal: 0.72 },
};
/* komşu arama */
function izgara(P, r, sec) {
  const H = new Map(), n = P.length / 3, k = v => Math.floor(v / r), a = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512;
  for (let i = 0; i < n; i++) if (!sec || sec(i)) { const q = a(k(P[i * 3]), k(P[i * 3 + 1]), k(P[i * 3 + 2])); H.has(q) ? H.get(q).push(i) : H.set(q, [i]); }
  return (x, y, z, f) => { const X = k(x), Y = k(y), Z = k(z); for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (let s = -1; s < 2; s++) { const l = H.get(a(X + p, Y + q, Z + s)); if (l) for (const j of l) { const d = (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2; if (d < r * r) f(j, d); } } };
}
export const piksel = t => { const c = document.createElement('canvas'), W = c.width = t.image.width, H = c.height = t.image.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(t.image, 0, 0); const D = g.getImageData(0, 0, W, H).data; return (u, v) => { u -= Math.floor(u); v -= Math.floor(v); const i = (Math.min(W - 1, u * W | 0) + Math.min(H - 1, (1 - v) * H | 0) * W) * 4; return [D[i], D[i + 1], D[i + 2], D[i + 3]]; }; };

/* tel şeritleri: her tel birkaç parçalı, yüzeye yatık ince şerit */
function serit() {
  const p = [], n = [], c = [], t = [], sk = [], w = [], ix = [];
  return { p, ekle(yol, nor, renk, en, bagi) { const b = p.length / 3, m = yol.length; for (let i = 0; i < m; i++) { const a = yol[Math.max(0, i - 1)], z = yol[Math.min(m - 1, i + 1)], T = z.clone().sub(a).normalize(), W = T.clone().cross(nor[i]).normalize().multiplyScalar(en * (i === m - 1 ? 0.12 : 1 - 0.45 * i / m) / 2), k = (renk[3] ?? 1) + (1 - (renk[3] ?? 1)) * i / (m - 1); for (const s of [-1, 1]) { p.push(yol[i].x + s * W.x, yol[i].y + s * W.y, yol[i].z + s * W.z); n.push(nor[i].x, nor[i].y, nor[i].z); c.push(renk[0] * k, renk[1] * k, renk[2] * k); t.push(T.x, T.y, T.z); sk.push(...bagi[0]); w.push(...bagi[1]); } if (i) { const q = b + i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1); } } },
    ag() { const g = new THREE.BufferGeometry(), f = (a, s) => new THREE.BufferAttribute(new Float32Array(a), s); g.setAttribute('position', f(p, 3)); g.setAttribute('normal', f(n, 3)); g.setAttribute('color', f(c, 3)); g.setAttribute('akis', f(t, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(sk), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(w), 4, true)); g.setIndex(ix); return g; } };
}
const BAS = [[3, 0, 0, 0], [255, 0, 0, 0]];

export function yuzHazirla(ad, v, doku, kapak) {
  const Y = YUZ[ad]; tohum = 77 + ad.length * 131 + ad.charCodeAt(0); const al = a => v.parca.find(p => p.ad === a), ten = al('ten').g, sac = al('sac')?.g, P = ten.attributes.position.array, N = ten.attributes.normal.array, n = P.length / 3;
  const G = al('goz').g.attributes.position; let cx = 0, k = 0, ylo = 9, yhi = -9, cz = -9; for (let i = 0; i < G.count; i++) if (G.getX(i) > 0) { cx += G.getX(i); k++; ylo = Math.min(ylo, G.getY(i)); yhi = Math.max(yhi, G.getY(i)); cz = Math.max(cz, G.getZ(i)); } cx /= k; const cy = (ylo + yhi) / 2, r = (yhi - ylo) / 2; cz -= r;
  v.gozYeri = new THREE.Vector4(cx, cy, cz, r);
  const yakin = izgara(P, 0.013, i => P[i * 3 + 1] > cy - 0.17), tp = piksel(doku[al('ten').tex]), uv = ten.attributes.uv;
  /* ağız: dudak dokusunun kırmızılığından */
  const kir = new Float32Array(n); let mx = 0, my = 0, mw = 0, on = -9; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3]) < 0.02 && Math.abs(P[i * 3 + 1] - cy) < 0.08) on = Math.max(on, P[i * 3 + 2]);
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (Math.abs(x) > 0.034 || y > cy - 0.045 || y < cy - 0.10 || z < on - 0.055 || N[i * 3 + 2] < 0.1) continue; const c = tp(uv.getX(i), uv.getY(i)); kir[i] = kis(0.36, 0.52, (c[0] - (c[1] + c[2]) / 2) / (c[0] + 1)); my += y * kir[i]; mw += kir[i]; }
  my = mw > 3 ? my / mw : cy - 0.07; if (my > cy - 0.055 || my < cy - 0.09) my = cy - 0.071; v.agiz = my;
  /* üst dudağın aşağı bakan yüzü: iki dudağın arası bunun altında kalır */
  let ara = 0, aw = 0; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3]) < 0.006 && Math.abs(P[i * 3 + 1] - my) < 0.012 && P[i * 3 + 2] > on - 0.04 && N[i * 3 + 1] < -0.6) { ara += P[i * 3 + 1]; aw++; } ara = aw ? ara / aw : my;
  const sakin = sac && izgara(sac.attributes.position.array, 0.02), A = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y < cy - 0.17) continue; let q = 0, w = 0;
    yakin(x, y, z, (j, d) => { const f = 1 - d / 1.69e-4; q += ((P[j * 3] - x) * N[i * 3] + (P[j * 3 + 1] - y) * N[i * 3 + 1] + (P[j * 3 + 2] - z) * N[i * 3 + 2]) * f; w += f; });
    let o = kis(0.0001, 0.0030, w ? q / w : 0) * 0.62; if (sakin) { let m = 1; sakin(x, y, z, (j, d) => m = Math.min(m, Math.sqrt(d) / 0.02)); o = 1 - (1 - o) * (1 - 0.42 * (1 - m) ** 1.5); }
    const u = Math.abs(x), gd = Math.hypot((u - cx) / 1.5, (y - cy) * 1.0); if (z > cz - 0.02) o = 1 - (1 - o) * (1 - 0.26 * kis(0.020, 0.008, gd));   // göz çukuru
    if (u < 0.03 && Math.abs(y - my) < 0.013 && z > on - 0.04) o = Math.max(o, 0.66 * kis(0.2, 0.62, N[i * 3 + 1]) * kis(ara + 0.003, ara, y));   // iki dudağın arası
    A[i * 3] = o;
    const h = cy - my, ust = u < 0.03 ? my + 0.019 : my + 0.004 + (h * 0.95) * kis(0.028, 0.072, u) ** 1.3, on2 = kis(-0.115, -0.075, z - on); A[i * 3 + 1] = Y.sakal * (1 - 0.6 * kis(0.045, 0.066, u)) * kis(ust + 0.004, ust - 0.008, y) * kis(my - 0.085, my - 0.055, y) * on2 * (1 - kir[i]);
    A[i * 3 + 2] = z > cz - 0.05 ? Math.min(1, Math.exp(-(((u - 0.044) / 0.017) ** 2) - ((y - cy + 0.036) / 0.016) ** 2) + 0.7 * Math.exp(-((x / 0.012) ** 2) - ((y - cy + 0.040) / 0.012) ** 2)) : 0; if (Y.ruj && kir[i] > 0.05) A[i * 3 + 2] = -Y.ruj * kir[i];
  }
  ten.setAttribute('yuz', new THREE.BufferAttribute(A, 3));
  /* yüz yüzeyine önden izdüşüm */
  const kyk = Y.kas[5] || 0, onP = izgara(P.map((q, i) => i % 3 === 2 ? 0 : q), 0.007, i => P[i * 3 + 2] > cz - 0.045 && N[i * 3 + 2] > 0.05), koy = (x, y) => { let w = 0, z = 0, ust = -9; const m = V(0, 0, 0); if (kyk) onP(x, y, 0, (j, d) => { if (d < 1.6e-5) ust = Math.max(ust, P[j * 3 + 2]); }); onP(x, y, 0, (j, d) => { if (P[j * 3 + 2] < ust - 0.0035) return; const f = 1 / (d + 1e-7), nz = Math.max(0.3, N[j * 3 + 2]); z += (P[j * 3 + 2] - (N[j * 3] * (x - P[j * 3]) + N[j * 3 + 1] * (y - P[j * 3 + 1])) / nz) * f; m.x += N[j * 3] * f; m.y += N[j * 3 + 1] * f; m.z += N[j * 3 + 2] * f; w += f; }); return w ? [V(x, y, z / w), m.normalize()] : null; };
  const K = serit(), [kr, en, kav, sik, kdy = 0] = Y.kas;
  for (const s of [-1, 1]) for (let i = 0; i < sik; i++) {
    const t = R() ** 0.9, gen = en * (0.55 + 0.45 * kis(0, 0.22, t)) * (1 - 0.72 * kis(0.45, 1, t)), e = (R() + R() * 0.6) / 1.6 - 0.5, x = cx * (0.50 + 1.16 * t), y = cy + r * 0.98 + 0.0008 + kdy * (1 - 0.35 * t) + kav * Math.sin(Math.min(1, t / 1.25) * Math.PI) + (t > 0.66 ? -(t - 0.66) * 0.011 : 0) + e * gen;
    const a = 1.05 - 1.35 * kis(0, 0.75, t) - e * 0.9 + (R() - 0.5) * 0.35, b = (0.0052 + R() * 0.0032) * (1 - 0.25 * t), yol = [], nor = []; for (let j = 0; j < 4; j++) { const f = j / 3, q = koy(s * (x + Math.cos(a - f * 0.35) * b * f), y + Math.sin(a - f * 0.35) * b * f); if (!q) break; yol.push(q[0].addScaledVector(q[1], kyk + 0.0009 + 0.0008 * Math.sin(f * 2.4))); nor.push(q[1]); }
    if (yol.length === 4) { const c = 1.0 + R() * 1.3; K.ekle(yol, nor, kr.map(q => q * c), 0.00034, BAS); }
  }
  v.kasG = K.ag();
  /* kirpik: üst kapağın kenarı boyunca; kapakla birlikte kapanır */
  const Kp = serit(), mor = []; for (const s of [-1, 1]) {
    const kenar = []; for (let b = 0; b < 15; b++) { const x0 = cx + (b / 14 - 0.5) * r * 1.95; let en1 = 9, e = -1; for (let i = 0; i < n; i++) { const x = P[i * 3] * s, y = P[i * 3 + 1] - cy, z = P[i * 3 + 2]; if (Math.abs(x - x0) > r * 0.12 || y < -r * 0.12 || y > r * 0.8 || z < cz + r * 0.3) continue; const d = Math.hypot(x - cx, y, z - cz); if (d > r * 1.32 || d < r * 0.92) continue; if (y < en1) { en1 = y; e = i; } } if (e >= 0) kenar.push(e); }
    for (let i = 0; i + 1 < kenar.length; i++) for (let j = 0; j < 7; j++) { const a = kenar[i], b = kenar[i + 1], f = R(), p = V(P[a * 3], P[a * 3 + 1], P[a * 3 + 2]).lerp(V(P[b * 3], P[b * 3 + 1], P[b * 3 + 2]), f), u = (Math.abs(p.x) - cx) / r, l = Y.kirpik * (0.65 + 0.5 * R()) * (0.75 + 0.3 * kis(-0.8, 0.8, u)), y = V(s * (u * 0.75 + (R() - 0.5) * 0.25), 0.05, 1).normalize(), yol = [], nor = []; for (let q = 0; q < 4; q++) { const g = q / 3; yol.push(p.clone().addScaledVector(y, l * g * (1 - 0.25 * g)).add(V(0, l * (-0.12 * g + 0.75 * g * g), 0.0004))); nor.push(V(0, 0.8, 0.6)); }
      Kp.ekle(yol, nor, [0.006, 0.005, 0.005], Y.sakal ? 0.00026 : 0.00038, BAS); for (let q = 0; q < 8; q++) for (let c = 0; c < 3; c++) mor.push(kapak ? kapak.array[a * 3 + c] * (1 - f) + kapak.array[b * 3 + c] * f - (c === 1 ? (q >> 1) / 3 * l * 0.5 * Math.min(1, Math.abs(kapak.array[a * 3 + 1]) / 0.004) : 0) : 0); }
  }
  v.kirpikG = Kp.p.length ? Kp.ag() : null; v.kirpikM = new THREE.BufferAttribute(new Float32Array(mor), 3);
  if (!sac || !Y.tel) return;
  /* saç */
  const S = sac.attributes.position.array, SN = sac.attributes.normal.array, su = sac.attributes.uv, si = sac.index.array, sb = sac.attributes.skinIndex, sw = sac.attributes.skinWeight, m = S.length / 3, sp = piksel(doku[al('sac').tex]), M = V(0, cy + 0.01, cz - 0.075), [ck, sbt] = Y.akis, C = V(...ck).add(M), D = V(...sbt);
  const alan = (p, nr) => { const f = p.clone().sub(C); const l = f.length(); f.multiplyScalar(1 / (l + 0.02)); f.add(D); f.addScaledVector(nr, -f.dot(nr)); return f.normalize(); };
  const Ak = new Float32Array(m * 3); for (let i = 0; i < m; i++) { const f = alan(V(S[i * 3], S[i * 3 + 1], S[i * 3 + 2]), V(SN[i * 3], SN[i * 3 + 1], SN[i * 3 + 2])); Ak.set([f.x, f.y, f.z], i * 3); } sac.setAttribute('akis', new THREE.BufferAttribute(Ak, 3));
  const ys = izgara(S, 0.018), [adet, boy, dag, geri, siki = 1100] = Y.tel, T = serit(), top = []; let tpl = 0; for (let i = 0; i < si.length; i += 3) { const [a, b, c] = [si[i], si[i + 1], si[i + 2]].map(q => V(S[q * 3], S[q * 3 + 1], S[q * 3 + 2])); tpl += b.sub(a).cross(c.sub(a)).length(); top.push(tpl); }
  /* gerçekten saç olan yerler (dokunun saydam olmayan kısmı) */
  const orn = (h) => { let lo = 0, hi = top.length - 1; while (lo < hi) { const o = (lo + hi) >> 1; top[o] < h ? lo = o + 1 : hi = o; } const I = [si[lo * 3], si[lo * 3 + 1], si[lo * 3 + 2]]; let a = R(), b = R(); if (a + b > 1) { a = 1 - a; b = 1 - b; } return [I, [1 - a - b, a, b]]; }, topla = (I, w, f) => I.reduce((t, q, j) => t + f(q) * w[j], 0), renkAl = (I, w) => sp(topla(I, w, q => su.getX(q)), topla(I, w, q => su.getY(q)));
  const dolu = []; for (let i = 0; i < 26000; i++) { const [I, w] = orn(R() * tpl); if (renkAl(I, w)[3] >= 100) dolu.push(...[0, 1, 2].map(c => topla(I, w, q => S[q * 3 + c]))); } const dz = izgara(dolu, 0.0065), varMi = p => { let v = false; dz(p.x, p.y, p.z, () => v = true); return v; };
  const disari = p => { let w = 0, h = 0; const q = V(0, 0, 0); yakin(p.x, p.y, p.z, (j, d) => { const f = 1 / (d + 2e-6); h += ((p.x - P[j * 3]) * N[j * 3] + (p.y - P[j * 3 + 1]) * N[j * 3 + 1] + (p.z - P[j * 3 + 2]) * N[j * 3 + 2]) * f; q.x += N[j * 3] * f; q.y += N[j * 3 + 1] * f; q.z += N[j * 3 + 2] * f; w += f; }); if (w && h / w < 0.0009) p.addScaledVector(q.normalize(), 0.0009 - h / w); return p; };   // tel derinin altında kalmasın
  const oturt = (p, nr) => { let w = 0, d0 = 0, en1 = 1, e = -1; const q = V(0, 0, 0); ys(p.x, p.y, p.z, (j, d) => { if (SN[j * 3] * nr.x + SN[j * 3 + 1] * nr.y + SN[j * 3 + 2] * nr.z < 0.2) return; const f = 1 / (d + 2e-6); d0 += ((p.x - S[j * 3]) * SN[j * 3] + (p.y - S[j * 3 + 1]) * SN[j * 3 + 1] + (p.z - S[j * 3 + 2]) * SN[j * 3 + 2]) * f; q.x += SN[j * 3] * f; q.y += SN[j * 3 + 1] * f; q.z += SN[j * 3 + 2] * f; w += f; if (d < en1) { en1 = d; e = j; } }); return w ? { d: d0 / w, n: q.normalize(), e } : null; };
  const kn = geri ? siki : 0, seyir = siki > 1100;
  for (let i = 0, dene = 0; i < adet + kn && dene < adet * 14; dene++) {
    const [I, w] = orn(R() * tpl), cizgi = i >= adet, mix = (A, s) => V(...[0, 1, 2].map(c => I.reduce((t, q, j) => t + A[q * s + c] * w[j], 0)));
    const col = renkAl(I, w); if (col[3] < 100) continue;
    let p = mix(S, 3), nr = mix(SN, 3).normalize(); if (nr.dot(p.clone().sub(M).setY(p.y > M.y ? p.y - M.y : 0)) < 0) nr.negate();
    const ucan = R() < 0.05, kal = 0.0006 + R() * 0.0016 + (ucan ? 0.003 : 0), L = boy * (0.55 + 0.75 * R()), ns = boy > 0.08 ? 7 : 5, sap = V(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(dag * 1.4), kiv = (R() - 0.5) * dag * 2, yol = [], nor = []; let e = I[0]; if (cizgi) { const f = alan(p, nr); if ((seyir ? p.z < cz - 0.085 && p.y > cy - 0.02 || p.y < cy - 0.10 : p.z < cz - 0.085 || p.y < cy + 0.012) || varMi(p.clone().addScaledVector(f, -0.011))) continue; p.addScaledVector(f, -0.001 - geri * R() ** 1.4); }
    let bos = 0; for (let j = 0; j <= ns; j++) { if (!cizgi && j && !varMi(p) && (++bos > 1 || (p.z > cz - 0.045 && Math.abs(p.x) < 0.065 && ad !== 'yasli'))) break; const g = j / ns, o = oturt(p, nr); if (o) { nr = o.n; if (Math.abs(o.d) < 0.012) p.addScaledVector(nr, -o.d); e = o.e; } yol.push(p.clone().addScaledVector(nr, kal * (0.4 + g * (ucan ? 2.2 : 1)))); if (cizgi) disari(yol[yol.length - 1]); nor.push(nr.clone().addScaledVector(sap, 0.35).normalize()); const f = alan(p, nr), y = nr.clone().cross(f); f.addScaledVector(sap, 0.35).addScaledVector(y, kiv * (g - 0.3)); if (!o) f.y -= 0.6; p = p.clone().addScaledVector(f.normalize(), L / ns); }
    if (yol.length < 3) continue; const c = 0.72 + R() * 0.75; T.ekle(yol, nor, [L8(col[0]) * c, L8(col[1]) * c, L8(col[2]) * c, 0.8].map(q => ad === 'yasli' ? q * 0.85 : q), ad === 'yasli' ? 0.00062 : 0.00055, [[sb.getX(e), sb.getY(e), sb.getZ(e), sb.getW(e)], [0, 1, 2, 3].map(q => sw.array[e * 4 + q])]); i++;
  }
  v.telG = T.ag();
}

/* baristanın başı eğik ve sabit: var olan ince kaşının boyunca tel eker. kas, ten, goz: parça ağları */
export function kasEk(kas, ten, goz, map, renk = [0.050, 0.026, 0.013]) {
  tohum = 4242; const a3 = g => g.attributes.position.array, P = a3(ten), N = ten.attributes.normal.array, E = a3(kas), uv = kas.attributes.uv, ix = kas.index.array, al = piksel(map), K = serit(), G = a3(goz), yk = izgara(P, 0.011), et = [];
  for (let i = 0; i < 9000; i++) { const q = (R() * ix.length / 3 | 0) * 3, I = [ix[q], ix[q + 1], ix[q + 2]]; let a = R(), b = R(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const w = [1 - a - b, a, b], f = g => I.reduce((t, j, k) => t + g(j) * w[k], 0); if (al(f(j => uv.getX(j)), f(j => uv.getY(j)))[3] > 60) et.push(V(f(j => E[j * 3]), f(j => E[j * 3 + 1]), f(j => E[j * 3 + 2]))); }
  if (et.length < 40) return null;
  const or = L => L.reduce((t, p) => t.add(p), V(0, 0, 0)).multiplyScalar(1 / L.length), g = []; for (let i = 0; i < G.length; i += 3) g.push(V(G[i], G[i + 1], G[i + 2])); const mg = or(g), mk = or(et);
  let X = V(1, 0, 0); for (let i = 0; i < 8; i++) { const Y = V(0, 0, 0); for (const p of et) { const d = p.clone().sub(mk); Y.addScaledVector(d, d.dot(X)); } X = Y.normalize(); }   // iki kaşı birleştiren eksen
  const deri = p => { let w = 0, h = 0; const q = V(0, 0, 0); yk(p.x, p.y, p.z, (j, d) => { const f = 1 / (d + 2e-6); h += ((p.x - P[j * 3]) * N[j * 3] + (p.y - P[j * 3 + 1]) * N[j * 3 + 1] + (p.z - P[j * 3 + 2]) * N[j * 3 + 2]) * f; q.x += N[j * 3] * f; q.y += N[j * 3 + 1] * f; q.z += N[j * 3 + 2] * f; w += f; }); if (!w) return null; q.normalize(); return [p.clone().addScaledVector(q, -h / w), q]; };
  const uc = [-1, 1].map(s => { const u = et.map(p => p.clone().sub(mk).dot(X)).filter(u => u * s > 0).map(Math.abs); return [Math.min(...u), Math.max(...u)]; });
  for (let i = 0; i < 760; i++) { const p0 = et[R() * et.length | 0], u = p0.clone().sub(mk).dot(X), s = Math.sign(u), [a, b] = uc[s > 0 ? 1 : 0], t = (Math.abs(u) - a) / (b - a), d = deri(p0); if (!d) continue; const Y = d[1].clone().cross(X); if (Y.dot(mk.clone().sub(mg)) < 0) Y.negate(); const e = (R() - 0.62) * 0.0078 * (0.6 + 0.4 * kis(0, 0.2, t)) * (1 - 0.65 * kis(0.5, 1, t)), ac = 1.0 - 1.2 * kis(0, 0.75, t) + (R() - 0.5) * 0.35, L = 0.0055 + R() * 0.003, yol = [], nor = [];
    for (let j = 0; j < 4; j++) { const f = j / 3, q = deri(p0.clone().addScaledVector(Y, e + Math.sin(ac - f * 0.35) * L * f).addScaledVector(X, s * Math.cos(ac - f * 0.35) * L * f)); if (!q) break; yol.push(q[0].addScaledVector(q[1], 0.0009 + 0.0008 * Math.sin(f * 2.4))); nor.push(q[1]); }
    if (yol.length === 4) { const c = 0.9 + R() * 1.1; K.ekle(yol, nor, renk.map(q => q * c), 0.00034, BAS); } }
  return K.ag();
}
