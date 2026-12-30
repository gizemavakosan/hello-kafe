// Bütün dokular burada, tarayıcıda çiziliyor. Dışarıdan resim yüklenmiyor.
import { palyacolar } from './cizim.js';
import * as THREE from 'three';

let seed = 7;
export const setSeed = n => { seed = n; }, getSeed = () => seed;          // yerleşimler her sürümde aynı kalsın
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const rr = (a, b) => a + rnd() * (b - a);

/* Çizilen dokular bilgisayarda iki kat çözünürlükte üretilir (en çok 2048), telefonda ve ?kalite=hizli iken tek kat. Çizim kodu hep eski ölçüyle yazılır */
const KL = new URLSearchParams(location.search).get('kalite'), DOK = matchMedia('(pointer:coarse)').matches; export const KAT = DOK || KL === 'hizli' ? 1 : 2;
/* büyütülen dokunun en uzun kenarı; telefonda daha büyük çizilenler bu ölçüye küçültülür (bellek) */
/* telefonda kare desenler (duvar, zemin, kumaş) 512, yazılı tabelalar 768 */
const SINIR = DOK ? 768 : KL === 'foto' ? 2048 : 1024;
export function canvas(w, h, ham) {
  const c = document.createElement('canvas'), u = (DOK && w === h ? 512 : SINIR) / Math.max(w, h), k = ham ? 1 : DOK ? Math.min(1, u) : Math.max(1, Math.min(KAT, u));
  c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); c.en = w; c.boy = h;
  if (k !== 1) { g.scale(c.width / w, c.height / h); g.imageSmoothingQuality = 'high'; g.putImageData = im => { const q = document.createElement('canvas'); q.width = im.width; q.height = im.height; q.getContext('2d').putImageData(im, 0, 0); g.drawImage(q, 0, 0, w, h); }; }
  return [c, g];
}
function tex(c, repeat = true, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

// Kenarları birleşen gürültü
function fbm(N, cells, oct) {
  const out = new Float32Array(N * N);
  let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++, cells *= 2, amp *= 0.5) {
    const g = new Float32Array(cells * cells).map(rnd);
    sum += amp;
    for (let y = 0; y < N; y++) {
      const fy = (y / N) * cells, y0 = fy | 0, y1 = (y0 + 1) % cells;
      let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * cells, x0 = fx | 0, x1 = (x0 + 1) % cells;
        let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
        const a = g[y0 * cells + x0], b = g[y0 * cells + x1], c = g[y1 * cells + x0], d = g[y1 * cells + x1];
        out[y * N + x] += amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty);
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
const N = 512;
const nBig = fbm(N, 4, 7), nFine = fbm(N, 32, 4);

function speckle(base, big, fine) {
  const [c, g] = canvas(N, N), im = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const k = 1 + (nBig[i] - 0.5) * big + (nFine[i] - 0.5) * fine;
    for (let j = 0; j < 3; j++) im.data[i * 4 + j] = base[j] * k;
    im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return [c, g];
}

// Brüt beton: pano derzleri ve bağ delikleri
export function concreteWall() {
  const S = 1024, [c, g] = canvas(S, S), im = g.createImageData(S, S), at = (a, x, y) => a[((y % N) + N) % N * N + ((x % N) + N) % N];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const px = x >> 1, py = y >> 1, big = at(nBig, px, py) - 0.5, cloud = at(nBig, (px * 2 + 90) | 0, (py * 2 + 40) | 0) - 0.5, fine = at(nFine, x, y) - 0.5, grain = rnd() - 0.5;
    const pan = Math.sin(((x / 512) | 0) * 3.7 + ((y / 341.3) | 0) * 5.1) * 0.035;          // her kalıp panosu biraz farklı tonda
    const drip = Math.max(0, at(nFine, x, (y >> 5)) - 0.62) * 0.35;
    const k = 1 + big * 0.24 + cloud * 0.17 + fine * 0.15 + grain * 0.07 + pan - drip, i = (y * S + x) * 4;
    im.data[i] = 176 * k; im.data[i + 1] = 174 * k; im.data[i + 2] = 169 * k; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 620; i++) { const r = rnd() ** 3 * 3.4 + 0.5; g.fillStyle = `rgba(52,50,47,${rr(0.2, 0.6)})`; g.beginPath(); g.ellipse(rr(0, S), rr(0, S), r, r * rr(0.6, 1), rr(0, 3), 0, 7); g.fill(); }
  for (const y of [1, 342, 683]) { g.strokeStyle = 'rgba(48,46,43,.62)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= S; x += 32) g.lineTo(x, y + (x % S ? rr(-0.8, 0.8) : 0)); g.stroke(); g.strokeStyle = 'rgba(232,230,224,.2)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, y + 3); g.lineTo(S, y + 3); g.stroke(); }
  for (const x of [1, 513]) { g.strokeStyle = 'rgba(48,46,43,.62)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
  for (const x of [80, 432, 592, 944]) for (const y of [171, 513, 853]) {
    const gr = g.createRadialGradient(x, y, 1, x, y, 9); gr.addColorStop(0, 'rgba(26,25,23,.9)'); gr.addColorStop(0.55, 'rgba(38,36,34,.75)'); gr.addColorStop(1, 'rgba(60,58,54,0)'); g.fillStyle = gr; g.fillRect(x - 9, y - 9, 18, 18);
  }
  return tex(c);
}
export function concreteFloor() {
  const S = 1024, [c, g] = canvas(S, S), [r, h] = canvas(S, S), im = g.createImageData(S, S), ir = h.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = nBig[(y >> 1) * N + (x >> 1)] - 0.5, b = nBig[((y + 200) % N) * N + (x + 77) % N] - 0.5, f = nFine[(y % N) * N + x % N] - 0.5, gr = rnd() - 0.5;
    const k = 1 + a * 0.2 + b * 0.12 + f * 0.07 + gr * 0.05, i = (y * S + x) * 4;
    im.data[i] = 171 * k; im.data[i + 1] = 167 * k; im.data[i + 2] = 160 * k; im.data[i + 3] = 255;
    const q = 255 * Math.min(1, Math.max(0.35, 0.72 + a * 0.75 + b * 0.55 + f * 0.25)); ir.data[i] = ir.data[i + 1] = ir.data[i + 2] = q; ir.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); h.putImageData(ir, 0, 0);
  for (let i = 0; i < 34; i++) { let x = rr(0, S), y = rr(0, S), a = rr(0, 6.28); h.strokeStyle = `rgba(255,255,255,${rr(0.08, 0.3)})`; h.lineWidth = rr(0.6, 1.6); h.beginPath(); h.moveTo(x, y); for (let k = 0; k < 7; k++) h.lineTo(x += Math.cos(a += rr(-0.2, 0.2)) * 26, y += Math.sin(a) * 26); h.stroke(); }
  g.strokeStyle = 'rgba(58,54,49,.7)'; g.lineWidth = 2.6; g.strokeRect(0.5, 0.5, S, S); h.strokeStyle = '#fff'; h.lineWidth = 3; h.strokeRect(0.5, 0.5, S, S);
  return [tex(c), tex(r, true, false)];
}
export function concreteCeil() {
  const S = 1024, [c, g] = canvas(S, S), im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = nBig[(y >> 1) * N + (x >> 1)] - 0.5, b = nFine[(((y * 0.7) | 0) % N) * N + ((x * 0.4) | 0) % N] - 0.5, f = nFine[(y % N) * N + x % N] - 0.5;
    const k = 1 + a * 0.36 + b * 0.24 + f * 0.2 + (rnd() - 0.5) * 0.07, i = (y * S + x) * 4;
    im.data[i] = 163 * k; im.data[i + 1] = 163 * k; im.data[i + 2] = 159 * k; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  g.strokeStyle = 'rgba(40,39,37,.66)'; g.lineWidth = 2.4; g.strokeRect(0.5, 0.5, S, S);
  for (let k = 0; k < 9; k++) { let x = rr(0, S), y = rr(0, S), a = rr(0, 6.28); g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 26; i++) g.lineTo(x += Math.cos(a += rr(-0.5, 0.5)) * 13, y += Math.sin(a) * 13); g.lineWidth = rr(0.6, 1.3); g.strokeStyle = 'rgba(45,44,42,.5)'; g.stroke(); }
  return tex(c);
}
// Dikey tarama izli sıva
export function stucco() {
  const [c, g] = speckle([226, 222, 218], 0.2, 0.14);
  for (let i = 0; i < 900; i++) {
    const x = rr(0, N), y = rr(0, N);
    g.strokeStyle = rnd() > 0.5 ? 'rgba(60,25,10,.16)' : 'rgba(255,240,225,.2)';
    g.lineWidth = rr(0.6, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-3, 3), y + rr(10, 46)); g.stroke();
  }
  return tex(c);
}
// İnce dikey oluklar (tezgah yüzü)
export function fluted() {
  const [c, g] = canvas(256, 8);
  for (let i = 0; i < 16; i++) {
    const w = 16, gr = g.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    gr.addColorStop(0, '#8b8b8b'); gr.addColorStop(0.35, '#fff'); gr.addColorStop(0.75, '#e2e2e2'); gr.addColorStop(1, '#8b8b8b');
    g.fillStyle = gr; g.fillRect(i * w, 0, w, 8);
  }
  return tex(c);
}
export function plywood(base = [222, 194, 152], dark = [176, 134, 84]) {      // damarlı ahşap
  const S = 1024, [c, g] = canvas(S, S), im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const w = nBig[((y >> 3) % N) * N + (x >> 1)], w2 = nFine[((y >> 4) % N) * N + x % N], fib = nFine[((y >> 5) % N) * N + (x * 3) % N];
    const ring = 0.5 + 0.5 * Math.sin((x / S * 9 + (w - 0.5) * 7.5) * 6.283), t = Math.min(1, Math.max(0, ring ** 2.2 * 0.5 + (w2 - 0.5) * 0.6 + (fib - 0.5) * 0.62 + 0.1)), n = 1 + (rnd() - 0.5) * 0.05, i = (y * S + x) * 4;
    for (let k = 0; k < 3; k++) im.data[i + k] = (base[k] + (dark[k] - base[k]) * t) * n;
    im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 900; i++) { const x = rr(0, S), y = rr(0, S); g.strokeStyle = `rgba(105,70,38,${rr(0.08, 0.28)})`; g.lineWidth = rr(0.5, 1.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + rr(5, 26)); g.stroke(); }
  return tex(c);
}
// Deri: gözenekli kabartma. Kumaş: dokuma. Metal: fırça izi.
export function leatherGrain() {
  const S = 512, [c, g] = canvas(S, S); g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 5200; i++) { const x = rr(0, S), y = rr(0, S), r = rr(2.2, 5.2); for (const dx of [0, S, -S]) for (const dy of [0, S, -S]) { if (x + dx < -8 || x + dx > S + 8 || y + dy < -8 || y + dy > S + 8) continue; const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, 'rgba(236,236,236,.75)'); q.addColorStop(0.7, 'rgba(190,190,190,.4)'); q.addColorStop(1, 'rgba(40,40,40,.18)'); g.fillStyle = q; g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); } }
  return tex(c, true, false);
}
export function mottled(a, b) {                                 // hafif ton farkı
  const [c, g] = canvas(N, N), im = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const k = 255 * (1 + (nBig[i] - 0.5) * a + (nFine[i] - 0.5) * b - a / 3); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = k; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return tex(c);
}
export function weave() {
  const S = 256, [c, g] = canvas(S, S), im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / 8, v = y / 8, o = ((u | 0) + (v | 0)) % 2, t = o ? Math.sin((u % 1) * 3.14) * (0.75 + 0.25 * Math.sin(v * 19)) : Math.sin((v % 1) * 3.14) * (0.75 + 0.25 * Math.sin(u * 19)), k = 255 * (0.62 + 0.38 * t) * (0.93 + rnd() * 0.07), i = (y * S + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = k; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return tex(c);
}
export function brushed() {
  const S = 512, [c, g] = canvas(S, S); g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const v = rr(110, 245) | 0; g.strokeStyle = `rgba(${v},${v},${v},.3)`; g.lineWidth = rr(0.4, 1.3); const y = rr(0, S), x = rr(-80, S); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(60, 420), y); g.stroke(); }
  return tex(c, true, false);
}
export function terrazzo(base, chips) {
  const [c, g] = canvas(N, N);
  g.fillStyle = base; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) { g.fillStyle = chips[rnd() * chips.length | 0]; g.globalAlpha = rr(0.25, 0.8); g.fillRect(rr(0, N), rr(0, N), rr(0.8, 2.6), rr(0.8, 2.6)); }
  g.globalAlpha = 1;
  for (let i = 0; i < 420; i++) {
    const x = rr(0, N), y = rr(0, N), r = rnd() < 0.2 ? rr(12, 24) : rr(3, 11), n = 5 + (rnd() * 3 | 0), a0 = rr(0, 6);
    const pts = Array.from({ length: n }, (_, k) => { const a = a0 + k / n * 6.283, q = r * rr(0.65, 1.1); return [Math.cos(a) * q, Math.sin(a) * q * 0.75]; });
    g.fillStyle = chips[rnd() * chips.length | 0];
    for (const dx of [0, N, -N]) for (const dy of [0, N, -N]) {
      g.beginPath(); pts.forEach(([px, py], k) => g[k ? 'lineTo' : 'moveTo'](x + dx + px, y + dy + py)); g.closePath(); g.fill();
    }
  }
  return tex(c);
}
export function tiles() {
  const [c, g] = canvas(N, N);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const v = rr(-7, 7); g.fillStyle = `rgb(${212 + v},${202 + v},${186 + v})`; g.fillRect(x * 128, y * 128, 128, 128);
  }
  g.strokeStyle = 'rgba(90,80,68,.6)'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, N); g.moveTo(0, i * 128); g.lineTo(N, i * 128); g.stroke(); }
  return tex(c);
}
export function facade(wall, glass) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = wall; g.fillRect(0, 0, 256, 256);
  for (const x of [28, 148]) {
    g.fillStyle = '#f2f0ea'; g.fillRect(x - 5, 60, 90, 126);
    g.fillStyle = glass; g.fillRect(x, 65, 80, 116);
    g.fillStyle = '#f2f0ea'; g.fillRect(x + 38, 65, 4, 116); g.fillRect(x, 100, 80, 4);
  }
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 244, 256, 12);
  return tex(c);
}

