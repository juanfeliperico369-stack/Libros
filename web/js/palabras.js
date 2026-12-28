// Tus palabras: las que buscaste, con la frase donde las encontraste. Vuelven solas, cada vez más de lejos, porque recordar enseña más que releer. Sin rachas ni regaños.
import { LOCAL, UI, esc, nombreU, plural } from './base.js';
import { ICO } from './iconos.js';
import { boton } from './vistas.js';
import { S, libroDe } from './estado.js';
import { db } from './almacen.js';
import { SIN_PAREJA, VARIAS } from './jerga.js';
import { EN_LENGUA } from './paises.js';

const DIA_P = 86400000; export const PASOS_P = [1, 3, 7, 16, 35, 90];
export const guardarPalabras = () => db.guardar('varios', S.palabras, 'palabras');
/** Suma una palabra o la refresca. s: la frase donde estaba. Pura si se le da la lista. */
export function sumarPalabra(l, { w, l: lengua, s, id, c, b, q = '' }, ahora = Date.now()) { const ya = l.find((x) => x.w.toLowerCase() === w.toLowerCase() && x.l === lengua); if (ya) { if (q) ya.q = q; return ya; } const x = { w, l: lengua, s: s.slice(0, 320), id, c, b, q, n: 0, v: ahora + DIA_P, t: ahora }; l.push(x); return x; }
/** Las que toca repasar, pocas: las más atrasadas primero. Pura. */
export const tocan = (l, ahora = Date.now(), tope = 7) => l.filter((x) => x.v <= ahora).sort((a, b) => a.v - b.v).slice(0, tope);
/** Si la recordó, vuelve más lejos; si no, mañana. Pura. */
export function responderP(x, si, ahora = Date.now()) { x.n = si ? Math.min(PASOS_P.length, x.n + 1) : 0; x.v = ahora + PASOS_P[Math.max(0, x.n - 1)] * DIA_P * (si ? 1 : 0.8); return x; }
/** La frase con el hueco de la palabra. Pura. */
export const conHueco = (s, w) => { const i = s.toLowerCase().indexOf(w.toLowerCase()); return i < 0 ? s : `${s.slice(0, i)}${'_'.repeat(Math.max(4, Math.min(12, w.length)))}${s.slice(i + w.length)}`; };
const JP = { i: 0, abierta: false, azar: Math.floor(Math.random() * 9999), sin: Math.floor(Math.random() * 99), dijo: -1 }; export const jugarP = (o) => Object.assign(JP, o); export const estadoP = () => JP;
/** Una pregunta sobre la jerga: { que, w, donde, l: opciones, si: cuál es }. Pura. */
export function adivina(i) { const [que, o] = VARIAS[i % VARIAS.length]; const todas = Object.keys(o); const k = todas.filter((x) => !que.toLowerCase().includes(x)); const w = k[Math.floor(i / VARIAS.length + i * 7) % k.length]; const otras = todas.filter((x) => o[x] !== o[w] && !o[x].split(/, | y /).some((p) => o[w].includes(p))).map((x) => o[x]); const l = [...new Set(otras)].slice(0, 2); const si = i % (l.length + 1); l.splice(si, 0, o[w]); return { que, w, donde: o[w], l, si, todas: o }; }
const vTarjeta = (l) => { const x = l[0]; const libro = libroDe(x.id); return `<section class="tarjeta-p" aria-live="polite"><p class="nota">${plural(l.length, 'palabra', 'palabras')} para hoy</p><blockquote class="repaso" lang="${x.l}">${esc(x.s === x.w ? x.q : JP.abierta ? x.s : conHueco(x.s, x.w))}</blockquote>${libro ? `<p class="nota">${esc(libro.ti)}</p>` : ''}${JP.abierta ? `<p class="palabra-g" lang="${x.l}">${esc(x.w)}</p>${x.q && x.s !== x.w ? `<p>${esc(x.q)}</p>` : ''}<p class="acciones">${boton('pal-si', 'La recordé', { clase: 'fuerte-b' })}${boton('pal-no', 'Otra vez mañana')}</p>` : `<p class="acciones">${boton('pal-ver', '¿Cuál era?', { clase: 'fuerte-b' })}</p>`}</section>`; };
const ISO_P = { Colombia: 'CO', México: 'MX', Argentina: 'AR', Cuba: 'CU', 'Puerto Rico': 'PR', 'República Dominicana': 'DO', Canarias: 'IC', Chile: 'CL', Guatemala: 'GT', Uruguay: 'UY', Panamá: 'PA', Perú: 'PE', Venezuela: 'VE', España: 'ES', Ecuador: 'EC', Bolivia: 'BO', Paraguay: 'PY', Honduras: 'HN', 'Costa Rica': 'CR', 'El Salvador': 'SV' };
/** Los países de la jerga, dichos en la lengua de la app. */
export function tierra(d) { if (UI === 'es') return d; const t = nombreU(d); if (t !== d) return t; const r = new Intl.DisplayNames([LOCAL], { type: 'region' }); return new Intl.ListFormat(LOCAL).format(d.split(/, | y /).map((x) => (ISO_P[x] ? r.of(ISO_P[x]) : nombreU(x)))); }
const SIN_MIAS = SIN_PAREJA.filter(([, l]) => UI === 'es' || l !== UI);
const vJerga = () => { const q = adivina(JP.azar); const listo = JP.dijo >= 0; return `<section class="tarjeta-p" id="jerga"><h2>¿Dónde se dice así?</h2><p class="palabra-g">${esc(q.w)}</p><p>${esc(nombreU(q.que))}.</p>${listo ? `<p role="status"><b>${JP.dijo === q.si ? 'Sí' : 'No'}:</b> ${esc(tierra(q.donde))}.</p><ul class="tierras">${Object.entries(q.todas).map(([w, d]) => `<li><b>${esc(w)}</b><span>${esc(tierra(d))}</span></li>`).join('')}</ul>` : `<div class="listas">${q.l.map((x, i) => `<button type="button" data-a="jerga-dice" data-v="${i}"><b>${esc(tierra(x))}</b></button>`).join('')}</div>`}<p class="acciones">${boton('jerga-otra', 'Otra', { ico: 'sigue' })}</p></section>`; };
const vSinPareja = () => { const [w, l, q] = SIN_MIAS[JP.sin % SIN_MIAS.length]; return `<section class="tarjeta-p"><h2>${l === 'es' ? 'Solo cabe en español' : 'No cabe en una sola nuestra'}</h2><p class="palabra-g" lang="${l}">${esc(w)}</p><p>${esc(nombreU(q))}</p><p class="nota">En ${EN_LENGUA[l]}</p><p class="acciones">${boton('sin-otra', 'Otra', { ico: 'sigue' })}</p></section>`; };
export function vPalabras(ahora = Date.now()) {
  const hoy = tocan(S.palabras, ahora); const l = [...S.palabras].sort((a, b) => b.t - a.t);
  return `<p class="miga"><a href="#/lectura">${ICO.atras}<span>Tú</span></a></p><h1>Tus palabras</h1><p class="acciones"><a class="boton" href="#/diccionario">${ICO.buscar}<span>Abrir el diccionario</span></a></p>${hoy.length ? vTarjeta(hoy) : `<p class="autor">${l.length ? 'Hoy no hay ninguna por repasar. Vuelven solas cuando estés a punto de olvidarlas.' : 'Cuando busques el significado de una palabra al leer, queda aquí con su frase y vuelve de vez en cuando para que no se te pierda.'}</p>`}${vJerga()}${vSinPareja()}${l.length ? `<section><h2>${plural(l.length, 'palabra guardada', 'palabras guardadas')}</h2><ul class="tierras">${l.slice(0, 200).map((x) => `<li><b lang="${x.l}">${esc(x.w)}</b><span>${x.q ? esc(x.q) : `<i lang="${x.l}">${esc(x.s.slice(0, 110))}</i>`}</span><button type="button" class="redondo" data-a="pal-quitar" data-v="${esc(x.w)}" data-l="${x.l}" aria-label="Quitar ${esc(x.w)}">${ICO.cerrar}</button></li>`).join('')}</ul></section>` : ''}`;
}
