// Yapının kendisi. x: tezgah duvarı (-4) → cam cephe (+4), z: giriş (+8.5) → arka salon (-14.4). Birim metre.
import { yuk } from './arazi.js';
import * as THREE from 'three';
import * as T from './textures.js';
import * as F from './furniture.js';
import * as C from './cizim.js';
import { cevre } from './cevre.js';
import { refujY, sokak, koyArac, agacDibi, blok, balkonCam } from './sokak.js';
import { mat, V, at, add, box, span, soft, cyl, ball, plane, rod, pipe, wall, lathe, solid, setZone, texMat, rr, fine, addRaw, light } from './kit.js';

const H2 = Math.PI / 2;
const roofY = x => 4.1 - 0.1 * x, tilt = -Math.atan(0.1);
export const live = { night: [] };
const D = 4.9, wallD = (a, b, c, d) => wall(a, b, c + D, d + D);   // teras iki kat uzun: merdiven, bahçe ve cadde bu kadar ötede


export function build() {
  salon(); tezgah(); aynalar(); oturma(); setZone('arka'); arkaSalon(); setZone('dis'); cephe(); disari();
}

function salon() {
  T.setSeed(2139776618);
  setZone('salon');
  fine(0.14, () => plane(8.4, 17, mat.floor, 0, 0, 0, -H2));
  span(-4.2, -4, 0, 4.86, -8.7, 8.5, mat.concrete); wall(-5, -3.95, -17, 9);
  // arka duvar: geçidin üstü ve resmin olduğu parça
  span(-4, 1.25, 2.85, 4.7, -8.7, -8.5, mat.concrete); span(1.25, 4, 0, 4.4, -8.7, -8.5, mat.concrete); wall(1.2, 5, -9, -8.45);

  // çatı: siyah panel, nervürler, kirişler
  add(new THREE.BoxGeometry(8.6, 0.06, 17.2), mat.roof, 0, 4.42, 0, 0, 0, tilt, 0.27);
  for (let x = -3.8; x <= 3.9; x += 0.42) box(0.035, 0.05, 17, mat.roof, x, roofY(x) + 0.27, 0, 0, 0, tilt);
  for (let i = 0; i < 8; i++) {
    const z = 7.6 - i * 2.15;
    box(8.2, 0.02, 0.15, mat.black, 0, roofY(0) - 0.02, z, 0, 0, tilt); box(8.2, 0.26, 0.03, mat.black, 0, roofY(0) + 0.11, z, 0, 0, tilt); box(8.2, 0.02, 0.15, mat.black, 0, roofY(0) + 0.24, z, 0, 0, tilt);
    for (const x of [-2.7, -0.1, 1.6, 3.2]) for (const s of [-1, 1]) {
      box(0.44, 0.05, 0.05, mat.black, x + s * 0.03, roofY(x) + 0.0, z + s * 0.12, 0, 0, tilt); box(0.4, 0.018, 0.034, mat.led, x + s * 0.03, roofY(x) - 0.03, z + s * 0.12, 0, 0, tilt);
     
    }
  }
  // spiral havalandırma borusu
  add(new THREE.CylinderGeometry(0.23, 0.23, 16.5, 28, 1, true).rotateX(H2), mat.black, -0.95, 3.62, -0.25);
  add(new THREE.TorusGeometry(0.25, 0.022, 8, 32), mat.black, -0.95, 3.62, -8.48);
  for (let z = 7.9; z > -8.45; z -= 0.17) add(new THREE.TorusGeometry(0.232, 0.008, 4, 26), mat.black, -0.95, 3.62, z);
  for (const z of [6.4, 4.2, 2, -0.2, -2.4, -4.6, -6.8]) rod(V(-0.95, 3.8, z), V(-0.95, 4.4, z), 0.01, mat.black);

  // cam cephe
  span(3.9, 4.12, 0, 0.28, -8.5, 8.5, mat.frame); wall(3.8, 5, -9, 9);
  span(3.94, 4.1, 2.9, 3.03, -8.5, 8.5, mat.frame); span(3.92, 4.12, 3.58, 3.8, -8.5, 8.5, mat.frame);
  for (let z = -8.35; z < 8.4; z += 0.3) box(0.05, 0.56, 0.035, mat.frame, 4.02, 3.3, z);
  span(4.03, 4.04, 1.51, 3.6, -8.4, 8.4, mat.glass); plane(16.8, 1.22, mat.frost, 4.03, 0.89, 0, 0, -H2); plane(16.8, 1.22, mat.frost, 4.045, 0.89, 0, 0, H2);   // üst şeffaf, alt buzlu
  for (let i = 0; i <= 8; i++) {
    const z = -8.4 + i * 2.1;
    box(0.2, 3.7, 0.13, mat.frame, 3.98, 1.85, z); if (i < 8) box(0.06, 2.62, 0.05, mat.frame, 4.03, 1.6, z + 1.05);
    if (i > 0 && i < 8) {
      cyl(0.02, 0.02, 0.86, mat.warm, 3.72, 2.2, z, 12);
      for (const y of [1.74, 2.66]) { cyl(0.028, 0.028, 0.07, mat.terra, 3.72, y, z, 14); rod(V(3.72, y, z), V(3.86, y, z), 0.012, mat.terra); add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 18).rotateZ(H2), mat.terra, 3.87, y, z); }
     
    }
  }
  span(3.98, 4.06, 1.48, 1.54, -8.4, 8.4, mat.frame);

  // resim (orijinal eser yerine soyut bir çizim)
  box(2.0, 2.02, 0.04, mat.white, 2.72, 1.95, -8.47); plane(1.98, 2, new THREE.MeshStandardMaterial({ map: T.mural(), roughness: 0.8 }), 2.72, 1.95, -8.44);

  // inşaat demiri paravan
  const zs = -8.25;
  for (const x of [-2.5, -2.05, -1.55, -1.1, -0.62]) for (const [dx, dz] of [[-0.06, 0], [0.06, 0], [0, 0.17]]) {
    const h = rr(3.35, 3.75); rod(V(x + dx, 0, zs + dz), V(x + dx, h, zs + dz), 0.011, mat.rebar); add(new THREE.TorusGeometry(0.024, 0.007, 5, 12), mat.rebar, x + dx, h, zs + dz);
  }
  for (let y = 0.35; y < 3.4; y += 0.43) { for (const dz of [0, 0.17]) rod(V(-2.62, y, zs + dz), V(-0.5, y, zs + dz), 0.008, mat.rebar); for (const x of [-2.5, -1.55, -0.62]) rod(V(x, y + 0.03, zs), V(x, y + 0.03, zs + 0.17), 0.008, mat.rebar); }
  wall(-2.65, -0.45, -8.35, -7.98);

  // duvara asılı boru lambalar
  for (const z of [7.3, 5.4, 2.7, 0.2, -2.9, -5.2]) {
    rod(V(-3.72, 3.4, z - 0.42), V(-3.72, 3.4, z + 0.42), 0.022, mat.warm, 12);
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.027, 0.027, 0.09, 12).rotateX(H2), mat.terra, -3.72, 3.4, z + s * 0.46); rod(V(-3.72, 3.4, z + s * 0.5), V(-3.72, 3.72, z + s * 0.5), 0.009, mat.terra); cyl(0.045, 0.045, 0.02, mat.terra, -3.72, 3.95, z + s * 0.5); rod(V(-3.72, 3.7, z + s * 0.5), V(-3.72, 3.95, z + s * 0.5), 0.006, mat.terra); }
    rod(V(-3.72, 3.7, z - 0.7), V(-3.72, 3.7, z + 0.7), 0.009, mat.terra);
   
  }
  // barın başında, tavandan sarkan enine lamba
  rod(V(-3.5, 2.72, 6.2), V(-2.66, 2.72, 6.2), 0.022, mat.warm, 12); for (const x of [-3.54, -2.62]) { add(new THREE.CylinderGeometry(0.027, 0.027, 0.09, 12).rotateZ(H2), mat.terra, x, 2.72, 6.2); rod(V(x, 2.72, 6.2), V(x, 3.0, 6.2), 0.009, mat.terra); rod(V(x, 3.0, 6.2), V(x, 4.55, 6.2), 0.005, mat.terra); } rod(V(-3.75, 3.0, 6.2), V(-2.4, 3.0, 6.2), 0.009, mat.terra);
  // prizler
  F.socket(-3.985, 0.35, -2.05, H2); F.socket(-3.985, 0.35, -7.5, H2); F.socket(3.3, 0.35, -8.485, 0); F.socket(3.42, 0.35, -8.485, 0);
  // hoparlör, kamera
  box(0.2, 0.34, 0.2, mat.black, 3.72, 3.1, -8.3, 0.2, -0.6); box(0.2, 0.34, 0.2, mat.black, 3.72, 3.1, 8.2, -0.2, 0.6);
  ball(0.06, mat.white, -1.4, 2.93, 1.2); cyl(0.07, 0.07, 0.04, mat.white, -1.4, 2.98, 1.2);
}

