import { sesKur } from './ses.js';
import { serceler } from './serce.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { MercekPass, SahnePass, gokyuzu, film } from './goruntu.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { kopekler } from './kopekler.js';
import { kediler } from './kediler.js';
import { insanYukle, insanlar, ornekle } from './insanlar.js';
import { finish, paketKur, hazirMod, bolgele, applyLight, colliders, mat, light, zones, breath, photosReady } from './kit.js';
import { build, live, ground } from './mekan.js';
import { trafik } from './trafik.js';
import { loadPerson, loadLight, sahneYukle } from './dosyalar.js';
import { cim } from './cim.js';
import { golgeKur } from './golge.js';
import { dokuYolla, tuvalYolla, geometriBirak, kisiBirak, hepsiniYolla } from './bosalt.js';

const $ = id => document.getElementById(id), touch = matchMedia('(pointer:coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pause = () => new Promise(r => setTimeout(r, 20));

/* ---- Sahne ---- */
const renderer = new THREE.WebGLRenderer({ antialias: touch, powerPreference: 'high-performance' });
// ?kalite=foto: ekran görüntüsü için en yüksek, ?kalite=hizli: zayıf bilgisayar. Yazılmazsa orta, gerekirse kendiliğinden düşer
const KAL = new URLSearchParams(location.search).get('kalite'), FOTO = KAL === 'foto', HIZLI = KAL === 'hizli';
let ratio = FOTO ? 2 : HIZLI ? 1 : Math.min(devicePixelRatio, touch ? 1.6 : 1.5);   // 2 kat Retina'da ekran belleğini iki katına çıkarıyor
renderer.setPixelRatio(ratio);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.domElement.tabIndex = 0; renderer.domElement.setAttribute('aria-label', 'Kafenin 3D görünümü');
document.body.prepend(renderer.domElement);
/* telefon arka planda ekran kartı belleğini geri alırsa sahne geri kurulamaz (köşeler bırakıldı): sayfa bir kez yenilenir */
renderer.domElement.addEventListener('webglcontextrestored', () => { const s = +sessionStorage.getItem('yeniden') || 0; if (Date.now() - s > 60000) { sessionStorage.setItem('yeniden', Date.now()); location.reload(); } });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(68, 1, 0.06, 260); camera.layers.enable(1);   // 1: yalnız oyuncunun gördüğü (elindeki bardak)
camera.rotation.order = 'YXZ';

// Güneşin doğrudan ışığı canlı, geri kalan bütün ışık (gökyüzü, lambalar, sekmeler) önceden hesaplanmış
const sun = new THREE.DirectionalLight();
sun.position.set(17.33, 20, 12); sun.castShadow = true;
sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize, touch ? 2048 : HIZLI ? 4096 : FOTO ? 8192 : 6144)); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -27.5, right: 18, top: 18, bottom: -18, near: 1, far: 66 });
scene.add(sun);
const golge = touch || HIZLI || location.search.includes('disa') ? null : golgeKur(renderer, scene, sun, FOTO);   // sokağın ve hareketlilerin gölgesi

