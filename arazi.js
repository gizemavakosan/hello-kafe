// Yokuşun tepesindeki parkın arazisi: sağa (eksi x) doğru yükselir, basketbol sahası (artı x) çukurda kalır. Ön ve sol sokak düzdür (0).
const ara = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x < T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
const yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const ON = [[-46, 1.40], [-21, 1.10], [-10.5, 0.28], [0, -0.25], [8, -0.88], [30, -1.25]], ARKA = [[-41, 1.40], [-20, 1.15], [-13.3, 0.36], [-7.7, 0.18], [-5.3, -0.22], [7.1, -1.10], [7.95, -1.25], [33, -1.25]];
export const PARK = { x0: -46.7, x1: 33.0, z0: 119.15, z1: 142.9 };
/* parkın arkasındaki ve sağındaki sokaklar: Tarım Kredi'nin önünden sahaya (artı x) doğru hafif yokuş aşağı */
const yol = (x, z) => -1.25 * yum(2, 31, x) * yum(121, 141.5, z);
/* sokak düzeyinden fark (m) */
export function yuk(x, z) { const Y = yol(x, z); if (x < PARK.x0 || x > PARK.x1 || z < 119.4 || z > PARK.z1) return Y; const f = yum(126.4, 127.8, z); const m = yum(119.5, 122.8, z) * yum(142.7, 140.6, z) * yum(-46.6, -42.6, x) * yum(32.7, 30.3, x); return (ara(ON, x) * (1 - f) + ara(ARKA, x) * f) * m + Y * (1 - m); }
