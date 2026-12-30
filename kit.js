// Modelleme alet çantası: parçaları malzemeye göre tek ağda toplar, malzemeleri tanımlar.
import { cepheTanim, cepheKod } from './cephe.js';
import { camIgne, agacKabugu } from './cizim.js';
import * as THREE from 'three';
import { GUNES, GOLGE_AZ, GOLGE_MAT } from './golge.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';

export const { rnd, rr } = T;
export const colliders = [], prints = [];
let batches = new Map();
let M = new THREE.Matrix4(), zone = 'salon';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export { V };

export const setZone = z => { zone = z; };
export function at(x, y, z, ry, fn) {
  const old = M, d0 = dikey;
  M = old.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); if (bukum && dikey === null) dikey = bukum(M.elements[12], M.elements[14]);
  fn(); M = old; dikey = d0;
}
/* eğimli arazi: içeride eklenen her köşe H(x,z) kadar kalkar. at() ile konan eşya eğilmez, bütün olarak kalkar; dik() elle aynı işi yapar */
let bukum = null, dikey = null;
export function arazide(H, fn) { const b = bukum, d = dikey; bukum = H; dikey = null; fn(); bukum = b; dikey = d; }
export function dik(x, z, fn) { const d = dikey; if (bukum) dikey = bukum(x, z); fn(); dikey = d; }
function kaldir(g) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (dikey !== null) { p.setY(i, p.getY(i) + dikey); continue; } p.setY(i, p.getY(i) + bukum(x, z)); const e = 0.05, a = (bukum(x + e, z) - bukum(x - e, z)) / (2 * e), b = (bukum(x, z + e) - bukum(x, z - e)) / (2 * e), nx = n.getX(i) - a * n.getY(i), ny = n.getY(i), nz = n.getZ(i) - b * n.getY(i), l = Math.hypot(nx, ny, nz) || 1; n.setXYZ(i, nx / l, ny / l, nz / l); } }

/* sabit sahneye katılmadan kurulan parçalar (hareketli araçlar): malzeme başına ağ listesi döner */
export function ayri(fn) { const b = batches, m = M, z = zone, h = hazir; hazir = false; batches = new Map(); M = new THREE.Matrix4(); zone = 'dis'; fine(60, fn); const L = [...batches.values()]; batches = b; M = m; zone = z; hazir = h; return L; }
export function egim(x, y, z, rx, fn) {                 // yokuş: içindekiler x ekseninde eğik
  const old = M; M = old.clone().multiply(new THREE.Matrix4().makeRotationX(rx).setPosition(x, y, z)); fn(); M = old;
}