const SKY = { day: gokyuzu(renderer, sun.position, false, touch ? 1024 : HIZLI ? 2048 : 4096), get night() { return this.gece ||= gokyuzu(renderer, sun.position, true, touch ? 1024 : HIZLI ? 2048 : 4096); } };   // gece göğü ilk geceye geçişte çizilir
/* Girişteki sensörlü kapı: yaklaşınca iki kanat sabit camların önüne kayar, geçince kapanır */
const kapi = { p: 0, on: 0, wait: 0, mats: [], leaf: [], c: [-1.16, 1.16, 8.5, 8.62] };
{
  const fr = new THREE.MeshStandardMaterial({ color: '#201f20', roughness: 0.55, metalness: 0.3 }), gl = new THREE.MeshStandardMaterial({ color: '#0d1314', roughness: 0.02, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 2.4 });
  kapi.mats.push(fr, gl);
  for (const s of [-1, 1]) {
    const g = new THREE.Group(), W = 1.16, H = 2.6, bar = (w, h, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.045), fr); b.position.set(x, y, 0); g.add(b); };
    bar(0.05, H, -W / 2 + 0.025, H / 2 + 0.02); bar(0.05, H, W / 2 - 0.025, H / 2 + 0.02); bar(W, 0.07, 0, 0.055); bar(W, 0.06, 0, H - 0.01);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.12), gl); gl.side = THREE.DoubleSide; pane.position.y = H / 2 + 0.02; pane.renderOrder = 3; g.add(pane);
    g.userData.s = s; g.position.set(s * 0.58, 0, 8.555); scene.add(g); kapi.leaf.push(g);
  }
  colliders.push(kapi.c);
}
function sensor(dt) {
  const near = inside && Math.abs(me.x) < 1.9 && Math.abs(me.z - 8.56) < 2.7;
  if (near) { kapi.on = 1; kapi.wait = 1.0; } else if ((kapi.wait -= dt) < 0) kapi.on = 0;
  kapi.p = Math.max(0, Math.min(1, kapi.p + (kapi.on ? dt / 0.75 : -dt / 1.1)));
  const e = kapi.p * kapi.p * (3 - 2 * kapi.p); for (const g of kapi.leaf) g.position.x = g.userData.s * (0.58 + 1.12 * e);
  kapi.c[0] = e > 0.6 ? 900 : -1.16; kapi.c[1] = e > 0.6 ? 901 : 1.16;
}
const envs = {}, cube = {}, frosts = {}, flat = { salon: 3.1, arka: 3.6, dis: 0.76 }, dark = { salon: 3.0, arka: 3.4, dis: 4.2 };
let night = false, composer = null, bloom = null, sahne = null, expo = 1;

function setMode(n) {
  night = n; const k = +n;
  scene.background = n ? SKY.night : SKY.day; scene.backgroundIntensity = n ? 0.5 : 1.35;
  if (golge) { scene.fog ||= new THREE.FogExp2(); scene.fog.color.setRGB(...(n ? [0.012, 0.013, 0.022] : [0.60, 0.70, 0.80])); scene.fog.density = n ? 0.0030 : 0.0042; }   // hava pusu: 20 metreye kadar görünmez
  sun.color.set(n ? '#8ea6e8' : '#fff1dc'); sun.intensity = n ? 0.03 : 4.2;
  light.uDay.value.setRGB(...(n ? [0.007, 0.01, 0.02] : [1, 1, 1]));
  live.tickMat.color.set(n ? '#ff2e3a' : '#a8d0ff').multiplyScalar(n ? 1.7 : 1.5);
  for (const c of zones.dis.mats) if (c.userData === mat.apt.userData || c.userData === mat.apt2.userData || c.userData.blok < 3) { c.emissive.set('#ffca80'); c.emissiveIntensity = !n ? 0 : c.userData.blok < 3 ? 0.95 : 0.012; }
  for (const c of zones.dis.mats) if (c.userData === mat.bardak.userData) { c.emissive.setRGB(1, 0.66, -0.42); c.envMapIntensity = n ? 0 : 1; c.color.set(n ? '#2a1c08' : '#ece9e2'); c.emissiveIntensity = n ? 0.42 : 0; }   // eksi mavi: ton eşleme amberi soldurmasın
;
  if (n) mat.virgul.color.setRGB(0.95, 0.42, -0.08); else mat.virgul.color.copy(mat.virgul.userData.base);
  mat.arka.color.setRGB(...(n ? [1.7, 0.76, -0.2] : [1, 0.62, 0.2])); if (n) mat.neonY.color.setRGB(1.1, 0.72, -0.05); else mat.neonY.color.copy(mat.neonY.userData.base);
  if (bloom) bloom.strength = n ? 0.12 : 0.09;
  for (const z in zones) { const e = envs[k]?.[z]?.texture || null; for (const m of zones[z].mats) { m.envMap = e; m.needsUpdate = m.needsUpdate || false; } }
  for (const m of zones.salon.mats) if (m.userData === mat.frost.userData) { m.emissiveMap = frosts[k] || null; m.emissiveIntensity = n ? 0.5 : 0.62; }
  for (const [mm, a, b, renk, gece] of live.night) renk && (n || !gece) ? mm.color.set(renk).multiplyScalar(n ? b : a) : mm.color.setScalar(n ? b : a);
  if (convex) convex.material.envMap = cube[k]?.texture || null;
  for (const dm of kapi.mats) dm.envMap = envs[k]?.dis?.texture || null;
  sun.shadow.needsUpdate = renderer.shadowMap.needsUpdate = true; expo = target();
  $('mod').textContent = n ? 'Gündüz yap' : 'Gece yap';
}
// Göz gibi: dışarıda pozlama kısılır, içeride açılır
function target() { const T = night ? dark : flat, t = Math.min(1, Math.max(0, (me.z - 7.2) / 2.6)), q = Math.min(1, Math.max(0, (-7.6 - me.z) / 1.6)), a = T.salon + (T.arka - T.salon) * q; const D = T.dis * (1 + (night ? 0.55 : 0.42) * Math.min(1, Math.max(0, (me.z - 54) / 7)));   /* karşı sıra ve park gölgede: göz alışır */ return a + (D - a) * t; }

