// Que todas las personas lean: cómo se ve la app y combinaciones listas para empezar.
import { ES_TV } from './base.js';
import { db } from './almacen.js';
import { S, guardarAjustes } from './estado.js';
import { contraste, tintasDe } from './laminas.js';
export const PAPELES = { libro: 'Del libro', blanco: 'Blanco', arena: 'Arena', bruma: 'Bruma', noche: 'Noche', negro: 'Negro' }; export const LETRAS = { libro: 'Alegreya', sans: 'Alegreya Sans', clara: 'Atkinson', sistema: 'Del equipo' };
export const MODOS = { hoja: 'Por hojas', corrido: 'De corrido', frase: 'Una frase', sala: 'En grande' };
/** Dos maneras van frase por frase: «Una frase» y «En grande», que además llena la pantalla con el grabado del lugar. */
export const enFrase = (m = S.ajustes.modo) => m === 'frase' || m === 'sala';
const COLOR = { blanco: ['#FBFBF9', '#16181C'], arena: ['#F0E4CC', '#3A2C1A'], bruma: ['#DDE2E3', '#1B2429'], noche: ['#101B2C', '#D9D5C8'], negro: ['#000000', '#B9B6AE'] }; const mezcla = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
export const deNoche = () => (S.ajustes.tema === 'auto' ? typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme:dark)').matches : S.ajustes.tema === 'noche');
/** Los colores de la hoja para un libro: { fondo, tinta, realce, suave, oscuro }. La tinta siempre pasa de 7 a 1. Pura salvo por los ajustes. */
export function hojaDe(libro, papel = S.ajustes.papel, noche = deNoche()) { const c = tintasDe(libro.id, libro.lugar); let [fondo, tinta] = COLOR[papel] || (noche ? [mezcla(c.t, '#05070B', 0.55), mezcla(c.p, '#9AA0A6', 0.12)] : [mezcla(c.p, '#FFFFFF', 0.35), mezcla(c.t, '#000000', 0.25)]); if (S.ajustes.fuerte) { const o = contraste(fondo, '#ffffff') > 4.5; fondo = o ? '#000000' : '#ffffff'; tinta = o ? '#ffffff' : '#000000'; } const oscuro = contraste(fondo, '#ffffff') > 4.5; let realce = c.a; for (let i = 0; i < 12 && contraste(realce, fondo) < 4.6; i++) realce = mezcla(realce, tinta, 0.14); return { fondo, tinta, realce, suave: mezcla(tinta, fondo, 0.32), raya: mezcla(fondo, tinta, 0.16), panel: mezcla(fondo, tinta, 0.05), oscuro, c }; }
/** La letra que trajo la persona. Se guarda en el equipo y sale con su nombre entre las demás. */
export async function cargarLetra(x) { const d = x || await db.leer('varios', 'letra').catch(() => null); if (!d?.b) return false; const f = new FontFace('LB Propia', d.b); await f.load(); document.fonts.add(f); LETRAS.propia = d.n; return true; }
export async function traerLetra(f) { if (f.size > 12e6) throw new Error('Esa letra pesa demasiado.'); const d = { n: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/[<>&"]/g, '').slice(0, 24) || 'La tuya', b: await f.arrayBuffer() }; for (const y of [...document.fonts]) if (/LB Propia/.test(y.family)) document.fonts.delete(y); try { await cargarLetra(d); } catch { throw new Error('Ese archivo no es una letra que se pueda usar. Sirven TTF, OTF y WOFF.'); } await db.guardar('varios', d, 'letra'); }
/** Con qué mano se sostiene el celular. */
export const MANOS = { '': 'Con las dos', izq: 'La izquierda', der: 'La derecha' };
export const LISTAS = {
  vista: { n: 'Veo poco', d: 'Letra enorme, contraste total y botones grandes.', a: { letra: 'clara', cuerpo: 34, renglon: 1.5, aire: 1, fuerte: true, grande: 1.3, modo: 'corrido', guia: false, papel: 'blanco' } },
  lector: { n: 'Uso lector de pantalla', d: 'De corrido y sin adornos. Avisa cada capítulo.', a: { lector: true, modo: 'corrido', laminas: false, luz: false, quieto: true, guia: false, sonido: false } },
  letras: { n: 'Me enredo con las letras', d: 'Más espacio, renglón guía y narrador que marca la palabra.', a: { letra: 'clara', aire: 2, renglon: 1.8, cuerpo: 22, guia: true, parejo: false, modo: 'hoja', papel: 'arena' } },
  atencion: { n: 'Me distraigo fácil', d: 'Una frase a la vez, sin nada alrededor.', a: { modo: 'frase', luz: false, laminas: false, guia: false } },
  mano: { n: 'Leo con una sola mano', d: 'Los botones bajan al alcance del pulgar.', a: { mano: 'der' } },
  pulso: { n: 'Me tiemblan las manos', d: 'Botones grandes. Un toque repetido sin querer no cuenta.', a: { pulso: true, grande: 1.2 } },
  quieto: { n: 'El movimiento me marea', d: 'Nada se anima ni se desliza.', a: { quieto: true } },
  papel: { n: 'Leo en tinta electrónica', d: 'Negro sobre blanco, sin animaciones ni degradados.', a: { papel: 'blanco', tema: 'dia', fuerte: true, quieto: true, luz: false, modo: 'hoja' } },
  base: { n: 'Como venía', d: 'Vuelve al comienzo.', a: { letra: 'libro', cuerpo: 20, renglon: 1.5, margen: 1, aire: 0, modo: 'hoja', parejo: false, guia: false, papel: 'libro', luz: true, laminas: true, fuerte: false, grande: 1, quieto: false, lector: false, mano: '', pulso: false, facil: false } },
};
/** Quien usa lector, tiene pulso inquieto o anda en modo fácil necesita más tiempo para leer un aviso. */
export const sinAfan = () => S.ajustes.lector || S.ajustes.pulso || S.ajustes.facil || S.ajustes.grande > 1.2;
export function vestir() { const r = document.documentElement; const a = S.ajustes; r.dataset.tema = deNoche() ? 'noche' : 'dia'; r.classList.toggle('quieto', a.quieto || matchMedia('(prefers-reduced-motion:reduce)').matches); r.classList.toggle('fuerte', a.fuerte); r.classList.toggle('mano', !!a.mano); r.classList.toggle('mano-izq', a.mano === 'izq'); r.classList.toggle('pulso', a.pulso); r.classList.toggle('tv', ES_TV); r.style.fontSize = `${Math.round(a.grande * 100 * (window.LB_ESCALA || 1))}%`; const f = getComputedStyle(r).getPropertyValue('--fondo').trim(); document.querySelector('meta[name=theme-color]')?.setAttribute('content', f); window.LBAndroid?.orden(JSON.stringify({ o: 'tema', c: f, oscuro: deNoche() })); }
export const ponerLista = (k) => { Object.assign(S.ajustes, LISTAS[k].a); vestir(); return guardarAjustes(); };