/* ---- Malzemeler ---- */
const std = (color, roughness = 0.8, o = {}) => {
  const { tile, noShadow, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ color, roughness, ...rest });
  m.userData = { tile, noShadow };
  return m;
};
const glowing = (color, k, emit) => {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
  m.userData = { noShadow: true, base: m.color.clone(), emit };
  return m;
};
const leaf = (map, tint = '#ffffff') => {
  const m = new THREE.MeshStandardMaterial({ map, color: tint, alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.55, envMapIntensity: 0.6 });
  m.userData = { leaf: 1 }; return m;
};
const loads = [], loader = new THREE.TextureLoader();
export const photosReady = () => Promise.all(loads);
const photo = (f, color = true) => { let ok; loads.push(new Promise(r => { ok = r; })); const t = loader.load(new URL(f, import.meta.url).href, ok, undefined, ok); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
const betonN = photo('beton-n.jpg', false), sivaN = photo('siva-n.jpg', false), ahsapC = photo('ahsap.jpg'), ahsapN = photo('ahsap-n.jpg', false), zeminC = photo('zemin.jpg'), zeminR = photo('zemin-r.jpg', false);
const nrm = k => new THREE.Vector2(k, k);
const stucco = T.stucco(), flute = T.fluted();
const grain = T.leatherGrain(), mott = T.mottled(0.34, 0.12), woven = T.weave(), brush = T.brushed();
const hideTone = T.mottled(0.15, 0.08);
const hide = (c, r = 0.62) => std(c, r, { map: hideTone, bumpMap: grain, bumpScale: 0.55, roughnessMap: mott, tile: [0.34, 0.34] });
const cloth = c => std(c, 0.96, { map: woven, bumpMap: woven, bumpScale: 1.1, tile: [0.085, 0.085], envMapIntensity: 0.35 });
const metal = (c, r, m = 1) => std(c, r, { metalness: m, roughnessMap: brush, tile: [0.5, 0.5] });
const paint = (c, r, m = 0) => std(c, r, { metalness: m, roughnessMap: mott, tile: [0.9, 0.9] });
const KABUK = agacKabugu();
export const mat = {
  concrete: std('#d8d7d3', 0.82, { map: photo('beton.jpg'), normalMap: betonN, normalScale: nrm(0.9), tile: [2.4, 2.4] }),
  floor: std('#cbc7bf', 0.62, { map: zeminC, roughnessMap: zeminR, tile: [2.4, 2.4] }),
  ceil: std('#d0cfcb', 0.95, { map: photo('tavan.jpg'), normalMap: betonN, normalScale: nrm(0.6), tile: [2.6, 2.6] }),
  stucco: std('#b4674b', 0.95, { map: stucco, normalMap: sivaN, normalScale: nrm(1.6), tile: [1.6, 1.6] }),
  orange: std('#c98652', 0.88, { map: stucco, normalMap: sivaN, normalScale: nrm(0.7), tile: [1.6, 1.6] }),
  flute: std('#ad5a40', 0.5, { map: flute, bumpMap: flute, bumpScale: 1.5, tile: [0.32, 0.32] }),
  terra: paint('#9d543e', 0.72), rust: paint('#74382d', 0.62, 0.15), rebar: paint('#8c4537', 0.8, 0.1),
  corr: paint('#6a3a2d', 0.55, 0.2), groove: std('#2a1510', 0.9),
  brick: std('#bf8b78', 0.92, { map: mott, bumpMap: grain, bumpScale: 0.5, tile: [0.6, 0.6] }), brickBack: std('#6d3a28', 0.95),
  black: paint('#1b1a1c', 0.62, 0.25), roof: paint('#4d4c4b', 0.5, 0.45), frame: paint('#201f20', 0.6, 0.3),
  chrome: metal('#d6d7d9', 0.2), steel: metal('#b9babc', 0.46), tube: metal('#5d5c5e', 0.4, 0.9),
  leather: hide('#87583f'), leatherRed: hide('#9c5a45'), sofa: hide('#6b4634', 0.55), seam: std('#4a2a1a', 0.7),
  beige: cloth('#c4b59b'), beige2: std('#a5967e', 0.9, { map: mott, tile: [0.8, 0.8] }), fur: std('#4d4037', 1, { envMapIntensity: 0.2 }), white: std('#e9e6df', 0.4), ceramic: std('#f2efe8', 0.16), cream: std('#ecdcbc', 0.6),
  stone: std('#c4bcb0', 0.55, { map: zeminC, roughnessMap: zeminR, tile: [3.1, 3.1] }),
  ply: std('#efe6d8', 0.58, { map: ahsapC, normalMap: ahsapN, normalScale: nrm(0.5), tile: [1.1, 1.1] }), plyEdge: std('#a9855a', 0.8), wood: std('#d3bfa2', 0.6, { map: ahsapC, normalMap: ahsapN, normalScale: nrm(0.5), tile: [1.0, 1.0] }),
  terrazzo: std('#f2efea', 0.3, { map: T.terrazzo('#9c4a39', ['#e9cdb8', '#d79f86', '#f3e7da', '#6e2b22', '#c07a60', '#caa892']), tile: [0.75, 0.75] }),
  terrazzoW: std('#f0eeea', 0.3, { map: T.terrazzo('#e3ddd2', ['#c9bfae', '#a99c8a', '#f7f3ec', '#8b8378', '#d6b79f']), tile: [0.75, 0.75] }),
  tiles: std('#e4e0d8', 0.8, { map: T.tiles(), tile: [2.4, 2.4] }), tilePink: std('#c78f73', 0.8), pave: std('#a29d95', 0.9, { map: T.tiles(), tile: [2, 2] }), road: std('#e0ddd8', 0.95, { map: photo('asfalt.jpg'), tile: [3, 3] }),
  grass: std('#ffffff', 1, { map: photo('cim.jpg'), tile: [2.6, 2.6] }), soil: std('#2b211a', 1), toprak: std('#4a3626', 1), kuru: std('#a8752f', 0.9, { side: THREE.DoubleSide }), trunk: std('#d9d2c8', 0.97, { map: KABUK[0], bumpMap: KABUK[1], bumpScale: 2.6, tile: [0.62, 0.62] }), kabuk: std('#b09a80', 0.97, { map: KABUK[0], bumpMap: KABUK[1], bumpScale: 3, tile: [0.8, 1.1] }), hedgeCore: std('#26371d', 1), bambooStalk: std('#8b9a4c', 0.6),
  beigeWall: std('#c9bfa4', 0.9), balcony: std('#d6cdb5', 0.85), slab: std('#a8b6be', 0.8), glassDark: std('#26303a', 0.12, { metalness: 0.2 }),
  apt: std('#f2f2f2', 0.9, { map: T.facade('#cfd6da', '#7d99a8'), tile: [3.4, 3.1] }), apt2: std('#f2f2f2', 0.9, { map: T.facade('#dcd2bd', '#6f8794'), tile: [3.6, 3.1] }),
  glass: std('#0d1314', 0.02, { transparent: true, opacity: 0.12, depthWrite: false, noShadow: true, envMapIntensity: 2.4 }),
  frost: std('#8f9694', 0.5, { emissive: '#ffffff', emissiveIntensity: 1 }),
  door: std('#e0a878', 0.55, { map: ahsapC, tile: [1.6, 1.6] }), whiteMetal: std('#e7e5e0', 0.32), glossBlack: std('#141416', 0.22, { metalness: 0.2 }), acryl: std('#dfe9ea', 0.05, { transparent: true, opacity: 0.16, depthWrite: false, noShadow: true, envMapIntensity: 2 }), neonY: glowing('#ffc030', 2.6, 13), virgul: glowing('#ffb412', 1.15, 5), nisIsik: glowing('#ff8a1e', 1.4, 60), carPaint: std('#e4e5e6', 0.16, { envMapIntensity: 1.2 }), tyre: std('#17171a', 0.9), tail: std('#8e1418', 0.25), green: std('#2f8f5c', 0.7), stopper: std('#6f7f94', 0.4, { metalness: 0.4 }),
  ring: metal('#dfe1e4', 0.12), safety: std('#d9561f', 0.38), visor: std('#e0601f', 0.42, { side: THREE.DoubleSide }), neon: glowing('#ffa412', 1.9, 34), matcha: std('#7d9c3a', 0.75), matchaDark: std('#5f7d2a', 0.8), bambooWood: std('#d3b27c', 0.6), napkin: std('#f6f4ef', 0.95),
  vitrin: std('#16211f', 0.03, { transparent: true, opacity: 0.3, depthWrite: false, noShadow: true, envMapIntensity: 2.6 }),
  amber: std('#ffb35c', 0.05, { transparent: true, opacity: 0.35, depthWrite: false, noShadow: true }),
  smoke: std('#2a201a', 0.08, { transparent: true, opacity: 0.5, depthWrite: false, noShadow: true }),
  coffee: std('#2a1710', 0.5), choc: std('#3b1d12', 0.55), dough: std('#c98a45', 0.7), dough2: std('#a8662c', 0.65), custard: std('#f0d596', 0.6), berry: std('#6b1838', 0.35), fig: std('#8a3140', 0.5), pist: std('#8a9a4a', 0.8), paper: std('#7a4a2a', 0.9), kraft: std('#b99a76', 0.95),
  cup: std('#ffffff', 0.5, { map: T.cupSplash() }), bagBlack: std('#ffffff', 0.6, { map: T.bagLabel('#1b1a1c', '#b8322a') }), bagCream: std('#ffffff', 0.7, { map: T.bagLabel('#e6dccb', '#8c2f28') }),
  umbrella: std('#e6d9c5', 0.95, { side: THREE.DoubleSide }),
  // ışıyanlar
  yelpaze: std('#5f7a3a', 0.6, { side: THREE.DoubleSide, envMapIntensity: 0.5 }),
  serit: glowing('#ffe3a4', 3.2, 34), arka: glowing('#ffa21c', 1.0, 7), tas: std('#d3cab8', 0.75, { map: zeminC, roughnessMap: zeminR, tile: [3.1, 3.1] }), cakil: std('#6f5c4b', 0.95, { map: T.cakilTas(), tile: [0.8, 0.8] }),
  bardak: std('#ece9e2', 0.7, { map: T.bardakYuz(), side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0, emissiveMap: T.bardakIsik() }),
  led: glowing('#fff0dc', 5, 26), warm: glowing('#ffc987', 5, 24), mirrorLed: glowing('#fff6ea', 3.2, 3.4), strip: glowing('#ffbf5c', 3.4, 26), orangeLit: glowing('#dd4d14', 0.75, 1.2), filament: glowing('#ffb45a', 9, 150), down: glowing('#ffeacf', 4, 17),
  // bitkiler
  cam: leaf(camIgne()), frond: leaf(T.frond(), '#e8f5d8'), palm: leaf(T.palm()), bamboo: leaf(T.sprig(78, 108, 26, 44, 0.13)), guz: leaf(T.inceDal(T.sprig(46, 74, 30, 46, 0.36), 9127, 44, 74, 32, 46, 24, 40)), broad: leaf(T.inceDal(T.sprig(76, 106, 22, 38, 0.36), 4481, 82, 108, 22, 34, 17, 31)), box: leaf(T.sprig(92, 118, 18, 32, 0.42)), snake: leaf(T.snake()), whorl: leaf(T.whorl()),
};
for (const [k, L] of Object.entries({ black: 0.6, roof: 0.6, frame: 0.6, corr: 0.4, glass: 50, vitrin: 50, brick: 0.31, frost: 0.8, brickBack: 0.5, plyEdge: 0.4, frond: 0.5, palm: 0.5, terra: 0.22, white: 0.3, rust: 0.5 })) mat[k].userData.L = L;
/* kaldırım: taş taş ton farkı, derzde kir, leke, sakız izi. yol: lastik izi, yağ, yama, çatlak. pur: aynı yerlerin parlaklığı */
const UST = 'if (abs(normalize(cross(dFdx(vWP), dFdy(vWP))).y) > 0.6)', SERITLER = 'float lz = vWP.z, li = 0.0, ly = 0.0; if (lz > 29.4 && lz < 59.2) { vec4 dl = abs(vec4(lz) - vec4(35.5, 38.75, 50.6, 53.9)); float d0 = min(min(dl.x, dl.y), min(dl.z, dl.w)); li = exp(-pow((d0 - 0.75) / 0.24, 2.0)); ly = exp(-pow(d0 / 0.34, 2.0)); }';
mat.pave.userData.desen = UST + `{ vec2 pc = floor(vWP.xz * 2.0), pf = abs(fract(vWP.xz * 2.0) - 0.5); float ph = fract(sin(dot(pc, vec2(12.9898, 78.233))) * 43758.5453), p2 = fract(ph * 57.31), uz = 1.0 - smoothstep(0.02, 0.12, fwidth(vWP.x) + fwidth(vWP.z)); vec4 n0 = texture2D(uGur, vWP.xz * 0.11), n1 = texture2D(uGur, vWP.xz * 0.9), n2 = texture2D(uGur, vWP.xz * 4.0);
  diffuseColor.rgb *= 0.86 + 0.24 * ph; diffuseColor.rgb *= mix(vec3(1.03, 1.0, 0.95), vec3(0.96, 1.0, 1.03), p2); if (p2 > 0.95) diffuseColor.rgb *= 1.16; else if (p2 < 0.045) diffuseColor.rgb *= 0.76;
  float dz = smoothstep(0.462, 0.497, max(pf.x, pf.y) + (n2.b - 0.5) * 0.05); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.55, 0.51, 0.46), dz * (0.35 + 0.75 * n1.a)); diffuseColor.rgb *= 1.0 - 0.36 * smoothstep(0.52, 0.74, n0.a * 0.6 + n1.a * 0.4); diffuseColor.rgb *= 0.90 + 0.20 * n2.b;
  vec2 sc = floor(vWP.xz * 2.6), sf = fract(vWP.xz * 2.6); vec2 sh = fract(sin(vec2(dot(sc, vec2(27.17, 61.3)), dot(sc, vec2(113.5, 27.9)))) * 43758.5453); if (sh.x > 0.72) diffuseColor.rgb *= 1.0 - 0.42 * uz * smoothstep(0.045, 0.028, length(sf - 0.15 - 0.7 * fract(sh * 7.7))); }`; mat.pave.userData.ek = 'pave';
mat.road.userData.desen = UST + `{ ${SERITLER} vec4 n0 = texture2D(uGur, vWP.xz * vec2(0.035, 0.11)), n1 = texture2D(uGur, vWP.xz * 0.35), n2 = texture2D(uGur, vWP.xz * 3.0); diffuseColor.rgb *= 0.90 + 0.34 * (n0.a - 0.5) + 0.22 * n2.b; diffuseColor.rgb *= 1.0 - 0.20 * li * (0.5 + n0.a) - 0.26 * ly * smoothstep(0.40, 0.72, n0.b * 0.5 + n1.a * 0.5);
  vec2 yc = floor(vWP.xz / vec2(9.0, 4.2)), yf = fract(vWP.xz / vec2(9.0, 4.2)); vec2 yh = fract(sin(vec2(dot(yc, vec2(41.3, 17.7)), dot(yc, vec2(9.1, 83.7)))) * 43758.5453), yb = 0.10 + 0.16 * yh, yd = abs(yf - 0.32 - 0.36 * yh.yx) - yb; if (yh.x > 0.66) { vec2 ym = yd * vec2(9.0, 4.2); float ye = max(ym.x, ym.y) + (n2.b - 0.5) * 0.05; diffuseColor.rgb *= 1.0 - 0.24 * smoothstep(0.02, -0.02, ye); diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.05, 0.015, abs(ye)); }
  float ck = abs(texture2D(uGur, vWP.xz * 0.055 + 0.3).a - 0.5 + (n1.b - 0.5) * 0.045); diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.0042, 0.0012, ck) * smoothstep(0.45, 0.6, n1.a) * (1.0 - smoothstep(0.02, 0.10, fwidth(vWP.x) + fwidth(vWP.z))); }`; mat.road.userData.ek = 'road';
mat.road.userData.pur = UST + `{ ${SERITLER} roughnessFactor = clamp(roughnessFactor - 0.24 * li - 0.20 * ly - 0.14 * smoothstep(0.5, 0.75, texture2D(uGur, vWP.xz * 0.06).a), 0.42, 1.0); }`;
mat.pave.userData.pur = UST + '{ roughnessFactor = clamp(roughnessFactor - 0.22 * smoothstep(0.45, 0.75, texture2D(uGur, vWP.xz * 0.11).a), 0.5, 1.0); }';
for (const a of ['broad', 'guz']) { mat[a].userData.desen = 'vec4 yn1 = texture2D(uGur, vWP.xz * 0.21 + vWP.y * 0.13), yn2 = texture2D(uGur, vWP.xy * 1.1 + vWP.z * 0.7); diffuseColor.rgb *= 0.74 + 0.36 * yn1.a + 0.24 * yn2.b; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.22, 1.03, 0.62), smoothstep(0.52, 0.75, yn1.b) * 0.55);'; mat[a].userData.ek = 'yapr'; }
/* Yüzey ayrıntısı: [renk lekesi, pürüz farkı, kabartı, ölçek (1/m), yağmur izi ve dipte kir]. Hesaplanmış ışığa dokunmaz */
const DET = {
  concrete: [0.16, 0.22, 0.10, 1.6, 0], floor: [0.13, 0.34, 0.035, 1.1, 0], ceil: [0.14, 0.1, 0.06, 1.4, 0], stucco: [0.17, 0.12, 0.22, 2.6, 0.34], orange: [0.13, 0.1, 0.14, 2.4, 0.16], flute: [0.10, 0.2, 0.05, 2.2, 0],
  terra: [0.17, 0.2, 0.09, 3.2, 0.12], rust: [0.24, 0.3, 0.12, 5, 0], rebar: [0.24, 0.26, 0.12, 5, 0], corr: [0.14, 0.2, 0.05, 2, 0.15], brick: [0.24, 0.14, 0.22, 3.4, 0.2], brickBack: [0.2, 0.1, 0.16, 2, 0.2], roof: [0.14, 0.2, 0.05, 2, 0], frame: [0.1, 0.2, 0.05, 4, 0], black: [0.1, 0.2, 0.05, 4, 0],
  chrome: [0, 0.10, 0.012, 5, 0], steel: [0.05, 0.22, 0.03, 4, 0], tube: [0.06, 0.22, 0.03, 5, 0], leather: [0.13, 0.22, 0.06, 4, 0], leatherRed: [0.13, 0.22, 0.06, 4, 0], sofa: [0.15, 0.24, 0.07, 3.2, 0], beige: [0.08, 0, 0.12, 4, 0], beige2: [0.1, 0.05, 0.12, 5, 0], umbrella: [0.09, 0.05, 0.10, 2.2, 0],
  stone: [0.16, 0.24, 0.07, 2.2, 0], tas: [0.2, 0.2, 0.12, 2.0, 0], tiles: [0.17, 0.26, 0.07, 1.5, 0], tilePink: [0.18, 0.24, 0.09, 1.7, 0], pave: [0.22, 0.2, 0.12, 1.2, 0], road: [0.24, 0.16, 0.16, 0.9, 0], ply: [0.08, 0.2, 0.02, 1.5, 0], wood: [0.08, 0.2, 0.02, 1.5, 0], door: [0.08, 0.2, 0.02, 1.5, 0], bambooWood: [0.12, 0.2, 0.03, 5, 0],
  grass: [0.34, 0, 0.2, 0.7, 0], soil: [0.4, 0, 0.5, 4, 0], toprak: [0.5, 0, 0.7, 5, 0], trunk: [0.32, 0, 0.5, 5, 0], kabuk: [0.3, 0.1, 0.35, 3, 0], bambooStalk: [0.2, 0.2, 0.05, 6, 0], beigeWall: [0.13, 0.05, 0.10, 0.9, 0.35], balcony: [0.13, 0.05, 0.10, 1.2, 0.35], slab: [0.14, 0.05, 0.10, 1.2, 0.25], apt: [0.1, 0, 0.05, 0.5, 0.25], apt2: [0.1, 0, 0.05, 0.5, 0.25],
  carPaint: [0, 0.04, 0.004, 1.5, 0], tyre: [0.16, 0.1, 0.12, 8, 0], terrazzo: [0.04, 0.16, 0.012, 2, 0], terrazzoW: [0.04, 0.16, 0.012, 2, 0], whiteMetal: [0.04, 0.16, 0.02, 4, 0], ceramic: [0.02, 0.08, 0.006, 6, 0], white: [0.04, 0.14, 0.02, 3, 0], cream: [0.05, 0.1, 0.03, 4, 0],
  coffee: [0.3, 0.1, 0.4, 30, 0], choc: [0.2, 0.2, 0.25, 22, 0], dough: [0.3, 0.2, 0.32, 20, 0], dough2: [0.3, 0.2, 0.32, 20, 0], matcha: [0.2, 0, 0.3, 30, 0], custard: [0.12, 0.1, 0.14, 18, 0], pist: [0.3, 0.1, 0.4, 30, 0], fur: [0.3, 0, 0.5, 12, 0],
};
for (const k in DET) if (mat[k]) mat[k].userData.det = DET[k];
mat.umbrella.userData.gecir = 0.30;                                 // güneş kumaşın içinden sızar
const gurultu = { value: T.yuzeyGurultu() };
export const texMat = (map, k = 1, o = {}, emit = 0) => {
  const m = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k), ...o });
  m.userData = { noShadow: true, base: m.color.clone(), emit }; return m;
};