// Yansımalar: her bölüm kendi içinden çekilen küp görüntüyü kullanır
/* parça parça çekilir: her yield'de sayfa nefes alabilir (uzun süre kilitlenen sayfayı iPhone kapatıyor) */
function capture(k) { for (const _ of cekim(k)); }
const captureYavas = async k => { for (const _ of cekim(k)) await pause(); };
/* telefonda tek çekim yeter: yansımalar boş yerine gökyüzüyle başlar */
function gokEnv(k) { const pm = new THREE.PMREMGenerator(renderer), sc = new THREE.Scene(), rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(0.1, 80, rt); sc.background = k ? SKY.night : SKY.day; sc.backgroundIntensity = scene.backgroundIntensity * 0.5; sc.add(cc); cc.update(renderer, sc); const e = pm.fromCubemap(rt.texture); rt.dispose(); pm.dispose(); envs[k] = { salon: e, arka: e, dis: e }; }
/* gölgelendiriciler arka planda derlenir. hedef: cekim (küp görüntü) ya da ekran, ikisi ayrı derlenir */
async function derle(ekran) { const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); renderer.setRenderTarget(ekran ? null : rt); const s = renderer.compileAsync(scene, camera).catch(() => 0); renderer.setRenderTarget(null); await Promise.race([s, new Promise(r => setTimeout(r, 40000))]); rt.dispose(); await pause(); }
function* cekim(k) {
  const pm = new THREE.PMREMGenerator(renderer), hide = [mirror, convex], out = {};
  hide.forEach(o => { o.visible = false; });
  for (const z in zones) {
    const rt = new THREE.WebGLCubeRenderTarget(touch ? 256 : 512, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(0.1, 80, rt);
    cc.position.copy(zones[z].pos); scene.add(cc); cc.update(renderer, scene); out[z] = pm.fromCubemap(rt.texture); scene.remove(cc); rt.dispose(); yield;
  }
  pm.dispose(); const eski = [envs[k], cube[k], frosts[k]]; envs[k] = out;
  // buzlu camın arkasındaki bulanık bahçe
  const W = 336, H = 24, rt = new THREE.WebGLRenderTarget(W, H), o = new THREE.OrthographicCamera(-8.4, 8.4, 0.61, -0.61, 0.05, 40), px = new Uint8Array(W * H * 4);
  o.position.set(4.12, 0.89, 0); o.rotation.y = -Math.PI / 2; scene.add(o); renderer.setRenderTarget(rt); renderer.render(scene, o); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null); scene.remove(o); rt.dispose();
  let A = Float32Array.from(px); const R = 5;
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) { const B = new Float32Array(A.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { let t = 0; for (let j = -R; j <= R; j++) t += A[(Math.min(H - 1, Math.max(0, y + j * dy)) * W + Math.min(W - 1, Math.max(0, x + j * dx))) * 4 + c]; B[(y * W + x) * 4 + c] = t / (2 * R + 1); } A = B; }
  const m = night ? [6, 7, 10] : [176, 184, 180], D = new Uint8Array(A.length); for (let i = 0; i < D.length; i += 4) { for (let c = 0; c < 3; c++) D[i + c] = Math.min(255, A[i + c] * 0.5 + m[c] * 0.5); D[i + 3] = 255; }
  const f = frosts[k] = new THREE.DataTexture(D, W, H); f.minFilter = f.magFilter = THREE.LinearFilter; f.needsUpdate = true;
  setMode(night);
  const c = live.convex, crt = new THREE.WebGLCubeRenderTarget(touch ? 256 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(0.12, 60, crt);
  cc.position.set(c.list[1][0] - 0.1, c.list[1][1], c.list[1][2] + 0.1); scene.add(cc); hide.forEach(o => { o.visible = false; }); cc.update(renderer, scene); scene.remove(cc); cube[k] = crt; hide.forEach(o => { o.visible = true; });
  setMode(night); if (eski[0]) { for (const z in eski[0]) eski[0][z].dispose(); eski[1]?.dispose(); eski[2]?.dispose(); }   // ikinci çekimde ilk çekim silinir
}

/* ---- Kurulum ---- */
let mirror, convex;
async function start() {
  const HAZIR = !/disa|paket/.test(location.search);   // ışık hesabı ve paket yazımı sahneyi baştan kurar, ziyaretçi hazır paketi indirir
  let [person, bin, halk] = await Promise.all([loadPerson().catch(() => null), (HAZIR ? sahneYukle : loadLight)(n => { $('gir').style.setProperty('--p', n * 0.85 + '%'); }).catch(() => null), insanYukle().then(() => 1).catch(e => console.warn(e))]);
  if ((!bin || !halk) && !location.search.includes('disa')) { $('gir').textContent = 'Yüklenemedi, sayfayı yenile'; return; }   // eksik dosyayla soluk ve boş açılmasın
  $('gir').style.setProperty('--p', '90%');
  live.person = person; await photosReady(); await pause(); hazirMod(HAZIR); build(); hazirMod(false); await pause();
  let meshes; if (HAZIR) { meshes = paketKur(scene, bin); if (!meshes) { console.warn('sahne paketi uymadı, npm run paket ile yeniden yaz'); $('gir').textContent = 'Yüklenemedi, sayfayı yenile'; return; } }
  else { meshes = finish(scene); await pause(); if (!applyLight(meshes, bin)) console.warn('ışık dosyası uymadı'); }
  bin = null; await pause();
  if (location.search.includes('paket')) { const n = meshes.length; bolgele(scene); window.kafe.paket = await (await import('./paket.js')).paketYaz(window.kafe.meshes().sort((a, b) => a.userData.sira - b.userData.sira), n); return; }
  if (HAZIR) { await tuvalYolla(renderer, new Set(meshes.map(m => m.material))); await pause(); }
  const { list, x, y } = live.mirrors;
  mirror = new Reflector(mergeGeometries(list.map(([z, w, h]) => new THREE.PlaneGeometry(w, h).translate(-z, 0, 0))), { textureWidth: touch ? 512 : 1024, textureHeight: touch ? 512 : 1024, color: 0xc4c8c8, multisample: 4 });
  mirror.rotation.y = Math.PI / 2; mirror.position.set(x, y, 0); scene.add(mirror);
  { const yan = mirror.onBeforeRender; let n = 0; mirror.onBeforeRender = (...q) => { if (n++ % (me.z > 5 ? 4 : 2) === 0) yan(...q); }; }   // ayna iki karede bir, uzaktan bakınca dört karede bir yenilenir
  const cx = live.convex, cap = new THREE.SphereGeometry(cx.R, 48, 20, 0, Math.PI * 2, 0, Math.asin(cx.r / cx.R)).translate(0, -Math.sqrt(cx.R ** 2 - cx.r ** 2), 0).rotateX(Math.PI / 2);
  convex = new THREE.Mesh(mergeGeometries(cx.list.map(([x, y, z, t, ry]) => cap.clone().rotateX(t).rotateY(ry).translate(x, y, z))), new THREE.MeshBasicMaterial({ color: 0xdfe3e3 })); scene.add(convex);
  scene.traverse(o => { o.updateMatrixWorld(); if (o.isMesh && !o.isReflector) o.matrixAutoUpdate = false; });
  { const ne = (x, z, y) => ornekle(meshes, x, z, y, 2.2), a = kediler(scene, hit, ground, ne); await pause(); const b = kopekler(scene, hit, ground, ne); kedi = Object.assign((...q) => { a(...q); b(...q); }, { K: a.K, kopek: b.K }); } await pause();
  if (halk) { insan = insanlar(scene, meshes, ground, live, colliders, touch); await pause(); }
  serce = serceler(scene, meshes, ground, touch); await pause();
  akis = trafik(scene, meshes, touch, !!golge); await pause(); cimen = cim(scene, meshes, touch); await pause(); golge?.tani();
  if (!touch) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
    composer.addPass(sahne = new SahnePass(scene, camera, FOTO ? { ornek: 8, adim: 28 } : HIZLI ? { ornek: 2, adim: 8 } : { ornek: 4, adim: 20 })); if (FOTO) composer.addPass(new MercekPass(sahne, camera)); composer.addPass(bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.09, 0.5, 1.6)); composer.addPass(new OutputPass()); composer.addPass(new SMAAPass(1, 1)); composer.addPass(new ShaderPass(film));
  }
  const mats = new Set(); scene.traverse(o => { for (const m of [o.material].flat()) if (m) mats.add(m); }); for (const z in zones) zones[z].mats.forEach(m => mats.add(m));
  const BIRAK = !location.search.includes('disa');   // ışık hesabına aktarırken (arac/export.cjs) köşeler okunur, bırakma
  if (BIRAK) { await dokuYolla(renderer, mats, false, touch); geometriBirak(scene, touch); } await pause();
  resize(); if (touch) gokEnv(0); setMode(false); await derle(); await captureYavas(0); setMode(false); if (!touch) { await captureYavas(0); setMode(false); }
  insan?.vitrin(renderer); if (BIRAK) { await dokuYolla(renderer, mats, true, touch); kisiBirak(scene); await pause(); await hepsiniYolla(renderer, scene); if (touch) await derle(true); } await pause();
  goTo('sokak', true); requestAnimationFrame(loop);
  $('gir').disabled = false; $('gir').textContent = 'İçeri gir'; $('gir').removeAttribute('aria-busy');
}
function resize() {
  const w = renderer.domElement.clientWidth || innerWidth, h = renderer.domElement.clientHeight || innerHeight; camera.aspect = w / h; camera.fov = w < h ? 78 : 66; camera.updateProjectionMatrix();
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(ratio); composer.setSize(w, h); }
}
addEventListener('resize', resize); if (touch) { addEventListener('orientationchange', () => { for (const ms of [120, 400, 900]) setTimeout(resize, ms); }); visualViewport?.addEventListener('resize', resize); }

