// La traducción de la máquina en el lector: capítulo por capítulo desde donde va la persona, guardada en el equipo, y el libro entero cuando se pide.
import { $, MIA, palabras } from './base.js';
import { S, guardarLibro, libroDe, ponerLibro } from './estado.js';
import { db } from './almacen.js';
import { frases } from './preparar.js';
import { L, pintarCapitulo } from './lector.js';
import { traducirT } from './traductor.js';

/** A qué lengua se traduce un libro: la que escogió la persona o, si no está en español, el español. Pura. */
export const aCual = (l) => l.a || (l.l === MIA ? '' : MIA);
/** Lo que hay por traducir en un párrafo, frase por frase, igual que las parte la hoja. Las tablas y las imágenes se quedan como están. Pura. */
export const pedazosT = (b) => (!b.x || b.k === 'img' || b.k === 't' || b.k === 'sep' ? [] : b.k === 'h' ? [b.x] : frases(b.x).map(([a, z]) => b.x.slice(a, z)));
/** En qué orden conviene traducir: desde donde va la persona hasta el final, y después lo de atrás. En tandas cortas, para que lo primero llegue ya. Pura. */
export function tandasT(caps, hechos, desde, tope = 170) { const l = caps.map((b, j) => [j, pedazosT(b)]).filter(([j, p]) => p.length && !hechos[j]); const r = []; let n = 0; for (const x of [...l.filter(([j]) => j >= desde), ...l.filter(([j]) => j < desde)]) { const w = x[1].reduce((s, y) => s + palabras(y), 0); if (!r.length || n + w > (r.length < 3 ? tope / 2 : tope) || (x[0] < desde && r[r.length - 1][0][0] >= desde)) { r.push([]); n = 0; } r[r.length - 1].push(x); n += w; } return r; }
const clave = (l, a, c) => `mt/${l.id}/${a}/${c}`; const VEL = { p: 0, ms: 0 };
/** Cuánto tardaría en pasar un libro entero, en milisegundos, según lo que ha rendido este equipo. */
export const tardaT = (n) => (VEL.p > 150 ? (n / VEL.p) * VEL.ms : n * 14);
/** Traduce un capítulo. Guarda a medida que avanza: si se corta, sigue desde ahí. alPaso recibe los párrafos que llegaron. */
async function traducirCap(l, cap, c, a, desde, vive, alPaso) {
  const g = (await db.leer('varios', clave(l, a, c))) || { n: cap.b.length, b: {} }; if (g.n !== cap.b.length) { g.n = cap.b.length; g.b = {}; } if (Object.keys(g.b).length) await alPaso?.(g.b, true); let sucio = 0;
  for (const t of tandasT(cap.b, g.b, desde)) {
    if (!vive()) break; const t0 = performance.now(); const r = await traducirT(t.flatMap(([, p]) => p), l.l, a); let i = 0; let w = 0; const llego = {}; for (const [j, p] of t) { llego[j] = r.slice(i, i + p.length).map((y) => [y.x, y.q ? 1 : 0, ...(y.v.length ? [y.v] : [])]); i += p.length; w += p.reduce((s, y) => s + palabras(y), 0); } Object.assign(g.b, llego); VEL.p += w; VEL.ms += performance.now() - t0;
    if (++sucio % 6 === 0) await db.guardar('varios', g, clave(l, a, c)); if (vive()) await alPaso?.(g.b);
  } if (sucio) await db.guardar('varios', g, clave(l, a, c)); return { b: g.b, entero: !tandasT(cap.b, g.b, 0).length };
}
let turnoM = 0; let pinto = 0; let costo = 0;
const ocupada = () => !!L.jala || (window.getSelection && !getSelection().isCollapsed) || !$('#panel')?.hidden;
/** Traduce lo que la persona tiene al frente y sigue hacia adelante. Lo nuevo entra debajo de lo que ya se está leyendo: la hoja no se mueve. */
export async function maquinaAqui(alFallar) {
  const l = L.l; const a = l && aCual(l); if (!a || l.doble !== 2) return; const yo = ++turnoM; const c = L.c; if (L.mq?.a !== a) L.mq = { a, caps: new Map(), listos: new Set() }; const mq = L.mq; const vive = () => yo === turnoM && L.l === l && L.c === c && l.doble === 2 && !document.hidden; if (mq.listos.has(c)) return;
  // Lo de atrás espera a que se pase la hoja: así nada se corre mientras se lee.
  let visto = {}; const cuantos = (o) => Object.keys(o).length; const pinta = async (b, ya, fuerza) => {
    const f0 = L.f[Math.max(0, L.i)]?.b || 0; const sirve = ya ? { ...b } : Object.fromEntries(Object.entries(b).filter(([k]) => +k >= f0 || visto[k])); mq.todo = { c, b: { ...b } }; if (cuantos(b) > cuantos(sirve)) mq.debe = c; if (cuantos(sirve) <= cuantos(visto)) return;
    if (!ya && !fuerza && Date.now() - pinto < Math.max(2600, costo * 15)) return; for (let i = 0; i < 40 && ocupada(); i++) await new Promise((ok) => { setTimeout(ok, 500); }); if (!vive()) return; visto = sirve; mq.caps.set(c, sirve); const f = L.f[Math.max(0, L.i)]; const t0 = Date.now(); await pintarCapitulo({ b: f?.b || 0, o: f?.a || 0 }); pinto = Date.now(); costo = pinto - t0;
  };
  try { pinto = 0; const r = await traducirCap(l, L.x.caps[c], c, a, L.f[Math.max(0, L.i)]?.b || 0, vive, pinta); if (r.entero) mq.listos.add(c); if (vive()) await pinta(r.b, false, true); } catch (e) { if (vive() && e.message !== 'dormido') alFallar?.(e); }
}
/** Va adelantando el capítulo que sigue cuando ya se pasó la mitad de este. */
let adelanta = '';
export async function maquinaDespues() { const l = L.l; const c = L.c + 1; if (L.mq?.debe === L.c && !ocupada()) { L.mq.debe = -1; if (L.mq.todo?.c === L.c) L.mq.caps.set(L.c, L.mq.todo.b); const f = L.f[Math.max(0, L.i)]; await pintarCapitulo({ b: f?.b || 0, o: f?.a || 0 }); return; } if (l && adelanta === `${l.id}|${c}`) return; const mq = L.mq; if (!mq || l?.doble !== 2 || !mq.listos.has(L.c) || mq.listos.has(c) || !L.x.caps[c] || (l.pos?.p || 0) < 0.5) return; const yo = ++turnoM; adelanta = `${l.id}|${c}`; const r = await traducirCap(l, L.x.caps[c], c, mq.a, 0, () => yo === turnoM && L.l === l && !document.hidden).catch(() => null); adelanta = ''; if (r?.entero) { mq.caps.set(c, r.b); mq.listos.add(c); } }
export const maquinaFuera = () => { turnoM++; L.mq = null; };