function tickerFace(w, h, x, y, z, ry, map) {
  const m = texMat(map, 1, {}, 0.35); const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 2.0);
  add(g, live.tickMat || (live.tickMat = m), x, y, z, 0, ry);
}
function tezgah() {
  T.setSeed(1276360341);
  const map = live.tickMap = T.led('#helloworld');
  // asılı LED bant: önde dönüyor, tezgah boyunca gidiyor
  span(-1.42, -1.3, 3.0, 3.36, -1.2, 6.6, mat.black); span(-4, -1.3, 3.0, 3.36, 6.48, 6.6, mat.black); span(-4, -1.3, 3.02, 3.3, -1.26, -1.14, mat.black);
  tickerFace(7.8, 0.33, -1.295, 3.18, 2.7, H2, map); tickerFace(2.7, 0.33, -2.65, 3.18, 6.605, 0, map);
  for (const z of [6.2, 4, 1.8, -0.6]) rod(V(-1.36, 3.3, z), V(-1.36, 4.35, z), 0.018, mat.black);
  span(-3.98, -3.93, 2.76, 3.02, -7.9, -1.2, mat.black); tickerFace(6.7, 0.25, -3.925, 2.89, -4.55, H2, map);

  // arka duvar kaplaması: menü panoları, ışıklı turuncu oluklar, raflar
  const P = (z0, z1, m) => span(-4, -3.93, 0.9, 2.75, z0, z1, m);
  P(4.75, 6.3, mat.ply); P(3.05, 4.5, mat.ply); P(1.75, 2.8, mat.ply); P(-0.45, 1.75, mat.orange);
  for (const z of [4.625, 2.925]) { span(-4, -3.97, 0.9, 2.75, z - 0.125, z + 0.125, mat.orangeLit); for (let k = -3; k <= 3; k++) box(0.03, 1.85, 0.012, mat.terra, -3.955, 1.825, z + k * 0.036); }
  const board = (w, h, z, t) => { box(0.03, h + 0.05, w + 0.05, mat.black, -3.915, 1.95, z); plane(w, h, texMat(t, 0.85, {}, 1.0), -3.897, 1.95, z, 0, H2); };
  board(0.84, 1.26, 5.42, T.menu([['ESPRESSO BAR', ['Espresso', 'Türk Kahvesi', 'Americano', 'Cortado', 'Flat White', 'Latte', 'Cappuccino', 'Sıcak Çikolata', 'Mocha']], ['FİLTRE BAR', ['Filtre Kahve', 'Pour Over (V60)', 'Cold Brew', 'Banana Foam']]]));
  board(0.84, 1.26, 3.78, T.menu([['MATCHA BAR', ['Matcha Latte', 'Strawberry Matcha', 'Banana Matcha']], ['SPECIALITY TEA', ['Tahiti', 'Earl Grey', 'Türk Çayı']], ['SIGNATURE', ['Kuzu Dazoz', 'Bergamot']], ['ICE TEA', ['Earl Grey Iced', 'Tahiti Iced']]]));
  board(0.62, 1.2, 2.27, T.dessertBoard());
  box(0.012, 1.78, 0.012, mat.strip, -3.918, 1.83, 6.02); span(-3.93, -3.9, 0.9, 2.75, 6.04, 6.3, mat.ply);
  neonDuvar();
  for (const [i, y] of [1.58, 1.9, 2.22].entries()) {
    box(0.26, 0.03, 1.75, mat.terra, -3.8, y, 0.65); box(0.012, 0.012, 1.7, mat.strip, -3.9, y - 0.022, 0.65);
    for (let k = 0; k < (i === 2 ? 5 : 6); k++) { const z = 0.6 + (k - (i === 2 ? 2 : 2.5)) * (i === 2 ? 0.29 : 0.24), h = i === 2 ? 0.27 : 0.21; at(-3.78, y + 0.015, z, H2 + rr(-0.07, 0.07), () => { const w = i === 2 ? 0.17 : 0.14; soft(w, h, 0.07, 0.008, mat.black, 0, h / 2, 0); plane(w - 0.006, h - 0.006, paketler()[(i + k) % 3], 0, h / 2, 0.0358); }); }
  }
  // arka tezgah
  span(-4, -3.38, 0, 0.86, -1.05, 5.49, mat.wood); span(-4, -3.35, 0.86, 0.9, -1.05, 5.49, mat.stone); span(-4, -3.35, 0.4, 0.9, 5.51, 6.26, mat.stone); wall(-4, -3.35, -1.05, 6.3);
  for (const z of [-0.98, -0.4, 0.2, 0.8, 3.45, 4.05, 4.65, 5.25]) { box(0.006, 0.78, 0.006, mat.seam, -3.378, 0.42, z); box(0.012, 0.022, 0.5, mat.seam, -3.378, 0.79, z + 0.3); }
  // makineler, bara karşıdan bakınca soldan sağa
  F.brewer(-3.68, 0.9, 5.72); for (const z of [5.4, 5.2]) F.dripper(-3.58, 0.9, z); F.kettle(-3.6, 0.9, 4.99, 0.5, mat.white);
  F.ek43(-3.68, 0.9, 4.64, H2); F.roundGrinder(-3.66, 0.9, 4.3, H2); F.turkishCoffee(-3.67, 0.9, 3.98, H2); F.tools(-3.64, 0.9, 3.55, H2);
  F.carafeBrewer(-3.68, 0.9, 2.98, H2); F.grinder(-3.68, 0.9, 2.62, H2); F.grinder(-3.7, 0.9, 2.37, H2, mat.whiteMetal); F.grinder(-3.68, 0.9, 2.12, H2); F.espresso(-3.67, 0.9, 1.38, H2);
  // tezgah altı: bulaşık makinesi ve camlı dolap
  span(-3.4, -3.366, 0.1, 0.82, 2.2, 2.84, mat.steel); rod(V(-3.35, 0.74, 2.26), V(-3.35, 0.74, 2.78), 0.009, mat.steel, 10);
  span(-3.4, -3.37, 0.08, 0.84, 0.9, 1.9, mat.glossBlack); for (const z of [1.155, 1.645]) { plane(0.44, 0.68, texMat(live.fr || (live.fr = T.fridge()), 0.85, {}, 0.9), -3.366, 0.46, z, 0, H2); rod(V(-3.35, 0.3, z > 1.4 ? 1.44 : 1.36), V(-3.35, 0.62, z > 1.4 ? 1.44 : 1.36), 0.008, mat.steel, 8); }
  at(-3.66, 0.9, -0.35, H2, () => { soft(0.7, 0.5, 0.5, 0.02, mat.steel, 0, 0.25, 0); box(0.56, 0.34, 0.01, mat.glassDark, -0.04, 0.24, 0.252); rod(V(-0.3, 0.45, 0.28), V(0.22, 0.45, 0.28), 0.01, mat.chrome); });
  for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) cyl(0.04, 0.03, 0.055, mat.ceramic, -3.87 + i * 0.1, 0.93 + (k >> 1) * 0.057, -0.93 + (k % 2) * 0.1, 12);

  // ön tezgah
  const X0 = -2.35, X1 = -1.5;
  const body = (z0, z1, h, x0 = X0, x1 = X1) => { span(x0, x1, 0.12, h, z0, z1, mat.flute); span(x0 + 0.03, x1 - 0.05, 0, 0.12, z0 + 0.02, z1 - 0.05, mat.white); };
  const top = (x0, x1, z0, z1, h) => span(x0, x1, h, h + 0.035, z0, z1, mat.stone);
  body(4.95, 6.3, 1.02); body(5.5, 6.3, 1.02, -4, X0); top(-4, X1 + 0.07, 5.45, 6.37, 1.02); top(X0 - 0.03, X1 + 0.07, 4.95, 5.45, 1.02);
  body(1.95, 4.95, 0.44); body(-1.0, 1.95, 1.06); top(X0 - 0.05, X1 + 0.08, -1.06, 2.0, 1.06);
  wall(-4, X1 + 0.04, 5.45, 6.36); wall(X0, X1 + 0.04, -1.06, 5.45); wall(-3.4, X0, -1.07, -0.99);
  // barın ucundaki iki yöne açılan ahşap kapı: rengi ve boyu yanındaki dolapla aynı
  for (const s of [-1, 1]) at(-2.865 + s * 0.2535, 0, -1.03, 0, () => {
    soft(0.497, 0.82, 0.036, 0.004, mat.wood, 0, 0.49, 0); for (const f of [-1, 1]) soft(0.022, 0.15, 0.006, 0.002, mat.black, -s * 0.195, 0.72, f * 0.019);
    for (const y of [0.2, 0.78]) cyl(0.011, 0.011, 0.07, mat.black, s * 0.25, y, 0, 10);
  });
  // vitrin
  const vz0 = 1.98, vz1 = 4.93; const Y = 1.12;
  span(X0, X0 + 0.02, 0.44, Y, vz0, vz1, mat.glass); span(X1 - 0.015, X1, 0.44, Y, vz0, vz1, mat.glass); span(X0, X1, Y, Y + 0.014, vz0, vz1, mat.glass);
  span(X0 + 0.02, X1 - 0.02, 0.45, 1.05, vz0, vz0 + 0.02, mat.orangeLit);
  for (const z of [vz0, 3.45, vz1]) for (const x of [X0, X1 - 0.02]) span(x, x + 0.02, 0.44, Y, z - 0.01, z + 0.01, mat.black);
  for (const x of [X0, X1 - 0.02]) span(x, x + 0.022, Y - 0.005, Y + 0.022, vz0, vz1, mat.black);
  span(X0 + 0.03, X0 + 0.05, Y - 0.05, Y - 0.03, vz0, vz1, mat.strip); span(X0 + 0.03, X1 - 0.35, 0.79, 0.8, vz0 + 0.04, vz1 - 0.04, mat.glass); span(X0 + 0.04, X1 - 0.04, 0.445, 0.455, vz0 + 0.04, vz1, mat.white);
 
  const kinds = ['cookie', 'bun', 'croissant', 'muffin', 'tart'];
  kinds.forEach((k, i) => F.tray(k, -1.8, 0.456, 4.6 - i * 0.55, 0.46, 0.46, k === 'cookie' ? 3 : 4, k === 'cookie' ? 3 : 4));
  ['pie', 'cookie', 'pie', 'tart', 'brownie'].forEach((k, i) => F.tray(k, -2.1, 0.8, 4.6 - i * 0.55, 0.36, 0.46, 3, k === 'cookie' ? 3 : 4));
  for (const z of [vz0 + 0.05, 3.0, 3.9, vz1 - 0.05]) for (const x of [X0 + 0.05, X1 - 0.36]) rod(V(x, 0.45, z), V(x, 0.79, z), 0.008, mat.steel, 8); for (const x of [X0 + 0.05, X1 - 0.36]) rod(V(x, 0.79, vz0 + 0.05), V(x, 0.79, vz1 - 0.05), 0.007, mat.steel, 8);
  [['Kakaolu Kurabiye', 4.6], ['Labneli Poğaça', 4.05], ['Tereyağlı Kruvasan', 3.5], ['Havuçlu Muffin', 2.95], ['İncirli Tart', 2.4]].forEach(([t, z]) => etiket(t, -1.585, 0.47, z));
  [['Elmalı Turta', 4.6], ['Yulaflı Kurabiye', 4.05], ['Armutlu Turta', 3.5], ['Meyveli Tart', 2.95], ['Vişneli Brownie', 2.4]].forEach(([t, z]) => etiket(t, -1.93, 0.812, z));
  // tezgah üstü
  F.kraftBox(-1.72, 1.056, 6.05, 0.3); F.kraftBox(-1.7, 1.056, 5.82, 0.15); F.matchaSet(-2.96, 1.056, 5.93);
  for (const [x, z, h] of [[-3.62, 5.72, 2], [-3.76, 5.74, 2]]) for (let i = 0; i < h; i++) F.canister(x, 1.056 + i * 0.083, z, 0.062, 0.08, i ? mat.whiteMetal : mat.beige2);
  F.tools(-3.76, 1.056, 6.12, 0); lathe([[0, 0], [0.03, 0], [0.056, 0.05], [0.053, 0.05], [0.028, 0.006], [0, 0.006]], mat.ceramic, -3.58, 1.056, 5.94, 30);
  for (const z of [5.3, 5.18]) { F.paperCup(-1.75, 1.056, z); for (let i = 0; i < 9; i++) rod(V(-1.75 + rr(-0.02, 0.02), 1.1, z + rr(-0.02, 0.02)), V(-1.75 + rr(-0.045, 0.045), 1.24, z + rr(-0.045, 0.045)), 0.003, mat.ply, 4); }
  F.register(-1.95, 1.096, 0.95, -H2); pipe([V(-2.02, 1.1, 0.95), V(-2.2, 1.1, 1.02), V(-2.33, 1.1, 1.05), V(-2.42, 1.02, 1.05), V(-2.42, 0.6, 1.05)], 0.004, mat.black, 0.05, 7); F.cup(-1.65, 1.096, 0.3); F.paperCup(-1.7, 1.096, 1.6); F.paperCup(-1.8, 1.096, 1.7);
  F.napkins(-1.72, 1.096, -0.6, H2); F.napkins(-1.72, 1.096, -0.83, H2);
  barista();
  F.organizer(-1.7, 1.096, -0.31, H2);
  // zemindeki sarı ışık
  span(X1 - 0.045, X1 - 0.03, 0.09, 0.115, -1, 6.25, mat.strip); span(-3.95, X1 - 0.05, 0.09, 0.115, 6.26, 6.275, mat.strip);
 
}