/* ---- Geometri ekleme ---- */
function worldUV(g, tile, blok) {
  let y0 = 0, W = 0; if (blok === 1) { g.computeBoundingBox(); y0 = g.boundingBox.min.z; W = g.boundingBox.max.z - y0; }      // yan yüzde pencereler köşede yarım kalmasın: akslar yüze sığacak kadar açılır
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  if (blok === 2) { g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, H = b.y - a.y, yk = Math.round(a.y / 2.8);      // balkon kapısı: kanatlar cama tam sığar
    for (let i = 0; i < p.count; i++) { const e = Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? 'z' : 'x', w = b[e] - a[e], k = Math.max(1, Math.round(w / 1.15)), v = e === 'x' ? p.getX(i) : p.getZ(i); uv.setXY(i, (v - a[e]) / Math.max(w, 1e-3) * k * 0.9999 + Math.round(a[e] / 1.15), (0.17 + 2.16 * (p.getY(i) - a.y) / H) / 3 + yk); } return; }
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ny > nx && ny > nz) uv.setXY(i, x / tile[0], z / tile[1]);
    else if (nx > nz) uv.setXY(i, !W ? z / tile[0] : W < 2.2 ? 0.02 : ((z - y0) / W * Math.max(1, Math.round(W / 3.6)) + Math.round(y0 / 3.6)) / 2, y / tile[1]);
    else uv.setXY(i, x / tile[0], y / tile[1]);
  }
}
// Işık köşelere işlendiği için büyük yüzeyler küçük parçalara bölünür. fine(L, fn): fn içindeki parçaların kenarı en çok L metre.
const EDGE = { salon: 0.17, arka: 0.19, dis: 2.3 };
let edge = 0;
export function fine(L, fn) { const o = edge; edge = L; fn(); edge = o; }
function subdivide(g, L) {
  const P = g.attributes.position.array, Nn = g.attributes.normal.array, U = g.attributes.uv.array, out = [], L2 = L * L;
  const vert = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2], U[i * 2], U[i * 2 + 1]];
  const far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 > L2, mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
  const go = (a, b, c) => {
    const x = far(a, b), y = far(b, c), z = far(c, a), n = x + y + z;
    if (!n) { out.push(a, b, c); return; }
    const ab = x && mid(a, b), bc = y && mid(b, c), ca = z && mid(c, a);
    if (n === 3) { go(a, ab, ca); go(ab, b, bc); go(ca, bc, c); go(ab, bc, ca); }
    else if (n === 2) { if (!x) { go(c, ca, bc); go(ca, a, b); go(ca, b, bc); } else if (!y) { go(a, ab, ca); go(ab, b, c); go(ab, c, ca); } else { go(b, bc, ab); go(bc, c, a); go(bc, a, ab); } }
    else if (x) { go(a, ab, c); go(ab, b, c); } else if (y) { go(b, bc, a); go(bc, c, a); } else { go(c, ca, b); go(ca, a, b); }
  };
  for (let i = 0; i < P.length / 3; i += 3) go(vert(i), vert(i + 1), vert(i + 2));
  if (out.length === P.length / 3) return g;
  const n = out.length, p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2);
  out.forEach((v, i) => { p.set(v.slice(0, 3), i * 3); q.set(v.slice(3, 6), i * 3); u.set(v.slice(6), i * 2); });
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.BufferAttribute(q, 3)); r.setAttribute('uv', new THREE.BufferAttribute(u, 2));
  return r;
}
const eul = new THREE.Euler(), qt = new THREE.Quaternion(), one = V(1, 1, 1);
/* hazır paket varken sabit parçaların geometrisi kurulmaz, yalnız hangi malzemenin hangi sırada geldiği yazılır. ayri() içindekiler yine kurulur */
let hazir = false; export const hazirMod = v => { hazir = v; };
const yalnizSira = m => { const key = zone + '|' + m.uuid; if (!batches.has(key)) batches.set(key, { m, zone, list: [] }); };
export function add(geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, L = 0) {
  if (hazir) return yalnizSira(m);
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  g.morphAttributes = {};
  g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), qt.setFromEuler(eul.set(rx, ry, rz)), one));
  g.applyMatrix4(M);
  if (m.isMeshStandardMaterial) g = subdivide(g, L || Math.max(edge || EDGE[zone], m.userData.L || 0));
  if (m.userData.tile) worldUV(g, m.userData.tile, m.userData.blok);
  if (bukum) kaldir(g);
  const key = zone + '|' + m.uuid;
  if (!batches.has(key)) batches.set(key, { m, zone, list: [] });
  batches.get(key).list.push(g);
}