/* ---- Bitki kartları ---- */
function card(w, h, fn) {
  const [c, g] = canvas(w, h); g.lineCap = 'round'; fn(g, w, h);
  return tex(c, false);
}
export const frond = () => card(512, 1024, (g, w, h) => {      // salon çamı dalı: ince iğneli, basık yelpaze
  g.strokeStyle = '#54492c'; g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 24); g.stroke();
  for (let y = h - 50; y > 14; y -= 21) for (const s of [-1, 1]) {
    const t = 1 - y / h, L = (w / 2 - 14) * Math.sin(Math.min(1, (1 - t) * 1.6 + 0.12) * 1.57) * rr(0.82, 1), dy = rr(-6, 6), hue = rr(92, 116), li = rr(24, 37);
    const P = k => [w / 2 + s * L * k, y + dy - L * 0.5 * k * k - L * 0.12 * k];
    g.strokeStyle = `hsl(${hue},34%,${li - 7}%)`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(w / 2, y + dy); for (let k = 0.1; k <= 1; k += 0.1) g.lineTo(...P(k)); g.stroke();
    for (let k = 0.05; k < 1.01; k += 0.028) for (const q of [-1, 1]) {
      const [px, py] = P(k), n = rr(9, 15) * (1 - k * 0.35); g.strokeStyle = `hsl(${hue + rr(-6, 6)},${rr(28, 44)}%,${li + rr(-7, 9)}%)`; g.lineWidth = rr(1.7, 2.7);
      g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + s * n * 0.7, py + q * n * 0.5, px + s * n, py + q * n * 0.75 - 4); g.stroke();
    }
  }
});
export const palm = () => card(384, 768, (g, w, h) => {
  g.strokeStyle = '#8a9a48'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 26); g.stroke();
  for (let y = h - 150; y > 18; y -= 17) for (const s of [-1, 1]) {
    const t = y / h, L = (w / 2 - 8) * Math.min(1, 0.4 + 1.25 * t) * rr(0.82, 1), ex = w / 2 + s * L, ey = y - L * 0.55 + rr(-8, 8), hu = rr(82, 104), li = rr(27, 40);
    const gr = g.createLinearGradient(w / 2, y, ex, ey); gr.addColorStop(0, `hsl(${hu},44%,${li - 8}%)`); gr.addColorStop(0.55, `hsl(${hu},46%,${li + 5}%)`); gr.addColorStop(1, `hsl(${hu - 14},44%,${li + 9}%)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, y + 3); g.quadraticCurveTo(w / 2 + s * L * 0.5, y - L * 0.42, ex, ey); g.quadraticCurveTo(w / 2 + s * L * 0.6, y - L * 0.2, w / 2, y - 7); g.fill();
    g.strokeStyle = `hsla(${hu},40%,${li + 16}%,.7)`; g.lineWidth = 1; g.beginPath(); g.moveTo(w / 2, y - 2); g.quadraticCurveTo(w / 2 + s * L * 0.55, y - L * 0.31, ex, ey); g.stroke();
  }
});
/* cadde ağaçlarının yaprağı: küçük, sık, damarı ince. eski: önceki çizim yalnız rr() sırası kaymasın diye çalışır */
export const inceDal = (eski, tohum, h0, h1, s0, s1, l0, l1) => { eski.dispose(); let q = tohum; const R = (a, b) => { q = (q * 16807) % 2147483647; return a + (b - a) * q / 2147483647; };
  return card(1024, 1024, (g, w, h) => {
    const uc = []; g.strokeStyle = '#4b3d2a'; for (let i = 0; i < 9; i++) { const a = i * 0.698 + R(-0.25, 0.25), L = R(300, 455), k = R(-0.5, 0.5), P = u => { const b = a + k * u; return [w / 2 + Math.cos(b) * L * u, h / 2 + Math.sin(b) * L * u]; }; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h / 2); for (let u = 0.1; u < 1.01; u += 0.1) g.lineTo(...P(u)); g.stroke(); uc.push(P); }
    const Y = []; for (let i = 0; i < 250; i++) { const P = uc[i % 9], u = 0.12 + 0.88 * Math.sqrt(R(0, 1)), [x, y] = P(u), [x2, y2] = P(u - 0.05); Y.push([x, y, Math.atan2(y - y2, x - x2) + (i % 2 ? 1 : -1) * R(0.35, 1.25), R(48, 84), R(0.40, 0.58), R(h0, h1), R(s0, s1), R(l0, l1), R(0, 1)]); }
    Y.sort((a, b) => a[7] - b[7]); for (const [x, y, a, L, en, hu, sa, li, z] of Y) { const W = L * en, sap = 12; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = `hsl(${hu - 8},${sa}%,${li + 4}%)`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(sap, 0); g.stroke(); g.translate(sap, 0);
      const f = g.createLinearGradient(0, -W / 2, 0, W / 2); f.addColorStop(0, `hsl(${hu},${sa}%,${li + 3}%)`); f.addColorStop(0.5, `hsl(${hu},${sa + 3}%,${li + 1}%)`); f.addColorStop(0.52, `hsl(${hu + 3},${sa}%,${li - 4}%)`); f.addColorStop(1, `hsl(${hu + 3},${sa - 3}%,${li - 3}%)`); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.10, -W * 0.62, L * 0.55, -W * 0.72, L, 0); g.bezierCurveTo(L * 0.55, W * 0.72, L * 0.10, W * 0.62, 0, 0); g.fill();
      if (z > 0.72) { g.save(); g.clip(); g.fillStyle = `hsla(${hu - 38},${sa}%,${li + 2}%,.55)`; g.beginPath(); g.arc(L, 0, L * (z - 0.45), 0, 7); g.fill(); g.restore(); }
      g.strokeStyle = `hsla(${hu - 6},${sa - 6}%,${li + 12}%,.65)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.92, 0); g.stroke(); g.lineWidth = 0.8; for (let n = 1; n < 6; n++) for (const e of [-1, 1]) { const u = L * n * 0.145; g.beginPath(); g.moveTo(u, 0); g.lineTo(u + L * 0.13, e * W * 0.40 * Math.sin(Math.min(1, u / L + 0.2) * 3.1)); g.stroke(); } g.restore(); } }); };