function etiket(t, x, y, z) { at(x, y, z, H2, () => { ball(0.013, mat.chrome, 0, 0.012, 0, 10); rod(V(0, 0.015, 0), V(0, 0.045, 0), 0.0025, mat.chrome, 6); plane(0.085, 0.057, texMatLit(T.tag(t)), 0, 0.072, 0.002, -0.12); box(0.087, 0.059, 0.002, mat.glossBlack, 0, 0.072, 0, -0.12); }); }
/* kahve paketlerinin üç deseni: neon kutularda ve baristanın arkasındaki raflarda aynı */
let paketM = null; const paketler = () => paketM || (paketM = [0, 1, 2].map(i => (m => texMatLit(m, { emissive: '#ffffff', emissiveMap: m, emissiveIntensity: 0.16 }))(C.paket(T.kalinHello().image, i))));
/* Barın solundaki beton duvar: neon çerçeveli şeffaf kutularda kahve paketleri */
function neonDuvar() {
  const on = paketler(), onCam = Object.assign(mat.acryl.clone(), { opacity: 0.03, envMapIntensity: 0.12, userData: { ...mat.acryl.userData } });
  for (const [s, z] of [6.76, 7.28, 7.8].entries()) {
    rod(V(-3.93, 0.42, z), V(-3.93, 2.56, z), 0.017, mat.terra, 14);
    for (const y of [0.5, 2.5]) { add(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 20).rotateZ(H2), mat.terra, -3.985, y, z); rod(V(-3.985, y, z), V(-3.93, y, z), 0.014, mat.terra, 12); }
    for (let k = 0; k < 5; k++) at(-3.8, 0.74 + k * 0.385, z, H2, () => {
      const w = 0.145, h = 0.14, d = 0.095; for (const [a, b] of [[w, 0], [-w, 0]]) box(0.004, 2 * h, 2 * d, mat.acryl, a, b, 0); for (const b of [h, -h]) box(2 * w, 0.004, 2 * d, mat.acryl, 0, b, 0); box(2 * w, 2 * h, 0.004, onCam, 0, 0, d);
      for (const a of [-w, w]) for (const b of [-h, h]) rod(V(a, b, -d), V(a, b, d), 0.0025, mat.white, 5); for (const c of [-d, d]) { for (const a of [-w, w]) rod(V(a, -h, c), V(a, h, c), 0.0025, mat.white, 5); for (const b of [-h, h]) rod(V(-w, b, c), V(w, b, c), 0.0025, mat.white, 5); }
      const q = 0.115, e = 0.11; pipe([V(-0.02, e, -0.02), V(q, e, -0.02), V(q, -e, -0.02), V(-q, -e, -0.02), V(-q, e, -0.02), V(-0.03, e, -0.02)], 0.0065, mat.neonY, 0.04, 8);
      soft(0.122, 0.206, 0.056, 0.008, mat.white, 0, -0.034, 0.03); box(0.114, 0.01, 0.05, mat.black, 0, 0.071, 0.03); plane(0.116, 0.2, on[(s + k) % 3], 0, -0.034, 0.0586);
    });
  }
  // tezgahın ucunda iki uzun bar taburesi: ahşap oturak, siyah ayaklar, ayak halkası
  for (const [x, z, r] of [[-3.18, 6.74, 0.3], [-2.30, 6.78, -0.2]]) at(x, 0, z, r, () => {
    fine(2.5, () => { cyl(0.185, 0.175, 0.042, mat.wood, 0, 0.755, 0, 44); cyl(0.15, 0.15, 0.014, mat.glossBlack, 0, 0.727, 0, 32); });
    for (const s of [-1, 1]) for (const q of [-1, 1]) { rod(V(s * 0.095, 0.725, q * 0.095), V(s * 0.165, 0.008, q * 0.165), 0.0125, mat.glossBlack, 12); cyl(0.016, 0.016, 0.012, mat.black, s * 0.166, 0.006, q * 0.166, 12); }
    add(new THREE.TorusGeometry(0.199, 0.009, 8, 44).rotateX(H2), mat.glossBlack, 0, 0.26, 0); solid(0.36, 0.36);
  });
  wall(-4, -3.64, 6.4, 8.1);
}

/* Teras duvarındaki sıvalı niş: "hello," yazısının ışıklı virgülü, dibinde alttan aydınlanan otlar */
function virgulNisi(z) {
  span(-4.36, -4.24, 0, 2.95, z - 0.02, z + 1.46, mat.stucco); for (const q of [z - 0.02, z + 1.44]) span(-4.36, -4.17, 0, 2.95, q - 0.02, q + 0.03, mat.rust);
  const s = new THREE.Shape(); s.moveTo(0.02, 0.5); s.bezierCurveTo(0.20, 0.5, 0.29, 0.36, 0.28, 0.16); s.bezierCurveTo(0.26, -0.14, 0.09, -0.36, -0.17, -0.5); s.bezierCurveTo(-0.215, -0.51, -0.235, -0.475, -0.20, -0.44); s.bezierCurveTo(-0.06, -0.31, 0.045, -0.16, 0.045, -0.02); s.bezierCurveTo(-0.12, 0.0, -0.225, 0.10, -0.225, 0.25); s.bezierCurveTo(-0.225, 0.4, -0.12, 0.5, 0.02, 0.5);
  at(-4.235, 1.98, z + 0.72, H2, () => { add(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 18 }).scale(1.18, 1.18, 1), mat.virgul, 0, 0, 0.03); for (const y of [0.3, 0.1]) box(0.03, 0.03, 0.04, mat.black, 0.05, y, 0.01); });
  span(-4.24, -3.98, 0, 0.16, z + 0.03, z + 1.41, mat.rust); span(-4.22, -4.0, 0.15, 0.17, z + 0.05, z + 1.39, mat.soil); span(-4.225, -4.205, 0.17, 0.2, z + 0.1, z + 1.34, mat.nisIsik);
  const w = (i, k) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453 % 1 + 1) % 1;
  for (let i = 0; i < 90; i++) { const a = -4.19 + w(i, 1) * 0.16, q = z + 0.08 + w(i, 2) * 1.28, h = 0.22 + w(i, 3) * 0.42, e = (w(i, 4) - 0.5) * 0.24, f = 0.02 + w(i, 5) * 0.1; rod(V(a, 0.16, q), V(a + f * 0.4, 0.16 + h * 0.6, q + e * 0.4), 0.0035, i % 3 ? mat.dough : mat.bambooStalk, 4); rod(V(a + f * 0.4, 0.16 + h * 0.6, q + e * 0.4), V(a + f, 0.16 + h, q + e), 0.0022, i % 3 ? mat.dough : mat.bambooStalk, 4); }
}

