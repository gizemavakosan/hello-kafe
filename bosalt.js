/* Bellek boşaltma. Ekran kartına gönderilmiş geometrinin ve çizilmiş tuvallerin işlemcideki kopyası bırakılır.
   Bırakılmazsa sayfa 2 GB'ı geçiyor, Safari ve Chrome "çok bellek kullanıyor" diye sayfayı kapatıyordu. */
import * as THREE from 'three';
const nefes = () => new Promise(r => setTimeout(r, 8));   // büyük işler arasında tarayıcıya sıra ver
const BOS = {}, bosDizi = a => BOS[a.constructor.name] ||= new a.constructor(0);
const dokular = m => Object.values(m).filter(t => t?.isTexture);
export const tuvalBirak = t => { const c = t.image; if (c instanceof HTMLCanvasElement && !c.sakla) c.width = c.height = 0; };

/* malzemelerin dokularını ekran kartına gönder, tuvalleri hemen bırak */
/* telefonda: fotoğraf dokuları yarı yarıya küçültülür, açılmış resim de bellekte beklemez */
const FOTO_SINIR = 768;
const kucult = t => { const r = t.image; if (!(r instanceof HTMLImageElement) || !r.complete || !r.naturalWidth) return; const k = Math.min(1, FOTO_SINIR / Math.max(r.naturalWidth, r.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(r.naturalWidth * k); c.height = Math.round(r.naturalHeight * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r, 0, 0, c.width, c.height); t.image = c; };
/* sahne kurulur kurulmaz: çizilmiş tuvaller kişiler hazırlanırken bellekte beklemesin */
export async function tuvalYolla(renderer, mats) {
  const S = new Map(); for (const m of mats) for (const t of dokular(m)) if (t.image instanceof HTMLCanvasElement && t.image.width && !t.image.doku && !t.image.sakla) { if (!S.has(t.image)) S.set(t.image, new Set()); S.get(t.image).add(t); }
  let n = 0; for (const L of S.values()) { for (const t of L) renderer.initTexture(t); tuvalBirak([...L][0]); if (++n % 12 === 0) await nefes(); }   // aynı tuvali kullanan dokuların hepsi gidince tuval bırakılır
}
export async function dokuYolla(renderer, mats, son, kucuk) {
  const gor = new Set(); for (const m of mats) for (const t of dokular(m)) { if (gor.has(t) || t.isRenderTargetTexture || !t.image || t.image.width === 0 || (!son && t.image.doku)) continue;   /* .doku: vitrin, içine sonradan kişi çizilir */ gor.add(t); if (kucuk && !t.isDataTexture) kucult(t); renderer.initTexture(t); if (gor.size % 12 === 0) await nefes(); }
  for (const t of gor) tuvalBirak(t);
}
/* bütün hazırlık bittikten sonra bir kez: sabit köşe dizileri ekran kartına gider gitmez bırakılır */
export function geometriBirak(scene, kucuk) {
  const gor = new Set();
  scene.traverse(o => {
    const g = o.geometry; if (!g || o.isSkinnedMesh || gor.has(g)) return; gor.add(g); if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
    const N = g.attributes.normal;   // telefonda her yerde, bilgisayarda sokakta yön bilgisi 12 yerine 4 bayt
    if ((kucuk || o.name === 'dis') && o.userData.src && N?.array instanceof Float32Array && N.count > 1000) { const s = N.array, n = N.count, q = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) q[i * 4 + c] = Math.round(s[i * 3 + c] * 127); g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); }
    for (const a of [...Object.values(g.attributes), g.index]) if (a?.isBufferAttribute && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage && a.array.byteLength > 1000) a.onUpload(function () { this.array = bosDizi(this.array); });
  });
}
/* kişiler: en son, vitrindekiler de çizilince. Yön ve saç yönü 12 yerine 4 bayt, sonra işlemcideki kopya bırakılır */
export function kisiBirak(scene) {
  const yeni = new Map(), gor = new Set(), kis = a => { if (yeni.has(a)) return yeni.get(a); const s = a.array, n = a.count, q = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) q[i * 4 + c] = Math.round(Math.max(-1, Math.min(1, s[i * 3 + c])) * 127); const b = new THREE.BufferAttribute(q, 4, true); yeni.set(a, b); return b; };
  scene.traverse(o => { if (!o.isSkinnedMesh) return; if (o.frustumCulled && !o.boundingSphere) o.computeBoundingSphere(); const g = o.geometry; if (gor.has(g)) return; gor.add(g); if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); g.dispose();
    for (const ad of ['normal', 'akis']) { const a = g.attributes[ad]; if (a?.array instanceof Float32Array && a.itemSize === 3 && a.count > 200) g.setAttribute(ad, kis(a)); }
    for (const a of [...Object.values(g.attributes), g.index]) if (a?.isBufferAttribute && a.usage === THREE.StaticDrawUsage && a.array.byteLength > 1000) a.onUpload(function () { this.array = bosDizi(this.array); }); });
}
/* görüş alanı dışındakiler de gönderilsin diye her şeyi bir kez küçük bir kareye çiz; hepsi bir anda değil, 120'şer ağ */
export async function hepsiniYolla(renderer, scene) {
  const rt = new THREE.WebGLRenderTarget(8, 8), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 1), L = [], K = 31; cam.position.y = -500; cam.layers.set(K); cam.updateMatrixWorld();
  const golge = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false;   // gölge haritası yarım sahneyle çizilmesin, sonraki tam kareye kalsın
  scene.traverse(o => { if (o.isLight) o.layers.enable(K); if (o.geometry && !o.isReflector) L.push(o); });
  for (let i = 0; i < L.length; i += 120) {
    const P = L.slice(i, i + 120), f = P.map(o => o.frustumCulled); for (const o of P) { o.layers.enable(K); o.frustumCulled = false; }
    renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); P.forEach((o, j) => { o.layers.disable(K); o.frustumCulled = f[j]; }); await nefes();
  }
  scene.traverse(o => { if (o.isLight) o.layers.disable(K); }); renderer.shadowMap.needsUpdate = golge; rt.dispose();
}
