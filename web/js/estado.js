// El estado de la app. Lo que se guarda se guarda en el equipo, en almacen.js.
import { claveDia } from './base.js';
import { db } from './almacen.js';
import { mapaDe } from './preparar.js';
import { anotar } from './metricas.js';

export const AJUSTES_BASE = { tema: 'auto', papel: 'libro', letra: 'libro', cuerpo: 20, renglon: 1.5, margen: 1, aire: 0, modo: 'hoja', parejo: false, guia: false, laminas: true, luz: true, sonido: false, volumen: 0.4, tacto: true, voz: {}, ritmo: 1, tono: 1, actuar: true, teclas: true, estante: 'lomos', quieto: false, fuerte: false, grande: 1, repaso: true };
export const S = { libros: [], notas: [], dias: [], ajustes: { ...AJUSTES_BASE }, avisos: null };
/** Un ajuste guardado o importado solo entra si existe y es del mismo tipo. Pura. */
export const limpiarAjustes = (a) => Object.fromEntries(Object.entries(a || {}).filter(([k, v]) => k in AJUSTES_BASE && typeof v === typeof AJUSTES_BASE[k] && v !== null));
export async function cargar() { const [l, n, d, a] = await Promise.all([db.todas('libros'), db.todas('notas'), db.todas('dias'), db.leer('varios', 'ajustes')]); S.libros = l; S.notas = n; S.dias = d; if (!a) S.ajustes.cuerpo = Math.round(20 * Math.min(1.6, window.LB_ESCALA || 1)); Object.assign(S.ajustes, limpiarAjustes(a)); navigator.storage?.persist?.().catch(() => {}); }
export const guardarAjustes = () => db.guardar('varios', { ...S.ajustes }, 'ajustes');
export const libroDe = (id) => S.libros.find((l) => l.id === id);
export const notasDe = (id) => S.notas.filter((n) => n.l === id).sort((a, b) => a.c - b.c || a.b - b.b || a.o - b.o);
/** Pone un libro recién abierto en el estante. Si ya estaba, conserva por dónde iba. */
export async function ponerLibro(x) {
  const ya = libroDe(x.id); const mapas = x.caps.map((c) => mapaDe(c.b)); const peso = {}; mapas.forEach((m, i) => { if (m.a) peso[m.a] = (peso[m.a] || 0) + (x.caps[i].n || 1); }); const lugar = Object.entries(peso).sort((a, b) => b[1] - a[1])[0]?.[0] || ''; const noche = mapas.filter((m) => m.noche).length > mapas.length / 2;
  const l = { id: x.id, ti: x.ti, au: x.au, l: x.l, tipo: x.tipo, n: x.n, lugar, noche, caps: x.caps.map((c, i) => ({ t: c.t, n: c.n, a: mapas[i].a, o: mapas[i].noche ? 1 : 0, m: mapas[i].m })), entro: ya?.entro || Date.now(), t: ya?.t || 0, pos: ya?.pos || null, fin: ya?.fin || 0, dejo: ya?.dejo || '', portada: x.portada || ya?.portada || null, propio: x.propio };
  await db.guardar('textos', { caps: x.caps, mapas }, x.id); for (const [k, b] of Object.entries(x.imagenes || {})) await db.guardar('imagenes', b, `${x.id}/${k}`); await db.guardar('libros', l); S.libros = [...S.libros.filter((y) => y.id !== x.id), l]; return { l, ya: !!ya };
}
export const guardarLibro = (l) => db.guardar('libros', l);
export async function quitarLibro(id) { for (const k of await db.claves('imagenes', IDBKeyRange.bound(`${id}/`, `${id}/\uffff`))) await db.borrar('imagenes', k); await db.borrar('textos', id); await db.borrar('libros', id); for (const n of notasDe(id)) await db.borrar('notas', n.id); S.libros = S.libros.filter((l) => l.id !== id); S.notas = S.notas.filter((n) => n.l !== id); }
export async function ponerNota(n) { n.id ||= `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; n.t ||= Date.now(); await db.guardar('notas', n); S.notas = [...S.notas.filter((x) => x.id !== n.id), n]; return n; }
export async function quitarNota(id) { await db.borrar('notas', id); S.notas = S.notas.filter((n) => n.id !== id); }
/** Suma lectura al día de hoy. */
export function sumarLectura(libro, x) { if (!x.ms) return null; const ahora = Date.now(); const d = claveDia(ahora); const id = `${d}|${libro}`; let o = S.dias.find((y) => y.id === id); if (!o) S.dias.push(o = { id, d, l: libro, ms: 0, n: 0 }); anotar(o, x, ahora); return db.guardar('dias', o); }
/** Cuánto va leído de un libro, de 0 a 1. Pura. */
export function avanceDe(l) { if (l.fin) return 1; if (!l.pos) return 0; let n = 0; for (let i = 0; i < l.pos.c; i++) n += l.caps[i]?.n || 0; return Math.min(0.999, (n + (l.caps[l.pos.c]?.n || 0) * (l.pos.p || 0)) / (l.n || 1)); }