/* Tezgah arkasında latte döken çalışan. Beden insan.bin dosyasından geliyor (MakeHuman, CC0). */
function barista() {
  const P = live.person; if (!P) return;
  at(-2.86, 0, 0.12, H2 + 0.12, () => {
    for (const p of P.parts) addRaw(p.geo, p.mat);
    const { pitcher, pitRot, cup } = P.poz, S = mat.steel;
    const o = new THREE.Object3D(); o.position.set(...pitcher); o.rotation.set(...pitRot); o.updateMatrix();
    const put = g => add(g.applyMatrix4(o.matrix), S, 0, 0, 0, 0, 0, 0, 0.05);
    put(new THREE.LatheGeometry([[0, -0.055], [0.041, -0.055], [0.045, -0.045], [0.044, -0.005], [0.034, 0.03], [0.037, 0.055], [0.0355, 0.055], [0.0325, 0.03], [0.0425, -0.005], [0.043, -0.044], [0, -0.052]].map(q => new THREE.Vector2(...q)), 44));
    put(new THREE.TorusGeometry(0.03, 0.0045, 8, 24, 3.5).rotateZ(1.4).translate(-0.048, -0.005, 0));
    lathe([[0, -0.035], [0.022, -0.035], [0.034, -0.01], [0.043, 0.032], [0.0405, 0.032], [0.031, -0.01], [0, -0.03]], mat.ceramic, ...cup, 36);
    cyl(0.036, 0.036, 0.003, mat.dough2, cup[0], cup[1] + 0.014, cup[2], 28); ball(0.014, mat.cream, cup[0], cup[1] + 0.011, cup[2], 10);
    pipe([V(pitcher[0] + 0.062, pitcher[1] + 0.012, pitcher[2]), V(cup[0] - 0.002, cup[1] + 0.05, cup[2]), V(cup[0], cup[1] + 0.014, cup[2])], 0.0024, mat.cream, 0.03, 7);
  });
}

function aynalar() {
  T.setSeed(55944628);
  const s = [];
  for (const z of [-2.55, -3.8, -5.05]) {
    for (let i = 0; i <= 11; i++) box(0.018, 1.92, 0.018, mat.rust, -3.955, 1.72, z - 0.43 + i * 0.078);
    for (let i = 0; i <= 25; i++) box(0.018, 0.018, 0.88, mat.rust, -3.94, 0.77 + i * 0.076, z);
    for (const k of [-1, 1]) { box(0.05, 1.66, 0.045, mat.mirrorLed, -3.9, 1.72, z + k * 0.245); box(0.05, 0.045, 0.535, mat.mirrorLed, -3.9, 1.72 + k * 0.81, z); }
    box(0.03, 1.6, 0.46, mat.black, -3.91, 1.72, z); s.push([z, 0.445, 1.575]);
   
  }
  live.mirrors = { list: s, y: 1.72, x: -3.892 };
}

function oturma() {
  T.setSeed(55944628);
  F.sofa(-3.4, -3.8, H2);
  F.table(-2.15, -3.2, 0.55, 0.55, mat.white, { round: true, h: 0.46, leg: mat.white }); F.table(-2.15, -4.4, 0.62, 0.62, mat.white, { round: true, h: 0.4, leg: mat.white });
  F.cup(-2.15, 0.415, -4.35); F.plate('tart', -2.2, 0.475, -3.2);
  F.araucaria(-3.1, -6.75);
  F.sofa(2.1, -7.93, 0, 1.62, 2);                               // resmin altındaki iki kişilik deri koltuk
  F.table(2.2, -6.68, 0.55, 0.55, mat.white, { round: true, h: 0.46, leg: mat.white }); F.table(1.42, -6.62, 0.62, 0.62, mat.white, { round: true, h: 0.4, leg: mat.white });
  // cam kenarı
  const rows = [[6.7, 'l', mat.terrazzo], [4.5, 'l', mat.terrazzo], [2.3, 'w', mat.terrazzoW], [0.1, 'l', mat.terrazzo], [-2.1, 'f', mat.terrazzo], [-4.3, 'w', mat.terrazzoW]];
  for (const [z, k, t] of rows) {
    F.table(3.05, z, 0.78, 0.72, t);
    const j = i => Math.sin(z * 12.9 + i * 78.2), c = (zz, r) => { const i = zz > z ? 1 : 2, x = 3.05 + j(i) * 0.045, q = zz + j(i + 4) * 0.035, a = r + j(i + 8) * 0.13; (live.sandalye || (live.sandalye = [])).push([x, q, a, k, z, i]); k === 'w' ? F.wireArm(x, q, a) : F.cantilever(x, q, a, k === 'f' ? mat.leatherRed : mat.leather); };
    c(z + 0.68, Math.PI + rr(-0.12, 0.12)); if (k === 'f') F.wireArm(3.05, z - 0.74, 0, { fur: true }); else c(z - 0.68, rr(-0.12, 0.12));
  }
  rr(0, 1); rr(0, 1);                                            // kaldırılan masanın sayıları: gerideki rastgele sıra (ve ışık) kaymasın
  F.plate('bun', 2.92, 0.755, 4.42); F.cup(3.18, 0.755, 4.62, 1.15); F.plate('brownie', 3.1, 0.755, 4.32);
  F.cup(3.0, 0.755, 0.2); F.plate('croissant', 3.12, 0.755, 0.0); F.cup(3.1, 0.755, -4.2); F.paperCup(2.95, 0.755, 6.8); F.cup(3.05, 0.755, -2.0, 1.1); F.plate('tart', 2.95, 0.755, -2.2);
  F.crumple(2.82, 0.757, 4.62); F.crumple(3.25, 0.757, -2.3, 0.03); F.crumple(2.9, 0.757, 0.28, 0.028); F.plate('cookie', 3.22, 0.755, 6.55); F.laptop(3.0, 0.756, -4.22, -H2 + 0.2 + Math.PI); F.paperCup(3.28, 0.755, 2.42); for (let i = 0; i < 26; i++) ball(rr(0.0012, 0.0028), mat.dough, 2.92 + rr(-0.13, 0.13), 0.757, 4.42 + rr(-0.13, 0.13), 5);
  F.ficus(3.55, -7.85, 2.5); F.ficus(3.62, 1.2, 2.2); F.klima(3.56, 0, 8.02, -H2 - 0.42); F.ficus(3.62, -3.2, 2.1);
}

