// Por dónde sale el sonido y cómo hay que tratarlo ahí. El parlante de un celular no da graves y pide claridad; unos audífonos pegan las eses al oído; en un carro el motor tapa lo suave; y de noche todo va más parejo y más suave. Son cuentas puras y una cadena corta para la voz.
import { ES_TV } from './base.js';
import { S } from './estado.js';

export const APARATOS = { auto: 'Automático', parlante: 'Parlante', audifonos: 'Audífonos', carro: 'Carro' }; export const TIMBRES = { natural: 'Natural', clara: 'Más clara', calida: 'Más cálida' };
/** Lo que Android dice que está conectado. En un navegador no se sabe, y entonces se usa un punto medio. */
export const SALE = { es: ES_TV ? 'grande' : '' };
export const porDonde = () => (S.ajustes.aparato === 'auto' ? SALE.es : S.ajustes.aparato);
/** De 0 a 1: cuánto es de noche. Sube de 9 a 11 y baja de 5 a 7. Pura. */
export const cuantaNoche = (h) => (h >= 23 || h < 5 ? 1 : h >= 21 ? (h - 21) / 2 : h < 7 ? 1 - (h - 5) / 2 : 0);
/** corta, desde qué grave se oye; cuerpo, presencia y aire en decibeles; umbral y razon, qué tan parejo; vol, la fuerza. Del lugar: su corte, cuánto se abre donde vive la voz y su fuerza. */
const DE_FABRICA = {
  '': { voz: { corta: 60, cuerpo: 1, presencia: 0.5, aire: 0, umbral: -10, razon: 2.5, vol: 1 }, lugar: { corta: 40, hueco: -7, vol: 1 } },
  parlante: { voz: { corta: 130, cuerpo: 0.5, presencia: 2, aire: 1, umbral: -14, razon: 3, vol: 1.2 }, lugar: { corta: 150, hueco: -8, vol: 0.95 } },
  audifonos: { voz: { corta: 50, cuerpo: 1.5, presencia: -0.5, aire: -1, umbral: -10, razon: 2, vol: 0.9 }, lugar: { corta: 30, hueco: -6, vol: 0.8 } },
  carro: { voz: { corta: 90, cuerpo: 0, presencia: 2.5, aire: 0.5, umbral: -20, razon: 4, vol: 1.2 }, lugar: { corta: 90, hueco: -11, vol: 0.55 } },
  grande: { voz: { corta: 70, cuerpo: 0, presencia: 1, aire: 0, umbral: -12, razon: 2.5, vol: 1 }, lugar: { corta: 40, hueco: -8, vol: 0.9 } },
};
/** La mezcla para un aparato, una hora y un gusto. Pura. */
export function mezclaPara({ por = '', hora = 12, timbre = 'natural' } = {}) {
  const { voz: v, lugar: l } = DE_FABRICA[por] || DE_FABRICA['']; const n = por === 'carro' ? 0 : cuantaNoche(hora); const c = timbre === 'clara' ? 1 : 0; const w = timbre === 'calida' ? 1 : 0;
  return { voz: { ...v, cuerpo: v.cuerpo - c * 2 + w * 2.5, presencia: v.presencia + c * 3 - w - n * 0.8, aire: v.aire + c - w * 0.5 - n * 1.5, umbral: v.umbral - n * 6, razon: v.razon + n, vol: v.vol * (1 - n * 0.12) }, lugar: { ...l, hueco: l.hueco - c * 4, vol: l.vol * (1 - n * 0.25) * (c ? 0.75 : 1) } };
}
export const mezclaYa = () => { const d = new Date(); return mezclaPara({ por: porDonde(), hora: d.getHours() + d.getMinutes() / 60, timbre: S.ajustes.timbre }); };
/** El cuarto donde habla un personaje: [cuánto se devuelve, primer rebote, segundo rebote, cuánto dura, qué tan brillante]. Al aire libre no hay paredes. Pura. */
const PAREDES = { carcel: [0.3, 0.037, 0.053, 0.5, 1900], hospital: [0.2, 0.029, 0.043, 0.36, 3200], escuela: [0.17, 0.031, 0.047, 0.34, 2800], casa: [0.09, 0.011, 0.017, 0.16, 2400], mercado: [0.12, 0.041, 0.067, 0.26, 2600], espacio: [0.22, 0.061, 0.089, 0.55, 1500], montana: [0.12, 0.29, 0.43, 0.22, 1700], fuego: [0.07, 0.013, 0.021, 0.14, 2000], ciudad: [0.07, 0.083, 0.127, 0.16, 2000] };
export const cuartoDe = (lugar) => PAREDES[lugar] || [0, 0.02, 0.03, 0, 2000];
/** Lo que el compresor del navegador sube por su cuenta, en decibeles. En una voz, la mitad se va en contener los picos: se descuenta la otra. Pura. */
export const loQueRepone = (umbral, razon) => -umbral * (1 - 1 / razon) * 0.3;