/* ---- Hazır noktalar: x, z, yön, eğim ---- */
const SPOTS = {
  sokak: ['Sokak', 0.2, 28.4, 0, 0.13], bahce: ['Bahçe', -1.3, 23.8, 0.72, 0.0], teras: ['Teras', -0.4, 20.3, -0.2, 0.12], bar: ['Bar', -1.35, 7.35, 1.35, 0.0], tezgah: ['Tezgah', 0.35, 7.1, 0.62, -0.03], salon: ['Salon', -0.2, 5.6, -0.03, 0.05],
  ayna: ['Aynalı koltuk', -0.55, -3.45, 1.42, 0.05], cam: ['Cam kenarı', 1.75, -5.9, 3.25, 0.03], lavabo: ['Lavabolar', -0.75, -8.75, -0.72, 0.03], arka: ['Arka salon', -0.75, -8.95, 0.5, -0.05],
};
const me = { x: 0, z: 24.9, y: 0.86, yaw: 0, pitch: 0, vx: 0, vz: 0 };
function goTo(id, now) {
  const [, x, z, yaw, pitch] = SPOTS[id];
  const put = () => { Object.assign(me, { x, z, yaw, pitch, vx: 0, vz: 0, y: ground(x, z) + 1.62 }); expo = target(); };
  if (now) return put();
  $('perde').classList.add('k'); setTimeout(() => { put(); setTimeout(() => $('perde').classList.remove('k'), 60); }, 230);
}