/* Delikli tuğla: yıldız desen. Yerel x=0 düzleminde, z0'dan başlar */
function tugla(x, z0, nz, ny, Y0, b, m, t = 0.13) {
  for (let i = 0; i <= nz; i++) box(t, ny * b, 0.03, m, x, Y0 + ny * b / 2, z0 + i * b);
  for (let k = 0; k <= ny; k++) box(t, 0.03, nz * b, m, x, Y0 + k * b, z0 + nz * b / 2);
  for (let i = 0; i < nz; i++) for (let k = 0; k < ny; k++) {
    const z = z0 + (i + 0.5) * b, y = Y0 + (k + 0.5) * b, s = (i + k) % 2 ? 1 : -1;
    for (const [o, L] of [[-0.26, 0.72], [0, 1.31], [0.26, 0.72]]) box(t * 0.77, 0.02, L * b, m, x, y + o * 0.8 * b, z + s * o * 0.8 * b, s * Math.PI / 4);
  }
}
const CAM = [-1.42, -0.3, 0.16, 2.12];                    // çalışma alanının penceresi: x0, x1, alt, üst
const Z0 = -16.9, RX = 0, SX = 1.25, DZ = -12.7;           // (kadın tuvaleti kapısıyla DEPO arasında yarım metre boş duvar) arka duvar, salonun sağ duvarı, geçidin sağ duvarı, depo cephesi
function arkaSalon() {
  T.setSeed(1526919202);
  const y1 = 2.85;
  fine(0.15, () => plane(5.65, 8.45, mat.floor, -1.475, 0, -12.7, -H2)); span(-4.4, 2.1, y1, 3.05, Z0 - 0.1, -8.7, mat.ceil);
  for (let x = -3.45; x < 1.1; x += 1.0) for (let z = -9.3; z > Z0 + 0.3; z -= 0.98) {
    if (x > RX - 0.15 && z < -12.05 || Math.abs(x - 0.35) < 0.5 && Math.abs(z + 10.2) < 0.52) continue;
    cyl(0.078, 0.078, 0.11, mat.rust, x, y1 - 0.055, z, 22); cyl(0.064, 0.064, 0.006, mat.down, x, y1 - 0.111, z, 18);
  }
  at(0.35, y1, -10.2, 0, () => { for (const s of [-1, 1]) { box(0.74, 0.02, 0.07, mat.white, 0, -0.01, s * 0.335); box(0.07, 0.02, 0.6, mat.white, s * 0.335, -0.01, 0); } box(0.6, 0.008, 0.6, mat.black, 0, -0.004, 0); for (let i = 0; i < 15; i++) box(0.6, 0.012, 0.008, mat.black, 0, -0.012, -0.28 + i * 0.04, 0.5); });   // klima kaseti
  // sol duvar: önce brüt beton ve pano, sonra delikli tuğla
  const zb = -11.8, b = 0.29, nz = 17; span(-4.2, -4, 0, y1, zb, -8.7, mat.concrete); span(-4.42, -4.3, -0.05, y1, Z0 - 0.12, zb + 0.12, mat.brickBack); span(-4.42, -4.1, -0.05, y1, Z0 - 0.12, Z0 - 0.02, mat.brickBack); span(-4.42, -4.1, -0.05, y1, zb + 0.02, zb + 0.12, mat.brickBack);
  tugla(-3.95, Z0 + 0.1, nz, 9, 0.1, b, mat.brick); span(-4.06, -3.86, 0, 0.1, Z0, zb, mat.wood); span(-4.06, -3.86, 2.71, y1, Z0, zb, mat.wood); span(-4.06, -3.86, 0, y1, Z0, Z0 + 0.1, mat.wood); span(-4.06, -3.86, 0, y1, Z0 + 0.1 + nz * b, zb, mat.wood);
  box(0.03, 0.8, 1.52, mat.white, -3.982, 1.95, -10.1); plane(1.5, 0.78, texMatLit(T.receiver()), -3.965, 1.95, -10.1, 0, H2);
  for (const z of [-9.23, -10.98]) { cyl(0.02, 0.02, 0.72, mat.warm, -3.88, 1.95, z, 12); for (const y of [1.56, 2.34]) { cyl(0.028, 0.028, 0.07, mat.terra, -3.88, y, z, 14); rod(V(-3.88, y, z), V(-3.98, y, z), 0.012, mat.terra); add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 18).rotateZ(H2), mat.terra, -3.985, y, z); } }
  box(0.2, 0.24, 0.3, mat.black, -3.84, 2.62, -11.5, 0, 0.5); F.socket(-3.985, 0.35, -9.84, H2); F.socket(-3.985, 0.35, -9.96, H2);
  for (const z of [-12.8, -14.3, -15.8]) {
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 14).rotateZ(H2), mat.black, -3.84, 2.08, z); ball(0.085, mat.amber, -3.7, 2.08, z, 20);
    for (let k = 0; k < 4; k++) rod(V(-3.74, 2.06 + k * 0.014, z - 0.02), V(-3.66, 2.05 + k * 0.016, z + 0.02), 0.004, mat.filament, 5);
  }
  // karşı duvar: boydan boya koyu oluklu sac. Salon burada bitiyor.
  const [wa, wb, wy, wt] = CAM; for (const [a, b, c, d] of [[-4.1, wa, 0, y1], [wb, RX, 0, y1], [wa, wb, 0, wy], [wa, wb, wt, y1]]) span(a, b, c, d, Z0 - 0.12, Z0, mat.corr);
  for (const x of [wa + 0.03, wb - 0.03]) span(x - 0.03, x + 0.03, wy, wt, Z0 - 0.14, Z0 + 0.06, mat.rust); for (const y of [wy + 0.03, wt - 0.03]) span(wa, wb, y - 0.03, y + 0.03, Z0 - 0.14, Z0 + 0.06, mat.rust); plane(wb - wa - 0.12, wt - wy - 0.12, mat.glass, (wa + wb) / 2, (wy + wt) / 2, Z0 - 0.05);
  for (let x = -3.78; x < RX - 0.04; x += 0.24) for (const [c, d] of x > wa - 0.06 && x < wb + 0.05 ? [[0, wy], [wt, y1]] : [[0, y1]]) { box(0.1, d - c, 0.05, mat.corr, x, (c + d) / 2, Z0 + 0.02); box(0.014, d - c, 0.02, mat.groove, x + 0.058, (c + d) / 2, Z0 + 0.004); }
  depo(y1);
  wall(RX - 0.05, 3, -19, DZ + 0.06); wall(SX - 0.04, 3, -13, -8.45); wall(0.58, 3, -10.81, -10.11); wall(-5, 3, -19, Z0 + 0.05); wall(-4.2, -3.8, -17.5, -8.5);
  // öndeki masa duvara dik, arkadaki pencereye doğru
  F.longTable(-2.52, -10.52, 2.4, 'mix', H2); F.longTable(-1.55, -14.7, 2.2, 'snake');
  [[-3.28, 0.05], [-2.5, -0.04], [-1.76, 0.12]].forEach(([x, a]) => { F.cantilever(x, -9.8 + a * 0.3, Math.PI + a); F.cantilever(x + 0.03, -11.26, -a); });
  [[-15.37, 0.06], [-14.7, -0.05], [-14.03, 0.1]].forEach(([z, a]) => { F.cantilever(-2.25, z, H2 + a); F.cantilever(-0.85, z, -H2 + a); });
  F.cup(-1.75, 0.762, -10.22); F.crumple(-1.62, 0.762, -10.35, 0.028); F.paperCup(-1.88, 0.762, -14.1); F.laptop(-1.85, 0.763, -14.75, H2 + 0.1);
}

/* Geçit: karşıda DEPO, sağ duvarda sırayla kadın tuvaleti, aynalar, erkek tuvaleti. İki tuvalet kapısı aynı, yalnızca figürleri farklı. */
function kapi(w, h, handle = mat.black) {                      // yerel: kapı z=0 düzleminde, +z'ye bakar
  box(w, h, 0.03, mat.door, 0, h / 2, 0.012);
  for (const s of [-1, 1]) box(0.035, h + 0.035, 0.07, mat.steel, s * (w / 2 + 0.0175), h / 2 + 0.0175, 0.02);
  box(w + 0.07, 0.035, 0.07, mat.steel, 0, h + 0.0175, 0.02);
  const hx = w / 2 - 0.08;
  for (const y of [1.04, 0.95]) add(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 22).rotateX(H2), handle, hx, y, 0.034);
  pipe([V(hx, 1.04, 0.03), V(hx, 1.04, 0.078), V(hx - 0.12, 1.04, 0.078)], 0.009, handle, 0.015, 10);
}
function depo(y1) {
  span(RX, 1.9, 0, y1, Z0, DZ, mat.concrete); span(SX, 1.9, 0, y1, DZ, -8.7, mat.concrete);
  at(0.72, 0, DZ, 0, () => { kapi(0.88, 2.12); plane(0.15, 0.6, texMatLit(T.depoText(), { transparent: true }), 0.06, 1.38, 0.0285); });
  for (const [z, k] of [[-11.68, 'kadin'], [-9.37, 'erkek']]) at(SX, 0, z, -H2, () => { kapi(0.84, 2.12, mat.steel); plane(0.66, 1.32, texMatLit(T.figure(k), { transparent: true }), -0.03, 1.13, 0.0285); });
  // trafik aynaları iki tuvalet kapısının arasında, duvardan kolla öne çıkıyor
  const r0 = 0.255, R = 0.36, M3 = live.convex = { r: r0, R, list: [[0.86, 2.4, -10.54, 0.2, -0.7], [0.8, 1.98, -10.36, 0.06, -0.95], [0.98, 1.9, -10.68, 0.02, -2.05], [0.83, 1.5, -10.5, -0.05, -0.82]] };
  const arc = (a0, len, m, rr0) => { const g = new THREE.TorusGeometry(rr0, 0.0185, 10, Math.max(6, len * 12 | 0), len); g.rotateZ(a0); return [g, m]; };
  M3.list.forEach(([x, y, z, t, ry], i) => {
    at(x, y, z, ry, () => {
      add(new THREE.TorusGeometry(r0 + 0.008, 0.017, 12, 60), mat.safety, 0, 0, 0, t); for (const a of [0.35, 1.9, 3.55, 5.1]) { const [g, m] = arc(a, 0.62, mat.glossBlack, r0 + 0.008); add(g, m, 0, 0, 0, t); }
      add(new THREE.SphereGeometry(r0 + 0.01, 36, 10, 0, 6.2832, 0, 1.5708).scale(1, 0.3, 1).rotateX(-H2), mat.safety, 0, 0, -0.004, t);
      const g = new THREE.PlaneGeometry(1, 1, 30, 3), p = g.attributes.position, r = r0 + 0.02;      // üstteki siper
      for (let j = 0; j < p.count; j++) { const a = p.getX(j) * 2.7, d = (p.getY(j) + 0.5) * 0.12 * Math.max(0, Math.cos(a * 1.1)) ** 0.6; p.setXYZ(j, Math.sin(a) * (r + d * 0.08), Math.cos(a) * (r + d * 0.08), d); }
      g.computeVertexNormals(); add(g, mat.visor, 0, 0, 0.004, t);
      if (!i) { const q = new THREE.PlaneGeometry(0.37, 0.185, 16, 8), e = q.attributes.position, s0 = Math.sqrt(R * R - r0 * r0); for (let j = 0; j < e.count; j++) e.setZ(j, Math.sqrt((R + 0.003) ** 2 - e.getX(j) ** 2 - e.getY(j) ** 2) - s0); q.computeVertexNormals(); add(q, texMatLit(T.helloSticker(), { transparent: true }), 0, 0, 0, t); }
    });
    const back = V(x + 0.07, y, z - 0.04); rod(back, V(SX - 0.01, y + 0.03, z), 0.013, mat.black, 10); box(0.012, 0.13, 0.09, mat.black, SX - 0.006, y + 0.03, z);
  });
  // neon: yan duvar boyunca kapıların üstünden köşeye, oradan WC yazısına
  const n = mat.neon, F0 = -8.465, r = 0.0075, y0 = 2.2, nx = SX - 0.025;
  pipe([V(nx, 2.24, -12.14), V(nx, 2.24, -8.7), V(nx, 2.28, F0), V(SX + 0.045, 2.33, F0), V(1.31, y0 + 0.13, F0), V(1.345, y0, F0), V(1.39, y0 + 0.1, F0), V(1.42, y0, F0), V(1.48, y0 + 0.14, F0)], r, n, 0.02, 8);
  const C = []; for (let i = 0; i <= 16; i++) { const a = 0.75 + i / 16 * 4.75; C.push(V(1.56 + Math.cos(a) * 0.05 + Math.sin(a) * 0.012, y0 + 0.07 + Math.sin(a) * 0.07, F0)); } pipe(C, r, n, 0.01, 8);
}
const texMatLit = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.6, ...o });

