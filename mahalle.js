// Parkın sağındaki (eksi x) iki apartmanın altı: Piksel İnternet Kafe ve Lavinya Güzellik Salonu. Yüzleri +x'e, parka bakar.
// Yerel eksen: x sağ (dünyada eksi z), y=0 kaldırım, +z yola doğru. Rastgele sırayı kaydırmaz (çağıran tohumu geri koyar).
import * as THREE from 'three';
import * as F from './furniture.js';
import * as C from './cizim.js';
import { mat, V, at, texMat, add, box, soft, cyl, ball, plane, rod, pipe, solid, fine } from './kit.js';
const PI = Math.PI, H2 = PI / 2, gm = {}, bo = (r, p = 0.8, o = {}) => gm[r + p + (o.metalness || '')] ||= Object.assign(new THREE.MeshStandardMaterial({ color: r, roughness: p, ...o }), { userData: {} });
const kure = (x, y, z, a, b, c, m, n = 10) => add(new THREE.SphereGeometry(1, n, Math.max(4, n * 0.7 | 0)).scale(a, b, c), m, x, y, z);
const kap = (P, m, x, y, z, n = 20) => add(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n), m, x, y, z);
const egri = (L, r, m) => pipe(L.map(p => V(...p)), r, m, 0.03, 8);
export function parkDukkanlari({ K, camekan, dograma, harf, neon, gece }) {
  const resim = (doku, g, o = {}) => { const m = texMat(doku, 0.95, o); gece.push([m, 0.95, g]); return m; };
  fine(4, () => { box(0.5, 0.5, 14.8, mat.pave, -57.42, K - 0.252, 134.5); });

  /* 1. Piksel: oluklu antrasit sac cephe, neon çerçeve, piksel yazı, yarısı filmli camlar, oyuncu posterleri */
  { const X = -57.44, zc = 134.2, W = 8.6, H = 3.30, CH = 2.45, su = 0.42, cw = W - 2 * su, kapi = 2.35;
    camekan('internet', X - 0.10, K + 0.14 + CH / 2, zc, cw, CH, H2, 5.5);
    at(X, K, zc, H2, () => {
      const an = bo('#2a2d33', 0.55, { metalness: 0.35 }), ko = bo('#17191d', 0.6), gr = bo('#8b9098', 0.45, { metalness: 0.5 }), cy = neon('#28e0ff'), mg = neon('#ff3fb4'), be = bo('#5d6066', 0.95);
      fine(5, () => { for (const s of [-1, 1]) box(su, H, 0.34, an, s * (W / 2 - su / 2), H / 2, -0.13); box(W, H - CH - 0.14, 0.30, an, 0, (H + CH + 0.14) / 2, -0.15); box(W, 0.14, 0.44, be, 0, 0.07, -0.09); box(W + 0.08, 0.07, 0.46, ko, 0, H + 0.03, -0.06); box(1.3, 0.05, 0.5, mat.stone, kapi, 0.05, 0.3); at(0, 0.14, -0.09, 0, () => dograma(cw, CH, ko, kapi)); });
      /* sac oluklar, köşe profilleri, vidalar */
      fine(9, () => { for (let i = 0; i < 86; i++) box(0.045, H - CH - 0.24, 0.028, an, -W / 2 + 0.05 + i * 0.1, (H + CH + 0.16) / 2, 0.012); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(0.045, CH, 0.028, an, s * (W / 2 - 0.06 - i * 0.1), CH / 2 + 0.14, 0.05); });
      /* tabela: karartılmış cam pano, piksel harfler, yanında kendi çizdiğimiz piksel yaratık */
      fine(4, () => { box(5.9, 0.74, 0.14, ko, -0.9, 2.96, 0.13); for (const s of [-1, 1]) { box(5.98, 0.022, 0.03, cy, -0.9, 2.96 + s * 0.385, 0.20); box(0.022, 0.79, 0.03, cy, -0.9 + s * 2.98, 2.96, 0.20); } });
      { const m = resim(C.pikselYazi('PİKSEL', '#ffffff', '#28e0ff'), 1.15, { transparent: true, depthWrite: false }); plane(2.55, 0.52, m, -1.55, 2.96, 0.206); }
      harf('İNTERNET KAFE', { font: '"Avenir Next Condensed", "Arial Narrow", Arial, sans-serif', agir: '700', renk: '#ff7fd0', bosluk: 0.10 }, 1.75, 0.27, 0.95, 2.96, 0.20, 0.5, 3, 1.05);
      ['..#...#..', '...#.#...', '..#####..', '.##.#.##.', '#########', '#.#####.#', '#.#...#.#', '...#.#...'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') box(0.056, 0.056, 0.05, i % 2 ^ j % 2 ? mg : cy, -3.55 + i * 0.062, 3.18 - j * 0.062, 0.21); }));
      /* 24 saat açık ışıklısı ve asılı yuvarlak tabela */
      { const m = resim(C.isim('24 SAAT AÇIK', { font: '"Avenir Next", Arial, sans-serif', agir: '800', renk: '#ff5a4a', oran: 3.6, zemin: '#120c0e' }), 1.1); fine(3, () => box(1.10, 0.32, 0.05, ko, kapi, 2.26, 0.03)); plane(1.04, 0.28, m, kapi, 2.26, 0.058); }
      at(W / 2 - 0.12, 2.70, 0.50, 0, () => { fine(4, () => { box(0.09, 0.62, 0.62, ko, 0, 0, 0); rod(V(0, 0.22, -0.52), V(0, 0.22, -0.31), 0.018, ko, 7); rod(V(0, -0.22, -0.52), V(0, -0.22, -0.31), 0.018, ko, 7); }); for (const s of [-1, 1]) { [[0, 0.16, 0.10, 0.10], [0, 0, 0.36, 0.10], [0, -0.16, 0.10, 0.10]].forEach(([z, y, w, h]) => box(0.012, h, w, cy, s * 0.05, y - 0.0, z)); for (const [z, y] of [[0.20, 0.16], [-0.20, -0.16]]) box(0.012, 0.07, 0.07, mg, s * 0.05, y, z); } });
      /* camın altı yarı saydam film, oyun posterleri, fiyat listesi */
      { const m = resim(C.pikselFilm(), 0.55, { transparent: true, depthWrite: false }); for (const [x, w] of [[-2.0, 3.6], [0.72, 1.7]]) plane(w, 0.92, m, x, 0.74, 0.045); }
      [[-3.35, 1.80, 1], [-2.62, 1.78, 2]].forEach(([x, y, i]) => plane(0.60, 0.84, resim(C.oyunPosteri(i), 0.5), x, y, 0.028)); plane(0.52, 0.74, resim(C.fiyatListesi('KAFE TARİFESİ', ['1 SAAT', '3 SAAT', 'GECE PAKETİ', 'ÇAY · TOST', 'ÇIKTI · TARAMA'], '#101319', '#8fe9ff'), 0.6), 3.42, 1.72, 0.028);
      /* kepenk kutusu, klima dış ünitesi, kablo */
      fine(4, () => { box(cw, 0.20, 0.16, gr, 0, CH + 0.02, 0.02); for (let i = 0; i < 4; i++) box(cw, 0.008, 0.165, ko, 0, CH - 0.05 + i * 0.045, 0.022); });
      at(-3.75, 3.86, 0.10, 0, () => { fine(4, () => { soft(0.80, 0.56, 0.30, 0.03, bo('#dcdad2', 0.7), 0, 0, 0.05); box(0.9, 0.03, 0.34, gr, 0, -0.30, 0.03); }); fine(5, () => { for (const r of [0.06, 0.11, 0.16, 0.21]) add(new THREE.TorusGeometry(r, 0.006, 5, 26), gr, -0.12, 0, 0.21); add(new THREE.CylinderGeometry(0.22, 0.22, 0.01, 28).rotateX(H2), ko, -0.12, 0, 0.202); }); egri([[0.36, -0.1, 0.02], [0.46, -0.16, 0], [0.47, -0.6, -0.04]], 0.014, bo('#cfcdc6', 0.8)); });
      /* kapı önü: iki oyuncu koltuğu yerine alçak bank, kül tablalı saksı, bisiklet demiri */
      at(-2.1, 0, 0.42, 0, () => { fine(3, () => { box(2.0, 0.06, 0.40, bo('#7d5a3a', 0.75), 0, 0.45, 0); for (const s of [-1, 1]) for (const q of [-1, 1]) box(0.05, 0.42, 0.05, ko, s * 0.88, 0.21, q * 0.15); for (const q of [-1, 1]) box(1.76, 0.04, 0.04, ko, 0, 0.12, q * 0.15); }); solid(2.0, 0.42); });
      at(0.05, 0, 0.40, 0, () => { fine(3, () => { box(0.34, 0.52, 0.34, ko, 0, 0.26, 0); }); for (let i = 0; i < 14; i++) F.tutam(Math.cos(i * 2.4) * 0.11, 0.60 + (i % 3) * 0.05, Math.sin(i * 2.4) * 0.11); solid(0.36, 0.36); });
      at(3.70, 0, 0.62, -0.35, () => { const P = resim(C.fiyatListesi('TURNUVA CUMA 20.00', ['5 · 5 TAKIM', 'ÖDÜLLÜ', 'KAYIT İÇERİDE'], '#f2f0ea', '#c4207f'), 0.35); for (const s of [-1, 1]) at(0, 0.46, s * 0.14, 0, () => { box(0.54, 0.90, 0.025, ko, 0, 0, 0, s * -0.17); if (s > 0) plane(0.48, 0.80, P, 0, 0, 0.016, -0.17); }); solid(0.55, 0.45); });
    }); }

  /* 2. Lavinya: gül kurusu sıva, yivli krem ayaklar, pirinç kemerli vitrinler, el yazısı neon, oje rafı ve orkideler */
  { const X = -57.08, zc = 119.2, W = 8.4, H = 3.35, CH = 2.45, su = 0.46, cw = W - 2 * su;
    camekan('guzellik', X - 0.10, K + 0.14 + CH / 2, zc, cw, CH, H2, 5);
    at(X, K, zc, H2, () => {
      const gu = bo('#d9a9a0', 0.85), kr = bo('#f3e8dc', 0.6), al = bo('#c79a4e', 0.28, { metalness: 0.75 }), me = bo('#efeae4', 0.25), bd = bo('#7a3445', 0.5), ka = bo('#c98f92', 0.95), cam = bo('#dfe8ea', 0.05), kos = bo('#fbf8f5', 0.4);
      fine(5, () => { for (const s of [-1, 1]) box(su, H, 0.34, gu, s * (W / 2 - su / 2), H / 2, -0.13); box(W, H - CH - 0.14, 0.30, gu, 0, (H + CH + 0.14) / 2, -0.15); box(W, 0.14, 0.44, me, 0, 0.07, -0.09); [0.05, 0.13].forEach((d, i) => box(W + d, 0.07, 0.34 + d, kr, 0, H + 0.02 + i * 0.07, -0.13 + d / 2)); });
      fine(6, () => { for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) cyl(0.036, 0.036, 2.30, kr, s * (W / 2 - 0.05 - i * 0.072), 1.42, 0.035, 12); box(0.50, 0.10, 0.16, al, s * (W / 2 - 0.23), 2.62, 0.05); box(0.50, 0.12, 0.16, me, s * (W / 2 - 0.23), 0.22, 0.05); } });
      /* camların üstünü kapatan üç kemerli alın: ortası kapı */
      { const sh = new THREE.Shape(), T = CH + 0.16, w2 = cw / 2; sh.moveTo(-w2, T); sh.lineTo(w2, T); sh.lineTo(w2, 0.14); for (const [c, r] of [[2.50, 1.16], [0, 0.72], [-2.50, 1.16]]) { const yb = 2.50 - r * 0.62; sh.lineTo(c + r, 0.14); sh.lineTo(c + r, yb); sh.absellipse(c, yb, r, r * 0.62, 0, PI, false); sh.lineTo(c - r, 0.14); } sh.lineTo(-w2, 0.14); sh.closePath(); fine(4, () => add(new THREE.ExtrudeGeometry(sh, { depth: 0.10, bevelEnabled: false, curveSegments: 26 }), gu, 0, 0, -0.07));
        for (const [c, r] of [[2.50, 1.16], [0, 0.72], [-2.50, 1.16]]) { const yb = 2.50 - r * 0.62, L = [[c - r, 0.16, 0.04], [c - r, yb, 0.04]]; for (let i = 1; i < 16; i++) L.push([c - Math.cos(i * PI / 16) * r, yb + Math.sin(i * PI / 16) * r * 0.62, 0.04]); L.push([c + r, yb, 0.04], [c + r, 0.16, 0.04]); fine(4, () => egri(L, 0.024, al)); } }
      /* kapı: pirinç çerçeve, dikey kol, basamak */
      fine(3, () => { for (const s of [-1, 1]) box(0.04, 2.05, 0.05, al, s * 0.62, 1.20, -0.06); box(1.24, 0.04, 0.05, al, 0, 2.20, -0.06); box(1.24, 0.10, 0.05, al, 0, 0.20, -0.06); rod(V(0.46, 0.80, 0.02), V(0.46, 1.70, 0.02), 0.016, al, 10); box(1.7, 0.10, 0.62, me, 0, 0.05, 0.34); });
      for (const c of [-2.5, 2.5]) fine(3, () => box(0.022, 2.2, 0.03, al, c, 1.3, -0.065));
      harf('Lavinya', { font: '"Snell Roundhand", "Brush Script MT", "Segoe Script", cursive', agir: '700', renk: '#8e2745' }, 2.35, 0.62, -0.95, 2.99, 0.01, 0.6, 4, 0.8); harf('GÜZELLİK SALONU', { font: 'Didot, "Bodoni 72", Georgia, serif', agir: '700', renk: '#7a3445', bosluk: 0.14 }, 2.3, 0.21, 1.62, 2.95, 0.01, 0.5, 3, 0.7);
      box(5.6, 0.018, 0.05, mat.led, 0, 3.32, 0.14);
      for (const s of [-1, 1]) at(s * 3.97, 2.28, 0.10, 0, () => { fine(3, () => { box(0.05, 0.34, 0.04, al, 0, 0, 0); }); for (const q of [-1, 1]) { rod(V(0, 0, 0.02), V(0, q * 0.10, 0.09), 0.009, al, 6); kure(0, q * 0.17, 0.10, 0.062, 0.062, 0.062, mat.led, 14); } });
      /* sol vitrin: pirinç rafta ojeler, parfümler, kremler */
      at(-2.5, 0.14, 0.02, 0, () => { fine(3, () => { box(2.16, 0.34, 0.30, kr, 0, 0.17, 0.02); box(2.22, 0.03, 0.36, me, 0, 0.355, 0.03); for (const y of [0.78, 1.14]) box(1.40, 0.012, 0.16, cam, 0.30, y, 0.04); }); for (const x of [-0.40, 1.0]) rod(V(x, 0.37, 0.04), V(x, 1.50, 0.04), 0.008, al, 7);
        const R = ['#b3122c', '#e0567a', '#f0a7b4', '#7a1f3d', '#d98a6a', '#4a2a4e', '#e8c7bd', '#c4306a', '#2f4a6a', '#f2e6df']; for (const [y, n] of [[0.37, 13], [0.786, 13], [1.146, 13]]) for (let i = 0; i < n; i++) { const x = -0.33 + i * 0.105; if (y === 0.37 && i > 7) continue; cyl(0.020, 0.024, 0.052, bo(R[(i * 3 + (y * 10 | 0)) % 10], 0.15), x, y + 0.026, 0.05, 12); cyl(0.010, 0.012, 0.055, i % 4 ? mat.glossBlack : al, x, y + 0.08, 0.05, 10); }
        for (const [x, w, h, m] of [[0.62, 0.10, 0.13, cam], [0.78, 0.08, 0.17, gu], [0.93, 0.11, 0.10, cam]]) { soft(w, h, 0.05, 0.012, m, x, 0.37 + h / 2, 0.05); cyl(0.018, 0.018, 0.035, al, x, 0.39 + h, 0.05, 12); }
        orkide(-0.74, 0.37, 0.03, 0); });
      /* sağ vitrin: peruk başlığı yerine yuvarlak ışıklı ayna, tül perde, orkide, kurutma başlığı */
      at(2.5, 0.14, 0.02, 0, () => { fine(3, () => { box(2.16, 0.34, 0.30, kr, 0, 0.17, 0.02); box(2.22, 0.03, 0.36, me, 0, 0.355, 0.03); }); at(-0.45, 1.06, 0.03, 0, () => { fine(2, () => { add(new THREE.TorusGeometry(0.40, 0.022, 10, 52), al, 0, 0, 0); add(new THREE.TorusGeometry(0.355, 0.014, 8, 48), mat.led, 0, 0, 0.012); add(new THREE.CylinderGeometry(0.385, 0.385, 0.012, 48).rotateX(H2), mat.chrome, 0, 0, -0.01); }); rod(V(0, -0.68, 0), V(0, -0.40, 0), 0.014, al, 8); cyl(0.13, 0.14, 0.02, al, 0, -0.68, 0, 24); });
        for (const [x, m, h] of [[0.18, kos, 0.12], [0.33, ka, 0.09], [0.47, kos, 0.15]]) { cyl(0.052, 0.052, h, m, x, 0.37 + h / 2, 0.05, 20); cyl(0.054, 0.054, 0.028, al, x, 0.38 + h, 0.05, 20); } orkide(0.80, 0.37, 0.03, 1); });
      /* asılı oval tabela */
      at(-W / 2 + 0.14, 2.62, 0.52, 0, () => { fine(3, () => { add(new THREE.CylinderGeometry(1, 1, 0.07, 44).rotateZ(H2).scale(1, 0.40, 0.30), bd, 0, 0, 0); rod(V(0, 0.30, -0.52), V(0, 0.30, 0.10), 0.014, al, 7); }); for (const s of [-1, 1]) { const m = resim(C.lavinyaOval(), 0.95); add(new THREE.CircleGeometry(1, 44).scale(0.27, 0.37, 1).rotateY(s * H2), m, s * 0.037, 0, 0); } });
      /* kapının iki yanında top budanmış ağaçlar, kadife puf */
      for (const x of [-1.05, 1.05]) at(x, 0, 0.42, 0, () => { fine(3, () => { kap([[0, 0], [0.15, 0], [0.20, 0.36], [0.215, 0.38], [0.19, 0.38], [0, 0.33]], kr, 0, 0, 0, 30); add(new THREE.TorusGeometry(0.205, 0.010, 7, 32).rotateX(H2), al, 0, 0.36, 0); }); rod(V(0, 0.33, 0), V(0.01, 0.92, 0), 0.020, mat.trunk, 9); kure(0, 1.14, 0, 0.23, 0.23, 0.23, mat.hedgeCore, 14); for (let i = 0; i < 60; i++) { const a = i * 2.39996, y = 1 - 2 * (i + 0.5) / 60, q = Math.sqrt(1 - y * y); F.tutam(Math.cos(a) * q * 0.23, 1.12 + y * 0.23, Math.sin(a) * q * 0.23); } solid(0.42, 0.42); });
      at(2.75, 0, 0.55, 0, () => { const P = resim(C.fiyatListesi('Lavinya', ['SAÇ · FÖN', 'MANİKÜR', 'CİLT BAKIMI', 'GELİN BAŞI'], '#f7ece6', '#7a3445', 1), 0.35); fine(3, () => { for (const s of [-1, 1]) rod(V(s * 0.27, 0, 0.08), V(s * 0.27, 1.20, -0.06), 0.013, al, 8); rod(V(0, 0, -0.32), V(0, 1.12, -0.06), 0.011, al, 7); box(0.60, 0.86, 0.02, kr, 0, 0.76, -0.01, -0.115); }); plane(0.52, 0.78, P, 0, 0.76, 0.003, -0.115); solid(0.6, 0.4); });
      function orkide(x, y, z, i) { fine(2, () => kap([[0, 0], [0.055, 0], [0.075, 0.12], [0.068, 0.125], [0, 0.10]], i ? kos : ka, x, y, z, 22)); for (let k = 0; k < 5; k++) at(x, y + 0.13, z, k * 1.3, () => kure(0.09, 0.012, 0, 0.10, 0.008, 0.026, mat.green, 10)); for (const s of [-1, 1]) { const L = [[x, y + 0.10, z], [x + s * 0.03, y + 0.34, z + 0.01], [x + s * 0.09, y + 0.52, z + 0.03], [x + s * 0.20, y + 0.56, z + 0.05]]; egri(L, 0.0045, mat.green); for (let k = 0; k < 5; k++) { const t = k / 4, X1 = x + s * (0.055 + 0.15 * t), Y1 = y + 0.44 + 0.12 * Math.sin(t * 2.0), Z1 = z + 0.045 + 0.02 * t; for (let q = 0; q < 5; q++) { const a = q * 1.2566 + 0.3; kure(X1 + Math.cos(a) * 0.022, Y1 + Math.sin(a) * 0.022, Z1, 0.018, 0.018, 0.005, i ? bo('#f7eef4', 0.6) : bo('#d56aa0', 0.6), 7); } kure(X1, Y1 - 0.003, Z1 + 0.007, 0.007, 0.007, 0.007, bo('#a3205a', 0.5), 6); } } }
    }); }
}