/* ---- Kontroller ---- */
const keys = new Set(), joy = { x: 0, y: 0 };
let inside = false;
const MOVE = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 's', ShiftRight: 's' };
addEventListener('keydown', e => { if (!inside) return; if (MOVE[e.code]) { keys.add(MOVE[e.code]); e.preventDefault(); } if (e.code === 'KeyN' && !e.repeat) toggle(); });
addEventListener('keyup', e => keys.delete(MOVE[e.code])); addEventListener('blur', () => keys.clear());
function toggle() { const n = !night; setMode(n); if (!envs[+n]) { if (touch) { gokEnv(+n); setMode(n); } else { capture(+n); setMode(n); } capture(+n); setMode(n); } }
$('mod').onclick = toggle;
const ses = sesKur();
$('gir').onclick = () => { ses?.basla(); inside = true; $('giris').classList.add('git'); $('giris').inert = true; document.body.classList.add('acik'); if (touch) { document.body.classList.add('dokun'); yatay(); } renderer.domElement.focus(); };
let look = null, lx = 0, ly = 0;
/* telefonda tam ekran ve yatay kilit; desteklemeyen tarayıcı (iPhone Safari) sessizce geçer, orada #cevir yönlendirir */
async function yatay() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { } }
const cv = renderer.domElement;
/* Kedilere ve köpeklere tıklayınca (ya da dokununca) sevilirler; üstüne gelince imleç el olur */
const isin = new THREE.Raycaster(), nk = new THREE.Vector2(), mrk = new THREE.Vector3(); let bx = 0, by = 0, bt = 0, bid = null;
function hayvan(e) {
  if (!inside || !kedi) return null; isin.setFromCamera(nk.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); let en = null, m = 6;
  for (const [L, r, h] of [[kedi.K, 0.24, 0.2], [kedi.kopek, 0.44, 0.42]]) for (const k of L) { mrk.copy(k.g.position); mrk.y += h; const d = mrk.distanceTo(camera.position); if (d < m && isin.ray.distanceToPoint(mrk) < r && isin.ray.direction.dot(mrk.sub(camera.position)) > 0) { m = d; en = k; } } return en;
}
cv.addEventListener('pointerdown', e => { if (look !== null) return; bid = e.pointerId; bx = e.clientX; by = e.clientY; bt = performance.now(); });
const nisan = e => isin.setFromCamera(nk.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera) || isin.ray;   // baristaya tıklayınca sipariş, bkz. siparis.js
cv.addEventListener('pointerup', e => { if (inside && e.pointerId === bid && Math.hypot(e.clientX - bx, e.clientY - by) < 8 && performance.now() - bt < 450) { if (insan?.sip?.tik(nisan(e))) return; const k = hayvan(e); if (k) { k.sev = 7; const i = kedi.K.indexOf(k); if (i >= 0) ses?.miyav(i); } } });
if (!touch) cv.addEventListener('pointermove', e => { if (look === null) cv.style.cursor = inside && insan?.sip?.neye(nisan(e)) || hayvan(e) ? 'pointer' : ''; });
cv.addEventListener('pointerdown', e => { if (look === null) { look = e.pointerId; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', e => { if (e.pointerId !== look || !inside) return; const k = touch ? -0.0052 : 0.0034;   /* dokunmatikte parmak sağa giderse bakış da sağa döner */ me.yaw += (e.clientX - lx) * k; me.pitch = Math.max(-1.35, Math.min(1.35, me.pitch + (e.clientY - ly) * k)); lx = e.clientX; ly = e.clientY; });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => { if (e.pointerId === look) look = null; });
/* Analog kol: kendi parmağını kimliğiyle izler. Kamerayı çeviren parmak (look) ayrıdır, ikisi aynı anda ve birbirinden bağımsız çalışır */
const J = $('joy'), knob = J.firstElementChild; let kol = null;
const birak = () => { kol = null; joy.x = joy.y = 0; knob.style.transform = ''; J.classList.remove('tut'); };
J.addEventListener('pointerdown', e => { e.preventDefault(); if (kol !== null) return; kol = e.pointerId; J.setPointerCapture(kol); J.classList.add('tut'); jmove(e); });
J.addEventListener('pointermove', e => { if (e.pointerId === kol) jmove(e); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) J.addEventListener(t, e => { if (e.pointerId === kol) birak(); });
function jmove(e) { const r = J.getBoundingClientRect(), Y = r.width / 2 - 14; let x = (e.clientX - r.left - r.width / 2) / Y, y = (e.clientY - r.top - r.height / 2) / Y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } knob.style.transform = `translate(${x * 34}px,${y * 34}px)`; const g = Math.min(1, l), k = g < 0.12 ? 0 : (g - 0.12) / 0.88 / g; joy.x = x * k; joy.y = y * k; }
if (touch) {
  const dur = () => { birak(); look = bid = null; }; addEventListener('blur', dur); addEventListener('orientationchange', dur); document.addEventListener('visibilitychange', () => { if (document.hidden) dur(); });
  for (const t of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); $('cevir').addEventListener('click', yatay);
}

const R = 0.2, hit = (x, z) => colliders.some(c => x > c[0] - R && x < c[1] + R && z > c[2] - R && z < c[3] + R);
function walk(dt) {
  let f = (keys.has('f') ? 1 : 0) - (keys.has('b') ? 1 : 0) - joy.y, s = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + joy.x;
  const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
  const v = keys.has('s') ? 4.2 : 2.2, sn = Math.sin(me.yaw), cs = Math.cos(me.yaw), k = 1 - Math.exp(-dt * 11);
  me.vx += ((-sn * f + cs * s) * v - me.vx) * k; me.vz += ((-cs * f - sn * s) * v - me.vz) * k;
  const nx = me.x + me.vx * dt, nz = me.z + me.vz * dt, arac = (x, z) => akis?.engel(x, z, me.x, me.z), stuck = hit(me.x, me.z);
  if ((stuck || !hit(nx, me.z)) && !arac(nx, me.z)) me.x = nx; else me.vx = 0;
  if ((stuck || !hit(me.x, nz)) && !arac(me.x, nz)) me.z = nz; else me.vz = 0;
  me.y += (ground(me.x, me.z) + 1.62 - me.y) * (1 - Math.exp(-dt * 9));
}
let sonCiz = 0, kedi = null, insan = null, akis = null, cimen = null, serce = null, last = 0, slow = 0, frames = 0;
function draw() {
  camera.position.set(me.x, me.y, me.z); camera.rotation.set(me.pitch, me.yaw, 0);
  { const n = performance.now(); insan?.sip?.kamera(camera, (night ? dark : flat).salon / expo, Math.hypot(me.vx || 0, me.vz || 0), Math.min(0.05, (n - sonCiz) / 1000)); sonCiz = n; }
  expo += (target() - expo) * 0.06; renderer.toneMappingExposure = expo;
  mirror.visible = me.z > -8.6 && me.z < 11;           // görünmeyen yerden aynayı çizme
  golge?.adim(camera); if (composer) composer.render(); else renderer.render(scene, camera);
}
/* yavaşlayınca kalite kademe kademe düşer, rahatlayınca aynı yoldan geri yükselir. Yükselince hemen yeniden yavaşlarsa bir sonraki deneme daha geç yapılır (gidip gelmesin) */
const TAM = ratio, KADEME = []; for (let r = TAM; r > 1; r = Math.max(1, r - 0.25)) KADEME.push([r, 1, 1]); KADEME.push([1, 1, 1], [1, 0, 1], [1, 0, 0]);
let kademe = 0, tamKompozit = null, basla = 0, hizli = 0, rahat = 0, bekle = 3, yukseldi = -1e9; const kapanan = [];
function kademeKur(k) {
  kademe = k; const [r, ao, son] = KADEME[k]; ratio = r; tamKompozit ||= composer; if (sahne) sahne.ao = !!ao;
  if (son && tamKompozit && !composer) { composer = tamKompozit; for (const m of kapanan.splice(0)) { m.alphaToCoverage = true; m.needsUpdate = true; } }
  else if (!son && composer) { composer = null; scene.traverse(o => { if (o.material?.alphaToCoverage) { o.material.alphaToCoverage = false; o.material.needsUpdate = true; kapanan.push(o.material); } }); }
  resize();
}
function kaliteAyar(t, raw) {
  if (!inside || FOTO || raw > 400) { if (!inside) basla = t; return; }
  if (t - basla < 3000) return;      // ilk saniyeler: gölgelendiriciler derlenir, ölçme
  frames++; if (raw > (kademe < KADEME.length - 3 ? 27 : 36)) slow++; if (raw < 20) hizli++;   /* önce çözünürlük akıcılığa göre iner; gölge ve son işlemler ancak iyice yavaşlarsa kapanır */ if (frames < 90) return;
  if (slow > 45) { rahat = 0; if (kademe < KADEME.length - 1) { if (t - yukseldi < 15000) bekle = Math.min(48, bekle * 2); kademeKur(kademe + 1); } }
  else if (hizli > 80 && kademe) { if (++rahat >= bekle) { rahat = 0; yukseldi = t; kademeKur(kademe - 1); } } else rahat = 0;
  frames = slow = hizli = 0;
}
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016), raw = t - last; last = t;
  sensor(dt); ses?.yuru(me, kapi.p); kedi?.(dt, me, calm); insan?.(dt, me, camera, calm, akis); akis?.(dt, me, insan?.Y || [], night, calm); cimen?.(me); serce?.(dt, me, night, calm);
  if (inside) walk(dt); else if (!calm) me.yaw = Math.sin(t / 5200) * 0.07;
  if (!calm) live.tickMat.map.offset.x += dt * 0.11;
  if (!calm) { const b = t / 1000 * 1.45; breath.value = Math.sin(b) * 0.7 + Math.sin(b * 2 + 0.6) * 0.18; }
  draw();
  kaliteAyar(t, raw);
}
Object.assign(window, { scene, camera, renderer, kafe: { kediK: () => kedi.K, sip: () => insan?.sip, nisan, kopekK: () => kedi.kopek, hayvan, insanY: () => insan.Y, golge, ciz: () => (golge?.adim(camera), 0) || composer ? composer.render() : renderer.render(scene, camera), kedi: (...a) => kedi(...a), insan: (...a) => insan(...a), akis: (...a) => { cimen?.(me); return akis(...a); }, trafik: () => akis, camera, kapi, sensor, me, goTo, toggle, draw, SPOTS, colliders, hit, walk, keys, setMode, resize } });
window.kafe.meshes = () => scene.children.filter(o => o.isMesh && o.userData.src); window.kafe.live = live; window.kafe.serce = () => serce; window.kafe.kalite = { ayar: kaliteAyar, durum: () => [kademe, ratio, !!composer, sahne?.ao, bekle, KADEME.length], gir: () => { inside = true; }, kompozit: () => composer }; window.kafe.setExpo = v => { expo = v ?? target(); };
start();
