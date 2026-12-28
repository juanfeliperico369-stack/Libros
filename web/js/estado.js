// El estado de la app. Lo que se guarda se guarda en el equipo, en almacen.js.
import { ES_TV, LOCAL, claveDia } from './base.js';
import { db } from './almacen.js';
import { LUGARES, mapaDe } from './preparar.js';
import { anotar } from './metricas.js';

export const AJUSTES_BASE = { lex: [], vos: false, vosotros: false, plan: {}, tema: 'auto', papel: 'libro', letra: 'libro', cuerpo: 20, renglon: 1.5, margen: 1, aire: 0, modo: 'hoja', parejo: false, guia: false, laminas: true, luz: true, sonido: false, volumen: 0.4, suena: 'todo', roce: true, aparato: 'auto', timbre: 'natural', tacto: true, voz: {}, medida: {}, mias: [], reparto: false, ritmo: 1, tono: 1, actuar: true, teclas: true, estante: 'lomos', orden: 'reciente', solo: '', quieto: false, fuerte: false, grande: 1, marca: 0, repaso: true, aire1: false, lector: false, mano: '', pulso: false, facil: false, sola: 1, vioLector: false, calco: {}, calca: '', hoja: {}, yo: {}, normas: [], dicta: 0, que: '', cartilla: {}, idiomas: {}, aprendo: '', braille: {}, lenguaB: '', senas: [], retos: [], codigos: [], guion: {}, abreLeer: false };
export const S = { libros: [], notas: [], dias: [], palabras: [], ajustes: { ...AJUSTES_BASE }, avisos: null };
/** Un ajuste guardado o importado solo entra si existe y es del mismo tipo. Pura. */
export const limpiarAjustes = (a) => Object.fromEntries(Object.entries(a || {}).filter(([k, v]) => k in AJUSTES_BASE && typeof v === typeof AJUSTES_BASE[k] && v !== null));
export async function cargar() { const [l, n, d, a, w] = await Promise.all([db.todas('libros'), db.todas('notas'), db.todas('dias'), db.leer('varios', 'ajustes'), db.leer('varios', 'palabras')]); S.palabras = w || []; S.libros = l; S.notas = n; S.dias = d; if (!a) S.ajustes.cuerpo = Math.round(20 * Math.min(1.6, window.LB_ESCALA || 1)); if (!a && window.LB_LECTOR) Object.assign(S.ajustes, { lector: true, modo: 'corrido', laminas: false, luz: false, quieto: true, vioLector: true }); if (!a && ES_TV) Object.assign(S.ajustes, { modo: 'sala', cuerpo: 27, tema: 'noche', sonido: true, estante: 'caratulas' }); Object.assign(S.ajustes, limpiarAjustes(a)); navigator.storage?.persist?.().catch(() => {}); }
export const guardarAjustes = () => db.guardar('varios', { ...S.ajustes }, 'ajustes');
/** El estante en el orden que quiera la persona. solo: '', leyendo, nuevos, listos o el nombre de una repisa con «r:». Pura. */
export function ordenarEstante(l, orden, solo, avance = () => 0) {
  const va = l.filter((x) => (solo === 'leyendo' ? x.pos && !x.fin : solo === 'nuevos' ? !x.pos && !x.fin : solo === 'listos' ? x.fin : solo?.startsWith('r:') ? x.rep === solo.slice(2) : true)); const abc = (a, b) => a.localeCompare(b, LOCAL, { sensitivity: 'base', numeric: true }); const ti = (x) => x.ti.replace(/^(el|la|los|las|un|una|the|a) /i, ''); const ape = (x) => (x.au || '\uffff').split(',')[0].trim().split(' ').at(-1); const rec = (a, b) => (b.t || b.entro) - (a.t || a.entro);
  return va.sort({ serie: (a, b) => !a.serie - !b.serie || abc(a.serie || '', b.serie || '') || (a.num || 1e6) - (b.num || 1e6) || abc(ti(a), ti(b)), titulo: (a, b) => abc(ti(a), ti(b)), autor: (a, b) => abc(ape(a), ape(b)) || abc(ti(a), ti(b)), nota: (a, b) => (b.nota || 0) - (a.nota || 0) || rec(a, b), avance: (a, b) => avance(b) - avance(a) || rec(a, b) }[orden] || rec);
}
/** Los libros de una serie, en su orden. Pura si se le da la lista. */
export const deSerie = (s, l = S.libros) => (s ? l.filter((x) => x.serie === s).sort((a, b) => (a.num || 1e6) - (b.num || 1e6) || a.ti.localeCompare(b.ti, LOCAL, { numeric: true })) : []);
export const series = () => [...new Set(S.libros.map((l) => l.serie).filter(Boolean))].sort((a, b) => a.localeCompare(b, LOCAL));
const DE_ARRIBA = /^(libro|parte|tomo|acto|jornada|volumen|book|part|act|volume)\b|^(primera|segunda|tercera|cuarta|quinta|sexta|última) parte\b/i; const SUELTO = /^(ep[íi]logo|ap[ée]ndice|notas?\b|conclusi[óo]n|glosario|pr[óo]logo|colof[óo]n|fin\b|epilogue|appendix|notes)/i;
/** Qué tan adentro va cada capítulo: 0 es una parte o un capítulo suelto. Usa el índice del archivo y, si no lo dice, los títulos («Libro segundo», «Acto primero»). Pura. */
export function gradosDe(caps) { if (caps.some((c) => c.g)) return caps.map((c) => c.g || 0); const arriba = caps.map((c) => DE_ARRIBA.test(c.t)); const n = arriba.filter(Boolean).length; if (n < 2 || n > caps.length * 0.55) return caps.map(() => 0); let va = 0; return caps.map((c, i) => { if (arriba[i]) { va = 1; return 0; } if (SUELTO.test(c.t)) return 0; return va; }); }
export const repisas = () => [...new Set(S.libros.map((l) => l.rep).filter(Boolean))].sort((a, b) => a.localeCompare(b, LOCAL));
export const libroDe = (id) => S.libros.find((l) => l.id === id);
export const notasDe = (id) => S.notas.filter((n) => n.l === id).sort((a, b) => a.c - b.c || a.b - b.b || a.o - b.o);
/** Sube cuando la app aprende lugares nuevos: los libros viejos se vuelven a mirar al abrirlos. */
export const MIRADA = 2;
const fijo = (m, [a, o]) => ({ a, noche: !!o, m: m.m, tramos: [{ b: 0, a, noche: !!o, m: m.m }] });
const pasarMapas = (l, x) => x.mapas.forEach((m, i) => { if (l.caps[i]) { l.caps[i].a = m.a in LUGARES ? m.a : ''; l.caps[i].o = m.noche ? 1 : 0; l.caps[i].m = m.m; } });
/** Vuelve a mirar los lugares de un libro guardado con una versión anterior. Respeta lo que la persona corrigió. */
export async function ponerAlDia(l, x) { if ((x.v || 1) >= MIRADA) return; x.mapas = x.caps.map((c, i) => (l.mano?.[i] ? fijo(mapaDe(c.b), l.mano[i]) : mapaDe(c.b))); x.v = MIRADA; pasarMapas(l, x); await db.guardar('textos', x, l.id); await db.guardar('libros', l); }
/** La persona dice dónde ocurre un capítulo. Sin `a`, la app vuelve a decidir. */
export async function corregirLugar(l, x, c, a, noche) { l.mano = { ...l.mano }; if (a === undefined) delete l.mano[c]; else l.mano[c] = [a, noche ? 1 : 0]; const m = mapaDe(x.caps[c].b); x.mapas[c] = l.mano[c] ? fijo(m, l.mano[c]) : m; pasarMapas(l, x); await db.guardar('textos', x, l.id); await db.guardar('libros', l); }
/** Pone un libro recién abierto en el estante. Si ya estaba, conserva por dónde iba. */
export async function ponerLibro(x) {
  const gemelo = libroDe(x.id) || S.libros.find((y) => y.ti === x.ti && y.au === x.au && y.tipo === x.tipo && y.caps.length === x.caps.length && Math.abs(y.n - x.n) < x.n * 0.04); if (gemelo) x.id = gemelo.id; const ya = gemelo; const mano = ya?.mano || {}; const mapas = x.caps.map((c, i) => (mano[i] ? fijo(mapaDe(c.b), mano[i]) : mapaDe(c.b))); const peso = {}; mapas.forEach((m, i) => { if (m.a) peso[m.a] = (peso[m.a] || 0) + (x.caps[i].n || 1); }); const lugar = Object.entries(peso).sort((a, b) => b[1] - a[1])[0]?.[0] || ''; const noche = mapas.filter((m) => m.noche).length > mapas.length / 2;
  const l = { id: x.id, ti: x.ti, au: x.au, l: x.l, tipo: x.tipo, n: x.n, lugar: ya?.lugar || x.lugar || lugar, noche, mano, gente: ya?.gente || {}, serie: ya?.serie ?? x.serie ?? '', num: ya?.num ?? x.num ?? 0, caps: x.caps.map((c, i) => ({ t: c.t, n: c.n, ...(c.g ? { g: c.g } : {}), a: mapas[i].a, o: mapas[i].noche ? 1 : 0, m: mapas[i].m })), entro: ya?.entro || Date.now(), nota: ya?.nota || 0, rep: ya?.rep || '', t: ya?.t || 0, pos: ya?.pos || null, fin: ya?.fin || 0, dejo: ya?.dejo || '', portada: x.portada || ya?.portada || null, propio: x.propio };
  await db.guardar('textos', { caps: x.caps, mapas, notas: x.notas || {}, v: MIRADA }, x.id); for (const n of notasDe(x.id)) await reubicar(n, x.caps[n.c]); for (const [k, b] of Object.entries(x.imagenes || {})) await db.guardar('imagenes', b, `${x.id}/${k}`); await db.guardar('libros', l); S.libros = [...S.libros.filter((y) => y.id !== x.id), l]; return { l, ya: !!ya };
}
/** Si el texto se corrió al volver a abrir el archivo, busca la cita donde quedó. */
async function reubicar(n, cap) { if (!cap || n.b !== n.zb || cap.b[n.b]?.x?.slice(n.o, n.zo) === n.x) return; const b = cap.b.findIndex((y) => y.x?.includes(n.x)); if (b < 0) return; n.b = n.zb = b; n.o = cap.b[b].x.indexOf(n.x); n.zo = n.o + n.x.length; await db.guardar('notas', n); }
export const guardarLibro = (l) => db.guardar('libros', l);
/** Quita un libro con sus citas. Devuelve cómo volver a ponerlo igual. */
export async function quitarLibro(id) { const l = libroDe(id); const texto = await db.leer('textos', id); const notas = notasDe(id); const fotos = []; for (const k of await db.claves('imagenes', IDBKeyRange.bound(`${id}/`, `${id}/\uffff`))) { fotos.push([k, await db.leer('imagenes', k)]); await db.borrar('imagenes', k); } await db.borrar('textos', id); await db.borrar('libros', id); for (const n of notasDe(id)) await db.borrar('notas', n.id); S.libros = S.libros.filter((y) => y.id !== id); S.notas = S.notas.filter((n) => n.l !== id); return async () => { for (const [k, b] of fotos) await db.guardar('imagenes', b, k); await db.guardar('textos', texto, id); await db.guardar('libros', l); for (const n of notas) await db.guardar('notas', n); S.libros = [...S.libros.filter((y) => y.id !== id), l]; S.notas = [...S.notas.filter((n) => n.l !== id), ...notas]; }; }
export async function ponerNota(n) { n.id ||= `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; n.t ||= Date.now(); await db.guardar('notas', n); S.notas = [...S.notas.filter((x) => x.id !== n.id), n]; return n; }
export async function quitarNota(id) { await db.borrar('notas', id); S.notas = S.notas.filter((n) => n.id !== id); }
/** Suma lectura al día de hoy. */
export function sumarLectura(libro, x) { if (!x.ms) return null; const ahora = Date.now(); const d = claveDia(ahora); const id = `${d}|${libro}`; let o = S.dias.find((y) => y.id === id); if (!o) S.dias.push(o = { id, d, l: libro, ms: 0, n: 0 }); anotar(o, x, ahora); return db.guardar('dias', o); }
/** Cuánto va leído de un libro, de 0 a 1. Pura. */
export function avanceDe(l) { if (l.fin) return 1; if (!l.pos) return 0; let n = 0; for (let i = 0; i < l.pos.c; i++) n += l.caps[i]?.n || 0; return Math.min(0.999, (n + (l.caps[l.pos.c]?.n || 0) * (l.pos.p || 0)) / (l.n || 1)); }
