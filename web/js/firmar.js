// Publicar sin servidores, por dentro: la obra se aprieta en un enlace o viaja en un EPUB con la firma adentro. Quien la recibe comprueba solo, sin preguntarle a nadie, que nadie la cambió.
import { bloqueLimpio, marcasLimpias } from './formato.js';
import { abrirZip, zipDe } from './zip.js';

const B = (s) => new TextEncoder().encode(s); const T = (b) => new TextDecoder().decode(b); const P256 = { name: 'ECDSA', namedCurve: 'P-256' }; const CON = { name: 'ECDSA', hash: 'SHA-256' };
/** De bytes a letras que caben en un enlace, y de vuelta. Puras. */
export const aLetras = (b) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const deLetras = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const paso = async (b, como) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(como)).arrayBuffer());
export const aprieta = async (x) => aLetras(await paso(B(JSON.stringify(x)), new CompressionStream('deflate-raw')));
/** Abre lo apretado con un tope: un enlace corto no puede soltar gigas en el equipo de nadie. */
export async function suelta(s, tope = 6e6) { const r = new Blob([deLetras(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(); const l = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > tope) { r.cancel(); throw new Error('grande'); } l.push(value); } return JSON.parse(T(new Uint8Array(await new Blob(l).arrayBuffer()))); }

/** Una firma nueva: dos llaves que nacen en el equipo. La privada no sale de él. */
export async function nacerFirma() { const k = await crypto.subtle.generateKey(P256, true, ['sign', 'verify']); const j = await crypto.subtle.exportKey('jwk', k.privateKey); return { x: j.x, y: j.y, d: j.d }; }
const llaveP = (k, d) => crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: k.x, y: k.y, ...(d ? { d } : {}), ext: true }, P256, false, [d ? 'sign' : 'verify']);
export async function firmaR(k, texto) { return aLetras(new Uint8Array(await crypto.subtle.sign(CON, await llaveP(k, k.d), B(texto)))); }
export async function firmaBien(k, s, texto) { try { return await crypto.subtle.verify(CON, await llaveP(k), deLetras(s), B(texto)); } catch { return false; } }
const picadillo = async (b) => aLetras(new Uint8Array(await crypto.subtle.digest('SHA-256', b)));
/** El sello corto de una firma: cuatro grupos que dos personas pueden leerse por teléfono. */
export async function selloDe(k) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', B(`${k.x}.${k.y}`))); return Array.from(h.subarray(0, 8), (v) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v & 31]).join('').replace(/(.{2})(?=.)/g, '$1 '); }