const LETTER = {}; const lit = ch => { if (!LETTER[ch]) { LETTER[ch] = texMat(T.letter(ch), 1.6, {}, 2.2); live.night.push([LETTER[ch], 1.6, 0.6, '#b9d2ff', 1]); } return LETTER[ch]; };
function cephe() {
  T.setSeed(809754469);
  // turuncu sıvalı ön duvar + büyük açıklık
  const Z = 8.5, a = -2.4, b = 2.4, h = 2.95, topY = 4.95;
  fine(0.32, () => { span(-5, a, 0, topY, Z, Z + 0.25, mat.stucco); span(b, 5.2, 0, topY, Z, Z + 0.25, mat.stucco); span(a, b, h, topY, Z, Z + 0.25, mat.stucco); });
  fine(0.16, () => { span(-4, a, 0, 4.4, Z - 0.02, Z, mat.orange); span(b, 4, 0, 4.0, Z - 0.02, Z, mat.orange); span(a, b, h, 4.2, Z - 0.02, Z, mat.orange); });
  wall(-6, -1.12, Z - 0.1, Z + 0.35); wall(1.12, 6, Z - 0.1, Z + 0.35);
  for (const x of [a, b]) { const s = Math.sign(x); span(x - 0.09, x + 0.09, 0, h + 0.09, Z - 0.05, Z + 0.42, mat.orange); span(x - s * 0.09 - 0.05, x - s * 0.09 + 0.05, 0, h, Z + 0.02, Z + 0.3, mat.rust); }
  span(a - 0.09, b + 0.09, h - 0.09, h + 0.09, Z - 0.05, Z + 0.42, mat.orange); span(a, b, h - 0.32, h - 0.09, Z + 0.02, Z + 0.3, mat.rust);
  for (const s of [-1, 1]) { span(Math.min(s * 1.12, s * 2.3), Math.max(s * 1.12, s * 2.3), 0.05, h - 0.32, Z + 0.12, Z + 0.13, mat.glass); for (const x of [1.14, 2.28]) box(0.05, h - 0.32, 0.06, mat.frame, s * x, (h - 0.32) / 2, Z + 0.125); box(1.15, 0.06, 0.06, mat.frame, s * 1.7, 0.05, Z + 0.125); }
  box(0.24, 0.07, 0.07, mat.black, 0, h - 0.37, Z + 0.2); box(0.09, 0.025, 0.012, mat.glassDark, 0, h - 0.375, Z + 0.237);   // hareket sensörü
  // HELLO / WORLD ışıklı tabela
  const q = 0.5, cx = 2.85, oy = h + 0.42, tile = (ch, x, y) => { box(q, q, 0.13, mat.rust, x, y, Z + 0.34); plane(q, q, lit(ch), x, y, Z + 0.408); };
  [...'HELL'].forEach((c, i) => tile(c, cx - (4 - i) * q, oy)); [...'WORLD'].forEach((c, i) => tile(c, cx, oy + q - i * q));
  
  for (const x of [3.45, -3.0]) { cyl(0.024, 0.024, 0.8, mat.warm, x, 1.95, Z + 0.4, 12); for (const y of [1.5, 2.4]) { cyl(0.032, 0.032, 0.09, mat.black, x, y, Z + 0.4, 12); add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 18).rotateX(H2), mat.black, x, y, Z + 0.28); rod(V(x, y, Z + 0.28), V(x, y, Z + 0.4), 0.014, mat.black); } }

  // teras
  span(-4.9, 5.2, -0.8, 0, Z + 0.25, 13.4 + D, mat.stucco); fine(0.27, () => span(-4.4, 5, -0.001, 0.012, Z, 13.42 + D, mat.tiles));
  span(-1.8, 2.2, -0.05, -0.03, 13.42 + D, 13.44 + D, mat.strip);
  for (const [z, y] of [[13.72, -0.27], [14.2, -0.52]]) at(0.2, 0, z + D, 0, () => { F.grille(3.62, 0.42, y); for (const x of [-1.4, 1.4]) for (const s of [-1, 1]) box(0.06, y + 0.76, 0.06, mat.rust, x, (y - 0.76) / 2, s * 0.14); });
  // silindir saksılar
  for (const [x, r] of [[-2.25, 0.42], [2.65, 0.42], [3.55, 0.36]]) { at(x, -0.76, 13.85 + D, 0, () => { F.pot(r, 1.5, mat.terra); F.areca(0, 1.48, 0, 1.0, 26, { bare: true }); solid(r * 2, r * 2); }); }
  wallD(-6, -1.75, 13.35, 13.6); wallD(2.15, 7, 13.35, 13.6); wall(-6, -4.15, 8, 14 + D); wall(4.8, 7, 8, 14 + D);
  // masalar
  const set = (x, z, back, list) => { F.table(x, z, 0.72, 0.72, mat.terrazzoW, { round: true, leg: mat.wood }); for (const an of list) F.terraceChair(x + Math.sin(an) * 0.68, 0.01, z + Math.cos(an) * 0.68, an + Math.PI, back); };
  set(3.3, 11.75, mat.black, [1.6, -1.5]); set(3.4, 15.55, mat.wood, [0.4, 2.2, -1.6]); set(3.3, 13.7, mat.wood, [1.5, -1.6]); set(-2.4, 11.95, mat.black, [1.5, -1.4, 3.1]); set(-2.7, 15.5, mat.black, [1.6, 3.2]);
  set(0.4, 11.9, mat.wood, [0.12, 3.24]); set(0.4, 14.75, mat.black, [-0.10, 3.04]);   // ortadaki iki masa; iki yanından geçilir
  F.crumple(3.1, 0.757, 11.65); F.crumple(3.3, 0.757, 15.7, 0.03); F.paperCup(3.32, 0.755, 11.8); F.paperCup(3.5, 0.755, 15.45); F.cup(-2.35, 0.755, 12.05);
  // dört eş kare güneşlik: köşeleri bir kare kuruyor, ortadaki yol ve HELLO WORLD tabelası açıkta
  const hs = texMatLit(T.textSign(['hello'], '#2a2320', 'italic 900 130px Georgia, serif'), { transparent: true });
  for (const x of [-2.25, 4.35]) for (const z of [10.5, 16.9]) at(x, 0, z, 0, () => F.umbrella(2.8, 3.0, hs));
  F.areca(4.2, 0, 9.35, 1.9, 24); F.areca(-3.6, 0, 9.4, 1.8, 20);
}

