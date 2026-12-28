// ¿Qué quieres crear? Unas pocas preguntas y el taller se acomoda: qué formatos ofrece, qué pregunta y por dónde se empieza. Una decisión a la vez.
import { $, ES_TV, esc } from './base.js';
import { ICO } from './iconos.js';
import { S, guardarAjustes } from './estado.js';
import { boton } from './vistas.js';
import { GENEROS } from './obra.js';
import { vChispaE } from './escribir.js';
import { CALCOS } from './calca.js';

/** [llave, tarjeta, qué cabe ahí, dibujo, formatos, lo que se pregunta, un ejemplo]. */
export const QUE_N = [
  ['narrar', 'Una historia', 'Cuento, novela, cartas, memorias', 'libro', ['cuento', 'micro', 'novela', 'cartas', 'memorias'], 'La chispa', '¿Qué imagen, persona o frase te ronda?'],
  ['escena', 'Algo para ver u oír', 'Teatro, cine, cómic, videojuego, pódcast', 'play', ['guion', 'teatro', 'monologo', 'historieta', 'videojuego', 'sonora'], 'La chispa', '¿Qué es lo primero que se ve o se oye?'],
  ['verso', 'Un poema o una canción', 'Con sílabas y rima a la vista', 'sonido', ['poema', 'cancion'], 'La chispa', '¿Qué imagen, persona o frase te ronda?'],
  ['contar', 'Algo que pasó', 'Noticia, crónica, reportaje, entrevista', 'buscar', ['cronicav', 'noticia', 'reportaje', 'perfil', 'entrevista'], 'El hecho', '¿Qué pasó, a quién y dónde?'],
  ['opinar', 'Una crítica o una opinión', 'Reseña, columna, ensayo', 'citas', ['resena', 'columna', 'ensayo'], 'Lo que piensas', '¿Qué quieres defender o poner en duda?'],
  ['investigar', 'Una investigación', 'Artículo, monografía, tesis, historia oral', 'indice', ['articulo', 'monografia', 'tesis', 'cronica', 'oral'], 'Tu pregunta', 'Escríbelo como pregunta. Después la puedes cambiar.'],
  ['documento', 'Un documento', 'Carta, informe, tabla, hoja de vida', 'nota', ['documento'], 'Cómo se llama', 'Puede esperar'],
];
const DE_N = [['imagino', 'Me lo imagino'], ['paso', 'Me pasó a mí'], ['averiguo', 'Lo estoy averiguando'], ['toca', 'Me toca entregarlo']]; const LLEGA_N = [['calma', 'Con calma'], ['minuto', 'En un minuto'], ['oye', 'Se oye'], ['ve', 'Se ve']];
/** De dónde sale por cómo llega: el formato que mejor va y otros cercanos. */
const CRUCE_N = { imagino: ['cuento novela cartas', 'micro poema historieta', 'cancion sonora poema', 'guion historieta videojuego'], paso: ['memorias cronicav cartas', 'poema micro columna', 'monologo cancion sonora', 'historieta guion teatro'], averiguo: ['reportaje ensayo monografia', 'noticia columna resena', 'entrevista oral sonora', 'guion reportaje videojuego'], toca: ['ensayo monografia articulo', 'resena columna documento', 'entrevista sonora monologo', 'documento historieta guion'] };
/** Lo que se propone a quien todavía no sabe. Pura. */
export const proponeN = (de, llega) => (CRUCE_N[de]?.[LLEGA_N.findIndex(([k]) => k === llega)] || '').split(' ').filter(Boolean);
export const familiaN = (ge) => QUE_N.find((f) => f[4].includes(ge))?.[0] || 'investigar';