// ---- Lo que viaja ----
/** El documento sin nada de adentro del taller: solo lo que se lee. fotos: si van las imágenes. Pura. */
export function viajera(d, fotos = false) { const c = (y) => Object.fromEntries(Object.entries(y).filter(([, v]) => v !== '' && v !== undefined && v !== null && !(Array.isArray(v) && !v.length))); return c({ ti: d.ti, au: d.au, lg: d.lg, una: d.una, li: d.refs.length ? d.lista : '', r: d.refs, p: d.partes.map((a) => c({ t: a.t, n: a.nt, f: a.f, b: (a.bl || a.ps.map((x) => ({ x }))).filter((p) => fotos || !p.e?.im).map((p) => c({ x: p.x, r: p.r, e: p.e && Object.keys(p.e).length ? p.e : '', n: p.nt, p: p.np, l: p.le })) })) }); }
const txV = (x, n = 2e5) => (typeof x === 'string' ? x.slice(0, n) : ''); const lisV = (x, n = 20000) => (Array.isArray(x) ? x.slice(0, n) : []);
/** Lo que llega de otra persona se vuelve a armar pieza por pieza: nada entra tal cual. Pura. */
export function deViajera(v) { if (!v || typeof v !== 'object') return null; const partes = lisV(v.p, 400).map((a) => { const bl = lisV(a?.b).map((p) => { const x = txV(p?.x); return { x, r: marcasLimpias(p?.r, x.length), e: bloqueLimpio(p?.e) || {}, nt: txV(p?.n, 40), np: txV(p?.p, 12), le: txV(p?.l, 60) }; }).filter((p) => p.x || p.e.k); return { g: '', t: txV(a?.t, 300), nt: txV(a?.n, 40), f: txV(a?.f, 4000), bl, ps: bl.map((p) => p.x) }; }).filter((a) => a.bl.length || a.f); return partes.length ? { ti: txV(v.ti, 300) || '…', au: txV(v.au, 200), lg: /^[a-z]{2}$/.test(v.lg) ? v.lg : 'es', una: txV(v.una, 2000), partes, refs: lisV(v.r, 2000).map((r) => lisV(r, 40).filter((y) => typeof y?.[0] === 'string').map((y) => [txV(y[0], 2000), !!y[1]])), lista: txV(v.li, 60) } : null; }
/** Los datos que la acompañan, ya limpios. Un contacto solo puede ser un correo o una página segura. Pura. */
export const senasP = (m) => ({ id: /^[\w-]{3,60}$/.test(m?.id) ? m.id : '', n: Math.max(1, Math.min(9999, Math.round(+m?.n) || 1)), fe: Math.max(0, +m?.fe || 0), li: ['todos', 'by', 'bync', 'cero'].includes(m?.li) ? m.li : 'todos', av: txV(m?.av, 300), co: /^(https:\/\/\S+|[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,})$/i.test(m?.co || '') ? txV(m.co, 200) : '' });
/** El enlace: [lo que se firma, llave, firma], apretado. */
export async function enEnlace(m, d, k) { const j = JSON.stringify({ ...m, d: viajera(d) }); return aprieta([j, ...(k ? [k.x, k.y, await firmaR(k, j)] : [])]); }
/** Abre un enlace: { m, d, k, bien }. bien: null si no trae firma. */
export async function deEnlace(s) { const [j, x, y, f] = await suelta(s); const o = JSON.parse(j); const d = deViajera(o.d); if (!d) throw new Error('vacía'); const k = x && y ? { x, y } : null; return { m: senasP(o), d, k, bien: k ? await firmaBien(k, f, j) : null }; }
const SELLO_P = 'META-INF/likebook.json';
/** El EPUB con la firma adentro. Cualquier lector lo abre; Like Book además comprueba cada hoja. */
export async function firmarEpub(blob, m, k) { const z = await abrirZip(blob); const l = []; const h = {}; for (const [n, y] of z) { const b = await y.bytes(); l.push([n, b]); if (n.startsWith('OEBPS/')) h[n] = await picadillo(b); } const j = JSON.stringify({ ...m, h }); l.push([SELLO_P, JSON.stringify([j, k.x, k.y, await firmaR(k, j)])]); return zipDe(l, 'application/epub+zip'); }
/** { m, k, bien } de un EPUB, o null si no trae firma. */
export async function selloEpub(blob) { let z; try { z = await abrirZip(blob); } catch { return null; } const s = z.get(SELLO_P); if (!s) return null; try { const [j, x, y, f] = JSON.parse(await s.texto()); const o = JSON.parse(j); const k = { x, y }; let bien = await firmaBien(k, f, j); const hojas = [...z.keys()].filter((n) => n.startsWith('OEBPS/')); if (hojas.length !== Object.keys(o.h || {}).length) bien = false; for (const n of hojas) if (bien && o.h[n] !== await picadillo(await z.get(n).bytes())) bien = false; return { m: senasP(o), k, bien }; } catch { return null; } }
/** Una carta de quien leyó: el fragmento y lo que dijo de él. Pura. */
export function cartaLimpia(c) { if (!c || c.t !== 'carta') return null; const l = lisV(c.l, 200).map((y) => [txV(y?.[0], 600), txV(y?.[1], 1200)]).filter(([a, b]) => a || b); return l.length || c.x ? { id: /^[\w-]{3,60}$/.test(c.id) ? c.id : '', ti: txV(c.ti, 300), de: txV(c.de, 80), x: txV(c.x, 4000), l } : null; }
export const ESTILO_LOMO = '.lomo{border-top:1px solid #8886;padding:1.2em 0}.lomo>summary{list-style:none}.lomo>summary b{font-size:1.45em;line-height:1.2;display:block}.lomo>summary span{font-weight:400}.lomo a.va{display:inline-block;margin:1em 0;padding:.6em 1em;border:2px solid;text-decoration:none;font-weight:700}';
