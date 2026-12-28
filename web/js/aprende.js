// Aprender a escribir: las figuras literarias y el oficio. Se aprende haciendo: ver una, reconocerla en lo que uno lee y probarla. Nada se califica.
import { $, esc, plural } from './base.js';
import { ICO } from './iconos.js';
import { libroDe } from './estado.js';
import { boton, recientes } from './vistas.js';
import { FAMILIAS_F, FIGURAS, OFICIO, hallaF, marcadaF } from './figuras.js';

let KA = {}; const AF = { i: Math.floor(Date.now() / 864e5), dio: '', l: null, busca: 0, de: '' }; const figF = (k) => FIGURAS.find((f) => f[0] === k);
/** La que toca adivinar, con dos vecinas de otra familia. */
function retoF() { const f = FIGURAS[(AF.i * 7) % FIGURAS.length]; const otras = FIGURAS.filter((x) => x !== f && x[1] !== f[1]); const a = otras[(AF.i * 5) % otras.length]; const b = otras.filter((x) => x !== a && x[1] !== a[1])[(AF.i * 11) % 7]; const l = [f, a, b]; const g = AF.i % 3; return { f, l: [...l.slice(g), ...l.slice(0, g)] }; }
function vRetoF() { const { f, l } = retoF(); const dio = AF.dio; return `<section class="reto-f" id="reto-f"><p class="nota">¿Qué figura es esta?</p><blockquote class="pide-g">${f[4]}</blockquote><div class="op-g">${l.map((x) => `<button type="button" data-a="f-dice" data-v="${x[0]}"${dio ? ' disabled' : ''} class="${dio && x === f ? 'bien-g' : dio === x[0] ? 'mal-g' : ''}">${dio && x === f ? ICO.listo : ''}<span>${x[2]}</span></button>`).join('')}</div>${dio ? `<p role="status"><b>${f[2]}.</b> ${f[3]}</p><p class="acciones">${boton('f-otra', 'Otra', { ico: 'sigue', clase: 'fuerte-b' })}</p>` : ''}</section>`; }
const vProbar = (k, v) => boton('f-prueba', 'Probarla en una nota', { clase: 'suave-b', ico: 'nota', d: { v: k, t: v } });
const vFiguraF = (f) => `<details class="figura-f" id="f-${f[0]}"><summary><b>${f[2]}</b><span>${f[3]}</span></summary><blockquote class="pide-g">${f[4]}</blockquote><p>${f[5]}</p><p class="raro-f"><small>Poco conocido</small>${f[6]}</p>${vProbar(f[0], 'f')}</details>`;
function vHalladasF() {
  if (AF.busca) return '<p class="espera" role="status">Leyendo tus libros</p>'; if (!AF.l) return `<p>Las figuras no viven en los manuales. Están en lo que ya leíste.</p><p class="acciones">${boton('f-busca', 'Buscarlas en mis libros', { ico: 'buscar' })}</p>`;
  return AF.l.length ? `<ul class="halladas-f">${AF.l.map((x) => { const l = libroDe(x.id); return `<li><small>${figF(x.k)[2]}</small><blockquote lang="${esc(l?.l || '')}">${marcadaF(x.f, x.d)}</blockquote><a href="#/leer/${x.id}/c${x.c}/b${x.b}">${esc(l?.ti || '')}</a></li>`; }).join('')}</ul><p class="acciones">${boton('f-busca', 'Otras', { ico: 'dado' })}</p><p class="nota">Las encuentro por la forma. Si una no te suena a figura, tienes razón: decide el oído.</p>` : '<p>Lee un poco más y las busco.</p>';
}
const vPestF = (en) => `<nav class="pest-t" aria-label="Aprender a escribir"><a href="#/taller/figuras"${en === 'figuras' ? ' aria-current="page"' : ''}>Figuras</a><a href="#/taller/oficio"${en === 'oficio' ? ' aria-current="page"' : ''}>Oficio</a><a href="#/taller/calcar">Calcar</a><a href="#/diccionario">Diccionario</a></nav>`;
const cabezaF = (en, t, d) => `<p class="miga"><a href="#/taller">${ICO.atras}<span>Taller</span></a></p><h1>${t}</h1><p class="autor">${d}</p>${vPestF(en)}`;
export const vFiguras = () => `${cabezaF('figuras', 'Figuras literarias', 'Son maneras de torcer una frase para que se quede. Ya usas la mitad sin saber cómo se llaman.')}${vRetoF()}<section id="hallo-f"><h2>En lo que lees</h2>${vHalladasF()}</section>${FAMILIAS_F.map(([k, n]) => `<section class="familia-f"><h2>${n}</h2>${FIGURAS.filter((f) => f[1] === k).map(vFiguraF).join('')}</section>`).join('')}`;
const POR_QUE_F = `<details class="masaj"><summary>De dónde sale esto</summary><p>Lo que casi todos saben: para escribir bien hay que leer mucho.</p><p>Lo poco conocido:</p><ul><li>Enseñar gramática suelta no mejora lo que la gente escribe. Juntar frases, mirar modelos y aprender una estrategia sí. Se midió en 123 estudios con adolescentes (<a href="https://www.adlit.org/topics/writing/summary-writing-next" target="_blank" rel="noopener">2007</a>).</li><li>Una palabra nueva se queda después de encontrarla varias veces, no de una (<a href="https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0261444822000507" target="_blank" rel="noopener">2023</a>). Por eso las tuyas vuelven con la frase donde estaban.</li></ul></details>`;
export const vOficio = () => `${cabezaF('oficio', 'El oficio de escribir', 'Doce cosas que se aprenden haciendo. Ninguna es ley: cuando sepas para qué sirve, rómpela.')}<ol class="oficio-f">${OFICIO.map(([k, t, d, a, z, p]) => `<li><h2>${t}</h2><p>${d}</p><div class="par-f"><blockquote><small>Antes</small>${a}</blockquote><blockquote><small>Después</small>${z}</blockquote></div><p><b>Prueba.</b> ${p}</p>${boton('f-prueba', 'Escribirlo', { ico: 'nota', d: { v: k, t: 'o' } })}</li>`).join('')}</ol>${POR_QUE_F}`;
const otraVezF = (id, h) => { const n = $(id); if (n) n.outerHTML = h; };
async function buscaF() {
  AF.busca = 1; const pinta = () => { const n = $('#hallo-f'); if (n) n.innerHTML = `<h2>En lo que lees</h2>${vHalladasF()}`; }; pinta(); const todas = []; const l = [...new Set([...recientes().filter((x) => x.pos || x.fin), ...recientes()])].slice(0, 4);
  for (const b of l) { const t = await KA.textoDe(b).catch(() => null); if (!t) continue; const hasta = b.fin ? 1e9 : b.pos?.c ?? 0; for (let c = 0; c < t.caps.length && c <= Math.max(hasta, 2); c++) { t.caps[c].b.forEach((p, i) => { if (p.k === 'p' && p.x) for (const [k, f, d] of hallaF(p.x, b.l || 'es')) todas.push({ k, f, d, id: b.id, c, b: i }); }); if (c % 6 === 5) await new Promise((ok) => setTimeout(ok)); } }
  const por = new Map(); for (const x of todas.sort(() => Math.random() - 0.5)) { const y = por.get(x.k) || []; if (y.length < 2 && !y.some((z) => z.id === x.id && todas.some((w) => w.k === x.k && w.id !== x.id))) y.push(x); por.set(x.k, y); } AF.l = [...por.values()].flat().sort((a, b) => a.k.localeCompare(b.k)).slice(0, 8); AF.busca = 0; pinta();
}
export const HACE_F = {
  'f-dice': (b) => { AF.dio = b.dataset.v; otraVezF('#reto-f', vRetoF()); $('#reto-f [data-a=f-otra]')?.focus(); }, 'f-otra': () => { AF.i++; AF.dio = ''; otraVezF('#reto-f', vRetoF()); $('#reto-f .op-g button')?.focus(); }, 'f-busca': buscaF,
  'f-prueba': (b) => { const f = b.dataset.t === 'f' ? figF(b.dataset.v) : null; const o = OFICIO.find((x) => x[0] === b.dataset.v); KA.nota(`${f ? `${f[2]}. ${f[5]}` : o[5]}\n\n`); },
};
/** Cuántas figuras hay, para la puerta del taller. */
export const vPuertaF = () => `<a class="otra-t" href="#/taller/figuras"><b>Aprender a escribir</b><span>${plural(FIGURAS.length, 'figura literaria', 'figuras literarias')}, el oficio en doce pasos y un diccionario</span></a>`;
/** k: textoDe y nota(texto), que abre una nota nueva. */
export const iniciarAprende = (k) => { KA = k; };
