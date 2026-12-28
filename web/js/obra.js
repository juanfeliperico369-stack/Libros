// Un trabajo del taller: la pregunta, las fichas de la mesa y el texto. Aquí todo es puro; lo que señala nunca cambia nada solo.
// Obra: { id, q: pregunta, ti, au, ge: género, lg, es: estilo de cita, f: fichas, p: partes, una: en una frase, nom: nombres tapados, dat, no: pasos saltados, d: cómo es la hoja (formato.js), ma: nota para la próxima vez, me: palabras que quiere hoy, ok: avisos vistos, t, entro }
// Ficha: { id, k: idea | cita | duda | hecho | fuente, x, m: [x, y], u: [[id, 1 apoya | 0 contradice]], de: id de su fuente, pp, lo: { l, c, b, o, x }, fu: datos de la fuente, ve: [{ x, de, v }], ya }
// Lo de escribir historias (h: decisiones, e: personajes) está en elenco.js. En una obra de ese tipo, q es la chispa.
// Parte: { id, t, g: pregunta que la guía, f: en una frase, ps: [{ id, x, s: [ids que lo sostienen], h: [[cuándo, cómo estaba]], i: ficha de donde salió, r: marcas, e: cómo es el bloque (formato.js) }] }
import { huella, llano, palabras } from './base.js';
import { frases } from './preparar.js';
import { leerRef, faltaR, personasR } from './referencias.js';
import { elencoLimpio, guiasArco, historiaLimpia } from './elenco.js';
import { ARCOS, piezaF } from './fabrica.js';
import { bloqueLimpio, correF, cortaF, hojaLimpia, marcasLimpias } from './formato.js';
import { esLimpio, reglasLimpias } from './normas.js';

