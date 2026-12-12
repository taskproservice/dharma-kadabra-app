// Luna nueva y llena (Meeus, términos principales). Precisión de minutos a pocas horas.
const rad = Math.PI / 180;
export function fase(k) { // k entero = nueva, k + .5 = llena
  const T = k / 1236.85, E = 1 - .002516 * T;
  const M = (2.5534 + 29.1053567 * k) * rad, P = (201.5643 + 385.81693528 * k) * rad, F = (160.7108 + 390.67050284 * k) * rad;
  const llena = Math.abs(k % 1) === .5;
  const c = (llena ? [-.40614, .17302, .01614, .01043, .00734, -.00515, .00209] : [-.4072, .17241, .01608, .01039, .00739, -.00514, .00208]);
  const d = c[0] * Math.sin(P) + c[1] * E * Math.sin(M) + c[2] * Math.sin(2 * P) + c[3] * Math.sin(2 * F) + c[4] * E * Math.sin(P - M) + c[5] * E * Math.sin(P + M) + c[6] * E * E * Math.sin(2 * M);
  const jd = 2451550.09766 + 29.530588861 * k + .00015437 * T * T + d;
  return { llena, fecha: new Date((jd - 2440587.5) * 864e5) };
}
export function proximas(desde = new Date(), n = 4) {
  let k = Math.floor((desde.getTime() / 864e5 + 2440587.5 - 2451550.09766) / 29.530588861) - 1;
  const out = [];
  for (; out.length < n; k += .5) { const f = fase(k); if (f.fecha > desde) out.push(f); }
  return out;
}
