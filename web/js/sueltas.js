// Notas sueltas: lo que llega de golpe y todavía no sabe qué es. Un toque y se escribe, se dicta, se fotografía o se dibuja. Después puede volverse poema, canción, cuento o lo que sea.
import { $, LOCAL, UI, esc, plural } from './base.js';
import { ICO } from './iconos.js';
import { boton, soloIco } from './vistas.js';
import { GENEROS, armazon, idT, modoO, nuevaObra } from './obra.js';
import { fotoL } from './ligero.js';
import { hayDictado, dictarEn } from './dictado.js';

let KU = {}; const NU = { q: '' };
export const esSuelta = (o) => o.su === 1;
/** Una nota es una obra livianita: un texto y, si se quiere, imágenes. Así entra en las copias y se deshace igual que todo lo demás. */
export function nuevaSuelta(x = '') { const o = nuevaObra('', 'documento', UI, ''); o.su = 1; o.p = [{ id: idT('p'), t: '', g: '', f: '', ps: [{ id: idT('t'), x, s: [], h: [] }] }]; return o; }
export const textoU = (o) => o.p[0]?.ps.find((p) => p.e?.k !== 'img')?.x || ''; const imagenesU = (o) => (o.p[0]?.ps || []).filter((p) => p.e?.k === 'img');
const primera = (o) => textoU(o).split('\n').map((x) => x.trim()).find(Boolean) || '';
/** En qué se puede volver, y por dónde empezar según cómo se ve: renglones cortos parecen versos. Pura. */
export function pareceU(t) { const l = t.split('\n').map((x) => x.trim()).filter(Boolean); if (l.length > 2 && l.reduce((a, x) => a + x.length, 0) / l.length < 48) { const n = l.map((x) => x.toLowerCase()); return n.some((x, i) => n.indexOf(x) !== i) ? 'cancion' : 'poema'; } if (/^\s*[—–]/m.test(t)) return 'cuento'; if (/^.{0,160}\?\s*$/s.test(t.trim())) return 'ensayo'; return t.length > 600 ? 'cuento' : 'documento'; }
const VUELVE_U = ['poema', 'cancion', 'cuento', 'novela', 'micro', 'cartas', 'historieta', 'guion', 'ensayo', 'columna', 'cronicav', 'documento'];
/** La nota deja de ser nota: el texto se parte según el formato y las imágenes van con él. Pura. */
export function volverU(o, ge) {
  const t = textoU(o).trim(); const im = imagenesU(o); const verso = GENEROS[ge][3] === 'verso'; const libre = GENEROS[ge][3]; const l = t.split(verso ? /\n\s*\n/ : /\n+/).map((x) => x.trim()).filter(Boolean); const corto = l.length > 1 && l[0].length < 70 && !/[.,;:]$/.test(l[0]) && !l[0].includes('\n'); const ti = corto ? l.shift() : ''; delete o.su; o.ge = ge; o.ti ||= ti;
  const ps = [...l.map((x) => ({ id: idT('t'), x, s: [], h: [] })), ...im]; if (verso || libre === 'libre') o.p = (verso && ge === 'cancion' ? ps : [0]).map((p, i) => ({ id: idT('p'), t: p ? (p.e ? '' : armazon(ge)[Math.min(i, 5)]?.t || '') : '', g: '', f: '', ps: p ? [p] : ps })); else { o.p = armazon(ge); o.p[0].ps = ps; } if (!o.p.length) o.p = armazon(ge); return o;
}
const cuandoU = (t) => new Date(t).toLocaleDateString(LOCAL, { day: 'numeric', month: 'short' });
const fichaU = (o) => { const [f] = imagenesU(o); const t = textoU(o).trim(); return `<li><a href="#/taller/notas/${o.id}">${f ? `<img src="${f.e.im}" alt="${esc(f.x)}" loading="lazy">` : ''}${t ? `<span>${esc(t.slice(0, 220))}</span>` : ''}<small>${cuandoU(o.t)}</small></a></li>`; };
const listaU = (l) => { const q = NU.q.toLowerCase(); const r = l.filter((o) => !q || textoU(o).toLowerCase().includes(q)); return r.length ? r.map(fichaU).join('') : '<li class="nota">Nada con esas palabras.</li>'; };
export const vNotas = (l) => `<p class="miga"><a href="#/taller">${ICO.atras}Taller</a></p><h1>Notas sueltas</h1><p class="autor">Un verso, una letra a medias, un dibujo, algo que oíste en el bus. No tiene que ser nada todavía.</p><p class="acciones">${boton('u-nueva', 'Escribir', { ico: 'nota', clase: 'fuerte-b' })}${boton('u-nueva', 'Dibujar', { ico: 'marca', d: { v: 'dibujo' } })}${hayDictado() ? boton('u-nueva', 'Hablar', { ico: 'voz', d: { v: 'voz' } }) : ''}</p>${l.length > 5 ? `<label class="busca">${ICO.buscar}<input type="search" id="q-u" placeholder="Buscar en mis notas" aria-label="Buscar en mis notas"></label>` : ''}<ul class="notas-u" id="lista-u">${l.length ? listaU(l) : ''}</ul>`;
const vImagenes = (o) => imagenesU(o).map((p) => `<figure><img src="${p.e.im}" alt="${esc(p.x)}">${soloIco('u-sin', 'cerrar', 'Quitar esta imagen', { id: p.id })}</figure>`).join('');
export const vNota = (o) => `<section id="nota-s" data-id="${o.id}"><p class="miga"><a href="#/taller/notas">${ICO.atras}Notas sueltas</a></p><h1 class="sr">Nota</h1><textarea id="nota-t" aria-label="Nota" placeholder="Lo que sea, como salga">${esc(textoU(o))}</textarea><div class="fotos-u" id="fotos-u">${vImagenes(o)}</div><p class="acciones pie-u">${hayDictado() ? soloIco('u-voz', 'voz', 'Hablar') : ''}${soloIco('u-dibujo', 'marca', 'Dibujar')}${soloIco('u-foto', 'imagen', 'Imagen')}${boton('u-volver', 'Volverla…', { ico: 'sigue' })}${soloIco('u-borrar', 'borrar', 'Borrar la nota')}</p></section>`;
const creceU = () => { const n = $('#nota-t'); if (!n) return; n.style.height = 'auto'; n.style.height = `${n.scrollHeight + 8}px`; };
/** Al abrir una nota: el cursor queda listo, y si se entró para dibujar o hablar, eso empieza. */
export function alAbrirU() { creceU(); const n = $('#nota-t'); if (!n) return; if (!n.value) n.focus({ preventScroll: true }); const { al } = NU; NU.al = ''; if (al === 'dibujo') abreDibujo(); else if (al === 'voz') dictarEn(n); }
const laNota = () => { const id = $('#nota-s')?.dataset.id; return id ? KU.obra(id) : null; };
function ponTexto(o, x) { let p = o.p[0].ps.find((y) => y.e?.k !== 'img'); if (!p) { p = { id: idT('t'), x: '', s: [], h: [] }; o.p[0].ps.unshift(p); } p.x = x; KU.guardarO(o); }
function ponImagen(o, f) { o.p[0].ps.push({ id: idT('t'), x: '', s: [], h: [], e: { k: 'img', w: 100, ...f } }); KU.guardarO(o, true); const n = $('#fotos-u'); if (n) n.innerHTML = vImagenes(o); }