export const sprig = (h0, h1, l0, l1, wide) => card(512, 512, (g, w, h) => {   // dalcık ve yapraklar
  const tw = []; g.strokeStyle = '#5d4e35'; g.lineWidth = 4;
  for (let i = 0; i < 7; i++) { const a = rr(0, 6.28), L = rr(120, 200), x = w / 2 + Math.cos(a) * L, y = h / 2 + Math.sin(a) * L; g.beginPath(); g.moveTo(w / 2, h / 2); g.quadraticCurveTo(w / 2 + Math.cos(a + 0.4) * L * 0.5, h / 2 + Math.sin(a + 0.4) * L * 0.5, x, y); g.stroke(); tw.push([a, L]); }
  for (let i = 0; i < 58; i++) {
    const [a0, L0] = tw[i % 7], k = rr(0.25, 1.05), x = w / 2 + Math.cos(a0 + 0.2 * (1 - k)) * L0 * k, y = h / 2 + Math.sin(a0 + 0.2 * (1 - k)) * L0 * k, a = a0 + (rnd() < 0.5 ? 1 : -1) * rr(0.3, 1.1), L = rr(56, 96), W = L * wide, hu = rr(h0, h1), li = rr(l0, l1);
    g.save(); g.translate(x, y); g.rotate(a);
    const gr = g.createLinearGradient(0, -W / 2, 0, W / 2); gr.addColorStop(0, `hsl(${hu},${rr(30, 44)}%,${li + 5}%)`); gr.addColorStop(0.49, `hsl(${hu},40%,${li + 2}%)`); gr.addColorStop(0.51, `hsl(${hu},42%,${li - 5}%)`); gr.addColorStop(1, `hsl(${hu},38%,${li - 3}%)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.25, -W * 0.75, L * 0.65, -W * 0.6, L, 0); g.bezierCurveTo(L * 0.65, W * 0.6, L * 0.25, W * 0.75, 0, 0); g.fill();
    g.save(); g.clip(); const hs = n => { const q = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return q - Math.floor(q); };   // kendi rastgelesi: rr() sırası kaymaz
    if (hs(1) > 0.45) { const s = hs(2) > 0.5 ? 1 : 0.12, q = g.createRadialGradient(L * s, 0, 0, L * s, 0, L * 0.6); q.addColorStop(0, `hsla(${hu - 26},46%,${li + 6}%,.5)`); q.addColorStop(1, `hsla(${hu - 26},46%,${li + 6}%,0)`); g.fillStyle = q; g.fillRect(0, -W, L, 2 * W); }
    for (let n = 0; n < 12; n++) { g.fillStyle = hs(n + 9) > 0.6 ? `hsla(${hu - 34},38%,${li - 9}%,.32)` : `hsla(${hu},44%,${li + 11}%,.20)`; g.beginPath(); g.arc(L * hs(n + 30), W * (hs(n + 50) - 0.5) * 1.2, 0.7 + 2.6 * hs(n + 70), 0, 7); g.fill(); }
    for (let n = 1; n < 9; n++) for (const s of [-1, 1]) { const u = L * (0.05 + n * 0.095), e = W * 0.52; g.lineWidth = 1.7; g.strokeStyle = `hsla(${hu + 4},44%,${Math.max(5, li - 12)}%,.30)`; g.beginPath(); g.moveTo(u + 1.4, 0); g.quadraticCurveTo(u + L * 0.07 + 1.4, s * e * 0.45, u + L * 0.17 + 1.4, s * e); g.stroke(); g.lineWidth = 0.75; g.strokeStyle = `hsla(${hu - 6},38%,${li + 17}%,.55)`; g.beginPath(); g.moveTo(u, 0); g.quadraticCurveTo(u + L * 0.07, s * e * 0.45, u + L * 0.17, s * e); g.stroke(); }
    g.restore(); g.strokeStyle = `hsla(${hu - 6},36%,${li + 18}%,.75)`; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.94, 0); g.stroke(); g.restore();
  }
});
export const whorl = () => card(512, 512, (g, w) => {            // papirüs tepesi: yıldız gibi açılan ince yapraklar
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rr(-0.1, 0.1), L = rr(190, 250), hu = rr(78, 104), li = rr(27, 42), e = [w / 2 + Math.cos(a) * L, w / 2 + Math.sin(a) * L], n = [-Math.sin(a) * 9, Math.cos(a) * 9]; const gr = g.createLinearGradient(w / 2, w / 2, ...e); gr.addColorStop(0, `hsl(${hu},44%,${li - 6}%)`); gr.addColorStop(1, `hsl(${hu - 12},46%,${li + 10}%)`); g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, w / 2); g.quadraticCurveTo(w / 2 + Math.cos(a) * L * 0.5 + n[0], w / 2 + Math.sin(a) * L * 0.5 + n[1], ...e); g.quadraticCurveTo(w / 2 + Math.cos(a) * L * 0.5 - n[0], w / 2 + Math.sin(a) * L * 0.5 - n[1], w / 2, w / 2); g.fill(); }
});
export const snake = () => card(64, 512, (g, w, h) => {
  const shape = i => { g.beginPath(); g.moveTo(w / 2, 4); g.quadraticCurveTo(w - i, h * 0.35, w - 12 - i, h); g.lineTo(12 + i, h); g.quadraticCurveTo(i, h * 0.35, w / 2, 4); };
  g.fillStyle = '#c6bf62'; shape(0); g.fill(); g.save(); shape(7); g.clip(); g.fillStyle = '#2c4a30'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 13) { g.strokeStyle = 'rgba(150,175,130,.55)'; g.lineWidth = rr(1, 4); g.beginPath(); g.moveTo(0, y); g.lineTo(w / 2, y + rr(-8, 8)); g.lineTo(w, y); g.stroke(); }
  g.restore();
});

/* ---- Yazılı yüzeyler ---- */
// LED kayan yazı: düşük çözünürlükte yazıp noktalara çevir
export function led(text, cols = 96) {
  const rows = 16, d = 8, [a, ag] = canvas(cols, rows, true);
  ag.font = '700 14px Arial, Helvetica, sans-serif'; ag.textBaseline = 'middle'; ag.fillStyle = '#fff'; ag.fillText(text, 1, 8.5);
  const px = ag.getImageData(0, 0, cols, rows).data, [c, g] = canvas(cols * d, rows * d);
  g.fillStyle = '#050505'; g.fillRect(0, 0, c.en, c.boy);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    g.fillStyle = px[(y * cols + x) * 4 + 3] > 105 ? '#fff' : '#101010';
    g.beginPath(); g.arc(x * d + 4, y * d + 4, 3.1, 0, 7); g.fill();
  }
  return tex(c);
}
export function letter(ch) {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#c8202c'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(7, 7, 114, 114, 5); g.fill();
  g.fillStyle = '#3e6272'; g.font = '500 104px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70);
  return tex(c, false);
}
export function slatLetter(ch) {                              // sokaktaki lamelli ışıklı kutular
  const [c, g] = canvas(256, 256), hash = ch === '#';
  g.fillStyle = hash ? '#b9b4b4' : '#6d2230'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 21) { g.fillStyle = 'rgba(20,8,10,.5)'; g.fillRect(0, y, 256, 6); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y + 6, 256, 2); }
  return tex(c, false);
}
export function menu(cols) {
  const [c, g] = canvas(512, 768);
  g.fillStyle = '#e9f1f4'; g.fillRect(0, 0, 512, 768);
  g.fillStyle = '#c0506a'; g.font = '900 84px Georgia, serif'; g.fillText('hello,', 30, 104);
  let y = 156;
  for (const [head, items] of cols) {
    g.strokeStyle = '#a04a55'; g.lineWidth = 2; g.strokeRect(26, y - 26, 460, 36);
    g.fillStyle = '#a04a55'; g.font = '700 27px "Courier New", monospace'; g.fillText(head, 36, y);
    g.fillStyle = '#33383c'; g.font = '700 22px "Courier New", monospace'; y += 31;
    for (const it of items) { g.fillText(it, 36, y); g.fillStyle = '#9aa5aa'; g.fillRect(330, y - 6, 156, 2); g.fillStyle = '#33383c'; y += 24.5; }
    y += 27;
  }
  // küçük oturan fincanlar
  g.strokeStyle = '#33383c'; g.lineWidth = 4;
  for (let i = 0; i < 5; i++) { const x = 66 + i * 90; g.strokeRect(x, 706, 38, 32); g.beginPath(); g.arc(x + 44, 721, 9, -1.4, 1.4); g.stroke(); }
  return tex(c, false);
}
export function abstractPoster() {
  const [c, g] = canvas(384, 768);
  g.fillStyle = '#58738a'; g.fillRect(0, 0, 384, 768);
  g.fillStyle = '#e8e1d2'; g.beginPath(); g.arc(210, 250, 130, 0, 7); g.fill();
  g.fillStyle = '#e0702a'; g.beginPath(); g.roundRect(130, 380, 150, 230, 24); g.fill();
  g.fillStyle = '#2d3b4d'; g.fillRect(0, 640, 384, 128);
  g.fillStyle = '#fff'; g.font = '900 60px Georgia, serif'; g.fillText('hello,', 40, 722);
  return tex(c, false);
}
export function mural() {                                     // orijinal resmin yerine kendi soyut çizimim
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = '#efe6e2'; g.fillRect(0, 0, 1024, 1024);
  const cols = ['#e79aa8', '#d9546a', '#b3202f', '#f3c4cb', '#ffffff', '#2a2526'];
  for (let i = 0; i < 70; i++) {
    const a = rr(0, 6.28), R = rr(330, 620), x = 512 + Math.cos(a) * R, y = 480 + Math.sin(a) * R;
    g.fillStyle = cols[rnd() * cols.length | 0]; g.beginPath(); g.ellipse(x, y, rr(20, 110), rr(20, 90), rr(0, 3), 0, 7); g.fill();
  }
  for (let i = 0; i < 40; i++) { const x = rr(0, 1024), y = rr(620, 900); g.fillStyle = cols[1 + (rnd() * 2 | 0)]; g.fillRect(x, y, rr(5, 16), rr(60, 300)); }
  palyacolar(g); g.fillStyle = '#231f20'; g.beginPath(); g.ellipse(560, 112, 150, 66, -0.06, 0, 7); g.fill(); g.beginPath(); g.moveTo(520, 160); g.lineTo(566, 214); g.lineTo(590, 158); g.fill();
  g.fillStyle = '#fff'; g.font = 'italic 900 92px Georgia, serif'; g.textAlign = 'center'; g.fillText('hello,', 560, 138);
  return tex(c, false);
}
export function textSign(lines, color, font, w = 512, h = 256, lh = 90) {
  const [c, g] = canvas(w, h);
  g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh));
  return tex(c, false);
}
// Depo kapısındaki dikey yazı
export function depoText() {
  const [c, g] = canvas(128, 512);
  g.strokeStyle = g.fillStyle = '#7a1410'; g.font = '700 84px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [...'DEPO'].forEach((ch, i) => g.fillText(ch, 64, 66 + i * 126));
  return tex(c, false);
}
// Lavabo kapılarındaki boy boyunca çizgi figür: kadın ve erkek
export function figure(kind) {
  const [c, g] = canvas(512, 1024), k = kind === 'kadin';
  g.fillStyle = g.strokeStyle = '#8f1610'; g.lineWidth = 27; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(256, 74, 52, 70, 0, 0, 7); g.fill();
  const L = pts => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); };
  if (k) { L([[172, 178], [96, 470]]); L([[340, 178], [416, 470]]); L([[222, 178], [140, 566], [150, 604], [362, 604], [372, 566], [290, 178]]); }
  else { L([[128, 178], [128, 520]]); L([[384, 178], [384, 520]]); L([[186, 178], [186, 604], [326, 604], [326, 178]]); }
  L([[k ? 214 : 200, 668], [k ? 214 : 200, 1000]]); L([[k ? 298 : 312, 668], [k ? 298 : 312, 1000]]);
  return tex(c, false);
}
export function helloSticker() {                                  // üst aynadaki tombul harfli yazı
  const [c, g] = canvas(512, 256);
  g.font = '900 170px "Arial Rounded MT Bold", "Cooper Black", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = '#e2c9a6'; g.lineWidth = 22; g.strokeText('hello', 256, 110); g.fillText('hello', 256, 110);
  g.strokeStyle = '#1c1a19'; g.lineWidth = 7; g.beginPath(); g.moveTo(190, 222); g.bezierCurveTo(220, 190, 250, 252, 280, 214); g.bezierCurveTo(300, 196, 316, 240, 330, 208); g.stroke();
  return tex(c, false);
}
export function receiver() {                                      // arka salondaki radyo temalı pano, kendi çizimim
  const [c, g] = canvas(1536, 768), m = g.createLinearGradient(0, 0, 0, 768); m.addColorStop(0, '#d5d1ca'); m.addColorStop(1, '#a9a49b'); g.fillStyle = m; g.fillRect(0, 0, 1536, 768);
  for (let y = 0; y < 768; y += 2) { g.fillStyle = `rgba(255,255,255,${rr(0, 0.07)})`; g.fillRect(0, y, 1536, 1); }
  g.fillStyle = '#151414'; g.beginPath(); g.roundRect(60, 90, 1130, 300, 12); g.fill(); g.fillStyle = '#d9b27a'; g.fillRect(96, 150, 1058, 5); g.fillRect(96, 250, 1058, 3); g.font = '600 34px Arial'; g.fillStyle = '#e8dcc6';
  for (let i = 0; i < 12; i++) { g.fillText(String(88 + i * 2), 100 + i * 90, 210); for (let k = 0; k < 5; k++) g.fillRect(104 + i * 90 + k * 18, 162, 2, k ? 12 : 24); } g.fillStyle = '#d8452c'; g.fillRect(610, 120, 6, 200); g.fillStyle = '#e8dcc6'; g.font = '700 38px Arial'; g.fillText('hello, fm stereo', 100, 352);
  const knob = (x, y, r) => { const q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, '#f2efe9'); q.addColorStop(0.75, '#8d8880'); q.addColorStop(1, '#3a3835'); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 6, y + 10, r, 0, 7); g.fill(); g.fillStyle = '#23211f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 0.78, 0, 7); g.fill(); g.strokeStyle = '#1c1a19'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - r * 0.3); g.lineTo(x, y - r * 0.75); g.stroke(); };
  knob(1350, 220, 104); knob(1350, 530, 104); for (const x of [150, 310, 1010, 1140]) knob(x, 560, 50);
  for (let i = 0; i < 7; i++) { const x = 440 + i * 76; g.fillStyle = '#23211f'; g.fillRect(x, 470, 10, 190); const y = 500 + rr(0, 110); g.fillStyle = '#e9e5dd'; g.beginPath(); g.roundRect(x - 17, y, 44, 26, 5); g.fill(); g.fillStyle = '#23211f'; g.fillRect(x - 17, y + 11, 44, 3); }
  return tex(c, false);
}
export function dessertBoard() {                                  // tatlı panosu, kendi çizimim
  const [c, g] = canvas(384, 768); g.fillStyle = '#c23f8d'; g.fillRect(0, 0, 384, 768);
  const P = [['#c98a45', '#8c2f28'], ['#6b1838', '#d8586b'], ['#3b1d12', '#7a4a2a'], ['#f0d596', '#c98a45']];
  P.forEach(([a, b], i) => { const y = 14 + i * 188; const q = g.createLinearGradient(0, y, 280, y + 176); q.addColorStop(0, '#8fb3d2'); q.addColorStop(1, '#d9d2c8'); g.fillStyle = q; g.fillRect(14, y, 274, 176);
    g.fillStyle = '#f7f3ec'; g.beginPath(); g.ellipse(190, y + 108, 84, 50, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(190, y + 112, 60, 32, 0, 0, 7); g.fill();
    for (const [x, yy, k] of [[84, y + 74, 1], [190, y + 92, 0.9]]) { g.fillStyle = a; g.beginPath(); g.moveTo(x - 50 * k, yy + 30 * k); g.lineTo(x + 46 * k, yy + 8 * k); g.lineTo(x + 40 * k, yy + 42 * k); g.lineTo(x - 48 * k, yy + 58 * k); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(x - 52 * k, yy + 30 * k); g.lineTo(x - 4 * k, yy - 24 * k); g.lineTo(x + 48 * k, yy + 8 * k); g.fill(); for (let j = 0; j < 14; j++) { g.fillStyle = `rgba(255,255,255,${rr(0.1, 0.4)})`; g.beginPath(); g.arc(x + rr(-30, 28) * k, yy + rr(-6, 20) * k, rr(1.5, 4), 0, 7); g.fill(); } } });
  g.save(); g.translate(338, 384); g.rotate(Math.PI / 2); g.fillStyle = '#5a1b6e'; g.font = '900 72px "Arial Rounded MT Bold", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('hello kermes', 0, 0, 720); g.restore();
  return tex(c, false);
}
export function tag(text) {
  const [c, g] = canvas(192, 128); g.fillStyle = '#17150f'; g.fillRect(0, 0, 192, 128); g.fillStyle = '#e9ddc4'; g.font = 'italic 34px "Segoe Print", "Comic Sans MS", cursive'; g.textAlign = 'center'; text.split(' ').forEach((l, i, A) => g.fillText(l, 96, 72 + (i - (A.length - 1) / 2) * 38, 176)); return tex(c, false);
}
export function fridge() {
  const [c, g] = canvas(512, 512), q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#eaf6fa'); q.addColorStop(1, '#8fb6c6'); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
  for (const y of [250, 500]) { g.fillStyle = '#6f8b96'; g.fillRect(0, y - 6, 512, 6); for (let i = 0; i < 9; i++) { const x = 10 + i * 56, h = rr(130, 190); g.fillStyle = ['#f4f7f8', '#3f7fb0', '#f4f7f8', '#4c9a6a'][rnd() * 4 | 0]; g.fillRect(x, y - 6 - h, 46, h); g.fillStyle = '#ffffff'; g.fillRect(x + 6, y - h * 0.65, 34, h * 0.28); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x + 38, y - 6 - h, 8, h); } }
  return tex(c, false);
}
export function pebbles() {                                       // terastaki beyaz çakıllı hello panosu
  const [c, g] = canvas(512, 896); g.fillStyle = '#d2a35c'; g.fillRect(0, 0, 512, 896);
  for (let i = 0; i < 2600; i++) { const x = rr(0, 512), y = rr(0, 896), r = rr(9, 19), q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r); q.addColorStop(0, '#fffdf8'); q.addColorStop(0.7, '#e4ded3'); q.addColorStop(1, '#a99e8d'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * rr(0.65, 1), rr(0, 3), 0, 7); g.fill(); }
  for (const [x, y] of [[90, 130], [420, 210], [110, 720], [400, 800], [250, 640]]) { const q = g.createRadialGradient(x, y, 0, x, y, 130); q.addColorStop(0, 'rgba(255,176,40,.75)'); q.addColorStop(1, 'rgba(255,176,40,0)'); g.fillStyle = q; g.fillRect(x - 130, y - 130, 260, 260); }
  g.fillStyle = '#16120f'; g.font = 'italic 900 150px Georgia, serif'; g.textAlign = 'center'; g.fillText('hello', 262, 440); return tex(c, false);
}
const EL = 'M0 100C35 90 70 20 55 -5C45 -22 28 0 28 40L22 105C30 60 55 42 66 55C76 68 62 100 74 104C86 107 98 90 108 78C128 78 140 62 128 54C114 46 102 70 106 86C110 106 134 106 152 84C178 50 196 10 184 -6C174 -18 160 6 160 44C160 80 162 106 180 104C192 102 202 90 210 78C234 44 248 10 238 -6C228 -18 214 6 214 44C214 80 216 106 234 104C244 103 252 94 258 84C262 62 280 50 294 56C312 64 308 100 286 104C264 106 256 84 268 66C276 54 292 58 300 66C308 72 322 70 336 60';
export function rug() {
  const [c, g] = canvas(1024, 512); g.scale(2, 2); g.beginPath(); g.roundRect(4, 4, 504, 248, 84); g.clip();
  for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? '#e8b7a6' : '#cf6a35'; g.fillRect(x * 32, y * 32, 32, 32); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.12)'; g.fillRect(rr(0, 512), rr(0, 256), 1.5, 4); } g.strokeStyle = '#b5532a'; g.lineWidth = 10; g.beginPath(); g.roundRect(9, 9, 494, 238, 80); g.stroke();
  // el yazısı hello: tek çizgide, kendi harflerim
  const yol = new Path2D(EL);
  g.save(); g.translate(256 - 168 * 1.02, 128 - 48 * 1.02); g.scale(1.02, 1.02); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fbf1e4'; g.lineWidth = 25; g.stroke(yol); g.strokeStyle = '#2a1712'; g.lineWidth = 13; g.stroke(yol); g.restore();
  return tex(c, false);
}
export function bagLabel(bg, fg) {
  const [c, g] = canvas(64, 96);
  g.fillStyle = bg; g.fillRect(0, 0, 64, 96); g.fillStyle = fg; g.fillRect(10, 34, 44, 40);
  g.fillStyle = bg; g.font = '700 14px Georgia, serif'; g.textAlign = 'center'; g.fillText('hello,', 32, 58);
  return tex(c, false);
}
export function cupSplash() {
  const [c, g] = canvas(128, 64);
  g.fillStyle = '#f5f2ee'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#26262a';
  for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(rr(0, 128), rr(0, 64), rr(0.6, 4), rr(0.6, 3), rr(0, 3), 0, 7); g.fill(); }
  return tex(c);
}
export function radial() {
  const [c, g] = canvas(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 10; i++) gr.addColorStop(i / 10, `rgba(255,255,255,${(1 - i / 10) ** 2.2})`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return tex(c, false);
}
export function sky(top, mid, low, night) {
  const [c, g] = canvas(1024, 512), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, top); gr.addColorStop(0.42, mid); gr.addColorStop(0.52, low); gr.addColorStop(1, low);
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  if (night) for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${rr(0.15, 0.7)})`; g.fillRect(rr(0, 1024), rr(0, 210), 1, 1); }
  else for (let i = 0; i < 60; i++) {
    const r = rr(30, 110), x = rr(r, 1024 - r), y = rr(60, 230), q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const t = tex(c, false); t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
// Mobilyaların zemine düşen yumuşak temas gölgesi
export function contactShadows(prints, x0, x1, z0, z1, ppm) {
  const [c, g] = canvas(Math.round((x1 - x0) * ppm), Math.round((z1 - z0) * ppm));
  for (const p of prints) {
    g.save(); g.shadowColor = `rgba(0,0,0,${p.a})`; g.shadowBlur = p.blur * ppm; g.shadowOffsetX = 9000;
    g.translate((p.x - x0) * ppm - 9000, (p.z - z0) * ppm); g.rotate(-p.ry);
    g.fillStyle = '#000'; g.fillRect(-p.w / 2 * ppm, -p.d / 2 * ppm, p.w * ppm, p.d * ppm); g.restore();
  }
  return tex(c, false);
}

/* Yüzey ayrıntısı için döşenebilir gürültü: rg = eğim, b = ince yükseklik, a = geniş leke. Kendi rastgelesini kullanır */
export function yuzeyGurultu(N = 512) {
  const per = (p, s) => { let t = s; const L = Float32Array.from({ length: p * p }, () => ((t = t * 16807 % 2147483647) - 1) / 2147483646), o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * p, Y = y / N * p, i = X | 0, j = Y | 0, f = X - i, g = Y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), q = (a, b) => L[(a % p) + (b % p) * p]; o[x + y * N] = (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; } return o; };
  const top = (L, s) => { const o = new Float32Array(N * N); let a = 0.5, w = 0; L.forEach((p, k) => { const q = per(p, s + k * 977); for (let i = 0; i < o.length; i++) o[i] += q[i] * a; w += a; a *= 0.62; }); for (let i = 0; i < o.length; i++) o[i] /= w; return o; };
  const h = top([16, 32, 64, 128, 256], 4711), g = top([4, 8, 16, 32, 64], 9001), D = new Uint8Array(N * N * 4), k = v => Math.max(0, Math.min(255, Math.round(v))), al = (x, y) => h[((x + N) % N) + ((y + N) % N) * N];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = x + y * N; D[i * 4] = k(127.5 - (al(x + 1, y) - al(x - 1, y)) * 520); D[i * 4 + 1] = k(127.5 - (al(x, y + 1) - al(x, y - 1)) * 520); D[i * 4 + 2] = k((h[i] - 0.5) * 420 + 127.5); D[i * 4 + 3] = k((g[i] - 0.5) * 420 + 127.5); }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 16; t.needsUpdate = true; return t;
}
// Bardaklı camın üstündeki kalın siyah yazı
export function helloScript() {                                 // camın üstündeki kalın fırça yazısı
  const [c, g] = canvas(1024, 512), yol = new Path2D(EL); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#080503';
  g.save(); g.translate(512 - 168 * 2.45, 215 - 48 * 2.45); g.scale(2.45, 2.45); g.lineWidth = 25; g.stroke(yol); g.restore();
  g.font = '600 46px "Comic Sans MS", "Segoe Print", Arial, sans-serif'; g.textAlign = 'center'; g.save(); g.translate(560, 440); g.rotate(-0.02); g.fillText('ROASTERY CO', 0, 0); g.restore();
  return tex(c, false);
}
// Kutudaki yazı: tok, serifli, hafif yukarı kayan "hello", altında ince el yazısı
export function kalinHello() {
  const [c, g] = canvas(1024, 512); g.fillStyle = g.strokeStyle = '#0a0502'; g.lineCap = g.lineJoin = 'round';
  const yol = (d, w) => { g.lineWidth = w; g.stroke(new Path2D(d)); }, dolu = d => g.fill(new Path2D(d));
  const oyuk = (x, y, a, b, r, q, s, u, v, w) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.ellipse(q, s, u, v, w, 0, 7); g.fill('evenodd'); };
  // h
  dolu('M62 92C92 66 142 40 168 48C186 54 184 80 178 116L160 214C186 178 232 168 262 190C290 212 284 252 274 300C270 324 274 336 292 332C304 330 306 346 290 358C262 380 214 378 204 346C196 318 216 276 210 250C204 230 176 238 160 264C148 286 146 310 146 334C150 344 156 352 146 362C124 372 66 372 46 362C36 352 50 344 58 330C74 290 92 190 98 132C98 112 82 118 66 116C52 112 52 100 62 92Z');
  // e
  oyuk(392, 286, 92, 96, 0.12, 388, 250, 34, 22, -0.42); g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 17; g.beginPath(); g.moveTo(398, 306); g.quadraticCurveTo(450, 300, 500, 270); g.stroke(); g.restore();
  // l, l
  for (const x of [0, 128]) dolu(`M${512 + x} 104C${540 + x} 80 ${590 + x} 56 ${614 + x} 64C${632 + x} 72 ${626 + x} 98 ${620 + x} 130C${608 + x} 200 ${590 + x} 268 ${590 + x} 312C${590 + x} 332 ${604 + x} 334 ${618 + x} 328C${632 + x} 324 ${634 + x} 340 ${620 + x} 354C${590 + x} 382 ${528 + x} 386 ${514 + x} 344C${504 + x} 300 ${536 + x} 204 ${544 + x} 144C${544 + x} 124 ${530 + x} 130 ${516 + x} 128C${502 + x} 124 ${502 + x} 112 ${512 + x} 104Z`);
  // o
  oyuk(872, 282, 106, 98, -0.1, 874, 272, 34, 46, 0.42);
  // harfleri bağlayan taban
  yol('M286 344C300 352 316 346 326 336M470 346C490 356 508 350 520 340M614 344C630 350 640 346 650 338M744 344C762 350 778 344 792 334', 22);
  g.fillStyle = '#3a1206'; g.font = '500 47px "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive'; g.textAlign = 'center'; g.save(); g.translate(560, 432); g.rotate(0.015); g.fillText('ROASTERY  CO', 0, 0); g.restore();
  return tex(c, false);
}
// Kutunun içindeki karton bardak. u<.5 yan yüz (v: dip → ağız), u>.5 dip ve kapak
const damga = (g, x, y, r, renk) => { g.save(); g.translate(x, y); g.fillStyle = renk; g.beginPath(); g.ellipse(0, 0, r * 0.62, r, 0.25, 0, 7); g.fill(); g.restore(); };
export function bardakYuz() { const [c, g] = canvas(256, 128); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 128); damga(g, 62, 66, 17, '#2a211d'); return tex(c); }
export function bardakIsik() {                                  // gece arkadan vuran ışık: gövde koyu, ağız ve dip kenarı kızarık, kapaklar parlak
  const [c, g] = canvas(256, 128), k = g.createLinearGradient(0, 128, 0, 0);
  for (const [a, q] of [[0, '#d89030'], [0.07, '#8a5a1e'], [0.2, '#3a2710'], [0.6, '#30200e'], [0.82, '#5c3d17'], [0.9, '#a86c22'], [0.93, '#6a4418'], [1, '#ffb040']]) k.addColorStop(a, q); g.fillStyle = k; g.fillRect(0, 0, 128, 128);
  const y = g.createLinearGradient(0, 0, 128, 0); for (const [a, q] of [[0, 'rgba(255,170,60,.42)'], [0.18, 'rgba(255,170,60,.05)'], [0.5, 'rgba(255,170,60,0)'], [0.8, 'rgba(255,170,60,.08)'], [1, 'rgba(255,170,60,.42)']]) y.addColorStop(a, q); g.fillStyle = y; g.fillRect(0, 0, 128, 128);
  damga(g, 62, 66, 17, 'rgba(8,4,1,.8)');
  g.fillStyle = '#ffb040'; g.fillRect(128, 0, 128, 128); const d = g.createRadialGradient(192, 64, 4, 192, 64, 60); d.addColorStop(0, '#c07a28'); d.addColorStop(0.72, '#cf862c'); d.addColorStop(0.8, '#8a561c'); d.addColorStop(0.88, '#f0a43a'); d.addColorStop(1, '#ffb848'); g.fillStyle = d; g.fillRect(128, 6, 128, 116);
  return tex(c, false);
}
export function harf(ch) {
  const [c, g] = canvas(256, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = (ch === '#' ? '700 190px' : '700 215px') + ' "Helvetica Neue", Arial, sans-serif'; g.lineJoin = 'round';
  g.fillStyle = '#ffffff'; g.fillText(ch, 128, ch === '#' ? 134 : 'hl'.includes(ch) ? 134 : 116); return tex(c, false);
}


/* ---- Sokak ---- */
const rnd512 = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (s - Math.floor(s)) * 512; };
export function blok(wall, o = {}) {                              // iki aks, iki kat
  const [c, g] = canvas(1536, 1536); g.scale(3, 3); g.fillStyle = wall; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${rr(0, 1) < 0.5 ? '0,0,0' : '255,255,255'},${rr(0, 0.035)})`; g.fillRect(rr(0, 512), rr(0, 512), rr(6, 60), rr(2, 14)); }
  if (o.serit) { g.fillStyle = o.serit; g.fillRect(0, 0, 60, 512); g.fillStyle = '#4e4d50'; g.fillRect(60, 0, 8, 512); }
  for (let i = 0; i < 8; i++) rr(0, 1);      // eski pencere çizimindeki çağrılar: rastgele sıra kaymasın. Pencereler artık cephe.js gölgelendiricisinde
  for (let i = 0; i < 60; i++) { const x = rnd512(i, 1), y = rnd512(i, 2), r = 14 + rnd512(i, 3) * 0.09, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, i % 2 ? 'rgba(60,50,40,.05)' : 'rgba(255,250,240,.06)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  return tex(c);
}
export function tabela(t, bg, fg, oran) {
  const [c, g] = canvas(Math.min(1024, Math.round(96 * oran)), 96); g.fillStyle = bg; g.fillRect(0, 0, c.en, 96); g.fillStyle = fg; g.font = '700 58px Archivo, "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, c.en / 2, 51, c.en - 24); return tex(c, false);
}
export function afis(renk) { const [c, g] = canvas(256, 384); g.fillStyle = renk; g.fillRect(0, 0, 256, 384); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(40, 60, 90, 120); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(170, 270, 70, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(24, 300, 120, 12); g.fillRect(24, 324, 80, 12); return tex(c, false); }
export function pano() {                                          // refüjdeki reklam panosu, uydurma
  const [c, g] = canvas(768, 448); g.fillStyle = '#e8662c'; g.fillRect(0, 0, 768, 448); g.fillStyle = '#f7f5f0'; g.beginPath(); g.moveTo(250, 0); g.bezierCurveTo(420, 160, 200, 300, 330, 448); g.lineTo(768, 448); g.lineTo(768, 330); g.bezierCurveTo(560, 380, 520, 160, 768, 90); g.lineTo(768, 0); g.fill();
  g.fillStyle = '#3f7fc4'; g.beginPath(); g.ellipse(150, 330, 95, 130, 0.2, 0, 7); g.fill(); g.fillStyle = '#e9b48f'; g.beginPath(); g.arc(160, 165, 48, 0, 7); g.fill(); g.fillStyle = '#d3461f'; g.font = '800 62px Archivo, Arial'; g.fillText('SAĞLIKLI', 400, 200); g.fillText('ADIMLAR', 400, 268); return tex(c, false);
}
export function levha(k) {
  const [c, g] = canvas(256, 256); g.lineJoin = 'round';
  if (k === '30') { g.fillStyle = '#c4161c'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#fbfaf6'; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '700 116px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('30', 128, 136); return tex(c, false); }
  g.fillStyle = '#c4161c'; g.beginPath(); g.moveTo(128, 10); g.lineTo(250, 236); g.lineTo(6, 236); g.fill(); g.fillStyle = '#fbfaf6'; g.beginPath(); g.moveTo(128, 60); g.lineTo(208, 212); g.lineTo(48, 212); g.fill();
  g.fillStyle = g.strokeStyle = '#111'; g.beginPath(); g.arc(130, 100, 10, 0, 7); g.fill(); g.lineWidth = 11; g.lineCap = 'round'; for (const p of [[128, 116, 126, 150], [126, 150, 106, 186], [126, 150, 146, 184], [128, 122, 106, 142], [128, 122, 150, 140]]) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); } g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(74 + i * 27, 206); g.lineTo(80 + i * 24, 194); g.stroke(); } return tex(c, false);
}

export function yananPencere() {                                  // gece: 8 aks x 8 kat, kimi pencereler ışıklı
  const [c, g] = canvas(1024, 1024); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { if (rr(0, 1) > 0.42) continue; const k = rr(0.35, 1), s = rr(0, 1) < 0.2 ? [215, 225, 255] : [255, 196, 118]; g.fillStyle = `rgb(${s.map(v => v * k | 0)})`; g.fillRect(x * 128 + 42, y * 128 + 34, 65, 56); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x * 128 + 62, y * 128 + 33, 3, 58); g.fillRect(x * 128 + 84, y * 128 + 33, 3, 58); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x * 128 + 42, y * 128 + 34, rr(6, 20), 56); }
  const t = tex(c); t.repeat.set(0.25, 0.25); return t;
}

export function ledYazi(t, w = 512, h = 128, px = 96, renk = '#ffb01f') { const [c, g] = canvas(w, h); g.fillStyle = '#0b0a08'; g.fillRect(0, 0, w, h); g.fillStyle = renk; g.font = `700 ${px}px "DejaVu Sans Mono", Menlo, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4, w - 20); g.fillStyle = 'rgba(11,10,8,.55)'; for (let x = 0; x < w; x += 5) g.fillRect(x, 0, 1.4, h); for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.4); return tex(c, false); }
export function durakLevha() { const [c, g] = canvas(256, 384); g.fillStyle = '#17489a'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#fff'; g.fillRect(28, 24, 200, 170); g.fillStyle = '#17489a'; g.beginPath(); g.roundRect(62, 44, 132, 116, 16); g.fill(); g.fillStyle = '#fff'; g.fillRect(76, 60, 104, 50); g.beginPath(); g.arc(88, 136, 10, 0, 7); g.arc(168, 136, 10, 0, 7); g.fill(); g.fillStyle = '#17489a'; g.fillRect(74, 160, 22, 18); g.fillRect(160, 160, 22, 18); g.fillStyle = '#fff'; g.font = '700 44px Archivo, Arial'; g.textAlign = 'center'; g.fillText('DURAK', 128, 250); g.fillStyle = '#f0b91d'; g.fillRect(64, 280, 128, 74); g.fillStyle = '#16140f'; g.font = '800 46px Archivo, Arial'; g.fillText('95 B24', 128, 333); return tex(c, false); }

export function beyaz() { const [c, g] = canvas(4, 4); g.fillStyle = '#fff6e2'; g.fillRect(0, 0, 4, 4); return tex(c, false); }

export function cakilTas() {
  const [c, g] = canvas(512, 512); g.fillStyle = '#4a3c30'; g.fillRect(0, 0, 512, 512);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { const x = r() * 512, y = r() * 512, a = 5 + r() * 9, b = a * (0.6 + r() * 0.35), q = r() * 3, l = 34 + r() * 40; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { if (x + dx < -20 || x + dx > 532 || y + dy < -20 || y + dy > 532) continue; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + dx + 1.5, y + dy + 2, a, b, q, 0, 7); g.fill(); g.fillStyle = `hsl(${22 + r() * 16} ${14 + r() * 16}% ${l}%)`; g.beginPath(); g.ellipse(x + dx, y + dy, a, b, q, 0, 7); g.fill(); } }
  return tex(c);
}