function disari() {
  T.setSeed(1221058874);
  const G = -0.76;
  const S = G - 0.27, RY = G - 0.39, T0 = G + 0.06, T1 = S + 0.165;   // T0: yürüyüş yolu, T1: alt basamak
  for (const [a, b, z] of [[-40, -5.97, 20.95], [-5.97, -4.6, 20.7], [-4.6, -1.9, 19.45], [-1.9, 2.3, 20.0], [2.3, 5.02, 19.45], [5.02, 40, 20.95]]) span(a, b, G - 0.4, G, 8.7, z + D, mat.pave);
  at(0, 0, D, 0, () => {
  /* giriş: altları ışıklı iki geniş taş basamak; alttakinin ön kenarı iki yandaki çiçekliklerin önünden de geçiyor */
  fine(0.35, () => { span(-1.9, 2.3, T0 - 0.036, T0 + 0.003, 19.98, 20.09, mat.tas); span(-1.9, 2.3, T1 - 0.036, T1, 20.0, 20.97, mat.tas); span(-5.97, -1.9, T1 - 0.036, T1, 20.7, 20.97, mat.tas); span(2.3, 5.02, T1 - 0.036, T1, 20.7, 20.97, mat.tas); });
  fine(0.09, () => { span(-1.9, 2.3, T1 - 0.05, T0 - 0.036, 19.9, 20.04, mat.tas); span(-5.95, 5.0, S - 0.05, T1 - 0.036, 20.72, 20.92, mat.tas); });
  span(-1.88, 2.28, T0 - 0.068, T0 - 0.037, 20.041, 20.056, mat.serit); span(-5.93, 4.98, T1 - 0.068, T1 - 0.037, 20.921, 20.936, mat.serit);
  { const y = texMat(T.yayilma(), 1, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); live.night.push([y, 0.0, 0.15, '#ffd48c']);   // gece LED'lerin taşa vuran ışığı
    plane(4.2, T0 - 0.037 - T1, y, 0.2, (T0 - 0.037 + T1) / 2, 20.0425); plane(10.9, T1 - 0.037 - S, y, -0.475, (T1 - 0.037 + S) / 2, 20.9225);
    plane(4.2, 0.62, y, 0.2, T1 + 0.004, 20.352, -Math.PI / 2, 0, 0); plane(10.9, 0.95, y, -0.475, S + 0.004, 21.397, -Math.PI / 2, 0, 0); }
  span(-40, 40, S - 0.3, S, 20.9, 24.3, mat.pave); span(-40, 40, RY - 0.1, S + 0.01, 24.3, 24.48, mat.stone);
  });
  span(4.2, 40, -0.3, -0.15, -40, 8.7, mat.grass); span(-40, 4.2, -0.3, -0.16, -40, Z0 - 0.12, mat.grass);
  at(0, 0, D, 0, () => {
  // yürüyüş yolu, kenarlarında ışık şeridi
  fine(0.4, () => span(-1.3, 1.7, G, G + 0.06, 14.4, 20.0, mat.tiles));
  for (let i = 0; i < 11; i++) for (const x of [-1.6, 2.0]) span(x - 0.3, x + 0.3, G, G + 0.061, 14.4 + i * 0.509, 14.909 + i * 0.509, i % 2 ? mat.tilePink : mat.tiles);
  for (const x of [-1.906, 2.306]) span(x - 0.006, x + 0.006, G + 0.012, G + 0.034, 14.5, 19.96, mat.strip);
  at(0.35, T1 + 0.007, 20.5, 0, () => plane(1.4, 0.7, texMatLit(T.rug(), { transparent: true, roughness: 1 }), 0, 0, 0, -H2));
  // alçak duvarlar ve demir kuleler
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -4.6 : 2.5, x1 = s < 0 ? -2.1 : 5, tx = s < 0 ? -2.55 : 2.95;
    span(x0, x1, G, G + 0.92, 17.6, 19.4, mat.stucco); span(x0 - 0.04, x1 + 0.04, G + 0.92, G + 0.98, 17.56, 19.44, mat.stone); wallD(x0 - 0.05, x1 + 0.05, 17.5, 19.5); wallD(s < 0 ? -9 : 2.4, s < 0 ? -2.0 : 9, 19.5, 20.6);
    at(tx, G + 0.98, 18.5, 0, () => {
      for (const [dx, dz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15], [0, 0.15], [0, -0.15]]) rod(V(dx, 0, dz), V(dx, rr(4.15, 4.5), dz), 0.028, mat.rust, 8);
      for (let y = 0.3; y < 4.1; y += 0.62) for (const o of [0, 0.09]) { for (const dz of [-0.15, 0.15]) rod(V(-0.17, y + o, dz), V(0.17, y + o, dz), 0.014, mat.rust); for (const dx of [-0.15, 0.15]) rod(V(dx, y + o, -0.17), V(dx, y + o, 0.17), 0.014, mat.rust); }
      box(0.5, 0.03, 0.5, mat.rust, 0, 0.015, 0);
    });
    fine(0.5, () => { span(s < 0 ? -4.6 : 2.36, s < 0 ? -1.96 : 5.0, G - 0.4, G - 0.075, 19.4, 20.71, mat.cakil); span(s < 0 ? -1.96 : 2.3, s < 0 ? -1.9 : 2.36, G - 0.4, G + 0.062, 19.42, 20.72, mat.tas); });
    F.yatak(s, G - 0.075);
  }
  const LX = [-3.4, -1.52, -0.38, 0.78, 1.92, 3.82];
  [...'#hello'].forEach((c, i) => {                                   // gündüz bordo lamelli kutular, gece kararıp yalnız harfleri yanıyor
    box(0.66, 0.66, 0.16, i ? mat.rust : mat.steel, LX[i], 3.5, 18.5); const m = texMat(T.slatLetter(c), 1); live.night.push([m, 0.95, 0.018]); plane(0.61, 0.61, m, LX[i], 3.5, 18.583);
    const h = texMat(T.harf(c), 1, { transparent: true }, 2.6); live.night.push([h, 1, 0.75, '#8db0ff', 1]); plane(0.61, 0.61, h, LX[i], 3.5, 18.588);
  });
  for (const y of [3.3, 3.5, 3.7]) rod(V(-4.75, y, 18.5), V(4.2, y, 18.5), 0.02, mat.rust, 8);
  });
  // terasın solu: koyu kırmızı delikli paneller ve turuncu yüzeyler
  for (let i = 0; i < 6; i++) { const z = 9.0 + i * 1.55; if (i === 3) { virgulNisi(z); continue; } tugla(-4.26, z, 4, 11, 0.02, 0.26, mat.rust, 0.07); span(-4.33, -4.22, 0, 2.95, z + 1.08, z + 1.46, mat.stucco); } span(-4.35, -4.2, 2.92, 3.05, 8.75, 13.4 + D, mat.rust); span(-4.9, -4.6, G, 3.0, 8.8, 13.4 + D, mat.brickBack);
  at(0, 0, D, 0, () => {
  // alt bahçe: alçak duvar üstünde boyları farklı çubuklar, ızgara banklar, ışıklı saksılar
  for (const s of [-1, 1]) {
    const x = s < 0 ? -5.02 : 5.3; span(x - 0.14, x + 0.14, G, G + 0.8, 13.4, 19.5, mat.stucco); span(x - 0.17, x + 0.17, G + 0.8, G + 0.84, 13.4, 19.5, mat.rust);
    for (let z = 13.5; z < 19.45; z += 0.135) { const h = rr(0.62, 1.32), w = rr(-0.05, 0.05); rod(V(x + w, G + 0.82, z), V(x + w + rr(-0.03, 0.03), G + 0.84 + h, z + rr(-0.02, 0.02)), 0.0165, mat.rust, 8); }
  }
  wallD(-9, -4.75, 13.3, 20.6); wallD(5.05, 9, 13.3, 20.6);
  at(-4.55, G, 16.55, H2, () => F.bench(1.55)); at(-4.55, G, 14.95, H2, () => F.bench(1.35)); at(-3.85, G, 16.3, 0, F.lowTable); at(-3.75, G, 17.15, 0, F.lowTable);
  for (const [x, z, k, h] of [[-3.05, 14.72, 0.36, 1.35], [-2.42, 15.2, 0.33, 1.2], [3.0, 14.75, 0.36, 1.3], [3.95, 14.6, 0.34, 1.45], [4.6, 15.1, 0.33, 1.2]]) at(x, G, z, 0, () => { F.pot(k, 0.72, mat.terra); at(0, 0.7, 0, rr(0, 6), () => F.papyrus(h, 40, k * 0.6)); for (const a of [0.4, 2.6]) { cyl(0.03, 0.03, 0.03, mat.black, Math.cos(a) * k * 0.7, 0.735, Math.sin(a) * k * 0.7, 14); ball(0.024, mat.warm, Math.cos(a) * k * 0.7, 0.757, Math.sin(a) * k * 0.7, 10); } solid(k * 2, k * 2); });
  at(3.45, G, 16.35, 0, () => { F.wireArm(0, -0.55, 0.15, { seat: mat.leatherRed }); F.wireArm(0.95, 0.35, -1.9, { seat: mat.leatherRed }); at(-0.05, 0, 0.35, 0, F.lowTable); });
  at(-2.05, G, 14.62, 0.1, () => { box(0.3, 0.78, 0.3, mat.steel, 0, 0.4, 0); box(0.31, 0.05, 0.31, mat.black, 0, 0.815, 0); add(new THREE.ConeGeometry(0.235, 0.24, 4).rotateY(Math.PI / 4), mat.stopper, 0, 0.96, 0); solid(0.32, 0.32); });
  });
  // soldaki komşu dükkan
  span(-23.4, -6.2, G - 0.05, G + 0.12, 8.6, 19.6 + D, mat.white); span(-23.4, -6.0, 3.05, 3.6, 8.4, 20.0 + D, mat.white); span(-23.4, -23.2, G, 3.1, 8.6, 19.6 + D, mat.white); span(-23.4, -6.2, G, 3.1, 8.6, 8.8, mat.white);
  span(-6.26, -6.24, G + 0.12, 3.05, 8.8, 19.5 + D, mat.vitrin); span(-23.2, -6.3, G + 0.12, 3.05, 19.5 + D, 19.52 + D, mat.vitrin); for (const z of [8.8, 12.7, 16.6, 20.5, 24.4]) span(-6.3, -6.2, G, 3.05, z - 0.04, z + 0.04, mat.white);
  span(-11.5, -11.35, G + 0.1, 2.6, 11 + D, 14.4 + D, mat.green); span(-9.6, -8.8, G + 0.1, 3.05, 14.9 + D, 15.7 + D, mat.black); span(-13.2, -12.4, G + 0.1, 3.05, 10 + D, 10.8 + D, mat.black);
  for (let i = 0; i < 9; i++) { for (const y of [2.62, 2.86]) rod(V(-23.2, y, 9.6 + i * 1.8), V(-6.3, y, 9.6 + i * 1.8), 0.02, mat.black, 6); for (let k = 0; k < 14; k++) rod(V(-23 + k * 1.2, 2.62, 9.6 + i * 1.8), V(-22.4 + k * 1.2, 2.86, 9.6 + i * 1.8), 0.012, mat.black, 5); for (const x of [-20.8, -18.2, -15.6, -13, -10.4, -7.8]) box(1.1, 0.03, 0.12, mat.led, x, 2.56, 9.6 + i * 1.8); }
  for (let [x, z] of [[-8, 10.4], [-10, 17.6], [-7.8, 17.4], [-12.8, 13.4]]) { z += D; box(1.3, 0.75, 0.7, mat.white, x, G + 0.5, z); for (let i = 0; i < 4; i++) box(0.18, rr(0.1, 0.3), 0.14, [mat.green, mat.beige2, mat.stone, mat.black][i], x - 0.45 + i * 0.3, G + 1.02, z + rr(-0.15, 0.15)); }
  // mağazanın vitrini: beyaz kayıtlar, ortada kapalı çift kanat cam kapı
  // mağazanın üstü: aynı balkonlu apartmanın caddeye uzanan kolu
  fine(3, () => { span(-23.4, -6.2, 3.6, 21.0, 4.8, 22.9, mat.beigeWall); span(-23.7, -5.2, 21.0, 21.5, 4.8, 24.6, mat.slab);
    for (let f = 0; f < 6; f++) { const y = 4.42 + f * 2.76;
      span(-23.6, -5.2, y, y + 0.28, 22.9, 24.55, mat.slab); span(-6.2, -5.2, y, y + 0.28, 6.6, 22.9, mat.slab);
      for (let i = 0; i < 5; i++) { const x = -23.6 + i * 3.62; span(x, x + 2.3, y + 0.28, y + 1.15, 24.4, 24.55, mat.balcony); if (i < 4) { for (let k = 0; k < 9; k++) box(0.02, 0.8, 0.02, mat.black, x + 2.42 + k * 0.14, y + 0.68, 24.47); span(x + 2.3, x + 3.62, y + 1.05, y + 1.1, 24.43, 24.51, mat.black); } span(x + 0.45, x + 2.9, y + 0.3, y + 2.4, 22.9, 22.95, balkonCam); }
      span(-6.4, -5.2, y + 0.28, y + 1.15, 24.4, 24.55, mat.balcony); span(-5.35, -5.2, y + 0.28, y + 1.15, 21.4, 24.4, mat.balcony);
      for (let i = 0; i < 4; i++) { const z = 7.2 + i * 3.6; span(-5.35, -5.2, y + 0.28, y + 1.15, z, z + 2.3, mat.balcony); span(-6.2, -6.16, y + 0.3, y + 2.4, z + 0.3, z + 2.3, balkonCam); }
      if (f % 2) at(-9.4 - (f % 3) * 3.6, y + 1.5, 23.1, 0, () => { box(0.8, 0.55, 0.3, mat.white, 0, 0, 0); add(new THREE.CircleGeometry(0.21, 20), mat.black, -0.12, 0, 0.152); }); } });
  { const zf = 24.41, y0 = G + 0.12, dx = -12.9;
    for (const x of [-23.15, -20.4, -18.6, -16.6, -14.6, -13.88, -11.92, -9.2, -6.3]) box(0.09, 3.05 - y0, 0.12, mat.white, x, (3.05 + y0) / 2, zf);
    for (const [a, b] of [[-23.15, -13.88], [-11.92, -6.3]]) box(b - a, 0.16, 0.12, mat.white, (a + b) / 2, y0 + 0.08, zf); box(16.9, 0.1, 0.12, mat.white, -14.72, 3.0, zf); box(16.9, 0.07, 0.1, mat.white, -14.72, 1.86, zf); box(0.1, 0.1, 15.6, mat.white, -6.25, 3.0, 16.6); box(0.1, 0.14, 15.6, mat.white, -6.25, y0 + 0.07, 16.6);
    for (const s of [-1, 1]) { const c = dx + s * 0.475; for (const q of [-1, 1]) box(0.055, 2.42, 0.06, mat.frame, c + q * 0.44, y0 + 1.22, zf); for (const y of [0.06, 2.4]) box(0.93, 0.09, 0.06, mat.frame, c, y0 + y, zf); rod(V(dx + s * 0.1, y0 + 0.75, zf + 0.09), V(dx + s * 0.1, y0 + 1.45, zf + 0.09), 0.016, mat.steel, 10); for (const y of [0.8, 1.4]) rod(V(dx + s * 0.1, y0 + y, zf), V(dx + s * 0.1, y0 + y, zf + 0.09), 0.01, mat.steel, 6); }
    box(2.0, 0.02, 1.0, mat.black, dx, G + 0.012, 25.1); }
  // caddedeki girişin solunda: taş başlıklı alçak duvarın üstünde tek demir direkle duran, içi bardak dolu "hello" camı
  { const W = 1.15, H = 1.4, DD = 0.8, BX = -3.72, BZ = 23.55, B0 = G + 0.98 + 0.38; T.setSeed(1670024213);
    at(BX, G + 0.98, BZ, 0, () => { fine(0.12, () => F.ironPost(0.38)); at(0, 0.38, 0, 0, () => F.cupBox(W, H, DD, texMat(T.kalinHello(), 1, { transparent: true, alphaTest: 0.25 }))); });
    const b = texMat(T.isikBandi(), 1, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); live.night.push([b, 0.0, 0.34]);
    at(BX, B0, BZ, 0, () => { for (const [x, z, ry, q] of [[0, DD / 2 - 0.02, 0, W - 0.1], [0, -DD / 2 + 0.02, Math.PI, W - 0.1], [W / 2 - 0.02, 0, Math.PI / 2, DD - 0.1], [-W / 2 + 0.02, 0, -Math.PI / 2, DD - 0.1]]) plane(q, H - 0.11, b, x, H / 2, z, 0, ry); });
    T.setSeed(733400627); }                                          // gerideki bitkiler ve ağaçlar eski yerinde kalsın
  // sokak
  at(-5.7, RY, 25.65 + D, 0, () => koyArac('beyaz', { yakin: true, no: 3, tip: 'hatch' })); at(1.3, RY, 25.65 + D, 0, () => koyArac('puma', { yakin: true, no: 0, tip: 'puma', plaka: '16 BLH' })); at(12.4, RY, 25.6 + D, 0, () => koyArac('siyah', { yakin: true, no: 8, tip: 'sedan' }));
  for (const [x, z] of [[5.55, 10.2], [5.7, 12.1], [5.6, 14.3], [5.75, 16.5], [6.4, 19.5], [6.8, 21.1], [6.5, 23.3]]) F.bamboo(x, G, z, rr(2.6, 3.7), 0.55, 13);
  F.planeTree(7.6, S, 22.4 + D, 8.2, { trunk: mat.kabuk, sari: 0.35 }); F.planeTree(9.5, G, 3, 7); F.planeTree(8.8, G, -9, 6.4); F.planeTree(-11.5, S, 23.0 + D, 7.2, { trunk: mat.kabuk, sari: 0.35 });
  // cam cephenin dışı
  F.hedge(4.6, 5.3, -0.2, -8.6, 8.2, 0.75); for (const z of [-7.6, -5, -2.6, 0.6, 3.4, 6.4]) F.bamboo(6.1 + rr(-0.3, 0.3), -0.2, z, rr(2.3, 3.5), 0.6, 9);
  span(7.6, 7.75, -0.2, 1.5, -16, 8.7, mat.brickBack);
  // komşu binalar
  span(-9, 9, -0.2, 18, -36, -30, blok('beyaz', '#e9e6dd')); span(-9.2, 9.2, 18, 18.6, -36.2, -29.8, mat.white); for (let k = 0; k < 6; k++) for (const x of [-7, 0.4, 7]) { box(3.2, 0.16, 1.2, mat.white, x, 2.6 + k * 2.8, -29.4); box(3.2, 0.9, 0.08, mat.white, x, 3.1 + k * 2.8, -28.84); } span(16, 24, -0.8, 15.5, -22, -4, blok('krem', '#ddd3bf')); span(15.8, 24.2, 15.5, 16.1, -22.2, -3.8, mat.white);
  // üstteki balkonlu apartman
  span(-17, -4.9, -0.8, 21.5, -14, 4.6, mat.beigeWall);
  for (let f = 0; f < 6; f++) {
    const y = 5.15 + f * 2.75;
    span(-17, -3.7, y, y + 0.28, 4.4, 6.4, mat.slab); span(-4.9, -3.7, y, y + 0.28, -13, 4.6, mat.slab);
    for (let i = 0; i < 4; i++) { const x = -16.9 + i * 3.35; span(x, x + 2, y + 0.28, y + 1.15, 6.25, 6.4, mat.balcony); for (let k = 0; k < 9; k++) box(0.02, 0.8, 0.02, mat.black, x + 2.12 + k * 0.14, y + 0.68, 6.32); span(x + 2, x + 3.35, y + 1.05, y + 1.1, 6.28, 6.36, mat.black); span(x + 0.4, x + 2.6, y + 0.3, y + 2.4, 4.6, 4.65, balkonCam); }
    for (let i = 0; i < 5; i++) { const z = -12.6 + i * 3.5; span(-3.85, -3.7, y + 0.28, y + 1.15, z, z + 2.2, mat.balcony); span(-4.9, -4.86, y + 0.3, y + 2.4, z + 0.3, z + 2.2, balkonCam); }
    span(-3.85, -3.7, y + 0.28, y + 1.15, 4.9, 6.4, mat.balcony);
    at(-6 - (f % 3) * 2.8, y + 1.45, 4.85, 0, () => { box(0.8, 0.55, 0.3, mat.white, 0, 0, 0); add(new THREE.CircleGeometry(0.21, 20), mat.black, -0.12, 0, 0.152); });
  }
  sokak(live, light.uDay); cevre(); agacDibi(7.6, S, 22.4 + D); agacDibi(-11.5, S, 23.0 + D, 1.1);
}