// ---- Dibujar con el dedo ----
const TINTAS_U = ['#1f1d1a', '#c0392b', '#1f6f9f', '#2f7d4a', '#d99a1b', '#fff']; const DI = { l: [], c: TINTAS_U[0], g: 4, va: null, ocupa: null };
function trazoU(x, t, k) { x.strokeStyle = t.c; x.fillStyle = t.c; x.lineCap = 'round'; x.lineJoin = 'round'; const { p } = t; if (p.length < 2) { x.beginPath(); x.arc(p[0][0] * k, p[0][1] * k, (t.g * k) / 2, 0, 7); x.fill(); return; } for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1]; const [bx, by, q] = p[i]; const [cx, cy] = p[i - 2] || p[i - 1]; x.lineWidth = t.g * k * (0.4 + q * 1.2); x.beginPath(); x.moveTo(((cx + ax) / 2) * k, ((cy + ay) / 2) * k); x.quadraticCurveTo(ax * k, ay * k, ((ax + bx) / 2) * k, ((ay + by) / 2) * k); x.stroke(); } }
/** El lienzo entero, otra vez, a la escala que se pida. */
function pintaD(c, k) { const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); for (const t of DI.l) trazoU(x, t, k); }
export function abreDibujo(alListo, forma = 0) {
  Object.assign(DI, { l: [], c: TINTAS_U[0], g: 4, va: null, ocupa: null, listo: alListo }); KU.abrirHoja('Dibujar', `<canvas id="lienzo-u" role="img" aria-label="Hoja para dibujar"></canvas><div class="tintas-u" role="radiogroup" aria-label="Color">${TINTAS_U.map((c, i) => `<button type="button" role="radio" aria-checked="${!i}" data-a="u-tinta" data-v="${c}" style="--c:${c}" aria-label="${['Negro', 'Rojo', 'Azul', 'Verde', 'Amarillo', 'Borrador'][i]}">${i === 5 ? ICO.cerrar : ''}</button>`).join('')}<input type="range" id="grueso-u" min="2" max="28" value="4" aria-label="Grosor"></div><p class="acciones">${boton('u-deshace', 'Deshacer', { ico: 'atras' })}${boton('u-listo', 'Ponerlo', { ico: 'listo', clase: 'fuerte-b' })}</p>`, 'grande-p');
  const c = $('#lienzo-u'); if (forma) { c.style.aspectRatio = forma; if (forma < 1) c.style.width = `min(100%,${Math.round(52 * forma)}vh)`; } const r = c.getBoundingClientRect(); const k = Math.min(2, devicePixelRatio || 1); c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); pintaD(c, k); const x = c.getContext('2d'); const en = (e) => { const b = c.getBoundingClientRect(); return [Math.round((e.clientX - b.left) * 10) / 10, Math.round((e.clientY - b.top) * 10) / 10, e.pointerType === 'pen' ? e.pressure : 0.5]; };
  c.addEventListener('pointerdown', (e) => { if (DI.ocupa !== null) return; e.preventDefault(); DI.ocupa = e.pointerId; c.setPointerCapture(e.pointerId); DI.va = { c: DI.c, g: DI.c === '#fff' ? DI.g * 3 : DI.g, p: [en(e)] }; DI.l.push(DI.va); trazoU(x, DI.va, k); });
  c.addEventListener('pointermove', (e) => { if (e.pointerId !== DI.ocupa) return; for (const y of e.getCoalescedEvents?.() || [e]) { const p = en(y); const u = DI.va.p.at(-1); if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 1.5) continue; DI.va.p.push(p); trazoU(x, { ...DI.va, p: DI.va.p.slice(-3) }, k); } });
  const suelta = (e) => { if (e.pointerId === DI.ocupa) DI.ocupa = null; }; c.addEventListener('pointerup', suelta); c.addEventListener('pointercancel', suelta);
}
export const HACE_U = {
  'u-nueva': async (b) => { NU.al = b.dataset.v || ''; const o = nuevaSuelta(); await KU.guardarO(o, true); KU.andar(`#/taller/notas/${o.id}`); },
  'u-voz': () => dictarEn($('#nota-t')), 'u-dibujo': () => abreDibujo(), 'u-foto': () => { const n = document.createElement('input'); n.type = 'file'; n.accept = 'image/*'; n.addEventListener('change', async () => { const o = laNota(); if (!n.files[0] || !o) return; try { ponImagen(o, await fotoL(n.files[0])); } catch { KU.avisar('No pude abrir esa imagen.'); } }); n.click(); },
  'u-tinta': (b) => { DI.c = b.dataset.v; for (const n of b.parentNode.querySelectorAll('[role=radio]')) n.setAttribute('aria-checked', n === b); }, 'u-deshace': () => { DI.l.pop(); const c = $('#lienzo-u'); pintaD(c, c.width / c.clientWidth); },
  'u-listo': () => { const c = $('#lienzo-u'); if (!DI.l.length) { KU.cerrarHoja(); return; } const f = { im: c.toDataURL('image/jpeg', 0.86), an: c.width, lt: c.height }; KU.cerrarHoja(); if (DI.listo) DI.listo(f); else { const o = laNota(); if (o) ponImagen(o, f); } },
  'u-sin': (b) => { const o = laNota(); const antes = o.p[0].ps; o.p[0].ps = antes.filter((p) => p.id !== b.dataset.id); KU.guardarO(o, true); $('#fotos-u').innerHTML = vImagenes(o); KU.conVuelta('Imagen quitada.', () => { o.p[0].ps = antes; return KU.guardarO(o, true); }); },
  'u-volver': () => { const o = laNota(); const q = pareceU(textoU(o)); KU.abrirHoja('¿En qué se vuelve?', `<p class="nota">Lo que escribiste entra tal cual. Puedes cambiarla de formato después.</p><div class="opc">${[q, ...VUELVE_U.filter((k) => k !== q)].map((k, i) => `<button type="button" class="${i ? '' : 'fuerte-b'}" data-a="u-ya" data-v="${k}">${GENEROS[k][0]}</button>`).join('')}</div>`); },
  'u-ya': async (b) => { const o = laNota(); const antes = structuredClone(o); volverU(o, b.dataset.v); await KU.guardarO(o, true); KU.cerrarHoja(); KU.andar(`#/taller/${o.id}/${modoO(o) ? 'hoja' : 'texto'}`); KU.conVuelta('Ya es una obra de tu taller.', async () => { for (const k of Object.keys(o)) delete o[k]; Object.assign(o, antes); await KU.guardarO(o, true); KU.andar(`#/taller/notas/${o.id}`); }); },
  'u-borrar': async () => { const o = laNota(); await KU.quitarO(o); KU.andar('#/taller/notas'); if (textoU(o).trim() || imagenesU(o).length) KU.conVuelta('Nota borrada.', () => KU.guardarO(o, true)); },
};
/** Una nota vacía no se guarda: al salir, se va sola. */
export async function limpiarU(l) { for (const o of l.filter(esSuelta)) if (!textoU(o).trim() && !imagenesU(o).length && Date.now() - o.t > 3000) await KU.quitarO(o); }
/** k: obra(id), guardarO, quitarO, todas(), abrirHoja, cerrarHoja, andar, avisar y conVuelta. */
export function iniciarSueltas(k) { KU = k; document.addEventListener('input', (e) => { const n = e.target; if (n.id === 'nota-t') { const o = laNota(); if (o) ponTexto(o, n.value); creceU(); } else if (n.id === 'grueso-u') DI.g = +n.value; else if (n.id === 'q-u') { NU.q = n.value.trim(); $('#lista-u').innerHTML = listaU(KU.todas()); } }); }
/** La puerta de las notas, para el Taller. */
export const vPuertaU = (l) => `<section class="puerta-u"><a href="#/taller/notas"><b>Notas sueltas</b><span>${l.length ? esc(primera(l[0]).slice(0, 90)) || plural(l.length, 'nota', 'notas') : 'Un verso, una idea o un dibujo, sin formato.'}</span></a>${soloIco('u-nueva', 'mas', 'Nota nueva')}</section>`;
