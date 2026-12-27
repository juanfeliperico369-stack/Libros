// La biblioteca: clásicos sin derechos de autor, en listas, por país y por lengua. Un toque baja el libro y lo abre; después queda en el equipo.
import { $, $$, ES_ANDROID, UI, WEB, duracion, esc, huella, llano, nombreU } from './base.js';
import { CATALOGO } from './catalogo.js';
import { EN_LENGUA, LENGUAS, PAISES, REGIONES } from './paises.js';
import { casar, planos } from './parejas.js'; import { frases } from './preparar.js';
import { S, avanceDe, libroDe, ponerLibro } from './estado.js';
import { ICO } from './iconos.js';
import { librosDeS } from './hermana.js';
import { caratula, lamina, tintasDe } from './laminas.js';
import { ritmoDe } from './metricas.js';

export const ID_CLASICO = 'clasico-'; const clasico = (id) => CATALOGO.find((x) => x.id === id); const deEstante = (...e) => (x) => e.includes(x.e); const suyos = (...l) => (x) => l.includes(x.id);
// De quién es la traducción, aparte. En otra lengua de la app, la ficha entera se dice en ella.
for (const x of CATALOGO) { const m = x.au.match(/^(.*?)\. Traducci[óo]n (?:al ingl[ée]s )?de (.+)$/); x.tr = m && !/^\d/.test(m[2]) ? m[2] : ''; x.de = (m?.[1] || x.au).replace(/, en versos de .*$/, ''); if (UI !== 'es') { x.d = nombreU(x.d); x.de = nombreU(x.de); x.au = x.tr ? `${x.de}. Traducción: ${x.tr}` : m ? `${x.de}, ${m[2]}` : nombreU(x.au); } }
/** Las lenguas en que se ofrecen libros sin preguntar: la de la app y, si no es el español, también el inglés, que es la que más tiene. */
const MIAS = UI === 'es' ? ['es'] : UI === 'id' || UI === 'en' ? ['en'] : [UI, 'en']; const primero = (l) => (UI === 'es' ? l : [...l].sort((a, b) => (b.l === UI) - (a.l === UI)));
/** Las listas. m: los que entran cuando la app no está en español. Las dos primeras están escogidas a mano; un libro puede salir en varias. */
export const SALAS = [
  { k: 'nombrados', t: 'Los que todo el mundo nombra', d: 'Y por fin se pueden abrir', f: suyos('quijote', 'maria', 'odisea', 'hamlet', 'voragine', 'fierro', 'lazarillo', 'comedia', 'iliada', 'poe', 'shakes', 'fausto', 'obrasb', 'regenta'), m: ['quixote', 'alice', 'pride', 'frankenstein', 'sherlock', 'carol', 'hamleten', 'treasure', 'faustde', 'verwandlung', 'commedia', 'pinocchio', 'bovary', 'vuelta', 'lusiadas', 'candide', 'cubas', 'havelaar'] },
  { k: 'joyas', t: 'Joyas que casi nadie conoce', d: 'Raras, buenas y olvidadas', f: suyos('anacronopete', 'extranas', 'laucha', 'novtranvia', 'diestra', 'sobremesa', 'nuncaacabar', 'murcielagos', 'lirored', 'amistad', 'samper', 'sab', 'mendo', 'perez'), m: ['kwaidan', 'liaozhai', 'rubaiyat', 'zitkala', 'equiano', 'granja', 'billy', 'gitanjali', 'horla', 'immensee', 'visions', 'auca', 'johannes', 'iracema', 'promessi'] },
  { k: 'sentada', t: 'Para una sentada', d: 'Se acaban hoy mismo', f: (x) => x.n < 21000 && x.e !== 'poesia' && x.e !== 'teatro' },
  { k: 'colombia', t: 'Colombia', d: 'La selva, la hacienda y la sobremesa', f: deEstante('colombia') },
  { k: 'miedo', t: 'Miedo y misterio', d: 'Mejor con la luz prendida', f: (x) => x.e === 'miedo' || ['locura', 'desterrados', 'murcielagos'].includes(x.id) },
  { k: 'america', t: 'Nuestra América', d: 'De México a la Patagonia', f: (x) => x.e === 'america' || ['selva', 'tradiciones', 'azul', 'ranqueles', 'monja', 'sab', 'laucha'].includes(x.id) },
  { k: 'risa', t: 'Para reír', d: 'Pícaros, enredos y burlas finas', f: (x) => x.e === 'risa' || ['lazarillo', 'entremeses', 'diestra', 'quijote'].includes(x.id) },
  { k: 'cuentos', t: 'Cuentos sueltos', d: 'Uno antes de dormir', f: (x) => x.e === 'cuentos' || ['ejemplares', 'amorpb', 'lucanor', 'extranas', 'alhambra', 'poe'].includes(x.id) },
  { k: 'amor', t: 'De amor', d: 'Casi ninguno acaba bien', f: (x) => x.e === 'amor' || ['maria', 'pepita', 'marianela', 'cumanda', 'fortunata'].includes(x.id) },
  { k: 'aventura', t: 'Aventura', d: 'Barcos, guerras y viajes largos', f: (x) => x.e === 'aventura' || ['trafalgar', 'zarco', 'samper'].includes(x.id) },
  { k: 'chicos', t: 'Para los más chicos', d: 'Para leer en voz alta', f: (x) => x.e === 'chicos' || ['selva', 'edad'].includes(x.id) },
  { k: 'poesia', t: 'Poesía', d: 'De a un poema por noche', f: (x) => x.e === 'poesia' || ['fierro', 'fierro2', 'obrasb', 'eneida'].includes(x.id) },
  { k: 'teatro', t: 'Teatro', d: 'Ponlo a leer: cada quien con su voz', f: (x) => x.e === 'teatro' || ['mendo', 'trevelez'].includes(x.id) },
  { k: 'espana', t: 'España', d: 'Del pícaro a la niebla', f: deEstante('espana') },
  { k: 'ideas', t: 'Para pensar', d: 'Con lápiz a la mano', f: (x) => x.e === 'ideas' || ['ariel', 'larra', 'facundo', 'nolime'].includes(x.id) },
];
const SALAS_M = { dos: { t: 'En dos lenguas', d: 'El original y, debajo de cada párrafo, la traducción que hizo una persona', f: (x) => !!x.con } };
/** Una lista escogida, un país («pais-JP») o una lengua («en-fr»). Las escogidas traen lo que está en español. Pura. */
export function salaDe(k = '') {
  const s = SALAS.find((x) => x.k === k); if (s) return { ...s, f: (x) => MIAS.includes(x.l || 'es') && (s.f(x) || (UI !== 'es' && (!!s.m?.includes(x.id) || (!!x.con && !s.m && s.f(clasico(x.con)))))) }; if (SALAS_M[k]) return { k, ...SALAS_M[k] }; const [q, v] = k.split('-'); if (q === 'pais' && PAISES[v]) return { k, t: PAISES[v][0], d: '', dato: PAISES[v][2], f: (x) => x.p === v }; if (q === 'en' && EN_LENGUA[v]) return { k, t: `En ${EN_LENGUA[v]}`, d: v === 'es' ? '' : 'Como lo escribieron, o como lo leyó medio mundo', f: (x) => (x.l || 'es') === v }; return null;
}
export const deSala = (k) => { const s = salaDe(k); return s ? primero(CATALOGO.filter(s.f)) : []; };
/** Las listas que alcanzan a llenarse en la lengua de la app. */
const salasMias = () => (UI === 'es' ? SALAS : [...(CATALOGO.some((x) => x.l === UI) ? [salaDe(`en-${UI}`)] : []), ...SALAS.filter((s) => deSala(s.k).length > 2)]);
/** El mismo libro en la otra lengua, si está. Pura. */
export const parejaDe = (id) => { const x = clasico(id); return x?.con ? clasico(x.con) : CATALOGO.find((y) => y.con === id) || null; };
/** Lo que sigue según lo que la persona ya abrió: misma repisa, mismo autor, largo parecido. Cambia cada día. Pura. */
export function paraTi(libros, dia, cuantos = 10) {
  const lee = new Set([...MIAS, ...libros.map((l) => l.l)]); const suyo = libros.map((l) => ({ l, x: l.id.startsWith(ID_CLASICO) ? clasico(l.id.slice(ID_CLASICO.length)) : null })); const tiene = new Set(suyo.map((y) => y.x?.id)); const gusto = {}; const autor = {}; const lugar = {}; let peso = 0; let largo = 0;
  for (const { l, x } of suyo) { const p = l.fin ? 3 : 0.4 + 2 * avanceDe(l); peso += p; largo += p * Math.log(l.n + 1); if (l.lugar) lugar[l.lugar] = (lugar[l.lugar] || 0) + p; if (x) { gusto[x.e] = (gusto[x.e] || 0) + p; autor[x.au] = (autor[x.au] || 0) + p; } }
  return CATALOGO.filter((x) => !tiene.has(x.id) && lee.has(x.l || 'es') && !tiene.has(parejaDe(x.id)?.id)).map((x) => ({ x, v: (peso ? (3 * (gusto[x.e] || 0) + 2 * (autor[x.au] || 0) + (lugar[x.lu] || 0)) / peso - Math.abs(Math.log(x.n + 1) - largo / peso) * 0.35 : x.n < 60000 ? 1 : 0) + (UI !== 'es' && x.l === UI ? 0.8 : 0) + (huella(`${x.id}|${dia}`) % 1000) / 700 })).sort((a, b) => b.v - a.v).slice(0, cuantos).map((y) => y.x);
}
/** Título, autor, tema, país o lengua, sin tildes. Pura. */
export function hallarClasicos(q) { const p = llano(q).split(/\s+/).filter((w) => w.length > 1); if (!p.length) return []; const en = (x) => llano([x.ti, x.au, x.e, x.d, PAISES[x.p]?.[0], EN_LENGUA[x.l || 'es'], parejaDe(x.id)?.ti, ...SALAS.filter((s) => s.f(x)).map((s) => s.t)].join(' ')); return CATALOGO.map((x) => ({ x, t: en(x), a: llano(`${x.ti} ${x.au}`) })).filter((y) => p.every((w) => y.t.includes(w))).sort((a, b) => p.every((w) => b.a.includes(w)) - p.every((w) => a.a.includes(w))).map((y) => y.x); }
/** Qué leer al terminar un libro. */
export const siguienteDe = (l) => { const x = l.id.startsWith(ID_CLASICO) ? clasico(l.id.slice(ID_CLASICO.length)) : null; const pares = { fierro: 'fierro2' }; const y = pares[x?.id]; return y && !libroDe(ID_CLASICO + y) ? clasico(y) : paraTi([l, ...S.libros], l.fin || 1, 1)[0]; };

