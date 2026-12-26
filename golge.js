// Sokağın gölgesi: kafenin kendi güneş haritasına (main.js, sun) ek iki harita. uzak: bütün mahalle, açılışta bir kez.
// yakin: yalnız hareketliler (kişi, hayvan, araç), oyuncuyu izler, her karede. Işığı yoktur, kit.js lit() içindeki GUNES kodu üçünü birleştirir.
import * as THREE from 'three';
const YARI = 21, UZAK = 58;                                                  // yakin: haritanın yarı eni; kişi ve araç taranacak en uzak mesafe
export const GOLGE_MAT = { value: [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()] };
export function golgeKur(renderer, scene, sun, foto) {
  const yon = sun.position.clone().normalize(), kur = (w, h, sinir, bias, nb) => { const l = new THREE.DirectionalLight('#ffffff', 0); l.castShadow = true; l.shadow.autoUpdate = false; l.shadow.mapSize.set(w, h); l.shadow.bias = bias; l.shadow.normalBias = nb; Object.assign(l.shadow.camera, sinir); scene.add(l, l.target); return l; };
  /* mahallenin güneşten görünen çerçevesi */
  const M = new THREE.Vector3(-24, 0, 72), g = new THREE.Matrix4().lookAt(yon, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)).invert(), b = new THREE.Box3(), v = new THREE.Vector3();
  for (const x of [-118, 72]) for (const z of [-24, 170]) for (const y of [-2, 6]) b.expandByPoint(v.set(x, y, z).sub(M).applyMatrix4(g));
  const buyuk = Math.min(renderer.capabilities.maxTextureSize, foto ? 8192 : 5120), en = b.max.x - b.min.x, boy = b.max.y - b.min.y;
  const uzak = kur(buyuk, Math.round(buyuk * boy / en), { left: b.min.x, right: b.max.x, top: b.max.y, bottom: b.min.y, near: 1, far: 420 }, -0.00035, 0.05); uzak.position.copy(M).addScaledVector(yon, 210); uzak.target.position.copy(M);
  const yakin = kur(foto ? 4096 : 2048, foto ? 4096 : 2048, { left: -YARI, right: YARI, top: YARI, bottom: -YARI, near: 1, far: 110 }, -0.0006, 0.012), px = YARI * 2 / yakin.shadow.mapSize.x, sag = new THREE.Vector3(1, 0, 0).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(yon, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)))), ust = new THREE.Vector3().crossVectors(yon, sag);
  sun.shadow.autoUpdate = false; GOLGE_MAT.value = [sun.shadow.matrix, uzak.shadow.matrix, yakin.shadow.matrix];
  let sabit = [], dukkan = [], har = [], arkada = [], kisi = [], say = -1;
  /* kadraj dışındaki yakın kişiler yalnız bu haritada görünür: çizim listesi bundan önce kurulur, sonra yine gizlenirler */
  const ciz0 = renderer.shadowMap.render; renderer.shadowMap.render = function (...a) { ciz0.apply(this, a); for (const o of arkada) o.visible = false; arkada = []; };
  const kanca = (l, f) => { const eski = l.shadow.updateMatrices; l.shadow.updateMatrices = function (...a) { f(); return eski.apply(this, a); }; }, sec = (s, d) => { for (const m of sabit) m.castShadow = s; for (const m of dukkan) m.castShadow = d; };
  kanca(sun, () => { sec(true, false); for (const [m] of har) m.castShadow = false; }); kanca(uzak, () => { sec(true, true); for (const [m] of har) m.castShadow = false; });
  kanca(yakin, () => { sec(false, false); for (const o of kisi) if (o.userData.golgede && !o.visible) { o.visible = true; arkada.push(o); } for (const [m, k] of har) m.castShadow = !k || k.userData.golgeli; });
  const P = new THREE.Vector3(), kad = new THREE.Frustum(), kure = new THREE.Sphere(), mt = new THREE.Matrix4(), mt2 = new THREE.Matrix4(), kutu = new THREE.Box3(), ol = new THREE.Vector3();
  const yariBul = o => { kutu.makeEmpty(); o.traverse(m => { if (m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh) kutu.expandByObject(m); }); return Math.max(1.4, kutu.isEmpty() ? 0 : Math.min(9, kutu.getSize(ol).length() / 2)); };
  return {
    /* sahne tamamlanınca bir kez: kim gölge verir, kim hareketli */
    tani() {
      for (const o of scene.children) { if (o.isMesh && o.userData.src) { if (o.castShadow) sabit.push(o); else if (o.material.isMeshStandardMaterial && !o.material.transparent) dukkan.push(o); continue; }
        o.traverse(m => { if (!m.isMesh || !m.material.isMeshStandardMaterial || m.isReflector) return; if (m.castShadow) { sabit.push(m); return; } const a = m.geometry.attributes.bDay; if (!a || a.isInstancedBufferAttribute) return; m.receiveShadow = true; const u = m.material.userData || {}; if (m.material.transparent || m.userData.golgesiz || u.tel || u.goz || u.kat > 0) return; har.push([m, m.isInstancedMesh ? null : o]); }); }
      kisi = [...new Set(har.map(h => h[1]).filter(o => o))];
      uzak.shadow.needsUpdate = true; renderer.shadowMap.needsUpdate = true;
    },
    /* her kare: hareketlilerin haritası bakılan yere kayar, titremesin diye piksele oturur */
    adim(camera) {
      if (++say % 2) return;      // iki karede bir: bir karelik gecikme görünmez, yükü yarıya iner
      camera.getWorldDirection(P); P.y = 0; P.normalize().multiplyScalar(YARI * 0.62).add(camera.position); P.y = camera.position.y - 1.6; const a = P.dot(sag), c = P.dot(ust); P.addScaledVector(sag, Math.round(a / px) * px - a).addScaledVector(ust, Math.round(c / px) * px - c);
      /* gölgesi kadraja düşmeyen hareketli haritaya hiç çizilmez: kendisi ve gölgesinin ucu tek küre */
      kad.setFromProjectionMatrix(mt.multiplyMatrices(camera.projectionMatrix, mt2.copy(camera.matrixWorld).invert()));
      for (const o of kisi) { const b = o.userData.golgeYari ||= yariBul(o); kure.center.copy(o.position).addScaledVector(yon, -b * 0.6); kure.center.y = o.position.y + b * 0.3; kure.radius = b * 1.9; o.userData.golgeli = o.position.distanceToSquared(P) < 24 * 24 && kad.intersectsSphere(kure); }
      yakin.target.position.copy(P); yakin.position.copy(P).addScaledVector(yon, UZAK); yakin.shadow.needsUpdate = true; renderer.shadowMap.needsUpdate = true;
    },
    har: () => har,
  };
}
/* üç haritanın yalnız ilkinin yeri köşede hesaplanır (kit.js), öbürleri gerektiği pikselde bulunur */
/* lit() içine giren güneş: kafenin haritası içinde o, dışında uzak; caddede ikisi birden; üstüne hareketliler */
export const GUNES = `
#if NUM_DIR_LIGHT_SHADOWS > 1
  { DirectionalLight gL = directionalLights[0]; getDirectionalLightInfo(gL, directLight);
    vec4 g0 = vDirectionalShadowCoord[0], g1, g2; vec3 gp = cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, gn = inverseTransformDirection(nonPerturbedNormal, viewMatrix); float gu = 1.0, uzk = length(vViewPosition), ge = min(min(g0.x, 1.0 - g0.x), min(g0.y, 1.0 - g0.y)), gi = smoothstep(0.0, 0.02, ge), gd = max(1.0 - gi, smoothstep(28.6, 29.4, vWP.z));
    //SIRT
    if (gi > 0.0 && gu > 0.0 && receiveShadow) gu = mix(1.0, getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, g0), gi);
    if (gd > 0.0 && gu > 0.0) { g1 = golgeMat[1] * vec4(gp + gn * directionalLightShadows[1].shadowNormalBias, 1.0); gu = min(gu, mix(1.0, uzk > 24.0 ? golgeAz(directionalShadowMap[1], directionalLightShadows[1].shadowMapSize, directionalLightShadows[1].shadowBias, g1) : golgeOrta(directionalShadowMap[1], directionalLightShadows[1].shadowMapSize, directionalLightShadows[1].shadowBias, g1), gd)); }
    if (gu > 0.0 && uzk < 34.0) { g2 = golgeMat[2] * vec4(gp + gn * directionalLightShadows[2].shadowNormalBias, 1.0); float gh = min(min(g2.x, 1.0 - g2.x), min(g2.y, 1.0 - g2.y)); if (gh > 0.0) gu = min(gu, mix(1.0, golgeAz(directionalShadowMap[2], directionalLightShadows[2].shadowMapSize, directionalLightShadows[2].shadowBias, g2), smoothstep(0.0, 0.06, gh) * smoothstep(34.0, 30.0, uzk))); }
    directLight.color *= gu * mix(vec3(1.0), vec3(1.26, 1.13, 0.96), smoothstep(23.0, 26.0, vWP.z));      // caddede güneş biraz daha güçlü ve sıcak
    //EK
    RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
#else
`;
/* uzaktaki pikseller için ucuz örnekleme: 17 yerine 4 okuma */
export const GOLGE_AZ = `
#if NUM_DIR_LIGHT_SHADOWS > 1
  uniform mat4 golgeMat[3];
  float golgeAz(sampler2D m, vec2 b, float bias, vec4 c) { c.z += bias; if (c.z > 1.0 || c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) return 1.0; vec2 t = 1.0 / b, q = c.xy * b - 0.5, f = fract(q), u = (floor(q) + 0.5) * t;
    return mix(mix(texture2DCompare(m, u, c.z), texture2DCompare(m, u + vec2(t.x, 0.0), c.z), f.x), mix(texture2DCompare(m, u + vec2(0.0, t.y), c.z), texture2DCompare(m, u + t, c.z), f.x), f.y); }
  /* 3x3 yumuşak: 9 okuma, ince parmaklık ve yaprak gölgesi tırtıklanmasın */
  float golgeOrta(sampler2D m, vec2 b, float bias, vec4 c) { c.z += bias; if (c.z > 1.0 || c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) return 1.0; vec2 t = 1.0 / b, q = c.xy * b, f = fract(q), u = (floor(q) + 0.5) * t; vec3 X = vec3(1.0 - f.x, 1.0, f.x), Y = vec3(1.0 - f.y, 1.0, f.y); float r = 0.0;
    for (int j = 0; j < 3; j++) r += Y[j] * dot(X, vec3(texture2DCompare(m, u + vec2(-t.x, (float(j) - 1.0) * t.y), c.z), texture2DCompare(m, u + vec2(0.0, (float(j) - 1.0) * t.y), c.z), texture2DCompare(m, u + vec2(t.x, (float(j) - 1.0) * t.y), c.z))); return r * 0.25; }
#endif
`;