const NN = { ge: '', de: '', llega: '' }; let KN = {}; const queN = (ult) => S.ajustes.que || (ult ? familiaN(ult) : '');
/** El formato que está escogido ahora. */
export const generoN = (ult) => { const f = QUE_N.find(([k]) => k === queN(ult)); return f ? (f[4].includes(NN.ge) ? NN.ge : f[4].includes(ult) ? ult : f[4][0]) : ''; };
const chips = (a, l, si, nombre) => `<div class="opc" role="radiogroup" aria-label="${nombre}">${l.map(([k, n]) => `<button type="button" role="radio" aria-checked="${k === si}" data-a="${a}" data-v="${k}">${n}</button>`).join('')}</div>`;
const otra = (h, t, d) => `<a class="otra-t" href="#/taller/${h}"><b>${t}</b><span>${d}</span></a>`;
/** ult: el formato de lo último que se tocó, para empezar por ahí. */
export function vCrear(ult) {
  const q = queN(ult); const f = QUE_N.find(([k]) => k === q); const ge = generoN(ult); const modo = f && GENEROS[ge][3]; const libre = modo === 'libre'; const inventa = ['prosa', 'dialogo', 'verso'].includes(modo) && q !== 'opinar' && q !== 'contar'; const l = NN.de && NN.llega ? proponeN(NN.de, NN.llega) : [];
  return `<section class="nueva-t"><h2 id="que-n">¿Qué quieres crear?</h2><div class="que-n" role="radiogroup" aria-labelledby="que-n">${[...QUE_N, ['nose', 'Todavía no sé', 'Dos preguntas y te propongo algo', 'dado']].map(([k, n, d, ico]) => `<button type="button" role="radio" aria-checked="${k === q}" data-a="n-que" data-v="${k}">${ICO[ico]}<span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
  ${q === 'nose' ? `<div class="sigue-n"><h3>¿De dónde sale?</h3>${chips('n-de', DE_N, NN.de, '¿De dónde sale?')}${NN.de ? `<h3>¿Cómo quieres que llegue?</h3>${chips('n-llega', LLEGA_N, NN.llega, '¿Cómo quieres que llegue?')}` : ''}${l.length ? `<h3>Podría ser</h3><p class="acciones">${l.map((k, i) => boton('n-ge', GENEROS[k][0], { clase: i ? '' : 'fuerte-b', d: { v: k } })).join('')}</p><p class="nota">Escoger no te amarra. Lo puedes cambiar cuando quieras.</p>` : ''}</div>` : ''}
  ${f ? `<div class="sigue-n">${f[4].length > 1 ? chips('n-ge', f[4].map((k) => [k, GENEROS[k][0]]), ge, 'Formato') : ''}<label for="t-q">${f[5]}</label><textarea id="t-q" rows="2" maxlength="600" placeholder="${f[6]}"></textarea>${inventa ? vChispaE() : ''}<p class="acciones">${ES_TV ? boton('t-nueva', 'Empezar', { clase: 'fuerte-b', d: { v: 'guia' } }) : `${boton('t-nueva', 'Hoja en blanco', { ico: 'nota', clase: 'fuerte-b', d: { v: 'hoja' } })}${libre ? '' : boton('t-nueva', modo ? 'Con preguntas que guían' : 'Con mesa y fuentes', { ico: 'taller', d: { v: 'guia' } })}`}${inventa ? boton('e-chispa', 'Dame una chispa', { ico: 'dado' }) : ''}${ES_TV ? '' : boton('t-traer', 'Traer uno que ya empecé', { ico: 'mas' })}</p><p class="nota">${libre ? 'Entra lo que traigas: Word, Excel, PDF, PowerPoint, Markdown, CSV o fotos.' : modo ? 'Un texto en Word, PDF o texto entra con sus capítulos y sus personajes.' : 'Un trabajo en Word, PDF o texto entra con sus partes y su bibliografía.'} Lo que escribes es tuyo: la app no lo lee, no lo filtra y no lo juzga.</p></div>` : ''}</section>
  ${CALCOS[ge] ? otra(`calcar/${ge}`, 'Aprender calcando', 'La misma escena en cuento, cine, noticia, cómic o canción. La base se va borrando y lo tuyo se queda.') : otra('calcar', 'Aprender calcando', 'La misma escena en cuento, cine, noticia, cómic o canción. La base se va borrando y lo tuyo se queda.')}${['investigar', 'opinar', 'contar', 'nose'].includes(q) ? `${otra('ideas', 'Qué pasó con esa idea', 'Lo que se cayó, lo que se comprobó y lo que se olvidó.')}${otra('sala', 'Lo poco conocido', 'Estudios, libros de clase y papeles viejos, todos libres.')}` : ''}${ES_TV ? '' : otra('documentos', 'Documentos', 'Edítalos, pásalos a otro formato o hazlos más livianos.')}`;
}
/** Vuelve a pintar sin perder lo que ya estaba escrito. */
async function otraVez(foco) { const x = $('#t-q')?.value || ''; await KN.repintaT(); const n = $('#t-q'); if (n) n.value = x; $(foco)?.focus({ preventScroll: true }); }
const ponQue = (v) => { S.ajustes.que = v; guardarAjustes(); };
export const HACE_N = {
  'n-que': async (b) => { const { v } = b.dataset; ponQue(v); await otraVez(`.que-n [data-v="${esc(v)}"]`); $('.sigue-n')?.scrollIntoView({ block: 'nearest', behavior: S.ajustes.quieto ? 'auto' : 'smooth' }); }, 'n-ge': async (b) => { const { v } = b.dataset; NN.ge = v; ponQue(familiaN(v)); await otraVez(`.sigue-n [data-v="${esc(v)}"]`); },
  'n-de': async (b) => { NN.de = b.dataset.v; await otraVez(`.sigue-n [data-v="${NN.de}"]`); }, 'n-llega': async (b) => { NN.llega = b.dataset.v; await otraVez(`.sigue-n [data-v="${NN.llega}"]`); },
};
export const iniciarCrear = (k) => { KN = k; };