// ---- Una lista entera para leer sin internet ----
const BODEGA_L = 'infinite-tree-libros-1'; const donde = (id) => `${ES_ANDROID ? WEB : new URL('./', location.href.split('#')[0]).href}biblioteca/${id}.gz`; const PESO_P = 2.4;
export const GUARDA = { hay: new Set(), va: '', n: 0, de: 0 };
export async function mirarGuardados() { if (typeof caches === 'undefined' || window.LB_LIBROS) return; try { const c = await caches.open(BODEGA_L); for (const r of await c.keys()) GUARDA.hay.add(new URL(r.url).pathname.split('/').pop().replace('.gz', '')); } catch { /* este navegador no deja guardar */ } }
const enCasa = (x) => GUARDA.hay.has(x.id) || !!libroDe(ID_CLASICO + x.id);
/** Baja los que falten, de a uno. Si se llama otra vez mientras baja, para. */
export async function guardarSala(k, al) {
  if (GUARDA.va) { GUARDA.va = ''; return al(); } const l = deSala(k).filter((x) => !enCasa(x)); Object.assign(GUARDA, { va: k, n: 0, de: l.length }); al(); let mal = null; try { const c = await caches.open(BODEGA_L); for (const x of l) { const r = await fetch(donde(x.id)); if (!r.ok) throw new Error(r.status); if (GUARDA.va !== k) return undefined; await c.put(donde(x.id), r); GUARDA.hay.add(x.id); GUARDA.n++; al(); } } catch (e) { mal = e; } GUARDA.va = ''; al(); if (mal) throw new Error(mal.name === 'QuotaExceededError' ? 'No queda espacio en este equipo.' : 'Se cortó la conexión. Los que alcanzaron a bajar quedaron guardados.'); return undefined;
}
export async function soltarSala(k) { const c = await caches.open(BODEGA_L); for (const x of deSala(k)) { await c.delete(donde(x.id)); GUARDA.hay.delete(x.id); } }
export function vGuardar(k) {
  if (window.LB_LIBROS || typeof caches === 'undefined') return ''; const l = deSala(k); const faltan = l.filter((x) => !enCasa(x)); if (GUARDA.va === k) return `<p class="acciones" id="guardar"><button type="button" data-a="sala-guardar" data-v="${k}"><span role="status">Guardando ${Math.min(GUARDA.n + 1, GUARDA.de)} de ${GUARDA.de}. Parar</span></button></p>`;
  const mb = faltan.reduce((a, x) => a + x.n * PESO_P, 0) / 1e6; return faltan.length ? `<p class="acciones" id="guardar"><button type="button" data-a="sala-guardar" data-v="${k}">${ICO.libro}<span>${faltan.length > 1 ? `Guardar los ${faltan.length}` : 'Guardarlo'} para leer sin internet</span></button><small class="nota">${mb < 1 ? 'Menos de 1 MB' : `Unos ${Math.round(mb) || 1} MB`}</small></p>` : `<p class="acciones" id="guardar"><span class="nota">${l.length > 1 ? 'Todos están' : 'Ya está'} en este equipo.</span>${l.some((x) => GUARDA.hay.has(x.id)) ? `<button type="button" data-a="sala-soltar" data-v="${k}"><span>Liberar espacio</span></button>` : ''}</p>`;
}