export const GENEROS = {
  ensayo: ['Ensayo', [1, 2], [['La pregunta', '¿Qué quieres entender y por qué importa?'], ['Lo que encontré', '¿Qué dicen tus fuentes y qué ves tú en ellas?'], ['Lo que me contradice', '¿Qué diría alguien que no está de acuerdo?'], ['A dónde llego', '¿Qué piensas ahora que no pensabas al empezar?']]],
  articulo: ['Artículo de investigación', [2, 3], [['Introducción', '¿Qué se sabe y qué falta por saber?'], ['Método', '¿Qué hiciste, para que otra persona pueda repetirlo?'], ['Resultados', '¿Qué encontraste, sin opinar todavía?'], ['Discusión', '¿Qué quiere decir y dónde puede fallar?'], ['Conclusiones', '¿Qué queda claro y qué no?']]],
  tesis: ['Tesis o trabajo de grado', [5, 6], [['Introducción', '¿De qué trata y por qué vale la pena?'], ['El problema', '¿Cuál es la pregunta, en una sola frase?'], ['Antecedentes', '¿Quién lo estudió antes y qué dejó sin responder?'], ['Marco teórico', '¿Con qué ideas lo vas a mirar?'], ['Método', '¿Qué hiciste, para que otra persona pueda repetirlo?'], ['Resultados', '¿Qué encontraste, sin opinar todavía?'], ['Discusión', '¿Qué quiere decir y dónde puede fallar?'], ['Conclusiones', '¿Qué queda claro y qué no?']]],
  monografia: ['Monografía', [1, 2], [['Introducción', '¿De qué trata y hasta dónde llega?'], ['Lo que se sabe', '¿Qué dicen las fuentes, puesto en orden?'], ['Lo que se discute', '¿En qué no se ponen de acuerdo?'], ['Conclusiones', '¿Qué queda claro y qué no?']]],
  cronica: ['Crónica de archivo', [1, 1], [['Una escena', '¿Qué se veía ese día, según los papeles?'], ['Lo que dicen los papeles', '¿Qué cuentan y quién los escribió?'], ['Lo que callan', '¿Quién no aparece y por qué?'], ['Lo que quedó', '¿Qué rastro hay hoy?']]],
  oral: ['Historia oral', [1, 2], [['Quién cuenta', '¿Quién habla y desde dónde lo vivió?'], ['Cómo lo recuerda', '¿Qué pasó, con sus palabras?'], ['Cómo lo recuerdan otros', '¿En qué coinciden y en qué no?'], ['Lo que dicen los papeles', '¿Qué confirma o corrige un documento?'], ['Por qué importa', '¿Qué se perdería si nadie lo contara?']]],
  noticia: ['Noticia', [0, 3], [['Lo que pasó', '¿Qué pasó, a quién, cuándo y dónde?'], ['Cómo se sabe', '¿Quién lo dice, y cómo lo sabe?'], ['La otra parte', '¿Qué responde la otra persona o institución?'], ['Lo que falta por saber', '¿Qué no se ha podido confirmar?']]],
  reportaje: ['Reportaje', [2, 3], [['Una historia', '¿Qué persona muestra el problema mejor que una cifra?'], ['El tamaño del problema', '¿Cuántas personas, desde cuándo y según quién?'], ['Por qué pasa', '¿Quién decide, quién gana y quién pierde?'], ['Qué dice cada parte', '¿A quién le falta responder?'], ['Qué se puede hacer', '¿Dónde ya lo intentaron, y cómo les fue?']]],
  cronicav: ['Crónica', [1, 2], [['La escena', '¿Qué viste, qué oíste y a qué olía?'], ['La gente', '¿Quién habla, y cómo habla?'], ['Lo que hay detrás', '¿Qué cosa grande se ve en esto pequeño?'], ['El regreso', '¿Qué había cambiado cuando te fuiste?']]],
  perfil: ['Perfil de una persona', [1, 3], [['Haciendo algo', '¿Qué hace cuando cree que nadie mira?'], ['De dónde viene', '¿Qué momento explica a esta persona?'], ['Según otra gente', '¿Qué dicen quienes la quieren, y quienes no?'], ['Lo que no encaja', '¿Qué contradicción tiene?'], ['Hoy', '¿Qué está a punto de decidir?']]],
  entrevista: ['Entrevista', [1, 2], [['Quién es', '¿Por qué hay que oír a esta persona ahora?'], ['La conversación', '¿Qué preguntaste que no se respondiera con sí o no?'], ['Lo que costó decir', '¿Dónde se quedó en silencio?'], ['El cierre', '¿Con qué frase te fuiste pensando?']]],
  resena: ['Crítica o reseña', [2, 3], [['De qué va', '¿Qué es, sin contar el final?'], ['Una escena', '¿Qué momento muestra cómo es toda la obra?'], ['Qué intenta', '¿Qué quiere lograr, y con quién conversa?'], ['Si lo logra', '¿Por qué sí o por qué no? ¿Dónde se ve?']]],
  columna: ['Columna de opinión', [1, 2], [['Lo que pasó', '¿Qué hecho te puso a pensar?'], ['Lo que pienso', '¿Cuál es tu idea, en una frase?'], ['Lo que me dirían', '¿Cuál es el mejor argumento en contra?'], ['Con qué me quedo', '¿Qué le dejas a quien lee?']]],
  cuento: ['Cuento', [0, 1], [['', '¿Cómo era un día cualquiera, antes de que todo cambiara?'], ['', '¿Qué pasa que ya no se puede deshacer?'], ['', '¿Qué intenta, y por qué le sale mal?'], ['', '¿Qué es distinto ahora, aunque sea pequeño?']], 'prosa'],
  novela: ['Novela', [0, 1], [['Capítulo 1', '¿Qué quiere, y qué se le atraviesa?'], ['Capítulo 2', '¿Qué decide que ya no tiene vuelta atrás?'], ['Capítulo 3', '¿Quién llega a complicarlo todo?']], 'prosa'],
  micro: ['Microcuento', [0, 0], [['', '¿Qué dejas por fuera para que quien lee lo adivine?']], 'prosa'],
  cartas: ['Cartas o diario', [0, 1], [['Primera carta', '¿A quién le escribe, y qué no se atreve a contarle?'], ['La respuesta', '¿Qué entendió mal la otra persona?'], ['La última', '¿Qué dice ahora que no podía decir al principio?']], 'prosa'],
  memorias: ['Memorias', [0, 1], [['Una imagen', '¿Qué recuerdas primero, aunque parezca poca cosa?'], ['Lo que no sabías', '¿Qué entendiste mucho después?'], ['Otra versión', '¿Quién lo recuerda distinto?']], 'prosa'],
  monologo: ['Monólogo', [0, 1], [['', '¿A quién le habla, y por qué justo ahora?'], ['', '¿Qué se le escapa sin querer?']], 'dialogo'],
  sonora: ['Radio o pódcast', [0, 1], [['Entrada', '¿Qué se oye antes de la primera palabra?'], ['La historia', '¿Qué voces la cuentan? ¿Qué suena detrás?'], ['Cierre', '¿Con qué sonido se queda quien escucha?']], 'dialogo'],
  teatro: ['Obra de teatro', [0, 1], [['Escena 1', '¿Quién está en el escenario, y qué quiere de la otra persona?'], ['Escena 2', '¿Qué se dice que no se debía decir?'], ['Escena 3', '¿Quién se va, y qué deja?']], 'dialogo'],
  guion: ['Guion de cine o serie', [0, 1], [['Escena 1', '¿Qué se ve primero, antes de que alguien hable?'], ['Escena 2', '¿Qué hace que no se atreve a decir?'], ['Escena 3', '¿Con qué imagen te vas?']], 'dialogo'],
  historieta: ['Cómic o manga', [0, 1], [['Página 1', '¿Qué se ve en el cuadro más grande?'], ['Página 2', '¿Qué pasa entre un cuadro y el otro, sin que lo dibujes?'], ['Página 3', '¿Qué descubre quien lee al pasar la hoja?']], 'dialogo'],
  videojuego: ['Historia para videojuego', [0, 1], [['Lo que se hace', '¿Cuál es el verbo? ¿Qué se hace todo el tiempo?'], ['El primer minuto', '¿Qué se aprende jugando, sin que nadie lo explique?'], ['La decisión', '¿Qué cuesta cada camino?'], ['Lo que recuerda el mundo', '¿Qué cambia por lo que hizo quien juega?'], ['Perder', '¿Qué cuenta el juego cuando se pierde?']], 'prosa'],
  documento: ['Documento', [0, 0], [['', '']], 'libre'],
  poema: ['Poema', [0, 0], [['', '¿Qué imagen no te puedes sacar de la cabeza?']], 'verso'],
  cancion: ['Canción', [0, 1], [['Estrofa', '¿Qué pasó? Cuéntalo con cosas que se puedan ver.'], ['Coro', '¿Qué frase cantaría la gente sin saberse el resto?'], ['Estrofa', '¿Qué cambió desde la primera?'], ['Coro', '¿El mismo coro, o cambia una palabra?'], ['Puente', '¿Qué no te has atrevido a decir?'], ['Coro', '¿Suena distinto ahora que se sabe más?']], 'verso'],
};
/** Los formatos por familia, para escogerlos sin leer una lista larga. */
export const FAMILIAS = [['Narrar', ['cuento', 'micro', 'novela', 'cartas', 'memorias']], ['Escena y pantalla', ['teatro', 'monologo', 'guion', 'historieta', 'videojuego', 'sonora']], ['Verso', ['poema', 'cancion']], ['Periodismo', ['noticia', 'reportaje', 'cronicav', 'perfil', 'entrevista']], ['Crítica y opinión', ['resena', 'columna', 'ensayo']], ['Documentos', ['documento']], ['Estudio', ['articulo', 'monografia', 'tesis', 'cronica', 'oral']]];
/** Cómo se escribe: prosa, dialogo, verso o libre. Vacío si es una investigación. */
export const modoO = (o) => (GENEROS[o.ge] || GENEROS.ensayo)[3] || '';
let cuentaId = 0; export const idT = (k = 'f') => `${k}${Date.now().toString(36)}${(cuentaId++ % 1296).toString(36).padStart(2, '0')}${Math.random().toString(36).slice(2, 5)}`;
export const armazon = (ge) => (GENEROS[ge] || GENEROS.ensayo)[2].map(([t, g]) => ({ id: idT('p'), t, g, f: '', ps: [] }));
export const nuevaObra = (q = '', ge = 'ensayo', lg = 'es', au = '') => ({ id: idT('o'), q: q.trim(), ti: '', au, ge, lg, es: 'apa', f: [], p: armazon(ge), h: historiaLimpia(), e: [], una: '', nom: [], dat: true, no: [], ok: [], ma: '', me: 0, t: Date.now(), entro: Date.now() });
export const tituloO = (o) => o.ti || o.q || 'Sin título';
/** Lo que no lleva personajes ni forma de historia. */
export const sinGente = (o) => ['verso', 'libre'].includes(modoO(o));
/** Las preguntas de las partes vacías siguen la forma escogida. Si no hay nada escrito ni nombrado, también cambia cuántas partes hay. */
export function guiarO(o) { const n = piezaF(ARCOS, o.h.ar)?.[2].length; if (!n || sinGente(o)) return; if (!parrafosO(o).some((p) => p.x.trim()) && o.ge === 'cuento' && o.p.every((a) => !a.t)) o.p = Array.from({ length: n }, () => ({ id: idT('p'), t: '', g: '', f: '', ps: [] })); const g = guiasArco(o.h, o.p.length); o.p.forEach((a, i) => { a.g = g[i]; }); }
export const fichaT = (o, id) => o.f.find((x) => x.id === id);
/** Cambia el texto de un párrafo y corre su formato con él. */
export function ponX(p, x) { const antes = p.x; p.x = x; if (p.r) { p.r = correF(p.r, antes, x); if (!p.r.length) delete p.r; } }
export const parrafosO = (o) => o.p.flatMap((a) => a.ps); export const parrafoT = (o, id) => parrafosO(o).find((x) => x.id === id);
export const deTipo = (o, k) => o.f.filter((x) => x.k === k);
/** La fuente de una ficha: ella misma o la suya. */
export const fuenteT = (o, id) => { const f = fichaT(o, id); return f?.k === 'fuente' ? f : f?.de ? fichaT(o, f.de) : null; };
const seParece = (a, b) => { const l = (x) => llano(x).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); return !!a.t && l(a.t) === l(b.t || '') && (!a.y || !b.y || a.y === b.y); }; const doiR = (u) => String(u || '').toLowerCase().match(/10\.\d{4,}\/\S+/)?.[0];
/** Suma una fuente, o devuelve la que ya estaba. */
export function ponerFuente(o, fu, mas = {}) { const d = doiR(fu.u); const ya = deTipo(o, 'fuente').find((x) => (d && doiR(x.fu.u) === d) || (mas.l && x.l === mas.l) || seParece(x.fu, fu)); if (ya) return ya; const f = { id: idT(), k: 'fuente', x: '', fu, ...mas }; o.f.push(f); return f; }
/** Un lugar libre en la mesa, cerca de donde ya se trabaja. */
export function lugarLibre(o, col = 4) { const l = o.f.filter((x) => x.m); for (let i = 0; i < 400; i++) { const x = ((i % col) - col / 2) * 230 + 15; const y = 150 + Math.floor(i / col) * 205; if (!l.some((f) => Math.abs(f.m[0] - x) < 215 && Math.abs(f.m[1] - y) < 190)) return [x, y]; } return [15, 150]; }
export function ponerFicha(o, k, x, mas = {}) { const f = { id: idT(), k, x: x.trim(), m: lugarLibre(o), u: [], ...mas }; o.f.push(f); return f; }
export function unirT(o, a, b, si = 1) { if (a === b) return false; const x = fichaT(o, a); const y = fichaT(o, b); if (!x || !y) return false; x.u ||= []; y.u ||= []; const ya = x.u.find(([i]) => i === b) || y.u.find(([i]) => i === a); if (ya) { if (ya[1] === si) return false; ya[1] = si; return true; } x.u.push([b, si]); return true; }
export function soltarT(o, a, b) { for (const [p, q] of [[a, b], [b, a]]) { const x = fichaT(o, p); if (x?.u) x.u = x.u.filter(([i]) => i !== q); } }
/** Con quién está unida una ficha, en los dos sentidos: [ficha, apoya o no]. */
export const unidasT = (o, id) => [...(fichaT(o, id)?.u || []).map(([i, s]) => [fichaT(o, i), s]), ...o.f.filter((x) => x.id !== id).flatMap((x) => (x.u || []).filter(([i]) => i === id).map(([, s]) => [x, s]))].filter(([x]) => x);
/** Quita una ficha y todo lo que apuntaba a ella. */
export function sacarFicha(o, id) { o.f = o.f.filter((x) => x.id !== id); for (const x of o.f) { if (x.u) x.u = x.u.filter(([i]) => i !== id); if (x.de === id) x.de = ''; for (const v of x.ve || []) if (v.de === id) v.de = ''; } for (const p of parrafosO(o)) { p.s = p.s.filter((i) => i !== id); if (p.i === id) p.i = ''; } }
/** La mesa en orden: cada idea en su columna, con sus pruebas debajo; lo suelto, al final. Mueve las fichas. */
export function acomodar(o, max = 4) {
  const ideas = o.f.filter((x) => ['idea', 'hecho'].includes(x.k)); const puesta = new Set(); const an = 230; const col = Math.max(1, Math.min(max, ideas.length || 1)); const alto = Array(col).fill(150); const deCol = (i) => Math.round((i - col / 2) * an + 15);
  ideas.forEach((f) => { const i = alto.indexOf(Math.min(...alto)); const cae = unidasT(o, f.id).map(([x]) => x).filter((x) => ['cita', 'duda'].includes(x.k) && !puesta.has(x.id)); for (const x of [f, ...cae]) { if (puesta.has(x.id)) continue; puesta.add(x.id); x.m = [deCol(i), alto[i]]; alto[i] += 205; } alto[i] += 40; });
  const y = ideas.length ? Math.max(...alto) + 20 : 150; o.f.filter((x) => x.m && !puesta.has(x.id)).forEach((x, i) => { x.m = [((i % max) - max / 2) * an + 15, y + Math.floor(i / max) * 205]; }); return o;
}