/* ---- Hesaplanmış ışığı kullanan gölgelendirici ---- */
export const light = { uLamp: { value: new THREE.Color(1.14, 1.36, 1.92) }, uDay: { value: new THREE.Color(1, 1, 1) } };
export const breath = { value: 0 };
export const zones = {
  salon: { env: null, min: V(-4, 0, -8.5), max: V(4, 4.25, 8.5), pos: V(0.9, 1.9, 0.4), box: 1 },
  arka: { env: null, min: V(-4, 0, -16.9), max: V(0.55, 2.85, -8.5), pos: V(-0.9, 1.7, -12.4), box: 1 },
  dis: { env: null, min: V(-50, -1, -50), max: V(50, 50, 50), pos: V(0.4, 1.9, 15.4), box: 0 },
};
const C = THREE.ShaderChunk;
/* güneş döngüsü: sokak gölgeleri açıksa (golge.js) üç haritayı birleştiren kod, değilse three.js'in kendi döngüsü */
const DL = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )';
const gunesli = (ek, sirt) => { const L = C.lights_fragment_begin.replace('vDirectionalShadowCoord[ i ] ) : 1.0;', 'vDirectionalShadowCoord[ i ] ) : 1.0;' + ek), i = L.indexOf(DL), j = L.indexOf('#if ( NUM_RECT_AREA_LIGHTS', i); return L.slice(0, i) + GUNES.replace('//EK', () => ek).replace('//SIRT', sirt ? 'if (dot(geometryNormal, directLight.direction) <= 0.0) gu = 0.0;' : '') + L.slice(i, j) + '\n#endif\n' + L.slice(j); };
export function lit(m, z) {
  const c = m.clone(); c.userData = m.userData; c.name = m.name; const U = m.userData, cam = U.blok === 1 || U.blok === 2, det = U.det || (U.blok ? [0.19, 0.06, 0.07, 0.45, 0.55] : null), gecir = U.leaf ? 0.55 : U.gecir || 0, ten = U.ten || 0, kumas = U.kumas || 0, kurk = U.kurk || 0, tara = U.tara || 0, oz = U.oz || 0, kivrim = U.kivrim || '', goz = U.goz || 0, sac = U.sac || 0, vop = kumas || kurk || ten || goz, yuz = U.yuz || 0, corap = U.corap || 0, akis = U.akis || 0;
  const tur = (U.person ? 'p' : '') + (det ? 'd' : '') + (gecir ? U.leaf ? 'y' : 'k' : '') + (ten ? 't' : '') + (kumas ? 'h' : '') + (kurk ? 'f' : '') + (goz ? 'g' : '') + (sac ? 's' : '') + (yuz ? 'z' : '') + (akis ? 'a' : '') + (corap ? 'c' : '') + (U.teker ? 'w' : '') + (U.toz ? 'q' : '') + (tara ? 'r' : '') + (oz ? 'o' : '') + (kivrim ? 'v' : '') + (U.blok ? 'b' + U.blok : '');
  c.onBeforeCompile = s => {
    Object.assign(s.uniforms, light, { uBreath: breath, uBMin: { value: z.min }, uBMax: { value: z.max }, uBPos: { value: z.pos }, uBox: { value: z.box }, uGur: gurultu, uDet: { value: new THREE.Vector4(...(det || [0, 0, 0, 1]).slice(0, 4)) }, uIz: { value: det?.[4] || 0 }, uCer: { value: new THREE.Color(U.cer || '#e9e7e1') }, uGec: { value: gecir }, uKat: { value: U.kat || 0 }, uGoz: { value: U.gozYeri || new THREE.Vector4() }, uIris: { value: new THREE.Vector3(...(U.iris || [0.1, 0.055, 0.025])) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 bLamp, bDay; uniform vec3 uLamp, uDay; uniform float uBreath; varying vec3 vE, vWP; ${vop ? 'varying vec3 vOP;' : ''} ${kurk ? 'uniform float uKat; attribute float boy; varying float vBoy;' : ''} ${tara ? 'attribute vec3 tara; varying vec3 vTa;' : ''} ${yuz && ten ? 'attribute vec3 yuz; varying vec3 vYuz;' : ''} ${akis ? 'attribute vec3 akis; varying vec3 vAk;' : ''} ${U.teker ? 'attribute vec2 tk; attribute float don;' : ''}
      vec3 rgbe(vec4 c) { return c.rgb * 255.0 * exp2(c.a * 255.0 - 136.0); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${m.userData.person ? 'transformed.y += uBreath * 0.0035 * smoothstep(1.0, 1.42, position.y); transformed.x += uBreath * 0.0045 * smoothstep(1.05, 1.35, position.y) * (1.0 - smoothstep(1.45, 1.6, position.y));' : ''}
      ${vop ? 'vOP = position;' : ''} ${yuz && ten ? 'vYuz = yuz;' : ''} ${akis ? 'vAk = normalMatrix * (skinMatrix * vec4(akis, 0.0)).xyz;' : ''} ${kurk ? 'vBoy = boy; ' + (tara ? 'vTa = tara; { float yat = 0.50 + 0.22 * min(boy, 2.0); transformed += (normal * (uKat - 0.42 * uKat * uKat) + tara * uKat * uKat * yat * 1.35) * 0.0085 * boy; }' : 'transformed += (normal * uKat * 0.0085 - vec3(0.0, 0.0022, 0.003) * uKat * uKat) * boy;') + '' : ''}
      vE = rgbe(bLamp) * uLamp + rgbe(bDay) * uDay; ${U.teker ? 'transformed.xy = tk + mat2(cos(don), sin(don), -sin(don), cos(don)) * (transformed.xy - tk);' : ''}
      #ifdef USE_INSTANCING
        vWP = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
      #else
        vWP = (modelMatrix * vec4(position, 1.0)).xyz;
      #endif
      { float gz = (1.0 - clamp(uDay.g * 5.0, 0.0, 1.0)) * smoothstep(9.0, 12.0, vWP.z), eL = dot(vE, vec3(0.3, 0.6, 0.1)); vE += vec3(0.0165, 0.0200, 0.0270) * gz * exp(-eL / 0.03); }      // gece sokağın karanlığı: ay ve şehir ışığı, ayrıntı hafif seçilsin
      #if NUM_DIR_LIGHT_SHADOWS > 1
        vE = rgbe(bLamp) * uLamp + rgbe(bDay) * uDay * mix(vec3(1.0), vec3(0.99, 1.03, 1.07), smoothstep(23.0, 26.0, vWP.z)) * mix(1.0, 1.7, smoothstep(62.0, 74.0, vWP.z) * smoothstep(118.0, 104.0, vWP.z));      // caddede gölge gökyüzünden aydınlanır: serin ve koyu
        { float eL = dot(vE, vec3(0.25, 0.65, 0.10)); vE += vec3(0.92, 1.0, 1.10) * uDay * 0.34 * exp(-eL / 0.34) * smoothstep(20.5, 23.0, vWP.z); }      // saçak altı simsiyah kalmasın: kaldırımdan seken ışığın alt sınırı
      #endif`);
    s.uniforms.golgeMat = GOLGE_MAT; s.vertexShader = s.vertexShader.replace('#include <shadowmap_pars_vertex>', C.shadowmap_pars_vertex.replace('varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ]', 'varying vec4 vDirectionalShadowCoord[ 1 ]')).replace('#include <shadowmap_vertex>', C.shadowmap_vertex.replace('i < NUM_DIR_LIGHT_SHADOWS', 'i < 1'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vE, vWP; uniform vec3 uBMin, uBMax, uBPos; uniform float uBox, uGec, uIz; uniform sampler2D uGur; uniform vec4 uDet; vec4 yz0, yz1; float yzL; ${U.blok ? cepheTanim : ''} ${vop ? 'varying vec3 vOP;' : ''} ${yuz && ten ? 'varying vec3 vYuz;' : ''} ${akis ? 'varying vec3 vAk;' : ''} ${goz || (yuz && ten) ? 'uniform vec4 uGoz; uniform vec3 uIris;' : ''} ${yuz && ten ? 'vec2 bq() { return vec2(atan(vOP.x, vOP.z - uGoz.z + 0.075) * 0.085, vOP.y); }' : ''} ${kurk ? 'uniform float uKat; varying float vBoy; ' + (tara ? 'varying vec3 vTa; ' : '') + 'float kh(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); } float kn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(kh(i), kh(i + vec3(1,0,0)), f.x), mix(kh(i + vec3(0,1,0)), kh(i + vec3(1,1,0)), f.x), f.y), mix(mix(kh(i + vec3(0,0,1)), kh(i + vec3(1,0,1)), f.x), mix(kh(i + vec3(0,1,1)), kh(i + vec3(1,1,1)), f.x), f.y), f.z); }' : ''}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      ${kurk ? `{ vec3 kq = vOP${tara ? '' : ' + vec3(0.0, 0.0016, 0.0022) * uKat * uKat'}; ${tara ? 'vec3 kT = normalize(vTa + 1e-5), kz = kq - kT * dot(kq, kT) * 0.80; float kt = kn(kz * 190.0) * 0.65 + kn(kz * 75.0 + 3.0) * 0.35, ki = kn((kq - kT * dot(kq, kT) * 0.88) * 760.0 + 7.0);' : 'float kt = kn(kq * vec3(170.0, 170.0, 46.0)), ki = kn(kq * vec3(640.0, 640.0, 120.0) + 7.0);'}      // tutam tutam ve boyuna taranmış tüy
        diffuseColor.rgb *= 0.70 + 0.34 * kt + 0.30 * ki; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.10, 1.0, 0.86), kt * 0.5);
        if (uKat > 0.0) { if (vBoy < 0.06) discard; vec3 kp = ${tara ? 'kq * 1650.0 + (kt - 0.5) * 2.8' : 'kq * vec3(1250.0, 1250.0, 620.0) + (kt - 0.5) * 1.6'}, kf = floor(kp), kc = fract(kp) - 0.5; float kk = kh(kf); kc += (vec3(kh(kf + 3.1), kh(kf + 5.7), kh(kf + 9.3)) - 0.5) * 0.45; if (kk * (0.72 + 0.5 * kt) < uKat * 0.86 || dot(kc, kc) > 0.36 * (1.12 - uKat)) discard; diffuseColor.rgb *= 0.86 + 0.30 * kk; } diffuseColor.rgb *= 0.55 + 0.60 * uKat; }` : ''}
      ${corap ? '{ float cn = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0); diffuseColor.rgb = mix(vec3(0.007, 0.006, 0.007), vec3(0.105, 0.062, 0.050), pow(cn, 1.6)); }' : ''}
      ${goz ? `{ vec3 gc = diffuseColor.rgb; float gi = smoothstep(0.55, 0.85, 1.0 - gc.g / max(gc.r, 0.004)) * step(gc.b, 0.12); vec3 gk = mix(vec3(dot(gc, vec3(0.3, 0.59, 0.11))), gc, 0.45) * vec3(0.80, 0.77, 0.74);
        diffuseColor.rgb = mix(gk, uIris * clamp(gc.r / 0.10, 0.0, 1.7), gi);${yuz ? ' float gy = (vOP.y - uGoz.y) / uGoz.w, gx = (abs(vOP.x) - uGoz.x) / uGoz.w; diffuseColor.rgb *= mix(0.30, 1.0, smoothstep(0.52, 0.02, gy)) * mix(0.55, 1.0, smoothstep(1.0, 0.45, abs(gx)));' : ''} }` : ''}
      ${sac && !U.tel ? 'diffuseColor.rgb *= 0.62 + 0.76 * texture2D(uGur, vec2(vMapUv.x * 5.0, vMapUv.y * 0.18)).b;' : ''}
      ${ten ? '{ diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.80) * 0.92; vec2 tq = vec2(vOP.x + vOP.z * 0.7, vOP.y); float ta = texture2D(uGur, tq * 2.6).a - 0.5, tb = texture2D(uGur, tq * 9.0).b - 0.5; diffuseColor.rgb *= 1.0 + vec3(0.05, 0.11, 0.11) * ta + 0.05 * tb; }' : ''}
      ${yuz && ten ? `{ diffuseColor.rgb *= mix(vec3(1.0), vec3(1.05, 0.72, 0.70), max(vYuz.z, 0.0) * 0.55); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.74, 0.46, 0.46), max(-vYuz.z, 0.0)); float sn = texture2D(uGur, bq() * 55.0).b, sg = texture2D(uGur, bq() * 3.0).a; float sk = vYuz.y * (0.50 + 0.30 * smoothstep(0.40, 0.75, sn)) * (0.94 + 0.12 * sg); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.34, 0.36, 0.40), sk); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.42, 0.38), vYuz.x * 0.75); }` : ''}
      ${oz ? `{ vec2 oq = ${yuz && ten ? 'bq()' : 'vOP.xy'}; float oa = texture2D(uGur, oq * 7.0).a - 0.5, ob = texture2D(uGur, oq * 23.0 + 0.3).b, oc = texture2D(uGur, oq * 95.0).b, of = 1.0 - smoothstep(0.0004, 0.0016, fwidth(vOP.y));      // bölgesel kızarıklık, damar lekesi, gözenek
        float oy = step(uGoz.y - 0.16, vOP.y), bur = oy * smoothstep(0.024, 0.008, length(vec2(vOP.x * 0.9, vOP.y - uGoz.y + 0.040))), kul = oy * smoothstep(0.066, 0.074, abs(vOP.x)), el = (1.0 - oy) * smoothstep(0.45, 0.75, texture2D(uGur, oq * 17.0).a);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(1.07, 0.85, 0.81), clamp(bur * 0.55 + kul * 0.6 + el * 0.35 + max(oa, 0.0) * 0.6, 0.0, 1.0)); diffuseColor.rgb *= 1.0 + vec3(0.02, -0.03, -0.04) * oa * 1.4; diffuseColor.rgb *= 1.0 - of * 0.20 * smoothstep(0.55, 0.85, oc); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.58, 0.50), smoothstep(0.80, 0.90, ob) * 0.45); }` : ''}
      ${kumas ? 'diffuseColor.rgb *= 0.96 + 0.08 * texture2D(uGur, vec2(vOP.x + vOP.z, vOP.y) * 1.3).a;' : ''}
      ${U.blok ? cepheKod(U.blok) : ''}
      ${U.desen ? '{ ' + U.desen + ' }' : ''}
      ${U.toz ? 'float tz = smoothstep(0.25, -0.75, vWP.y + (texture2D(uGur, vWP.xy * 0.22).a - 0.5) * 0.9); tz = tz * tz * (0.35 + 0.65 * texture2D(uGur, vWP.xy * vec2(1.3, 0.5)).b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.175, 0.145), tz * 0.34);' : ''}
      ${det ? `{ vec3 yn = abs(normalize(cross(dFdx(vWP), dFdy(vWP)))); vec2 yq = yn.y > max(yn.x, yn.z) ? vWP.xz : yn.x > yn.z ? vWP.zy : vWP.xy;
        yz0 = texture2D(uGur, yq * uDet.w * 0.31); yz1 = texture2D(uGur, yq.yx * uDet.w * 1.7 + 0.37); yzL = texture2D(uGur, yq * uDet.w * 0.071 + 0.61).a - 0.5;
        float yr = yzL * 0.9 + (yz0.a - 0.5) * 0.7 + (yz1.b - 0.5) * 0.45; diffuseColor.rgb *= 1.0 + uDet.x * yr * 1.5;
        if (uIz > 0.0 && yn.y < 0.6) { float iz = texture2D(uGur, vec2(yq.x * 0.55, yq.y * 0.035)).a${cam ? ' * (1.0 - cmCam)' : ''}; diffuseColor.rgb *= 1.0 - uIz * smoothstep(0.50, 0.80, iz) * 0.55; diffuseColor.rgb *= 1.0 - uIz * 0.5 * smoothstep(0.34, 0.0, abs(vWP.y + 0.72 + yzL * 0.25)) * step(18.0, vWP.z); } }` : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      ${ten ? 'roughnessFactor = clamp(roughnessFactor + 0.16 * (texture2D(uGur, vec2(vOP.x + vOP.z * 0.8, vOP.y) * 12.0).b - 0.5), 0.3, 0.9);' : ''}
      ${oz ? '{ float oy = step(uGoz.y - 0.16, vOP.y), tb = oy * smoothstep(0.034, 0.010, abs(vOP.x)) * smoothstep(-0.075, -0.03, vOP.y - uGoz.y); roughnessFactor = clamp(roughnessFactor + 0.10 - 0.20 * tb + 0.22 * (texture2D(uGur, vec2(vOP.x + vOP.z, vOP.y) * 46.0).b - 0.5), 0.26, 0.9); }' : ''}
      ${U.pur || ''}
      ${U.toz ? 'roughnessFactor = clamp(roughnessFactor + tz * 0.55 + 0.10 * (texture2D(uGur, vWP.xy * 0.6).a - 0.5), 0.05, 1.0);' : ''}
      ${det ? 'roughnessFactor = clamp(roughnessFactor + uDet.y * (yzL * 0.8 + (yz0.b - 0.5) * 0.6 + (yz1.a - 0.5) * 0.3), 0.03, 1.0);' : ''}${cam ? ' roughnessFactor = mix(roughnessFactor, 0.045, cmCam);' : ''}`)
      .replace('#include <emissivemap_fragment>', cam ? 'totalEmissiveRadiance *= cmCam * cmYan * cmIc * mix(vec3(1.0), vec3(0.72, 1.02, 1.7), cmMat);' : '#include <emissivemap_fragment>')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      ${cam ? 'material.specularColor = mix(material.specularColor, vec3(0.17, 0.18, 0.19), cmCam);' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${det ? `{ vec3 wn = inverseTransformDirection(nonPerturbedNormal, viewMatrix), an = abs(wn); vec2 e = (yz0.rg - 0.5) * 1.1, f = (yz1.gr - 0.5); e = (e + f) * uDet.z * 2.0;
        vec3 w3 = an.y > max(an.x, an.z) ? vec3(e.x, 0.0, e.y) : an.x > an.z ? vec3(0.0, e.y, e.x) : vec3(e.x, e.y, 0.0); normal = normalize(normal + (viewMatrix * vec4(w3, 0.0)).xyz); }` : ''}
      ${cam ? 'if (cmCam > 0.0) normal = normalize(mix(normal, normalize(nonPerturbedNormal + (viewMatrix * vec4(cmT * cmEgik.x + vec3(0.0, cmEgik.y, 0.0), 0.0)).xyz), cmCam));' : ''}
      ${kumas || ten ? `{ vec2 kq = ${yuz && ten ? 'bq()' : 'vec2(vOP.x + vOP.z * 0.8, vOP.y)'}; float kb = ${ten ? 'texture2D(uGur, kq * 11.0).b * 0.00020 + texture2D(uGur, kq * 3.0).b * 0.00022' : 'texture2D(uGur, kq * vec2(0.75, 1.9) + kq.yx * 0.35).a * 0.026 + texture2D(uGur, kq * vec2(1.7, 3.1) + 0.3).a * 0.008'}; ${kivrim} vec2 dH = vec2(dFdx(kb), dFdy(kb));
        vec3 sx = normalize(dFdx(-vViewPosition)) * length(dFdx(-vViewPosition)), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float fd = dot(sx, R1) * faceDirection; normal = normalize(abs(fd) * normal - sign(fd) * (dH.x * R1 + dH.y * R2)); }` : ''}`)
      .replace('#include <envmap_physical_pars_fragment>', C.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
        if (uBox > 0.5) { vec3 a = (uBMax - vWP) / reflectVec, b = (uBMin - vWP) / reflectVec, f = max(a, b); reflectVec = normalize(vWP + reflectVec * max(0.0, min(min(f.x, f.y), f.z)) - uBPos); }`))
      .replace('#include <shadowmap_pars_fragment>', C.shadowmap_pars_fragment.replace('varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ]', 'varying vec4 vDirectionalShadowCoord[ 1 ]') + GOLGE_AZ)
      .replace('#include <lights_fragment_begin>', gunesli(`
          directLight.color *= 1.0 - step(vWP.z, -8.72) * step(-16.92, vWP.z) * step(-4.25, vWP.x) * step(vWP.x, 1.95) * step(vWP.y, 2.95);
          ${gecir ? `reflectedLight.directDiffuse += directLight.color * uGec * (0.35 + 0.65 * clamp(-dot(geometryNormal, directLight.direction), 0.0, 1.0)) * BRDF_Lambert(diffuseColor.rgb * ${U.leaf ? 'vec3(1.0, 1.06, 0.50)' : 'vec3(1.0, 0.93, 0.8)'});` : ''}
          ${yuz && ten ? 'directLight.color *= (1.0 - vYuz.x) * (1.0 - vYuz.x);' : ''}
          ${ten ? `{ float tw = dot(geometryNormal, directLight.direction); reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(diffuseColor.rgb) * vec3(0.34, 0.12, 0.07) * smoothstep(-0.35, 0.1, tw) * (1.0 - smoothstep(0.1, 0.65, tw)) * 0.5; }` : ''}`, !gecir && !ten && !akis && !kurk))   // sırtı güneşe dönük opak yüzey gölge okumaz; kapalı arka bölüm: çatı aralığından güneş sızmasın
      .replace('#include <lights_fragment_maps>', C.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '')
        .replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', `radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * smoothstep(0.0, 0.32, dot(vE, vec3(0.3, 0.5, 0.2)));`)
        + `
        ${U.leaf ? 'reflectedLight.directSpecular *= 0.22;' : ''}   // yaprak güneşte beyaza kaçmasın
        { vec3 D = normalize(vec3(0.75, 0.55, 0.35)), N1 = inverseTransformDirection(normal, viewMatrix), N0 = inverseTransformDirection(nonPerturbedNormal, viewMatrix);
          iblIrradiance += ${ten || sac ? 'mix(vec3(dot(max(vE, 0.0), vec3(0.3, 0.59, 0.11))), max(vE, 0.0), 0.35)' : 'max(vE, 0.0)'} * clamp(1.0 + 0.85 * (dot(N1, D) - dot(N0, D)), 0.35, 1.7);
          ${kumas || kurk || ten ? `float kf = pow(1.0 - clamp(dot(normal, geometryViewDir), 0.0, 1.0), 3.0); iblIrradiance *= 1.0 + kf * ${ten ? '0.35' : kurk ? '1.1' : '0.8'};` : ''} ${yuz && ten ? 'float yo = 1.0 - vYuz.x; iblIrradiance *= mix(yo, 1.0, 0.22); radiance *= yo * yo * yo;' : ''}
          ${akis ? `{ vec3 aT = normalize(vAk - normal * dot(vAk, normal) + 1e-5), aV = geometryViewDir; float an = ${U.tel ? '0.0' : 'texture2D(uGur, vec2(vMapUv.x * 7.0, vMapUv.y * 0.3)).b - 0.5'}; vec3 a1 = normalize(aT + normal * (0.10 + an * 0.5)), a2 = normalize(aT + normal * (-0.12 + an * 0.7));
            vec3 aH = normalize(normalize((viewMatrix * vec4(0.15, 1.0, 0.25, 0.0)).xyz) + aV); float h1 = dot(a1, aH), h2 = dot(a2, aH), e1 = pow(max(1.0 - h1 * h1, 0.0), 45.0), e2 = pow(max(1.0 - h2 * h2, 0.0), 12.0), aU = 0.35 + 0.65 * smoothstep(-0.3, 0.7, dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)); vec3 aI = vec3(dot(max(vE, 0.0), vec3(0.3, 0.59, 0.11)));
            reflectedLight.indirectSpecular += aI * aU * (0.020 * e1 + (diffuseColor.rgb * 0.8 + 0.004) * 0.45 * e2);
            #if NUM_DIR_LIGHTS > 0
              ${U.parlak ? `reflectedLight.directSpecular *= ${U.parlak.toFixed(2)};` : ''} vec3 sL = directionalLights[0].direction, sH = normalize(sL + aV); float s1 = dot(a1, sH), s2 = dot(a2, sH); reflectedLight.directSpecular += directLight.color * ${(U.parlak ?? 1).toFixed(2)} * smoothstep(-0.1, 0.35, dot(normal, sL)) * (0.030 * pow(max(1.0 - s1 * s1, 0.0), 70.0) + (diffuseColor.rgb + 0.003) * 0.35 * pow(max(1.0 - s2 * s2, 0.0), 16.0));
            #endif
          }` : ''} }`);
  };
  c.customProgramCacheKey = () => 'lit' + tur + (U.ek || '') + (U.parlak ?? '');
  z.mats.push(c); return c;
}
// hazır ağ (çalışan figürü): bölmeden, normallere dokunmadan ekle
export function addRaw(geo, m) {
  if (hazir) return yalnizSira(m);
  const g = geo.toNonIndexed(); g.applyMatrix4(M); const key = zone + '|' + m.uuid;
  if (!batches.has(key)) batches.set(key, { m, zone, list: [] }); batches.get(key).list.push(g);
}
export function finish(scene) {
  for (const z of Object.values(zones)) z.mats = [];
  const meshes = [];
  let sira = 0; for (const { m, zone, list } of batches.values()) {
    const std = m.isMeshStandardMaterial, mesh = new THREE.Mesh(mergeGeometries(list), std ? lit(m, zones[zone]) : m);
    mesh.name = zone; mesh.castShadow = !m.userData.noShadow; mesh.receiveShadow = !m.userData.noShadow; mesh.userData.src = m; mesh.userData.sira = sira++;
    if (m.transparent) mesh.renderOrder = 3;
    scene.add(mesh); meshes.push(mesh); list.forEach(g => g.dispose()); list.length = 0;   // birleşen parçaları hemen bırak
  }
  batches.clear(); return meshes;
}
/* finish() ile aynı işi hazır paketten yapar. Paket bu sahneye ait değilse null */
export function paketKur(scene, paket) {
  const B = [...batches.values()]; if (!paket || paket.sayi !== B.length || paket.filter(Boolean).length !== paket.top || paket.some(q => B[q.b].zone !== q.ad)) return null;
  for (const z of Object.values(zones)) z.mats = []; const mal = B.map(({ m, zone }) => m.isMeshStandardMaterial ? lit(m, zones[zone]) : m);
  const meshes = [...paket].map(({ b, ad, g }) => { const m = B[b].m, q = new THREE.Mesh(g, mal[b]); q.name = ad; q.castShadow = q.receiveShadow = !m.userData.noShadow; q.userData.src = m; q.userData.sira = b; if (m.transparent) q.renderOrder = 3; scene.add(q); return q; });
  batches.clear(); return meshes;
}
// ışık dosyasını köşelere dağıt; sayı tutmazsa düz ışıkla devam et
export function applyLight(meshes, buf) {
  const list = meshes.filter(m => m.userData.src.isMeshStandardMaterial), n = list.reduce((a, m) => a + m.geometry.attributes.position.count, 0), ok = buf && buf.byteLength === n * 8;
  const flat = v => { const a = new Uint8Array(v.count * 4); for (let i = 0; i < a.length; i += 4) { a[i] = 200; a[i + 1] = 190; a[i + 2] = 175; a[i + 3] = 128; } return a; };
  let o = 0; const A = ok && new Uint8Array(buf);
  for (const m of list) {
    const p = m.geometry.attributes.position, c = p.count, pick = k => { const a = new Uint8Array(c * 4); for (let ch = 0; ch < 4; ch++) for (let i = 0, s = (k * 4 + ch) * n + o; i < c; i++) a[i * 4 + ch] = A[s + i]; return a; };
    m.geometry.setAttribute('bLamp', new THREE.BufferAttribute(ok ? pick(0) : flat(p), 4, true)); m.geometry.setAttribute('bDay', new THREE.BufferAttribute(ok ? pick(1) : flat(p), 4, true)); o += c;
  }
  return ok;
}
const thin = (w, h, d) => (w < 0.07) + (h < 0.07) + (d < 0.07) > 1 ? 0.62 : 0;
export const box = (w, h, d, m, x, y, z, rx, ry, rz) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz, zone === 'dis' ? 0 : thin(w, h, d));
// köşe koordinatlarıyla kutu
export const span = (x0, x1, y0, y1, z0, z1, m) => box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
export const soft = (w, h, d, r, m, x, y, z, rx, ry, rz) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, rx, ry, rz);
// yastık: şişkin, hafif kırışık yüzey
export function puff(w, h, d, r, m, x, y, z, rx, ry, rz, bulge = 0.018, seed = 0) {
  const n = 13, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, S = [w, h, d], R = Math.min(r, w / 2.01, h / 2.01, d / 2.01), v = V(), q = V();
  const warp = t => Math.sign(t) * (1 - (1 - Math.abs(t) * 2) ** 1.7) / 2;
  for (let i = 0; i < p.count; i++) {
    const u = [warp(p.getX(i)), warp(p.getY(i)), warp(p.getZ(i))];
    v.set(u[0] * w, u[1] * h, u[2] * d); q.set(...S.map((s, k) => Math.max(-(s / 2 - R), Math.min(s / 2 - R, v.getComponent(k)))));
    const e = v.clone().sub(q), l = e.length(); if (l > 1e-6) v.copy(q).addScaledVector(e, R / l);
    const nrm = l > 1e-6 ? e.normalize() : V(0, 1, 0), k = [0, 1, 2].map(a => 1 - (2 * u[a]) ** 2), mid = Math.max(k[0] * k[1], k[1] * k[2], k[0] * k[2]);
    const wr = Math.sin(v.x * 31 + seed) * Math.sin(v.z * 23 + v.y * 27 + seed * 2.3) * 0.0016 + Math.sin(v.x * 67 + v.y * 45 + seed) * 0.0007;
    v.addScaledVector(nrm, bulge * mid + wr * mid); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); const s = mergeVertices(g, 1e-4); s.computeVertexNormals();
  s.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(s.attributes.position.count * 2), 2));
  add(s, m, x, y, z, rx, ry, rz);
}
export const cyl = (r0, r1, h, m, x, y, z, seg = 16, open = false) => add(new THREE.CylinderGeometry(r0, r1, h, seg, 1, open), m, x, y, z);
export const ball = (r, m, x, y, z, seg = 12) => add(new THREE.SphereGeometry(r, seg, seg * 0.7 | 0), m, x, y, z);
export const lathe = (pts, m, x, y, z, seg = 40) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), m, x, y, z);
export const plane = (w, h, m, x, y, z, rx, ry, rz) => add(new THREE.PlaneGeometry(w, h), m, x, y, z, rx, ry, rz);
const up = V(0, 1, 0);
export function rod(a, b, r, m, seg = 6) {
  const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return;
  const g = new THREE.CylinderGeometry(r, r, L, seg, 1, seg < 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize()));
  add(g, m, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0, 0, 0, zone === 'dis' ? 0 : 0.62);
}
// köşeleri yuvarlatılmış boru
export function pipe(pts, r, m, bend = 0.05, seg = 7) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = pts[i - 1].clone().sub(p), b = pts[i + 1].clone().sub(p), k = Math.min(bend, a.length() / 2, b.length() / 2);
    const s = p.clone().add(a.setLength(k)), e = p.clone().add(b.setLength(k));
    for (let t = 0; t <= 4; t++) { const u = t / 4; out.push(s.clone().multiplyScalar((1 - u) ** 2).addScaledVector(p, 2 * u * (1 - u)).addScaledVector(e, u * u)); }
  }
  out.push(pts[pts.length - 1]);
  for (let i = 0; i < out.length - 1; i++) rod(out[i], out[i + 1], r, m, seg);
}
export function chamfer(w, d, c, h, m, y) {              // köşesi kırık masa tablası
  const s = new THREE.Shape(), a = w / 2, b = d / 2;
  s.moveTo(-a + c, -b); s.lineTo(a - c, -b); s.lineTo(a, -b + c); s.lineTo(a, b - c); s.lineTo(a - c, b); s.lineTo(-a + c, b); s.lineTo(-a, b - c); s.lineTo(-a, -b + c); s.closePath();
  add(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), m, 0, y + h, 0, Math.PI / 2);
}

/* ---- Çarpışma ve temas gölgesi (o anki konuma göre) ---- */
export function solid(w, d, pad = 0) {
  const c = V(0, 0, 0).applyMatrix4(M), e = new THREE.Euler().setFromRotationMatrix(M, 'YXZ').y;
  const cs = Math.abs(Math.cos(e)), sn = Math.abs(Math.sin(e)), hw = (w * cs + d * sn) / 2 + pad, hd = (w * sn + d * cs) / 2 + pad;
  colliders.push([c.x - hw, c.x + hw, c.z - hd, c.z + hd]);
}
export const wall = (x0, x1, z0, z1) => colliders.push([x0, x1, z0, z1]);
export function shade(w, d, a = 0.5, blur = 0.22) {
  const c = V(0, 0, 0).applyMatrix4(M);
  prints.push({ x: c.x, z: c.z, ry: new THREE.Euler().setFromRotationMatrix(M, 'YXZ').y, w, d, a, blur });
}

/* ---- Bitki kartı: uzayan, aşağı sarkan yaprak ---- */
export function blade(m, L, w, lift, droop, x, y, z, ry, twist = 0) {
  const n = 6, g = new THREE.PlaneGeometry(w, 1, 2, n), p = g.attributes.position, nn = g.attributes.normal, path = [[0, 0]];
  for (let i = 1; i <= n; i++) { const a = lift - droop * (i - 0.5) / n * 1.4, q = path[i - 1]; path.push([q[0] + Math.sin(a) * L / n, q[1] + Math.cos(a) * L / n]); }
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5, side = p.getX(i), q = path[Math.round(t * n)];
    p.setXYZ(i, side, q[0] - Math.abs(side) * 0.3 * t, q[1]); nn.setXYZ(i, side * 0.8, 1, 0.15);
  }
  g.rotateZ(twist); g.rotateY(ry);
  add(g, m, x, y, z);
}
// rastgele yöne bakan yaprak kümesi
export function tuft(m, s, x, y, z) {
  const g = new THREE.PlaneGeometry(s, s), n = g.attributes.normal, d = V(rr(-0.5, 0.5), 1, rr(-0.5, 0.5)).normalize();
  g.rotateX(rr(-0.9, 0.9)); g.rotateZ(rr(0, 6)); g.rotateY(rr(0, 6.28));
  for (let i = 0; i < 4; i++) n.setXYZ(i, d.x, d.y, d.z);
  add(g, m, x, y, z);
}

/* ağaç gövdeleri: ton, çatlak boyu ve kabartı ağaçtan ağaca değişir */
export const govdeM = [['#cbb193', 0.62, 0.80, 3.0], ['#b09075', 0.95, 1.50, 3.8], ['#dcc09f', 0.48, 0.52, 2.4], ['#98806a', 0.72, 1.05, 3.4], ['#bcab8f', 1.15, 1.25, 3.0]].map(([c, a, b, k]) => std(c, 0.97, { map: KABUK[0], bumpMap: KABUK[1], bumpScale: k, tile: [a, b] })); govdeM.forEach(m => { m.userData.det = [0.42, 0, 0.45, 2.2, 0]; });
export const govdeSec = (x, z) => { const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1; return [govdeM[Math.floor(h * 5)], h]; };
/* incelen, eğri büğrü gövde ya da dal. pts: orta çizgi, r0 dip, r1 uç yarıçapı, kok: dipteki kök genişlemesi */
export function govde(pts, r0, r1, m, { kok = 0, n = 6, s = 7, faz = 0 } = {}) {
  const K = new THREE.CatmullRomCurve3(pts), L = K.getLength(), P = [], U = [], I = [], N0 = V(0, 0, 1), up2 = V(0, 0, 0);
  for (let i = 0; i <= n; i++) { const f = kok ? (i / n) ** 1.45 : i / n, p = K.getPointAt(f), t = K.getTangentAt(f), a = N0.clone().addScaledVector(t, -N0.dot(t)).normalize(), b = up2.crossVectors(t, a).clone(), r = r0 + (r1 - r0) * f ** 0.8, h = f * L;
    for (let j = 0; j <= s; j++) { const w = j / s * 6.2832, g = kok * Math.exp(-h / 0.20), q = r * (1 + 0.07 * Math.sin(3 * w + faz + h * 1.7) + 0.05 * Math.sin(5 * w - faz * 2 + h * 2.9) + g * (0.55 + 0.50 * Math.cos(5 * w + faz) + 0.22 * Math.sin(3 * w + faz * 3))); P.push(p.x + (a.x * Math.cos(w) + b.x * Math.sin(w)) * q, p.y + (a.y * Math.cos(w) + b.y * Math.sin(w)) * q, p.z + (a.z * Math.cos(w) + b.z * Math.sin(w)) * q); U.push(j / s, h); if (i < n && j < s) { const c = i * (s + 1) + j, d = c + s + 1; I.push(c, c + 1, d, c + 1, d + 1, d); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const q = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (s + 1), b = a + s, v = V(q.getX(a) + q.getX(b), q.getY(a) + q.getY(b), q.getZ(a) + q.getZ(b)).normalize(); q.setXYZ(a, v.x, v.y, v.z); q.setXYZ(b, v.x, v.y, v.z); } add(g, m);
}
/* Işık dağıtıldıktan sonra: dış mekan yığınları bölgelere ayrılır ki kameranın görmediği sokaklar çizilmesin. Işık dosyasının köşe sırası bundan etkilenmez */
const BANT = [-9, 27, 60, 93, 112], bolge = (x, z) => { let b = 0; while (b < BANT.length && z > BANT[b]) b++; return b * 3 + (x < -26 ? 0 : x < 20 ? 1 : 2); };
export function bolgele(scene) {
  for (const m of scene.children.filter(o => o.isMesh && o.name === 'dis' && !o.isSkinnedMesh && !o.isInstancedMesh && !o.geometry.index)) {
    const g = m.geometry, P = g.attributes.position.array, n = P.length / 9; if (n < 60) continue;
    const yer = new Uint8Array(n), say = new Uint32Array(18); for (let i = 0, k = 0; i < n; i++, k += 9) say[yer[i] = bolge((P[k] + P[k + 3] + P[k + 6]) / 3, (P[k + 2] + P[k + 5] + P[k + 8]) / 3)]++;
    const L = [...say.keys()].filter(b => say[b]); if (L.length < 2) continue;
    /* çok küçük kalan bölgeler tek parçada toplanır: çizim çağrısı boşuna artmasın */
    const hedef = new Uint8Array(18).map((_, b) => b), az = L.filter(b => say[b] < 40); for (const b of az) hedef[b] = az[0];
    const kume = [...new Set(L.map(b => hedef[b]))]; if (kume.length < 2) continue; const boy = new Uint32Array(18); for (const b of L) boy[hedef[b]] += say[b];
    const yeni = {}; for (const b of kume) yeni[b] = new THREE.BufferGeometry();
    for (const [ad, a] of Object.entries(g.attributes)) { const s = a.itemSize * 3, A = a.array, D = {}, o = {}; for (const b of kume) { D[b] = new A.constructor(boy[b] * s); o[b] = 0; }
      for (let i = 0, bas = 0; i < n;) { const b = hedef[yer[i]]; bas = i; while (++i < n && hedef[yer[i]] === b); D[b].set(A.subarray(bas * s, i * s), o[b]); o[b] += (i - bas) * s; }
      for (const b of kume) yeni[b].setAttribute(ad, new THREE.BufferAttribute(D[b], a.itemSize, a.normalized)); }
    for (const b of kume) { const q = new THREE.Mesh(yeni[b], m.material); q.name = m.name; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; q.layers.mask = m.layers.mask; q.visible = m.visible; q.userData = m.userData; q.matrixAutoUpdate = false; scene.add(q); }
    scene.remove(m); g.dispose(); for (const ad of Object.keys(g.attributes)) g.deleteAttribute(ad);   // eski kopya bellekte kalmasın
  }
}