// ---- Pantallas ----
const cuanto = (x) => duracion((x.n / ritmoDe(S.dias)) * 60000); const hoyB = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
/** Una carátula que se talla solo cuando está por verse: cien de una vez trabarían un celular modesto. */
export const ficha = (x) => { const l = libroDe(ID_CLASICO + x.id); const v = l ? Math.round(avanceDe(l) * 100) : 0; return `<button type="button" class="ficha-b" data-a="clasico" data-id="${x.id}" title="${esc(x.d)}"><span class="cu" data-cu="${x.id}"></span><b>${esc(x.ti)}</b><small>${esc(x.de)}</small>${(x.l || 'es') !== UI || x.con ? `<small>En ${EN_LENGUA[x.l || 'es']}${x.con ? ` y ${EN_LENGUA.es}` : ''}</small>` : ''}<small class="tiempo">${l?.fin ? 'Terminado' : v ? `Vas en ${v} %` : cuanto(x)}</small></button>`; };
export function tallar(n) { const x = clasico(n.dataset.cu); if (x && !n.firstChild) n.innerHTML = caratula({ id: ID_CLASICO + x.id, ti: x.ti, au: x.de, lugar: x.lu, noche: !!x.o }); }
let ojo = null; export function mirarFichas() { ojo?.disconnect(); ojo = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { ojo.unobserve(e.target); tallar(e.target); } }, { rootMargin: '260px 260px' }); $$('.cu:empty').forEach((n) => ojo.observe(n)); }
const filaSala = (t, d, l, k = '') => (l.length ? `<section class="sala"><header><div><h2>${t}</h2>${d ? `<p>${d}</p>` : ''}</div>${k ? `<a href="#/biblioteca/${k}" aria-label="Ver los ${l.length}: ${t}">Ver los ${l.length}</a>` : ''}</header><div class="riel">${l.map(ficha).join('')}</div></section>` : '');
/** El libro del día. Con «Otro» sale uno distinto. */
let vuelta = 0; export const otroDelDia = () => { vuelta++; }; const delDia = () => { const l = paraTi(S.libros, hoyB(), 24); return l[vuelta % l.length] || CATALOGO[0]; };
export const vHoy = () => { const x = delDia(); return `<section class="hoy" id="hoy"><div class="hoy-l" aria-hidden="true">${lamina(x.lu, `${ID_CLASICO}${x.id}|0`, { w: 160, h: 74, tintas: tintasDe(ID_CLASICO + x.id, x.lu), noche: !!x.o })}</div><div class="hoy-t"><p class="nota">Para hoy</p><h2>${esc(x.ti)}</h2><p class="autor">${esc(x.au)}, ${x.a}</p><p class="donde">${esc(x.d)}.</p><p class="nota">${cuanto(x)} de lectura</p><p class="acciones"><button type="button" class="fuerte-b" data-a="clasico" data-id="${x.id}">${ICO.libro}<span>Empezar a leer</span></button><button type="button" data-a="otro-dia"><span>Otro</span></button></p></div></section>`; };
const NOMBRE_S = { alegria: 'alegría', euforia: 'euforia', ternura: 'ternura', deseo: 'deseo', nostalgia: 'nostalgia', tristeza: 'tristeza', rabia: 'rabia', miedo: 'miedo', esperanza: 'esperanza', orgullo: 'orgullo', calma: 'calma', libertad: 'libertad' };
/** Desde Like Music: los libros que se sienten como la canción. El que tocaron va de primero. */
export function vAsi(s, id) { const l = librosDeS(s).map(([k]) => clasico(k)).filter(Boolean).sort((a, b) => (b.id === id) - (a.id === id)); return l.length ? `<h1>Libros que se sienten así</h1><p>Tienen ${NOMBRE_S[s]}, como la canción que venías oyendo. Toca uno y se abre.</p><div class="fichas">${l.map(ficha).join('')}</div><p><a href="#/biblioteca">Ver toda la biblioteca</a></p>` : ''; }
export const vSalas = (n) => salasMias().slice(0, n).map((s) => filaSala(s.t, s.d, deSala(s.k), s.k)).join('');
export const vParaTi = () => (S.libros.length ? filaSala('Para ti', 'Según lo que has abierto', paraTi(S.libros, hoyB())) : '');
/** El mundo: por lengua y por país. */
export function vMundo() {
  const cuenta = (f) => CATALOGO.filter(f).length; const en = (l) => cuenta((x) => (x.l || 'es') === l); const paises = Object.keys(PAISES).filter((p) => CATALOGO.some((x) => x.p === p));
  return `<section class="mundo" id="mundo"><header><p>Libros de ${paises.length} países, como se escribieron. ${cuenta((x) => x.con)} traen debajo su traducción, hecha hace un siglo o más por una persona.</p></header><h3>Por lengua</h3><p class="chapas"><a href="#/biblioteca/dos"><b>En dos lenguas</b><small>${cuenta((x) => x.con)}</small></a>${Object.entries(UI === 'es' ? LENGUAS : EN_LENGUA).filter(([l]) => en(l)).sort((a, b) => en(b[0]) - en(a[0])).map(([l, t]) => `<a href="#/biblioteca/en-${l}"><b>${t[0].toUpperCase()}${t.slice(1)}</b><small>${en(l)}</small></a>`).join('')}</p>${REGIONES.map((r) => `<h3>${r}</h3><p class="chapas">${paises.filter((p) => PAISES[p][1] === r).map((p) => `<a href="#/biblioteca/pais-${p}"><b>${PAISES[p][0]}</b><small>${cuenta((x) => x.p === p)}</small></a>`).join('')}</p>`).join('')}</section>`;
}
const vCreditos = `<section class="creditos"><h2>De dónde salen</h2><p>Los autores murieron hace más de ochenta años, y las traducciones también son antiguas: estos textos ya son de todos. Vienen de colecciones libres hechas por voluntarios. Los de <a href="https://es.wikisource.org" target="_blank" rel="noopener">Wikisource</a> se comparten con licencia CC BY-SA 4.0. Aquí se les quitó el papeleo de la imprenta y se ordenaron los capítulos; la ortografía es la de cada época.</p></section>`;
export function vBiblioteca(k, q = '', fuentes = '') {
  if (k === 'mundo') return `<p class="miga"><a href="#/biblioteca">${ICO.atras}<span>Biblioteca</span></a></p><h1>El mundo en su idioma</h1>${vMundo()}`; const s = salaDe(k); if (s) { const l = [...deSala(k)].sort((a, b) => (k === 'nombrados' || k === 'joyas' ? 0 : a.n - b.n)); return `<p class="miga"><a href="#/biblioteca">${ICO.atras}<span>Biblioteca</span></a></p><h1>${s.t}</h1>${s.d ? `<p class="autor">${s.d}</p>` : ''}${s.dato ? `<p class="dato"><b>Poco conocido</b> ${s.dato}</p>` : ''}${vGuardar(k)}<div class="fichas">${l.map(ficha).join('')}</div>`; }
  return `<h1>Biblioteca</h1><p class="autor">${CATALOGO.length} clásicos completos, en ${Object.keys(LENGUAS).length + 1} lenguas. Toca uno y empieza.</p><label class="busca">${ICO.buscar}<input type="search" id="q-bib" placeholder="Título, autor, tema o país" value="${esc(q)}" aria-label="Buscar en la biblioteca"></label><div id="bib">${vBibCuerpo(q)}</div>${fuentes}${vCreditos}`;
}
export const vBibCuerpo = (q) => { if (q.trim().length > 1) { const l = hallarClasicos(q); return l.length ? `<div class="fichas">${l.map(ficha).join('')}</div>` : '<p>No está aquí. Si tienes el archivo, ábrelo con «Agregar».</p>'; } return `<nav class="saltos" aria-label="Listas"><a href="#/biblioteca/mundo">Por país y lengua</a>${salasMias().map((s) => `<a href="#/biblioteca/${s.k}">${s.t}</a>`).join('')}</nav>${vHoy()}${vParaTi()}${filaSala(SALAS_M.dos.t, SALAS_M.dos.d, deSala('dos'), 'dos')}${vSalas()}`; };