export function yayilma() {                                     // LED'in yüzeye yayılan ışığı: üst kenar parlak, aşağı doğru söner
  const [c, g] = canvas(16, 128), k = g.createLinearGradient(0, 0, 0, 128); for (let i = 0; i <= 10; i++) { const t = i / 10, v = Math.round(255 * (1 - t) ** 2.4); k.addColorStop(t, `rgb(${v},${v},${v})`); }
  g.fillStyle = k; g.fillRect(0, 0, 16, 128); return tex(c, false);
}

export const BANT = [                                            // kutudaki LED şeridin göründüğü yerler (0-1, sol üstten)
  [[0.58, 0.18], [0.66, 0.225], [0.74, 0.265]], [[0.82, 0.365], [0.8, 0.44], [0.69, 0.5]], [[0.8, 0.72], [0.8, 0.82], [0.755, 0.93]],
  [[0.09, 0.285], [0.19, 0.345], [0.3, 0.38]], [[0.01, 0.545], [0.09, 0.53], [0.15, 0.47]], [[0.01, 0.875], [0.05, 0.95], [0.2, 0.975]], [[0.66, 0.97], [0.72, 0.95], [0.78, 0.975]]];
export function isikBandi() {                                    // bardakların arasından parlayan LED bant: ince parlak çizgi, çevresinde geniş turuncu hale
  const [c, g] = canvas(384, 640); g.fillStyle = '#000'; g.fillRect(0, 0, 384, 640); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
  for (const y of BANT) { const p = new Path2D(), q = y.map(([a, b]) => [a * 384, b * 640]); p.moveTo(...q[0]); p.quadraticCurveTo(...q[1], ...q[2]);
    for (const [w, k] of [[120, 'rgba(255,128,0,.05)'], [90, 'rgba(255,130,0,.06)'], [64, 'rgba(255,136,0,.09)'], [44, 'rgba(255,146,0,.12)'], [28, 'rgba(255,158,0,.18)'], [16, 'rgba(255,186,30,.4)'], [8, 'rgba(255,226,120,.95)']]) { g.lineWidth = w; g.strokeStyle = k; g.stroke(p); } }
  const b = canvas(384, 640); b[1].filter = `blur(${3 * b[0].width / 384}px)`; b[1].drawImage(c, 0, 0, 384, 640); return tex(b[0], false);
}