// ---- Traer un trabajo que ya existe ----
const BIBLIO = /^(\d+[.)]?\s*)?(bibliograf[íi]a|referencias?( bibliogr[áa]ficas)?|obras citadas|fuentes( consultadas)?|references|bibliography|works cited|refer[êe]ncias( bibliogr[áa]ficas)?|bibliographie|r[ée]f[ée]rences|riferimenti|literatur(verzeichnis|lijst)?|bronnen|refer[èe]ncies|daftar pustaka)\b/i;
const EN_TEXTO = /\(([^()]{0,160}?\b(?:1[4-9]|20)\d\d[a-z]?[^()]{0,80})\)|\[(\d{1,3}(?:\s?[,–-]\s?\d{1,3})*)\]/g;
const abre = (s) => { const r = new Set(); for (const p of s.split(',')) { const [a, b] = p.split(/[–-]/).map(Number); for (let i = a; i <= Math.min(b || a, a + 40); i++) r.add(i); } return [...r]; };
/** Vuelve obra un documento abierto: títulos, párrafos con su formato, bibliografía, y quién sostiene a quién según lo que cita. Sin conBib, la bibliografía se queda en el texto. */
export function desarmar(d, conBib = true) {
  const o = nuevaObra('', 'ensayo', d.l || 'es', d.au || ''); o.ti = d.ti || ''; o.p = []; let parte = null; let bib = false; const nueva = (t) => { parte = { id: idT('p'), t, g: '', f: '', ps: [] }; o.p.push(parte); }; const n = []; let cierre = false;
  for (const c of d.caps) for (const [i, b] of [...(c.t ? [{ k: 'h', x: c.t }] : []), ...c.b].entries()) {
    const x = (b.x || '').trim(); const cosa = ['img', 'tab', 'corte', 'linea'].includes(b.e?.k); if (!x && !cosa) continue; if (b.k === 'h') { if (i && llano(x) === llano(c.t || '')) continue; if (conBib && BIBLIO.test(x)) { bib = true; continue; } if (bib) { bib = false; cierre = true; } nueva(x.slice(0, 200)); continue; } if (conBib && !cosa && !bib && !cierre && x.length < 60 && BIBLIO.test(x)) { bib = true; continue; }
    if (bib) { for (const l of x.split('\n')) { const fu = leerRef(l); if (fu) { const f = { id: idT(), k: 'fuente', x: '', fu }; o.f.push(f); n.push(f); } } continue; } if (!parte) nueva(''); const m = b.x.length - b.x.trimStart().length; const y = cosa ? b.x : x.slice(0, 20000); const fo = formatoLimpio({ x: y, r: cosa ? [] : cortaF(b.r, m, m + y.length), e: b.e }); if (y || fo.e) parte.ps.push({ id: idT('t'), x: y, s: [], h: [], ...fo });
  }
  for (const p of parrafosO(o)) for (const m of p.x.matchAll(EN_TEXTO)) { if (m[2]) { for (const k of abre(m[2])) if (n[k - 1] && !p.s.includes(n[k - 1].id)) p.s.push(n[k - 1].id); } else { const antes = llano(`${p.x.slice(Math.max(0, m.index - 60), m.index)} ${m[1]}`); for (const f of n) { const ap = llano(personasR(f.fu.a)[0]?.ap || ''); if (ap.length > 2 && f.fu.y && m[1].includes(f.fu.y) && antes.includes(ap) && !p.s.includes(f.id)) p.s.push(f.id); } } }
  o.p = o.p.filter((a) => a.ps.length || a.t); if (!o.p.length) o.p = armazon('ensayo'); if (d.d) o.d = hojaLimpia(d.d); if (d.memo) { Object.assign(o, esLimpio(d.memo)); if (d.memo.re) o.re = reglasLimpias(d.memo.re); } return o;
}

