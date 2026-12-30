// Yan dosyalar: çalışan figürü (MakeHuman topluluk modelleri, CC0) ve hesaplanmış ışık.
import * as THREE from 'three';
import { PARCA, paketAc } from './paket.js';
const url = f => new URL(f, import.meta.url).href;
/* bağlantı koparsa birkaç kez yeniden dener (telefonda dosyanın yarıda kalması sık görülür) */
export const dene = async (fn, n = 6) => { for (let i = 1; ; i++) try { return await fn(); } catch (e) { if (i >= n) throw e; await new Promise(r => setTimeout(r, 400 * 2 ** i)); } };
const get = async f => { const r = await fetch(url(f)); if (!r.ok) throw new Error(f); return r; };

export const bytes = b64 => { const t = atob(b64), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); return a; };

export async function loadPerson() {
  const [j, b] = await Promise.all([dene(() => get('insan.json').then(r => r.json())), dene(() => get('insan-ag.json').then(r => r.json())).then(o => bytes(o.base64).buffer)]), L = new THREE.TextureLoader();
  const LOOK = { ten: [0.48, 0.8], kazak: [0.95, 0.4], kot: [0.9, 0.5], onluk: [0.88, 0.5], sac: [0.6, 0.6], kas: [0.8, 0.4], tel: [0.55, 0.7], taki: [0.12, 1.4], goz: [0.12, 1], ayakkabi: [0.6, 0.8] }, cache = {};
  const parts = await Promise.all(j.parts.map(async p => {
    const g = new THREE.BufferGeometry(), at = (o, n, s) => new THREE.BufferAttribute(new Float32Array(b, o, n * s), s);
    g.setAttribute('position', at(p.p, p.nv, 3)); g.setAttribute('normal', at(p.n, p.nv, 3)); g.setAttribute('uv', at(p.uv, p.nv, 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, p.i, p.ni), 1));
    const [rough, env] = LOOK[p.name] || LOOK.onluk, m = new THREE.MeshStandardMaterial({ roughness: rough, envMapIntensity: env, color: p.tex ? '#ffffff' : p.name === 'taki' ? '#dfe1e4' : '#94452c', metalness: p.name === 'taki' ? 1 : 0, side: p.double || p.alpha ? THREE.DoubleSide : THREE.FrontSide });
    m.userData = { person: 1, ten: p.name === 'ten' ? 1 : 0, goz: p.name === 'goz' ? 1 : 0, sac: p.name === 'sac' ? 1 : 0, kumas: ['kazak', 'kot', 'onluk'].includes(p.name) ? 1 : 0 };
    if (p.tex) { m.map = await (cache[p.tex] ||= dene(() => L.loadAsync(url(p.tex)))); m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 16; }
    if (p.name === 'kazak') { m.bumpMap = m.map; m.bumpScale = 0.5; }
    if (p.alpha) { m.alphaTest = p.name === 'kas' ? 0.14 : 0.4; m.alphaToCoverage = true; }
    return { name: p.name, geo: g, mat: m };
  }));
  return { parts, poz: j.poz };
}
// isik-0..9.bin: tek gzip'in on parçası (GitHub sayfasından yüklenebilsin diye küçük), köşe başına iki RGBE renk (lambalar, gün ışığı); kırmızı ve mavi yeşilden farkıyla yazılı. Yazan: arac/paket.py
const BOYUT = 52086847;                                  // yalnızca ilerleme yazısı için
// sahne-0..9.bin: her biri kendi başına açılan gzip (paket.js). Gelen parça hemen açılır, sıkışık hâli bellekte beklemez
const SAHNE = 33209276;                                         // ilerleme yazısı için toplam boy, yazan: arac/sahne.cjs
export async function sahneYukle(tell = () => {}) {
  const hedef = []; let got = 0; const say = [];
  const oku = i => dene(async () => { say[i] = 0; const r = await get(`sahne-${i}.bin`), rd = r.body.getReader(), b = []; for (;;) { const { done, value } = await rd.read(); if (done) break; b.push(value); say[i] += value.length; got = say.reduce((a, v) => a + v, 0); tell(Math.min(99, got / SAHNE * 100 | 0)); }
    return new Response(new Blob(b).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); });
  const sira = Array.from({ length: PARCA }, (_, i) => i), isci = async () => { while (sira.length) { const buf = await oku(sira.shift()); paketAc(buf, hedef); await new Promise(r => setTimeout(r)); } };
  await Promise.all([isci(), isci(), isci()]); return hedef;
}
export async function loadLight(tell = () => {}) {
  let got = 0; const oku = i => dene(async () => { let bu = 0; try { const r = await get(`isik-${i}.bin`), rd = r.body.getReader(), b = []; for (;;) { const { done, value } = await rd.read(); if (done) return b; b.push(value); bu += value.length; got += value.length; tell(Math.min(99, got / BOYUT * 100 | 0)); } } catch (e) { got -= bu; throw e; } });
  const buf = await new Response(new Blob((await Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(oku))).flat()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), A = new Uint8Array(buf), n = A.length / 8;
  for (const [r, g, b] of [[0, 1, 2], [4, 5, 6]]) for (let i = 0, R = r * n, G = g * n, B = b * n; i < n; i++) { A[R + i] += A[G + i]; A[B + i] += A[G + i]; }
  return buf;
}
