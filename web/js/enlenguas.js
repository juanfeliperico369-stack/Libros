// Las pantallas de la traducción: escoger entre la de una persona y la de la máquina, compararlas, y la nota de cada dicho.
import { duracion, esc, num } from './base.js';
import { ICO } from './iconos.js';
import { EN_LENGUA } from './paises.js';
import { libroDe } from './estado.js';
import { LENGUAS_T, TR } from './traductor.js';
import { OBRA, aCual, idTraducido, tardaT } from './maquina.js';
import { L } from './lector.js';
import { boton, suPareja } from './vistas.js';

export const sePuedeT = (l) => TR.estado !== 'no' && LENGUAS_T.includes(l.l);
/** Escoger qué va debajo de cada párrafo. */
export function vDos(l) {
  const p = suPareja(l.id); const a = aCual(l) || 'en'; const uno = (v, t, d) => `<button type="button" role="radio" aria-checked="${(l.doble || 0) === v}" data-a="doble-en" data-v="${v}"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</button>`;
  return `<div class="listas" role="radiogroup" aria-label="Debajo de cada párrafo">${uno(0, 'Una sola lengua', '')}${p ? uno(1, `En ${EN_LENGUA[p.l || 'es']}, de una persona`, 'La publicaron hace un siglo o más, y ya es de todos') : ''}${sePuedeT(l) ? uno(2, `En ${EN_LENGUA[a]}, de la máquina`, 'La hace este equipo, sin internet. Explica los dichos y avisa donde duda') : ''}</div>${sePuedeT(l) ? `<label class="fila"><b>La máquina traduce al</b><select data-c="mt-a" data-id="${l.id}">${LENGUAS_T.filter((x) => x !== l.l).map((x) => `<option value="${x}"${x === a ? ' selected' : ''}>${EN_LENGUA[x]}</option>`).join('')}</select></label>` : ''}`;
}
/** Bajar una lengua: qué es, cuánto pesa y un botón. sigue: qué hacer al terminar. */
export const vBajarT = (de, a, mb, sigue) => (TR.estado === 'bajando' ? `<div id="baja-voces" class="baja-t" style="--v:${TR.va}"><i></i><span role="status">Bajando, ${Math.round(TR.va * 100)} %</span></div><p class="nota">Puedes seguir leyendo. Si se corta, sigue desde ahí.</p>` : `<p>Para traducir de ${EN_LENGUA[de]} a ${EN_LENGUA[a]} se bajan ${mb} MB, una sola vez. Después funciona sin internet y tu libro no sale de aquí.</p><p class="acciones">${boton('mt-bajar', 'Bajar y traducir', { ico: 'lenguas', clase: 'fuerte-b', d: { de, al: a, sigue } })}</p>`);
const conDuda = (y) => (y[1] ? `<span class="duda" title="La máquina no está segura">${esc(y[0])}</span>` : esc(y[0]));
export const vDichos = (v) => v.map((d) => `<div class="dicho-d"><p class="palabra-g">${esc(d.x)}</p><p>${esc(d.que)}.</p>${d.letra ? `<p class="nota">Al pie de la letra: ${esc(d.letra)}.</p>` : ''}${d.donde ? `<p class="nota">${ICO.lugar || ''} ${esc(d.donde)}</p>` : ''}</div>`).join('');
/** Lo que dijo la máquina de un trozo, con sus dichos y sus dudas. r: lo que devuelve traducirT. */
export const vDeMaquina = (r, a) => `<h3>De la máquina</h3><p class="repaso" lang="${a}">${r.map((y) => conDuda([y.x, y.q])).join(' ')}</p>${r.some((y) => y.q) ? '<p class="nota">Lo que va con puntos debajo puede estar mal.</p>' : ''}${r.some((y) => y.v.length) ? vDichos(r.flatMap((y) => y.v)) : ''}`;
export const vDePersona = (g) => (g ? `<h3>${L.par.quien ? `De ${esc(L.par.quien)}` : 'El original'}</h3><p class="repaso" lang="${L.par.l}">${g.b.map((y) => esc(y.x)).join('<br>')}</p><p class="nota">Es el párrafo entero: quien traduce mueve las palabras de sitio.</p>` : `<h3>${L.par?.quien ? `De ${esc(L.par.quien)}` : 'El original'}</h3><p>Este párrafo no está en la otra versión. A veces quien traducía saltaba o juntaba trozos.</p>`);
/** En la ficha del libro: pasarlo entero al español, cómo va y a dónde quedó. */
export function vObra(l) {
  if (!sePuedeT(l) || l.l === 'es' || l.de) return ''; const hecho = libroDe(idTraducido(l, 'es')); if (OBRA.id === l.id) return `<section id="obra"><h2>Pasándolo al español</h2><div id="baja-voces" style="--v:${OBRA.va}"><i></i><span role="status">${Math.round(OBRA.va * 100)} %</span></div><p class="nota">Deja la app abierta. Puedes leer otra cosa mientras tanto.</p><p class="acciones">${boton('obra-para', 'Parar')}</p></section>`;
  if (hecho) return `<section id="obra"><h2>En español, de la máquina</h2><p class="acciones"><a class="boton" href="#/libro/${hecho.id}">${ICO.lenguas}<span>Abrir la traducción</span></a></p></section>`;
  return `<section id="obra"><h2>¿Lo quieres en español?</h2><p>Este equipo lo pasa completo, ${tardaT(l.n) > 90000 ? `en unos ${duracion(tardaT(l.n))}` : 'en un momento'}, y lo deja en tu estante unido al original. Después el narrador también te lo puede leer.${suPareja(l.id) ? ' También existe la traducción de una persona, que suele ser mejor.' : ''}</p><p class="acciones">${boton('obra', 'Pasarlo al español', { ico: 'lenguas', d: { id: l.id } })}</p></section>`;
}
export const vGuardadosT = ({ l, mb }) => (l.length ? `<p>Ya traduce sin internet: ${esc(new Intl.ListFormat('es-CO').format([...new Set(l.flatMap((k) => k.split('-')))].map((k) => EN_LENGUA[k])))}. Ocupa ${num(mb)} MB.</p><p class="acciones">${boton('mt-borrar', 'Borrar esas lenguas', { clase: 'peligro' })}</p>` : '<p>Traduce libros enteros sin internet. Cada lengua se baja una sola vez, la primera vez que la uses.</p>') + '<p class="nota">Usa el motor libre <a href="https://github.com/browsermt/bergamot-translator" target="_blank" rel="noopener">Bergamot</a> y los modelos de Mozilla, con licencia MPL 2.0.</p>';
