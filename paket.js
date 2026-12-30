/* Hazır sahne paketi (sahne-0..9.bin): sabit geometri ve hesaplanmış ışık, tekrarlanan köşeleri birleştirilmiş hâlde.
   Yazan: arac/sahne.cjs (sayfayı ?paket=1 ile açar). Telefon 15 milyon köşeyi kendisi üretmek yerine 4 milyonu hazır indirir. */
import * as THREE from 'three';
export const PARCA = 10, KS = 8192, US = 16384;                             // konum 0.12 mm, doku yeri 1/16384 adımla
const zz = v => (v << 1) ^ (v >> 31), dz = v => (v >>> 1) ^ -(v & 1);

/* ---- yazma (yalnız arac/sahne.cjs) ---- */
function sikis(m) {
  const g = m.geometry, A = g.attributes, P = A.position.array, N = A.normal.array, U = A.uv.array, L = A.bLamp?.array, D = A.bDay?.array, n = A.position.count, nk = m.name === 'dis' ? 127 : 32767, W = L ? 10 : 8;
  let cap = 1; while (cap < n * 2) cap *= 2; const T = new Int32Array(cap).fill(-1), K = new Int32Array(n * W), I = new Uint32Array(n), k = new Int32Array(W); let u = 0;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) { k[c] = Math.round(P[i * 3 + c] * KS); k[3 + c] = Math.round(Math.max(-1, Math.min(1, N[i * 3 + c])) * nk); } for (let c = 0; c < 2; c++) k[6 + c] = Math.round(U[i * 2 + c] * US);
    if (L) { k[8] = L[i * 4] | L[i * 4 + 1] << 8 | L[i * 4 + 2] << 16 | L[i * 4 + 3] << 24; k[9] = D[i * 4] | D[i * 4 + 1] << 8 | D[i * 4 + 2] << 16 | D[i * 4 + 3] << 24; }
    let h = 2166136261; for (let c = 0; c < W; c++) { h = Math.imul(h ^ k[c], 16777619); h ^= h >>> 13; } h = (h >>> 0) & (cap - 1);
    for (;;) { const j = T[h]; if (j < 0) { T[h] = u; K.set(k, u * W); I[i] = u++; break; } let e = true; for (let c = 0; c < W; c++) if (K[j * W + c] !== k[c]) { e = false; break; } if (e) { I[i] = j; break; } h = (h + 1) & (cap - 1); }
  }
  return { b: m.userData.sira, ad: m.name, nv: u, ni: n, L: L ? 1 : 0, K, W, I };
}
const boyut = q => q.ni * 3 + q.nv * (q.ad === 'dis' ? 23 : 26) + (q.L ? q.nv * 8 : 0);
export async function paketYaz(meshes, sayi) {
  const Q = meshes.map((m, i) => Object.assign(sikis(m), { s: i })), top = Q.reduce((a, q) => a + boyut(q), 0), dos = []; let par = [], bu = 0;
  for (const q of Q) { par.push(q); bu += boyut(q); if (bu > top / PARCA && dos.length < PARCA - 1) { dos.push(par); par = []; bu = 0; } } dos.push(par); while (dos.length < PARCA) dos.push([]);
  const cik = []; for (const L of dos) {
    const bas = new TextEncoder().encode(JSON.stringify({ sayi, top: Q.length, L: L.map(({ s, b, ad, nv, ni, L }) => ({ s, b, ad, nv, ni, L })) })), B = new Uint8Array(4 + bas.length + L.reduce((a, q) => a + boyut(q), 0)); new DataView(B.buffer).setUint32(0, bas.length, true); B.set(bas, 4); let o = 4 + bas.length;
    const yaz = (n, by, f) => { for (let i = 0; i < n; i++) { const v = f(i); for (let c = 0; c < by; c++) B[o + c * n + i] = v >>> (c * 8); } o += n * by; };
    for (const { K, W, I, nv, ni, ad, L: isik } of L) {
      let us = 0; yaz(ni, 3, i => { const v = us - I[i]; if (!v) us++; return v; });
      const fark = (c, by) => yaz(nv, by, i => zz(K[i * W + c] - (i ? K[(i - 1) * W + c] : 0))); for (const c of [0, 1, 2]) fark(c, 4); for (const c of [3, 4, 5]) yaz(nv, ad === 'dis' ? 1 : 2, i => K[i * W + c] - (i ? K[(i - 1) * W + c] : 0));   // taşma sorun değil: okurken aynı genişlikte toplanır
       for (const c of [6, 7]) fark(c, 4);
      if (isik) for (const c of [8, 9]) for (const [k, y] of [[8, -1], [0, 8], [16, 8], [24, -1]]) { const al = i => (K[i * W + c] >>> k) - (y < 0 ? 0 : K[i * W + c] >>> y) & 255; yaz(nv, 1, i => al(i) - (i ? al(i - 1) : 0) & 255); }
    }
    cik.push(new Uint8Array(await new Response(new Blob([B]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()));
  } return cik;
}

/* ---- okuma ---- */
export function paketAc(buf, hedef) {
  const B = new Uint8Array(buf), nb = new DataView(buf).getUint32(0, true), bas = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + nb))); let o = 4 + nb;
  for (const q of bas.L) {
    const { nv, ni, ad } = q, g = new THREE.BufferGeometry(), I = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni), koy = (k, a, s, nr) => g.setAttribute(k, new THREE.BufferAttribute(a, s, nr));
    for (let i = 0, us = 0; i < ni; i++) { const v = B[o + i] | B[o + ni + i] << 8 | B[o + 2 * ni + i] << 16; I[i] = us - v; if (!v) us++; } o += ni * 3;
    const d4 = (A, s, c, bol) => { let v = 0; for (let i = 0; i < nv; i++) { v += dz(B[o + i] | B[o + nv + i] << 8 | B[o + 2 * nv + i] << 16 | B[o + 3 * nv + i] << 24); A[i * s + c] = v / bol; } o += nv * 4; };
    const P = new Float32Array(nv * 3); for (let c = 0; c < 3; c++) d4(P, 3, c, KS);
    const dis = ad === 'dis', N = new (dis ? Int8Array : Int16Array)(nv * 4); for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < nv; i++) { v += dis ? B[o + i] : B[o + i] | B[o + nv + i] << 8; N[i * 4 + c] = v; } o += nv * (dis ? 1 : 2); }
    const U = new Float32Array(nv * 2); for (let c = 0; c < 2; c++) d4(U, 2, c, US);
    koy('position', P, 3); koy('normal', N, 4, true); koy('uv', U, 2);
    if (q.L) for (const k of ['bLamp', 'bDay']) { const A = new Uint8Array(nv * 4); for (const [c, y] of [[1, 0], [0, 1], [2, 1], [3, 0]]) { let v = 0; for (let i = 0; i < nv; i++) { v = v + B[o + i] & 255; A[i * 4 + c] = y ? v + A[i * 4 + 1] : v; } o += nv; } koy(k, A, 4, true); }
    g.setIndex(new THREE.BufferAttribute(I, 1)); hedef[q.s] = { b: q.b, ad, g };
  }
  hedef.sayi = bas.sayi; hedef.top = bas.top;
}