// ---- De la mesa al texto ----
/** Pone en el texto las ideas que faltan, en el orden de la mesa, con las citas que las apoyan; las que las contradicen van a su propia parte. No agrega una palabra que no sea de la persona o de sus fuentes. Devuelve cuántas entraron. */
export function montar(o, nombres = []) {
  const ya = new Set(parrafosO(o).map((p) => p.i).filter(Boolean)); const l = o.f.filter((x) => ['idea', 'hecho'].includes(x.k) && !ya.has(x.id)).sort((a, b) => Math.round((a.m?.[1] || 0) / 120) - Math.round((b.m?.[1] || 0) / 120) || (a.m?.[0] || 0) - (b.m?.[0] || 0)); if (!l.length) return 0;
  if (!o.p.length) o.p = armazon(o.ge); const [aqui, contra] = (GENEROS[o.ge] || GENEROS.ensayo)[1].map((i) => o.p[Math.min(i, o.p.length - 1)]); const parte = aqui; if (o.q && !parrafosO(o).length && parte !== o.p[0]) o.p[0].ps.push({ id: idT('t'), x: o.q, s: [], h: [] });
  for (const f of l) { const todas = unidasT(o, f.id).filter(([x]) => x.k === 'cita'); const u = todas.filter(([, s]) => s || contra === aqui); const x = [/[.!?…:]$/.test(f.x) ? f.x : `${f.x}.`, ...(f.ve || []).map((v) => `${nombres[v.v] ? `${nombres[v.v]}: ` : ''}${/[.!?…]$/.test(v.x) ? v.x : `${v.x}.`}`), ...u.map(([c]) => `«${c.x}».`)].join(' '); parte.ps.push({ id: idT('t'), x, s: [...new Set([...u.map(([c]) => c.id), ...(f.ve || []).map((v) => v.de).filter(Boolean)])], h: [], i: f.id }); for (const [c] of todas) if (!u.some(([y]) => y === c) && !contra.ps.some((p) => p.s.includes(c.id))) contra.ps.push({ id: idT('t'), x: `«${c.x}».`, s: [c.id], h: [] }); } return l.length;
}
/** Cambia un párrafo y guarda cómo estaba. */
export function cambiarP(p, antes, ahora = Date.now()) { if (!antes.trim() || antes === p.x) return; const u = p.h.at(-1); if (u?.[1] === antes) return; p.h.push([ahora, antes]); if (p.h.length > 25) p.h.splice(0, p.h.length - 25); }
/** Un renglón en blanco parte el párrafo en dos: el sustento se queda con quien tenga la cita. Devuelve los nuevos. */
export function partirP(o, id) { const q0 = parrafoT(o, id); if (q0?.e?.tb) return []; const a = o.p.find((x) => x.ps.some((p) => p.id === id)); if (!a) return []; const i = a.ps.findIndex((p) => p.id === id); const p = a.ps[i]; const l = p.x.split(/\n\s*\n/).map((x) => x.trim()); if (l.length < 2) return []; const r0 = p.r; const x0 = p.x; [p.x] = l; if (r0) { p.r = correF(r0, x0, p.x); if (!p.r.length) delete p.r; } const nuevos = l.slice(1).map((x) => { const s = p.s.filter((k) => { const c = fichaT(o, k); return c?.k === 'cita' && x.includes(c.x.slice(0, 40)); }); p.s = p.s.filter((k) => !s.includes(k)); return { id: idT('t'), x, s, h: [] }; }); a.ps.splice(i + 1, 0, ...nuevos); return nuevos; }