// ---- Traer un libro ----
const abrirGz = async (b) => { const u = new Uint8Array(b); if (u[0] !== 0x1f || u[1] !== 0x8b) return new TextDecoder().decode(u); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); };
/** El texto de un clásico: { caps, notas, n, par }. guardar: que quede en el equipo aunque no esté en el estante. */
async function bajarTexto(id, guardar, fresco) {
  let b; const dentro = window.LB_LIBROS; if (dentro) { if (!dentro[id]) throw new Error(`Este es de los largos: ábrelo en ${WEB.replace('https://', '')}`); b = Uint8Array.from(atob(dentro[id]), (c) => c.charCodeAt(0)); return JSON.parse(await abrirGz(b)); }
  try { const c = GUARDA.hay.has(id) || guardar ? await caches.open(BODEGA_L).catch(() => null) : null; const ya = fresco ? null : await c?.match(donde(id)); const r = ya || await fetch(donde(id), fresco ? { cache: 'reload' } : undefined); if (!r.ok) throw new Error(r.status); if (c && !ya) { await c.put(donde(id), r.clone()).then(() => GUARDA.hay.add(id), () => {}); } b = await r.arrayBuffer(); } catch { throw new Error('No pude traerlo. La primera vez se necesita internet; después el libro queda aquí.'); }
  return JSON.parse(await abrirGz(b));
}
/** Baja un clásico y lo pone en el estante. Si ya estaba, lo devuelve como iba. */
export async function traerClasico(id) {
  const ya = libroDe(ID_CLASICO + id); const x = clasico(id); if (ya || !x) return { l: ya, x }; const d = await bajarTexto(id);
  const { l } = await ponerLibro({ id: ID_CLASICO + id, ti: x.ti, au: x.au, l: x.l || 'es', tipo: 'Clásico', lugar: x.lu, caps: d.caps, notas: d.notas, imagenes: {}, portada: null, n: d.n }); return { l, x, nuevo: 1 };
}
/** El mismo libro en la otra lengua, ya casado párrafo con párrafo: { fin, de, l: lengua, quien }. Si el libro del estante es de una versión anterior, lo pone al día sin perder el lugar ni las citas (caps trae el texto nuevo). */
export async function traerPareja(l, caps) {
  const id = l.id.startsWith(ID_CLASICO) ? l.id.slice(ID_CLASICO.length) : ''; const y = id && parejaDe(id); if (!y) return null; const x = clasico(id); const original = !!x.con; const traer = (f) => Promise.all([bajarTexto(y.id, 1, f), bajarTexto(id, 1, f)]); const une = (o, s, c) => { const { par } = original ? s : o; return par && casar(planos(c, original ? null : par.o, !original && par.f && frases), planos(o.caps, original ? par.o : null, original && par.f && frases), par.p, !original); };
  let [otro, suyo] = await traer(); let r = une(otro, suyo, caps); let nuevas = null; if (!r) { [otro, suyo] = await traer(1); r = une(otro, suyo, suyo.caps); if (!r) throw new Error('No pude juntar las dos versiones de este libro.'); await ponerLibro({ id: l.id, ti: l.ti, au: l.au, l: l.l, tipo: l.tipo, lugar: x.lu, caps: suyo.caps, notas: suyo.notas, imagenes: {}, portada: null, n: suyo.n }); nuevas = suyo.caps; }
  return { ...r, nuevas, l: y.l || 'es', quien: y.tr, ti: y.ti };
}
/** Dónde empieza de verdad un libro: después de créditos, dedicatorias y prólogos. Para los clásicos ya viene mirado. Pura. */
export function dondeEmpieza(l) {
  const x = l.id.startsWith(ID_CLASICO) ? clasico(l.id.slice(ID_CLASICO.length)) : null; if (x) return x.i || 0; if (l.propio || l.caps.length < 4) return 0;
  const antes = /^\W*(cubierta|portada|portadilla|cr[ée]ditos|copyright|derechos|[íi]ndice|contenido|tabla de|sinopsis|dedicatoria|dedication|title page|contents|cover|sobre (el|la) autora?|about|nota (del|de la|a la) (editor|edici[óo]n|traductora?)|ep[íi]grafe|agradecimientos|acknowledg)/i; let i = 0; while (i < Math.min(8, l.caps.length - 1) && (antes.test(l.caps[i].t) || l.caps[i].n < 25)) i++; return i < 8 ? i : 0;
}
