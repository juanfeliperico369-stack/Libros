// La música del libro. Cada libro tiene un tema propio: unas pocas notas que salen de su nombre en el estante y que vuelven vestidas de otra manera según lo que pasa. Nada está grabado; todo se calcula aquí.
import { azarDe } from './base.js';
import { S } from './estado.js';
import { alNivel, entradaMesa, mesaDe } from './ambiente.js';
import { HERMANA, bajarH } from './hermana.js';
import { mezclaYa, porDonde } from './salida.js';
/** Las escalas, en semitonos. Con cinco notas ninguna combinación suena mal; la del miedo tiene un medio tono pegado a la raíz. */
const ESCALAS = { tierno: [0, 2, 4, 7, 9], '': [0, 2, 3, 7, 9], tenso: [0, 1, 5, 7, 8] };
/** Los bajos de cada cuatro compases, en semitonos desde la raíz. */
const BAJOS = { tierno: [0, 5, 9, 7], '': [0, 3, 10, 5], tenso: [0, 0, 1, 0] };
const DE_MUSICA = { mar: 'cuerda', lluvia: 'piano', bosque: 'madera', fuego: 'cuerda', ciudad: 'piano', montana: 'madera', desierto: 'madera', camino: 'cuerda', escuela: 'caja', hospital: 'piano', mercado: 'cuerda', carcel: 'piano', espacio: 'caja', casa: 'piano' };
/** El tema de un libro: siempre el mismo para el mismo libro. Pura. */
export function temaDe(id) {
  const r = azarDe(`tema|${id}`); const motivo = []; let g = [0, 2, 4][Math.floor(r() * 3)]; let t = 0; const largo = 4 + Math.floor(r() * 2);
  for (let i = 0; i < largo; i++) { const dura = [0.5, 0.5, 1, 1, 1.5][Math.floor(r() * 5)]; if (t + dura > 4) break; motivo.push([t, i === largo - 1 ? 0 : g, dura]); t += dura; const paso = r() < 0.72 ? 1 : 2; g += (g >= 5 ? -1 : g <= -1 ? 1 : r() < 0.5 ? -1 : 1) * paso; }
  return { raiz: 196 * 2 ** ((Math.floor(r() * 9) - 5) / 12), motivo, pulso: 0.98 + r() * 0.32, turno: Math.floor(r() * 4) };
}
const alta = (tema, animo, g) => { const e = ESCALAS[animo] || ESCALAS['']; const o = Math.floor(g / 5); return tema.raiz * 2 ** ((e[g - o * 5] + o * 12) / 12); };
/** Un compás de cuatro pulsos: [{ t, hz, dura, vol, voz }], con el tiempo en segundos. La melodía calla más de lo que suena: se está leyendo. Si alguien habla, casi todo es el fondo: la melodía y la voz piden la misma atención. Pura. */
export function compasDe(tema, n, animo = '', noche = false, lugar = '', habla = false) {
  const p = tema.pulso * (noche ? 1.18 : 1) * (animo === 'tenso' ? 0.94 : 1); const b = tema.raiz * 2 ** ((BAJOS[animo] || BAJOS[''])[(n + tema.turno) % 4] / 12) / 2; const r = [{ t: 0, hz: b, dura: p * 4.6, vol: 0.09, voz: 'fondo' }, { t: 0.04, hz: b * (animo === 'tenso' ? 2 : 1.5), dura: p * 4.5, vol: 0.045, voz: 'fondo' }];
  const q = n % 8; const canta = habla ? q === 0 : noche ? q === 0 || q === 4 : q === 0 || q === 2 || q === 5; if (!canta) { if (q === 7 && !habla) r.push({ t: p * 2, hz: alta(tema, animo, 5), dura: p * 3, vol: 0.03, voz: 'caja' }); return r; }
  // La segunda vez va al revés y la tercera, más arriba y con menos notas: así se reconoce sin cansar.
  const vuelta = q === 2 || q === 4 ? (g) => 4 - g : q === 5 ? (g) => g + 2 : (g) => g; const voz = animo === 'tierno' && !noche ? 'caja' : DE_MUSICA[lugar] || 'piano';
  tema.motivo.forEach(([t, g, dura], i) => { if (q === 5 && i % 2) return; r.push({ t: t * p, hz: alta(tema, animo, vuelta(g)) * (noche ? 1 : 2), dura: dura * p * 1.9, vol: (i ? 0.062 : 0.075) * (noche ? 0.8 : 1), voz }); }); return r;
}
/** Con qué suena cada voz: [parciales [veces, fuerza], entrada, onda]. */
const VOCES_M = { fondo: [[[1, 1], [1.004, 0.8]], 1.4, 'triangle'], cuerda: [[[1, 1], [1.003, 0.7]], 0.28, 'triangle'], madera: [[[1, 1], [2, 0.12], [3, 0.05]], 0.09, 'sine'], piano: [[[1, 1], [2, 0.34], [3, 0.12], [4.02, 0.05]], 0.008, 'sine'], caja: [[[1, 1], [3.01, 0.2], [6.1, 0.05]], 0.004, 'sine'] };
let M = null;
function tocarNota(C, sale, { t, hz, dura, vol, voz }, ya) {
  const [parciales, entra, onda] = VOCES_M[voz]; const g = C.createGain(); const a = ya + t; const seco = voz === 'piano' || voz === 'caja'; g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(vol, a + entra); if (seco) g.gain.exponentialRampToValueAtTime(0.0001, a + Math.max(dura, 1.6)); else { g.gain.setValueAtTime(vol, a + Math.max(entra, dura * 0.6)); g.gain.linearRampToValueAtTime(0, a + dura); } g.connect(sale); const fin = a + (seco ? Math.max(dura, 1.6) : dura) + 0.05;
  for (const [x, f] of parciales) { const o = C.createOscillator(); o.type = onda; o.frequency.value = hz * x; const v = C.createGain(); v.gain.value = f; o.connect(v).connect(g); o.start(a); o.stop(fin); o.onended = () => { v.disconnect(); if (x === parciales[0][0]) g.disconnect(); }; }
}
/** Un cuarto con eco, hecho con dos retardos: pesa mucho menos que una reverberación de verdad. */
function cuarto(C) { const e = C.createGain(); const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; const s = C.createGain(); s.gain.value = 0; e.connect(f).connect(s); for (const [t, k] of [[0.31, 0.34], [0.47, 0.28]]) { const d = C.createDelay(1); d.delayTime.value = t; const v = C.createGain(); v.gain.value = k; f.connect(d).connect(v).connect(s); v.connect(d); } s.connect(entradaMesa()); return { e, s }; }
const nivelM = (agachado = 1) => { if (M) M.s.gain.setTargetAtTime(S.ajustes.volumen * 1.2 * agachado * agachado * mezclaYa().lugar.vol, M.C.currentTime, 0.5); };
alNivel((a) => { bajarH(a < 1); if (M) { M.agachado = a; nivelM(a); } });
export const volumenMusica = () => nivelM(M?.agachado ?? 1);
/** Pone la música del libro, o le cuenta en qué ánimo y lugar va. Cada capítulo abre con el tema. El cambio llega con el compás siguiente. */
export function musicar(id, animo, noche, lugar, cap = 0) {
  if (HERMANA.suena?.si || !S.ajustes.sonido || S.ajustes.suena === 'lugar') return callarMusica(); const que = { animo: animo || '', noche: !!noche, lugar: lugar || '' }; if (M?.id === id) { if (M.cap !== cap) { M.cap = cap; M.n = 0; } M.que = que; return undefined; } callarMusica(); const C = mesaDe(); const { e, s } = cuarto(C); const mio = M = { C, e, s, id, que, cap, tema: temaDe(id), n: 0, sigue: C.currentTime + 0.6, agachado: 1, reloj: 0 }; nivelM();
  const andarM = () => { if (M !== mio) return; if (C.state === 'running') while (mio.sigue < C.currentTime + 2.5) { if (mio.sigue < C.currentTime) mio.sigue = C.currentTime + 0.1; const { animo: a, noche: o, lugar: l } = mio.que; const chico = porDonde() === 'parlante'; for (const x of compasDe(mio.tema, mio.n, a, o, l, mio.agachado < 1)) tocarNota(C, e, chico && x.hz < 150 ? { ...x, hz: x.hz * 2 } : x, mio.sigue); mio.sigue += mio.tema.pulso * 4 * (o ? 1.18 : 1) * (a === 'tenso' ? 0.94 : 1); mio.n++; } mio.reloj = setTimeout(andarM, 900); }; andarM(); return undefined;
}
export function callarMusica() { if (!M) return; const m = M; M = null; clearTimeout(m.reloj); m.s.gain.cancelScheduledValues(m.C.currentTime); m.s.gain.setTargetAtTime(0, m.C.currentTime, 0.5); setTimeout(() => m.s.disconnect(), 3500); }