// ---- Las señales ----
const DATO = /\d+(?:[.,]\d+)?\s?(?:%|por ciento|percent|por cento|pour cent|per cento|prozent|procent|per cent|persen)|\b(?:estudios?|investigaciones|demuestran?|comprobad[oa]|est[áa] probado|la mayor[íi]a|studies|research shows|proven|most people|estudos|comprovad[oa]|a maioria|[ée]tudes|prouv[ée]e?s?|la plupart|studi|dimostrat[oa]|la maggior parte|studien|bewiesen|die meisten|onderzoek|bewezen|de meeste|estudis|demostrat|la majoria|penelitian|terbukti|sebagian besar)\b/i;
const CAUTELA = /\b(?:puede[n]?|podr[íi]an?|quiz[áa]s?|tal vez|parecen?|sugieren?|posiblemente|probablemente|no se sabe|may|might|could|perhaps|suggests?|likely|possibly|unknown|pode[m]?|talvez|sugere[m]?|provavelmente|peuvent|peut|pourrait|peut-[êe]tre|sugg[èe]re|probablement|inconnu|pu[òo]|possono|potrebbe|forse|suggerisce|probabilmente|kann|k[öo]nnte|vielleicht|vermutlich|wahrscheinlich|unbekannt|kan|zou|misschien|waarschijnlijk|onbekend|pot|poden|potser|suggereix|probablement|mungkin|barangkali|bisa jadi)\b/i;
const raso = (s) => llano(s).replace(/[«»“”„"'‘’]/g, '').replace(/\s+/g, ' ').trim(); const citadoEn = (x) => [...x.matchAll(/«([^»]{20,})»|“([^”]{20,})”|„([^“]{20,})“|"([^"]{20,})"/g)].map((m) => m[1] || m[2] || m[3] || m[4]);
/** ¿Lo que va entre comillas es lo que dice la fuente? 1: igual. 0: se parece, pero cambió. -1: no es esa. */
export function fielA(dicho, original) { const a = raso(original); const l = raso(dicho).split(/\s*(?:\[?…\]?|\[?\.\.\.\]?|\(\.\.\.\))\s*/).map((x) => x.replace(/\s*\[[^\]]*\]\s*/g, ' ').replace(/[.,;:]+$/, '').trim()).filter(Boolean); if (l.every((x) => a.includes(x))) return 1; const p = raso(dicho).match(/[\p{L}\p{N}]{4,}/gu) || []; const q = new Set(a.match(/[\p{L}\p{N}]{4,}/gu) || []); return p.length > 3 && p.filter((x) => q.has(x)).length / p.length > 0.6 ? 0 : -1; }
const yaCita = (x) => new RegExp(EN_TEXTO.source).test(x);
/** Lo que conviene mirar: { r: regla, p: párrafo o f: ficha, x: un trozo }. Lo que la persona dio por bueno no vuelve. */
export function revisarO(o) {
  const r = []; const crea = modoO(o); const pone = (y) => { if (crea && y.r !== 'repetido') return; const k = `${y.r}|${y.p || y.f || ''}`; if (!o.ok.includes(k)) r.push({ ...y, k }); }; const usadas = new Set(); const vistos = new Map(); const citas = deTipo(o, 'cita');
  for (const p of parrafosO(o)) {
    for (const s of p.s) { const f = fuenteT(o, s); if (f) usadas.add(f.id); }
    for (const q of citadoEn(p.x)) { const m = citas.map((c) => [fielA(q, c.lo?.x || c.x), c]).sort((a, b) => b[0] - a[0])[0]; if (m?.[0] === 0) pone({ r: 'cambiada', p: p.id, f: m[1].id, x: q }); }
    if (!p.s.length && !yaCita(p.x)) { const f = frases(p.x).map(([a, z]) => p.x.slice(a, z)).find((x) => DATO.test(x)); if (f) pone({ r: 'sinprueba', p: p.id, x: f }); }
    const larga = frases(p.x).map(([a, z]) => p.x.slice(a, z)).find((x) => palabras(x) > 45); if (larga) pone({ r: 'larga', p: p.id, x: larga });
    if (crea === 'verso') continue; const w = raso(p.x).split(' '); let rep = ''; for (let i = 0; i + 12 <= w.length; i += 1) { const k = huella(w.slice(i, i + 12).join(' ')); if (vistos.has(k) && vistos.get(k) !== p.id && !rep) rep = w.slice(i, i + 12).join(' '); if (!vistos.has(k)) vistos.set(k, p.id); } if (rep) pone({ r: 'repetido', p: p.id, x: rep });
  }
  for (const f of deTipo(o, 'fuente')) { if (faltaR(f.fu).length) pone({ r: 'sindatos', f: f.id, x: f.fu.t || f.fu.o || '' }); else if (parrafosO(o).length > 2 && !usadas.has(f.id)) pone({ r: 'sinusar', f: f.id, x: f.fu.t }); }
  for (const f of o.f) if (f.k === 'idea') { const u = unidasT(o, f.id); if (u.some(([, s]) => s) && u.some(([, s]) => !s)) pone({ r: 'chocan', f: f.id, x: f.x }); }
  return r;
}
/** Cómo va: por cada parte, sus párrafos con su largo y su estado. s: sostenido, n: suelto, x: hay algo por mirar. */
export function comoVa(o, l = revisarO(o)) { const malos = new Set(l.filter((x) => ['cambiada', 'sinprueba'].includes(x.r)).map((x) => x.p)); return o.p.map((a) => ({ id: a.id, t: a.t, l: a.ps.filter((p) => p.x.trim()).map((p) => ({ id: p.id, n: palabras(p.x), e: malos.has(p.id) ? 'x' : p.s.length || yaCita(p.x) ? 's' : 'n' })) })); }
/** El paso siguiente de una historia: primero la chispa, después alguien, después una escena. Lo demás espera. */
function siguienteH(o, pon, ps) { const pro = o.e[0]; const verso = sinGente(o); if (modoO(o) === 'libre') { if (!o.ti) pon('titulo'); return; } if (!o.q && !o.ti && !ps.length) pon('chispa'); if (!verso && !pro) pon('gente'); if (!verso && pro && !pro.q) pon('quiere', pro.n, { f: pro.id }); if (!ps.length) pon('escena', '', { p: o.p[0]?.id, g: o.p[0]?.g }); if (!verso && ps.length && !o.h.ar) pon('forma'); const va = ps.length && o.p.find((a) => !a.ps.some((p) => p.x.trim())); if (va) pon('sigue', va.t, { p: va.id, g: va.g }); if (ps.length && !o.ti) pon('titulo'); if (!verso && o.e.length > 1 && !o.e.some((p) => p.la.length)) pon('lazos', pro.n, { f: pro.id }); if (ps.length > 2) pon('oir'); }
/** Un solo paso, el que más ayuda ahora. { k, y: lo que se menciona, a: acción, d: datos }. La pantalla le pone las palabras. */
export function siguienteO(o) {
  const l = []; const pon = (k, y = '', d = {}) => { if (!o.no.includes(`${k}|${d.f || d.p || ''}`)) l.push({ k, y, d }); }; const c = deTipo(o, 'cita'); const fu = deTipo(o, 'fuente'); const id = deTipo(o, 'idea'); const ps = parrafosO(o).filter((p) => p.x.trim()); const r = revisarO(o); const hay = ps.length > 3; if (modoO(o)) { siguienteH(o, pon, ps); return l[0] || { k: 'libre', y: '', d: {} }; }
  if (!o.q && !o.ti) pon('pregunta'); if (!hay && !fu.length && !c.length) pon('fuente'); if (!hay && c.length < 3) pon('cita', '', { n: c.length }); if (!hay && !id.length) pon('idea'); const sola = !hay && id.find((f) => !unidasT(o, f.id).some(([x]) => x.k === 'cita')); if (sola && c.length) pon('unir', sola.x, { f: sola.id });
  if (c.length > 2 && new Set(c.map((x) => x.de)).size === 1) pon('otra'); if (id.length && id.some((f) => !parrafosO(o).some((p) => p.i === f.id)) && !hay) pon('montar'); const cam = r.find((x) => x.r === 'cambiada'); if (cam) pon('cambiada', cam.x, cam); const du = o.f.find((f) => f.k === 'duda' && !f.ya); if (du) pon('duda', du.x, { f: du.id });
  const sin = r.find((x) => x.r === 'sinprueba'); if (sin) pon('prueba', sin.x, sin); const vacia = ps.length ? o.p.find((a) => !a.ps.some((p) => p.x.trim())) : null; if (vacia) pon('parte', vacia.t, { p: vacia.id, g: vacia.g }); const sd = r.find((x) => x.r === 'sindatos'); if (sd) pon('datos', sd.x, { f: sd.f }); if (ps.length > 2 && !o.una) pon('una'); if (ps.length > 2) pon('salir'); return l[0] || { k: 'libre', y: '', d: {} };
}

// ---- Digerible, sin perder fidelidad ----
/** La frase que más lleva de lo que dice un texto. Es una de las suyas: no inventa. */
export function central(t) { const f = frases(t).map(([a, z]) => t.slice(a, z).trim()).filter((x) => palabras(x) > 4); if (f.length < 2) return f[0] || t.trim(); const c = new Map(); const de = (x) => llano(x).match(/\p{L}{5,}/gu) || []; for (const w of de(t)) c.set(w, (c.get(w) || 0) + 1); let m = ''; let mejor = -1; f.forEach((x, i) => { const w = de(x); const v = [...new Set(w)].reduce((a, y) => a + (c.get(y) - 1), 0) / Math.sqrt(w.length + 3) * (i === 0 ? 1.2 : i === f.length - 1 ? 1.1 : 1); if (v > mejor) { mejor = v; m = x; } }); return m; }
const cifras = (t) => [...new Set((t.match(/\d+(?:[.,]\d+)*/g) || []).map((x) => x.replace(/[.,]$/, '')))];
/** Qué se pierde al decirlo más fácil: cifras que cambiaron y la cautela que se borró. */
export function seCayo(original, facil) { const a = cifras(original); const b = cifras(facil); return { nuevas: b.filter((x) => !a.includes(x)), faltan: a.filter((x) => !b.includes(x)), cautela: CAUTELA.test(original) && !CAUTELA.test(facil) }; }
/** Qué tan fácil se lee, con LIX (Björnsson, 1968): palabras por frase más el porcentaje de palabras largas. Sirve en cualquier lengua. 0: fácil. 1: normal. 2: difícil. */
export function comoSeLee(t) { const n = palabras(t); if (n < 25) return null; const w = t.match(/\p{L}+/gu) || []; const v = n / Math.max(1, frases(t).length) + (100 * w.filter((x) => x.length > 7).length) / Math.max(1, w.length); return { v: Math.round(v), q: v < 38 ? 0 : v < 52 ? 1 : 2 }; }

// ---- Cuidar a quien contó ----
/** Tapa los nombres que pidió la persona y, si quiere, correos, teléfonos y documentos. nom: [[nombre, cómo se le dice]]. */
export function tapar(t, nom = [], datos = false, puesto = '█████') { let r = t; for (const [n, p] of [...nom].filter(([x]) => x.trim().length > 1).sort((a, b) => b[0].length - a[0].length)) r = r.replace(new RegExp(`(?<![\\p{L}\\p{N}])${n.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}])`, 'gu'), p || puesto); if (datos) r = r.replace(/[\w.+-]+@[\w-]+\.[\w.-]*\w/g, puesto).replace(/(?<![\d/.-])(?:\+?\d{1,3}[\s-]?)?(?:\(\d{1,4}\)[\s-]?)?\d{3}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?![\d/])/g, puesto).replace(/(?<![\d.])\d{1,3}\.\d{3}\.\d{3}(?:\.\d{3})?(?![\d.])/g, puesto); return r; }

