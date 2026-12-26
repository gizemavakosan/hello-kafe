/* Bina cephesi gölgelendiricisi: pencereler dokuya çizili değil, her karede hesaplanır.
   Kasa içeri çekik, arkasında perde ve küçük bir oda var, cam göğü yansıtır, gece rastgele bazıları yanar.
   Yalnız malzemeyi etkiler, ışık hesabını bozmaz. blok: 1 apartman yüzü, 2 balkon kapısı, 3 taş kaplama */
export const cepheTanim = `
  uniform vec3 uCer; float cmCam = 0.0, cmYan = 0.0, cmMat = 0.0; vec3 cmIc = vec3(0.0); vec2 cmEgik = vec2(0.0); vec3 cmT = vec3(1.0, 0.0, 0.0);
  float ch(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float cb(float p, float a, float b, float w) { return clamp((p - a) / w + 0.5, 0.0, 1.0) * clamp((b - p) / w + 0.5, 0.0, 1.0); }
  float ck(vec2 p, vec2 a, vec2 b, vec2 w) { return cb(p.x, a.x, b.x, w.x) * cb(p.y, a.y, b.y, w.y); }`;
export const cepheKod = tur => tur === 3 ? `{ vec3 bn = abs(normalize(cross(dFdx(vWP), dFdy(vWP)))); if (bn.y < 0.5) {      // taş kaplama: şaşırtmalı levhalar, ince derz
    vec2 p = vec2(bn.x > bn.z ? vWP.z : vWP.x, vWP.y + 1.03), l = vec2(1.2, 0.6); p.x += mod(floor(p.y / l.y), 2.0) * 0.6; vec2 w = fwidth(vec2(bn.x > bn.z ? vWP.z : vWP.x, vWP.y)) + 1e-4, c = floor(p / l), f = p - c * l, e = min(f, l - f);
    float h = ch(c + 3.0), dz = max(clamp((0.006 - e.x) / w.x + 0.5, 0.0, 1.0) * min(1.0, 0.012 / w.x), clamp((0.006 - e.y) / w.y + 0.5, 0.0, 1.0) * min(1.0, 0.012 / w.y));
    diffuseColor.rgb *= (0.90 + 0.16 * h) * (1.0 + vec3(0.02, 0.0, -0.03) * (h - 0.5)); diffuseColor.rgb *= 1.0 - 0.62 * dz; diffuseColor.rgb *= 1.0 - 0.10 * smoothstep(0.05, 0.0, f.y); } }` : `
  { vec3 bn = normalize(cross(dFdx(vWP), dFdy(vWP))), bv = normalize(vWP - cameraPosition); if (dot(bn, bv) > 0.0) bn = -bn;
    if (abs(bn.y) < 0.5) {
      cmT = abs(bn.x) > abs(bn.z) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0); vec3 d = vec3(dot(bv, cmT), bv.y, max(-dot(bv, bn), 0.06)); d /= d.z;      // d: duvarın içine bir metrede kayma
      ${tur === 2 ? 'vec2 hc = vec2(1.15, 3.0), g = vMapUv; float D = 0.02;' : 'vec2 hc = vec2(3.6, 3.0), g = vMapUv * 2.0; float D = 0.17;'}
      vec2 id = floor(g), f = fract(g) * hc, w = max(fwidth(vMapUv) * hc * ${tur === 2 ? '1.0' : '2.0'}, 1e-4); vec2 kim = ${tur === 2 ? 'vec2(floor((id.x + 0.5) * 1.15 / 3.6), id.y)' : 'id'};
      float sut = ch(vec2(id.x, 17.0)), h1 = ch(kim + 0.5), h2 = ch(kim + 41.3), h3 = ch(kim + 87.1), h4 = ch(kim + 131.7);
      ${tur === 2 ? 'vec2 a = vec2(0.0, 0.17), b = vec2(1.15, 2.33); float dar = 0.0;' : 'float dar = step(sut, 0.17); vec2 a = mix(vec2(1.10, 0.82), vec2(1.72, 1.38), dar), b = mix(vec2(3.10, 2.27), vec2(2.48, 2.27), dar);'}
      vec3 duvar = diffuseColor.rgb;
      ${tur === 2 ? '' : `{ vec2 sa = vec2(a.x - 0.09, a.y - 0.075), sb = vec2(b.x + 0.09, a.y); float mermer = ck(f, sa, sb, w);      // denizlik, altındaki gölge ve akıntı izi
        float al = step(f.y, sa.y) * cb(f.x, sa.x, sb.x, 0.05), dy = sa.y - f.y; duvar *= 1.0 - al * 0.42 * exp(-dy * 16.0); float uc = exp(-pow((f.x - sa.x) * 14.0, 2.0)) + exp(-pow((f.x - sb.x) * 14.0, 2.0)); duvar *= 1.0 - step(f.y, a.y) * uc * exp(-max(dy, 0.0) * 1.9) * (0.10 + 0.26 * h4);
        float sov = ck(f, a - vec2(0.085, 0.0), b + vec2(0.085, 0.085), w) ; duvar = mix(duvar, mix(duvar, vec3(0.62, 0.60, 0.56), 0.35), sov); duvar = mix(duvar, vec3(0.56, 0.54, 0.50) * (0.9 + 0.2 * h2), mermer);
        float der = cb(f.y, 0.0, 0.018, w.y) * min(1.0, 0.018 / w.y); duvar *= 1.0 - 0.35 * der; }`}
      float ac = ck(f, a, b, w);
      if (ac > 0.0) { vec2 q = f + d.xy * D, qi = clamp(q, a, b); vec3 r; float yan = max(max(a.x - q.x, q.x - b.x), max(a.y - q.y, q.y - b.y));
        if (yan > 0.0) { bool ust = q.y > b.y && q.y - b.y >= max(a.x - q.x, q.x - b.x), alt = q.y < a.y && a.y - q.y >= max(a.x - q.x, q.x - b.x); r = duvar * (ust ? 0.34 : alt ? 0.95 : 0.62); }      // kasanın içi
        else { float en = b.x - a.x, n = ${tur === 2 ? '1.0' : 'dar > 0.5 ? 1.0 : h3 < 0.55 ? 3.0 : 2.0'}, pw = en / n, pi = min(floor((q.x - a.x) / pw), n - 1.0); vec2 pq = vec2(q.x - a.x - pi * pw, q.y - a.y), pb = vec2(pw, b.y - a.y);
          float cam = ck(pq, vec2(0.055), pb - vec2(0.055), w), cit = clamp((0.09 - min(min(pq.x, pw - pq.x), min(pq.y, pb.y - pq.y))) / 0.09, 0.0, 1.0);
          vec3 cer = uCer * (0.80 + 0.20 * smoothstep(0.0, 0.03, abs(min(min(pq.x, pw - pq.x), min(pq.y, pb.y - pq.y)) - 0.028)));
          /* oda: tavan, taban, arka ve yan duvarlar */
          vec2 oa = vec2(a.x - 0.8, ${tur === 2 ? '0.15' : '0.12'}), ob = vec2(b.x + 0.8, 2.62); float tb = 3.4, tx = (d.x > 0.0 ? ob.x - q.x : q.x - oa.x) / max(abs(d.x), 1e-3), ty = (d.y > 0.0 ? ob.y - q.y : q.y - oa.y) / max(abs(d.y), 1e-3), t = min(tb, min(tx, ty)); vec3 o3 = vec3(q + d.xy * t, t);
          vec3 boya = mix(vec3(0.62, 0.57, 0.48), mix(vec3(0.50, 0.55, 0.56), vec3(0.62, 0.48, 0.40), h2), h3), oda = t == ty ? (d.y > 0.0 ? vec3(0.72) : vec3(0.27, 0.18, 0.11)) : boya; if (t == tb) { vec2 k = o3.xy - vec2(mix(oa.x + 0.9, ob.x - 0.9, h4), 0.0); if (k.y < 2.0 && abs(k.x) < 0.65) oda *= vec3(0.42, 0.34, 0.27); else if (abs(k.x - 1.5) < 0.4 && abs(k.y - 1.6) < 0.27) oda = mix(vec3(0.30, 0.36, 0.40), vec3(0.55, 0.30, 0.18), h1); }
          float gun = 0.10 + 0.34 * exp(-t * 0.85); vec3 ic = oda * gun; vec3 icG = oda * (0.55 + 0.45 * smoothstep(0.4, 2.6, o3.y)) * 0.9;
          /* perde: tül, kenarda toplanmış kumaş, stor */
          vec2 pc = q + d.xy * 0.12; float pr = 0.0; vec3 pk = vec3(0.70, 0.68, 0.63); float kat = 0.5 + 0.5 * sin(pc.x * (38.0 + 14.0 * h2) + 2.5 * sin(pc.x * 7.0 + h1 * 6.0)); kat = mix(0.6, kat, clamp(0.05 / max(w.x, w.y), 0.0, 1.0));
          if (h1 < 0.34) { pr = 0.72; float yar = mix(a.x, b.x, 0.3 + 0.5 * h4); if (h4 > 0.6) pr *= 1.0 - cb(pc.x, yar - 0.22, yar + 0.22, 0.05); pk *= 0.80 + 0.20 * kat; }
          else if (h1 < 0.70) { float g2 = 0.20 + 0.42 * h2; ${tur === 2 ? 'float px = pc.x + (id.x - floor((kim.x) * 3.6 / 1.15)) * 1.15, pe = 3.6;' : 'float px = pc.x - a.x, pe = en;'} pr = 0.97 * max(step(px, g2), step(pe - g2 * 0.85, px)); pk = mix(mix(vec3(0.60, 0.52, 0.40), vec3(0.36, 0.40, 0.44), step(0.5, h3)), vec3(0.45, 0.20, 0.17), step(0.86, h3)) * (0.55 + 0.45 * kat); if (pr < 0.1 && h4 < 0.45) { pr = 0.45; pk = vec3(0.70, 0.69, 0.66) * (0.82 + 0.18 * kat); } }
          else if (h1 < 0.88) { float st = b.y - (0.25 + 0.95 * h2); pr = 0.97 * step(st, pc.y); pk = mix(vec3(0.66, 0.62, 0.54), vec3(0.42, 0.45, 0.46), h3) * (0.93 + 0.07 * step(0.5, fract(pc.y * 9.0))); }
          ic = mix(ic * 0.8, pk * 0.40, pr); icG = mix(icG, pk * (0.60 + 0.30 * h2), pr * 0.86);
          float gol = 1.0 - ${tur === 2 ? '0.30' : '0.55'} * smoothstep(0.30, 0.0, b.y - q.y) - 0.18 * smoothstep(0.14, 0.0, min(q.x - a.x, b.x - q.x));
          r = mix(cer, ic, cam) * gol; cmCam = cam * ac; cmIc = icG; cmEgik = (vec2(ch(kim + pi + 5.0), ch(kim + pi + 9.0)) - 0.5) * vec2(0.035, 0.028);
          float gc = ch(kim + 211.0); cmYan = step(gc, ${tur === 2 ? '0.34' : '0.40'}) * (0.45 + 0.75 * h4); cmMat = step(0.80, h2); }
        duvar = mix(duvar, r, ac); }
      diffuseColor.rgb = duvar; } }`;