// ---- El libro entero ----
export const OBRA = { id: '', a: '', va: 0, para: false };
export const idTraducido = (l, a) => `t-${a}-${l.id}`.slice(0, 40);
/** Un capítulo con las palabras nuevas en el lugar de las viejas. Las llamadas a nota quedan al final de su párrafo. Pura. */
export const capTraducido = (cap, mt, t) => { const b = cap.b.map((x, j) => { const y = mt[j]?.map((z) => z[0]).join(' ').trim(); if (!y) return x; const { m, r, ...q } = x; return { ...q, x: y, ...(r ? { r: r.map(([, k, n]) => [y.length, k, n]) } : {}) }; }); return { ...cap, t: t || cap.t, b, n: b.reduce((s, x) => s + palabras(x.x || ''), 0) }; };
/** Pasa un libro completo a otra lengua y lo deja en el estante, unido a su original. Si se para, lo hecho queda guardado y después sigue desde ahí. */
export async function traducirLibro(id, a, alPaso) {
  if (OBRA.id) return null; const l = libroDe(id); const x = await db.leer('textos', id); Object.assign(OBRA, { id, a, va: 0, para: false }); const vive = () => !OBRA.para && !!libroDe(id); let hecho = 0; const total = x.caps.reduce((s, c) => s + c.b.length, 0) || 1; alPaso();
  try {
    const caps = []; for (let c = 0; c < x.caps.length; c++) { const cap = x.caps[c]; const r = await traducirCap(l, cap, c, a, 0, vive, (b) => { OBRA.va = (hecho + Object.keys(b).length) / total; alPaso(); }); if (!r.entero) return null; hecho += cap.b.length; const j = cap.b.findIndex((b) => b.k === 'h' && b.x === cap.t); const t = j >= 0 ? r.b[j][0][0] : (await traducirT([cap.t], l.l, a))[0].x; caps.push(capTraducido(cap, r.b, t.slice(0, 160))); }
    const k = Object.keys(x.notas || {}); const notas = {}; for (let i = 0; i < k.length && vive(); i += 12) (await traducirT(k.slice(i, i + 12).map((q) => x.notas[q]), l.l, a)).forEach((y, q) => { notas[k[i + q]] = y.x; }); if (!vive()) return null;
    const imagenes = {}; for (const q of await db.claves('imagenes', IDBKeyRange.bound(`${id}/`, `${id}/\uffff`))) imagenes[q.slice(id.length + 1)] = await db.leer('imagenes', q);
    const { l: n } = await ponerLibro({ id: idTraducido(l, a), ti: l.ti, au: l.au, l: a, tipo: 'Traducción de la máquina', lugar: l.lugar, serie: l.serie, num: l.num, caps, notas, imagenes, portada: l.portada, n: caps.reduce((s, c) => s + c.n, 0) }); n.de = id; await guardarLibro(n); return n;
  } finally { OBRA.id = ''; alPaso(); }
}
/** Borra lo traducido de un libro que se quita. */
export async function olvidarT(id) { for (const k of await db.claves('varios', IDBKeyRange.bound(`mt/${id}/`, `mt/${id}/\uffff`))) await db.borrar('varios', k); }
/** ¿Cuántos libros de este estante son traducciones de este equipo? */
export const traducidos = () => S.libros.filter((l) => l.de);