/* Ayağın bastığı yükseklik */
export function ground(x, z) {
  if (z < 13.45 + D) return 0;
  if (z < 13.95 + D) return -0.25;
  if (z < 14.42 + D) return -0.5;
  if (z < (x > -1.9 && x < 2.3 ? 20.05 : 20.95) + D) return x > -1.9 && x < 2.3 ? -0.7 : -0.76;
  if (z < 20.97 + D) return -0.865;                                  // paspasın durduğu alt basamak
  if (z > 62.9 && z < 66.3 && x > -21.42 && x < 16.5) { const z0 = x > 5 ? (x > 10.3 && x < 12.1 ? 62.95 : 0) : x > -5.42 ? (x > 0.16 && x < 1.84 ? 62.95 : 0) : x < -15.62 ? 63.6 : 99; if (z >= z0) return -1.03 + (z0 && z < z0 + 0.3 ? 0.16 : z0 && z < z0 + 0.6 ? 0.32 : 0.48); }   // Starbucks, McDonald's terasları ve Garanti önü: üç basamak
  if (z < 29.32 || z > 59.3) return z > 112 ? 3.575 + yuk(x, z) : z > 66.9 ? (x < -13.4 ? -1.046 : -1.146) + (Math.min(z, 111.6) - 67) * 0.1054 : z > 59.3 && x > (z > 60 ? -13.4 : -15) && x < -6 ? -1.146 : -1.03;   // kaldırımlar, karşıda ara sokağın ağzı
  return z < 40.65 || z > 48.75 ? -1.15 : z < 40.85 || z > 48.55 ? -1.02 : x > -11.42 && x < -8.18 ? -0.965 : refujY(x, z);      // yol, refüj
}
