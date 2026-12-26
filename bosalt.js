/* Bellek boşaltma. Ekran kartına gönderilmiş geometrinin ve çizilmiş tuvallerin işlemcideki kopyası bırakılır.
   Bırakılmazsa sayfa 2 GB'ı geçiyor, Safari ve Chrome "çok bellek kullanıyor" diye sayfayı kapatıyordu. */
import * as THREE from 'three';
const BOS = {}, bosDizi = a => BOS[a.constructor.name] ||= new a.constructor(0);
const dokular = m => Object.values(m).filter(t => t?.isTexture);
export const tuvalBirak = t => { const c = t.image; if (c instanceof HTMLCanvasElement && !c.sakla) c.width = c.height = 0; };

/* malzemelerin dokularını ekran kartına gönder, tuvalleri hemen bırak */
export function dokuYolla(renderer, mats, son) {
  const gor = new Set(); for (const m of mats) for (const t of dokular(m)) { if (gor.has(t) || t.isRenderTargetTexture || !t.image || t.image.width === 0 || (!son && t.image.doku)) continue;   /* .doku: vitrin, içine sonradan kişi çizilir */ gor.add(t); renderer.initTexture(t); }
  for (const t of gor) tuvalBirak(t);
}
/* bütün hazırlık bittikten sonra bir kez: sabit köşe dizileri ekran kartına gider gitmez bırakılır */
export function geometriBirak(scene, kucuk) {
  const gor = new Set();
  scene.traverse(o => {
    const g = o.geometry; if (!g || o.isSkinnedMesh || gor.has(g)) return; gor.add(g); if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
    const N = g.attributes.normal;   // telefonda her yerde, bilgisayarda sokakta yön bilgisi 12 yerine 4 bayt
    if ((kucuk || o.name === 'dis') && o.userData.src && N?.array instanceof Float32Array && N.count > 1000) { const s = N.array, n = N.count, q = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) q[i * 4 + c] = Math.round(s[i * 3 + c] * 127); g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); }
    for (const a of [...Object.values(g.attributes), g.index]) if (a?.isBufferAttribute && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage && a.array.byteLength > 16000) a.onUpload(function () { this.array = bosDizi(this.array); });
  });
}
/* görüş alanı dışındakiler de gönderilsin diye her şeyi bir kez küçük bir kareye çiz */
export function hepsiniYolla(renderer, scene) {
  const rt = new THREE.WebGLRenderTarget(8, 8), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 1), L = []; cam.position.y = -500; cam.layers.enableAll(); cam.updateMatrixWorld();
  scene.traverse(o => { if (o.geometry && o.frustumCulled && !o.isReflector) { o.frustumCulled = false; L.push(o); } });
  renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); for (const o of L) o.frustumCulled = true; rt.dispose();
}