// ---- Lo que llega de afuera ----
const textoL = (x, n = 20000) => (typeof x === 'string' ? x.slice(0, n) : ''); const lis = (x, n) => (Array.isArray(x) ? x.slice(0, n) : []); const idBueno = (x) => typeof x === 'string' && /^[\w-]{3,40}$/.test(x);
export const formatoLimpio = (q) => { const r = marcasLimpias(q.r, textoL(q.x).length); const e = bloqueLimpio(q.e); return { ...(r.length ? { r } : {}), ...(e ? { e } : {}) }; };
/** Una obra de una copia, revisada campo por campo. Devuelve null si no sirve. */
export function obraLimpia(x) {
  if (!x || !idBueno(x.id)) return null; const fu = (y) => (y && typeof y === 'object' ? Object.fromEntries(['k', 'a', 'y', 't', 'r', 'lu', 'v', 'n', 'pp', 'u', 'o', 'li'].map((k) => [k, textoL(y[k], 600)])) : null);
  const f = lis(x.f, 5000).filter((y) => idBueno(y?.id) && ['idea', 'cita', 'duda', 'hecho', 'fuente'].includes(y.k)).map((y) => ({ id: y.id, k: y.k, x: textoL(y.x), ...(y.k === 'fuente' ? { fu: fu(y.fu) || fu({}), ...(idBueno(y.l) ? { l: y.l } : {}) } : { m: lis(y.m, 2).map((n) => Math.max(-9e4, Math.min(9e4, +n || 0))), u: lis(y.u, 200).filter((z) => idBueno(z?.[0])).map((z) => [z[0], z[1] ? 1 : 0]) }), ...(idBueno(y.de) ? { de: y.de } : {}), ...(y.pp ? { pp: textoL(String(y.pp), 40) } : {}), ...(y.ya ? { ya: 1 } : {}), ...(y.lo && idBueno(y.lo.l) ? { lo: { l: y.lo.l, c: +y.lo.c || 0, b: +y.lo.b || 0, o: +y.lo.o || 0, x: textoL(y.lo.x) } } : {}), ...(y.k === 'hecho' ? { ve: lis(y.ve, 60).map((v) => ({ x: textoL(v?.x, 4000), de: idBueno(v?.de) ? v.de : '', v: [0, 1, 2].includes(v?.v) ? v.v : 1 })) } : {}) })); for (const y of f) if (y.m && y.m.length < 2) y.m = [0, 150];
  const p = lis(x.p, 300).filter((a) => idBueno(a?.id)).map((a) => ({ id: a.id, t: textoL(a.t, 300), g: textoL(a.g, 300), f: textoL(a.f, 4000), ps: lis(a.ps, 5000).filter((q) => idBueno(q?.id)).map((q) => ({ id: q.id, x: textoL(q.x), s: lis(q.s, 60).filter(idBueno), h: lis(q.h, 25).filter((z) => typeof z?.[1] === 'string').map((z) => [+z[0] || 0, textoL(z[1])]), ...(idBueno(q.i) ? { i: q.i } : {}), ...formatoLimpio(q) })) }));
  return { ...nuevaObra(), id: x.id, q: textoL(x.q, 600), ti: textoL(x.ti, 300), au: textoL(x.au, 200), ge: x.ge in GENEROS ? x.ge : 'ensayo', lg: /^[a-z]{2}$/.test(x.lg) ? x.lg : 'es', ...esLimpio(x), f, p, h: historiaLimpia(x.h), e: elencoLimpio(x.e), una: textoL(x.una, 2000), nom: lis(x.nom, 200).map((n) => [textoL(n?.[0], 120), textoL(n?.[1], 120)]).filter(([n]) => n), dat: x.dat !== false, ...(x.d ? { d: hojaLimpia(x.d) } : {}), ...(x.re ? { re: reglasLimpias(x.re) } : {}), ma: textoL(x.ma, 400), ...(x.vi ? { vi: x.vi } : {}), ...(x.su === 1 ? { su: 1 } : {}), ...(x.pu ? { pu: { n: Math.max(1, +x.pu.n || 1), fe: +x.pu.fe || 0, li: textoL(x.pu.li, 8), av: textoL(x.pu.av, 300), co: textoL(x.pu.co, 200), hu: textoL(x.pu.hu, 20) } } : {}), ...(['voz', 'todos', 'estudio', 'prensa', 'redes'].includes(x.vo) ? { vo: x.vo } : {}), me: Math.max(0, Math.min(20000, Math.round(+x.me) || 0)), no: lis(x.no, 2000).filter((s) => typeof s === 'string'), ok: lis(x.ok, 5000).filter((s) => typeof s === 'string'), t: +x.t || 0, entro: +x.entro || 0 };
}
