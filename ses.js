// Sesler: çok hafif, kesintisiz ve düz bir uğultu (kafede oda, dışarıda uzak şehir), nadiren uzak korna (60-150 sn'de bir), kediye tıklanınca miyav. Konuşma, araç hışırtısı, tıkırtı yok.
// Kullanıcı "dalga sesi gibi" olmasın dedi: düzey hiç yükselip alçalmaz, zarf() bunu sağlar. Ses dosyası yok, açılışta üretilir.
const SURE = 24, UC = 2, HZ = 24000;
/* katlar: [süzgeç, hz, q, düzey]; tonlar: [hz, düzey] */
async function uret(tohum, katlar, tonlar = []) {
  let s = tohum; const R = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }, T = SURE + UC, N = Math.ceil(T * HZ), c = new OfflineAudioContext(2, N, HZ), ham = c.createBuffer(2, N, HZ); for (let k = 0; k < 2; k++) { const G = ham.getChannelData(k); for (let i = 0; i < N; i++) G[i] = R(-1, 1); }
  for (const [tur, hz, q, v] of katlar) { const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = ham; f.type = tur; f.frequency.value = hz; f.Q.value = q; g.gain.value = v; n.connect(f).connect(g).connect(c.destination); n.start(); }
  for (const [hz, v] of tonlar) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz; g.gain.value = v; o.connect(g).connect(c.destination); o.start(); }
  /* dikişsiz döngü: sondaki fazlalık başa karıştırılır */
  const b = await c.startRendering(), L = SURE * HZ, U = UC * HZ, D = [0, 1].map(k => { const d = b.getChannelData(k), q = d.slice(0, L); for (let i = 0; i < U; i++) { const f = i / U; q[i] = d[i] * Math.sqrt(f) + d[L + i] * Math.sqrt(1 - f); } return q; });
  zarf(D, L); return D;
}
/* düzeyi her çeyrek saniyede aynı (0.10) yapar; döngünün başı ve sonu da birbirine uyar */
function zarf(D, L) {
  const P = HZ / 4, n = L / P; for (let tur = 0; tur < 3; tur++) { const e = new Float32Array(n); for (let j = 0; j < n; j++) { let t = 0; for (const q of D) for (let i = j * P; i < (j + 1) * P; i++) t += q[i] * q[i]; e[j] = 0.10 / Math.sqrt(t / (2 * P) + 1e-12); }
    for (const q of D) for (let i = 0; i < L; i++) { const x = i / P - 0.5, j = Math.floor(x), f = x - j; q[i] *= e[(j + n) % n] * (1 - f) + e[(j + 1) % n] * f; } }
  for (const q of D) for (let i = 0; i < L; i++) q[i] = Math.max(-0.95, Math.min(0.95, q[i]));
}
const odaUret = () => uret(77123, [['lowpass', 260, 0.4, 1], ['bandpass', 430, 0.3, 0.16]], [[50, 0.012], [100, 0.020], [150, 0.008]]), sokakUret = () => uret(40231, [['lowpass', 210, 0.4, 1], ['bandpass', 340, 0.3, 0.14]]);
/* uzakta kısa korna: iki yakın perde, boğuk */
export function korna(c, hedef, v = 0.10, t = c.currentTime + 0.02) {
  const f = c.createBiquadFilter(), p = c.createStereoPanner(); f.type = 'lowpass'; f.frequency.value = 1100; p.pan.value = Math.random() * 1.4 - 0.7; f.connect(p).connect(hedef); const iki = Math.random() < 0.4 ? [[0, 0.12], [0.24, 0.22]] : [[0, 0.24 + Math.random() * 0.25]], k = 0.92 + Math.random() * 0.2;
  for (const [a, d] of iki) for (const hz of [405, 508]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = hz * k; g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(v, t + a + 0.02); g.gain.setValueAtTime(v, t + a + d); g.gain.linearRampToValueAtTime(0, t + a + d + 0.07); o.connect(g).connect(f); o.start(t + a); o.stop(t + a + d + 0.1); }
}
/* miyav: gırtlak sesi (testere) ağzın açılıp kapanmasını taklit eden üç süzgeçten geçer; her kedinin perdesi ayrı */
export function miyav(c, hedef, kedi = 0, v = 0.18, t = c.currentTime + 0.02) {
  const pr = [1, 1.16, 0.88, 1.28, 0.97][kedi % 5] * (0.95 + Math.random() * 0.10), d = 0.55 + Math.random() * 0.30, o = c.createOscillator(), tr = c.createOscillator(), tg = c.createGain(), z = c.createGain(); o.type = 'sawtooth'; const N = 24, P = new Float32Array(N), A = new Float32Array(N), F1 = new Float32Array(N), F2 = new Float32Array(N);
  for (let i = 0; i < N; i++) { const u = i / (N - 1), ac = Math.sin(Math.PI * Math.min(1, u * 1.15) ** 0.8); P[i] = pr * (470 + 260 * Math.sin(Math.PI * Math.min(1, u * 1.25) ** 0.7) - 90 * u); A[i] = v * Math.min(1, u / 0.10) * Math.min(1, (1 - u) / 0.38) ** 1.3; F1[i] = 480 + 620 * ac; F2[i] = 2500 - 900 * Math.min(1, u * 1.6) + 150 * ac - 420 * Math.max(0, u - 0.6); }
  A[0] = A[N - 1] = 0; o.frequency.setValueCurveAtTime(P, t, d); z.gain.setValueAtTime(0, t); z.gain.setValueCurveAtTime(A, t, d); tr.frequency.value = 7.5; tg.gain.value = 9; tr.connect(tg).connect(o.frequency); o.connect(z);
  const h = c.createBufferSource(), hb = c.createBuffer(1, Math.ceil(c.sampleRate), c.sampleRate), q = hb.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * 0.10; h.buffer = hb; h.connect(z);
  for (const [E, Q, g] of [[F1, 4, 1], [F2, 7, 0.55], [F2.map(x => x * 1.55), 8, 0.22]]) { const f = c.createBiquadFilter(), y = c.createGain(); f.type = 'bandpass'; f.Q.value = Q; f.frequency.setValueCurveAtTime(E, t, d); y.gain.value = g; z.connect(f).connect(y).connect(hedef); }
  for (const n of [o, tr, h]) { n.start(t); n.stop(t + d + 0.05); } return d;
}
/* düğmeye basınca başlar. seviye: salonda tam, kapıdan uzaklaştıkça azalır ve boğuklaşır */
export const SOKAK = 0.040;     // sokak da çok kısık
export const EN = 0.030;        // kullanıcı zar zor duyulan, sürekli bir uğultu istedi
export function sesKur() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A || !window.OfflineAudioContext) return null; const hazir = odaUret().catch(() => null), sokakH = sokakUret().catch(() => null); let c = null, g, f, sg, sf, son = 0, siradaki = 0;
  const basla = async () => { if (c) return; c = new A(); c.resume?.(); const D = await hazir; if (!D) return; const b = c.createBuffer(2, D[0].length, HZ); D.forEach((d, k) => b.copyToChannel(d, k)); const n = c.createBufferSource(); n.buffer = b; n.loop = true; g = c.createGain(); g.gain.value = 0; f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; n.connect(f).connect(g).connect(c.destination); n.start(); { const S = await sokakH; if (S) { const b2 = c.createBuffer(2, S[0].length, HZ), n2 = c.createBufferSource(), w = c.createGain(); S.forEach((d, k) => b2.copyToChannel(d, k)); n2.buffer = b2; n2.loop = true; w.gain.value = 0; sf = c.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 500; n2.connect(sf).connect(w).connect(c.destination); n2.start(); sg = w; siradaki = c.currentTime + 40 + Math.random() * 40; } } document.addEventListener('visibilitychange', () => document.hidden ? c.suspend() : c.resume()); };
  const duzey = (me, kapi) => { if (me.z < 8.5) return [me.z < -8.6 ? 0.8 : 1, 3000]; const d = Math.hypot(me.x, me.z - 8.6); return [Math.max(0, 1 - d / 13) ** 2 * 0.35, 900]; };
  /* sokak: caddede en çok, terasta ve parkta az, salonda neredeyse yok */
  const sokakD = (me, kapi) => { if (me.z < 8.5) return [0.10, 420]; const a = Math.min(1, Math.max(0, (me.z - 8.5) / 17)), b = Math.min(1, Math.max(0, (me.z - 64) / 45)); return [(0.30 + 0.70 * a) * (1 - 0.65 * b), 900 + 2600 * a * (1 - b)]; };
  return { basla, hazir, sokakH, duzey, sokakD, miyav(i) { if (c) miyav(c, c.destination, i); }, yuru(me, kapi) { if (!g) return; if (sg) { const [v, hz] = sokakD(me, kapi); sg.gain.setTargetAtTime(v * SOKAK, c.currentTime, 1.5); sf.frequency.setTargetAtTime(hz, c.currentTime, 0.5); if (c.currentTime > siradaki) { siradaki = c.currentTime + 60 + Math.random() * 90; if (me.z > 8.5) korna(c, sf, 0.25); } } const [v, hz] = duzey(me, kapi); g.gain.setTargetAtTime(v * EN, c.currentTime, 1.5); f.frequency.setTargetAtTime(hz, c.currentTime, 0.3); }, get durum() { return c && { hal: c.state, v: g?.gain.value }; } };
}