let VZ = null; let cuartoYa = '';
/** La cadena de la voz: limpia abajo, da cuerpo y claridad, empareja y, si habla un personaje, lo pone en su cuarto. */
export function cadenaVoz(ctx) {
  if (VZ?.ctx !== ctx) {
    const f = (type, hz, q) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = hz; if (q) x.Q.value = q; return x; }; const g = (v) => { const x = ctx.createGain(); x.gain.value = v; return x; };
    const corta = f('highpass', 60, 0.7); const cuerpo = f('lowshelf', 210); const presencia = f('peaking', 2700, 0.8); const aire = f('highshelf', 6500); const seco = g(1); const manda = g(0); const tono = f('lowpass', 2000); const suma = g(1); const parejo = ctx.createDynamicsCompressor(); parejo.knee.value = 8; parejo.attack.value = 0.006; parejo.release.value = 0.16; const vol = g(1);
    corta.connect(cuerpo).connect(presencia).connect(aire).connect(seco).connect(suma); aire.connect(manda).connect(tono); const rebotes = [0, 1].map((i) => { const d = ctx.createDelay(1); const v = g(0); const p = ctx.createStereoPanner?.(); tono.connect(d); d.connect(v).connect(d); if (p) { p.pan.value = i ? 0.7 : -0.7; d.connect(p).connect(suma); } else d.connect(suma); return { d, v }; });
    suma.connect(parejo).connect(vol).connect(ctx.destination); VZ = { ctx, corta, cuerpo, presencia, aire, manda, tono, rebotes, parejo, vol }; ajustarVoz(true); ponerCuarto(cuartoYa);
  } return VZ.corta;
}
/** Pone la mezcla de ahora en la cadena, sin saltos. */
export function ajustarVoz(ya) { if (!VZ) return; const { voz: m } = mezclaYa(); const t = VZ.ctx.currentTime; const pon = (p, v) => (ya === true ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, 0.15)); pon(VZ.corta.frequency, m.corta); pon(VZ.cuerpo.gain, m.cuerpo); pon(VZ.presencia.gain, m.presencia); pon(VZ.aire.gain, m.aire); pon(VZ.parejo.threshold, m.umbral); pon(VZ.parejo.ratio, m.razon); pon(VZ.vol.gain, m.vol * 10 ** (-loQueRepone(m.umbral, m.razon) / 20)); }
/** El personaje habla dentro del lugar; el narrador, siempre cerca y sin paredes. */
export function ponerCuarto(lugar) { cuartoYa = lugar; if (!VZ) return; const [cuanto, a, b, dura, hz] = cuartoDe(lugar); const t = VZ.ctx.currentTime; VZ.manda.gain.setTargetAtTime(cuanto, t, 0.02); if (!cuanto) return; VZ.tono.frequency.setValueAtTime(hz, t); [a, b].forEach((s, i) => { VZ.rebotes[i].d.delayTime.setValueAtTime(s, t); VZ.rebotes[i].v.gain.setValueAtTime(dura, t); }); }
