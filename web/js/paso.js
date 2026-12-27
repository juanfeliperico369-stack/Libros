// Pasar un libro de un equipo a otro con el lugar donde vas, tus citas y lo que corregiste. Va en un solo archivo, por el wifi de la casa o como la persona quiera llevarlo.
import { db } from './almacen.js';
import { LUGARES } from './preparar.js';
import { S, corregirLugar, guardarLibro, notasDe, ponerLibro } from './estado.js';

const TOPE_IMG = 60e6; const FOTO = /^data:image\/(png|jpe?g|gif|webp|avif|bmp);base64,[\w+/=]+$/i;
const aDatos = (b) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
const aFoto = async (d) => (typeof d === 'string' && FOTO.test(d) ? (await fetch(d)).blob() : null);
/** El libro, tu lugar y tus notas en un texto. Las imágenes muy pesadas se quedan. */
export async function empacarLibro(l) {
  const x = await db.leer('textos', l.id); const imagenes = {}; let suma = 0; for (const k of await db.claves('imagenes', IDBKeyRange.bound(`${l.id}/`, `${l.id}/\uffff`))) { const b = await db.leer('imagenes', k); if (!b || (suma += b.size) > TOPE_IMG) continue; imagenes[k.slice(l.id.length + 1)] = await aDatos(b); }
  const { caps, portada, noche, entro, ...resto } = l; return JSON.stringify({ app: 'libros', v: 1, uno: { ...resto, caps: x.caps, notas: x.notas || {}, imagenes, portada: portada ? await aDatos(portada) : null }, citas: notasDe(l.id) });
}
const num_ = (v, max = 1e15) => (Number.isFinite(v) && v >= 0 && v <= max ? v : 0); const txt = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
/** Revisa lo que llegó de otro equipo: solo pasa lo que tiene la forma de un libro. Pura. Devuelve null si no sirve. */
export function revisarPaquete(c) {
  const u = c?.uno; if (c?.app !== 'libros' || !u || typeof u.id !== 'string' || !/^[\w-]{3,40}$/.test(u.id) || !txt(u.ti, 9) || !Array.isArray(u.caps) || !u.caps.length) return null;
  if (!u.caps.every((k) => k && typeof k === 'object' && Array.isArray(k.b) && k.b.every((b) => b && ['h', 'img', 'p', 'sep', 't', 'v'].includes(b.k) && (b.x === undefined || typeof b.x === 'string')))) return null;
  const lugar = (k) => (k === '' || Object.hasOwn(LUGARES, k) ? k : ''); const caps = u.caps.map((k) => ({ ...k, t: txt(k.t, 300), n: num_(k.n, 1e8) })); const p = u.pos; const c0 = num_(p?.c, caps.length - 1);
  const pos = p && typeof p === 'object' ? { ...p, c: c0, b: num_(p.b, Math.max(0, caps[c0].b.length - 1)), o: num_(p.o, 1e7), p: num_(p.p, 1) } : null; const mano = {}; for (const [k, v] of Object.entries(u.mano || {})) if (/^\d+$/.test(k) && +k < caps.length && Array.isArray(v)) mano[k] = [lugar(v[0]), v[1] ? 1 : 0];
  const citas = (Array.isArray(c.citas) ? c.citas : []).filter((n) => n && typeof n.id === 'string' && /^[\w-]{1,60}$/.test(n.id) && typeof n.x === 'string' && Number.isInteger(n.c) && n.c >= 0 && n.c < caps.length);
  return { libro: { id: u.id, ti: txt(u.ti, 200), au: txt(u.au, 160), l: /^[a-z]{2,3}$/.test(u.l) ? u.l : 'es', tipo: txt(u.tipo, 40), caps, n: num_(u.n, 1e9), notas: u.notas && typeof u.notas === 'object' ? u.notas : {}, propio: u.propio ? 1 : undefined }, sigue: { pos, t: num_(u.t), fin: num_(u.fin), dejo: txt(u.dejo, 600), nota: Math.round(num_(u.nota, 5) * 2) / 2, rep: txt(u.rep, 40), serie: txt(u.serie, 80), num: num_(u.num, 9999), doble: [1, 2].includes(u.doble) ? u.doble : 0, mano, lugar: lugar(u.lugar || ''), gente: u.gente && typeof u.gente === 'object' ? u.gente : {} }, imagenes: u.imagenes && typeof u.imagenes === 'object' ? u.imagenes : {}, portada: u.portada, citas };
}
/** Guarda lo que llegó. Si aquí se leyó después, se respeta el lugar de aquí. Devuelve { l, sigue }: si el lugar quedó en el que traía. */
export async function ponerPaquete(c) {
  const r = revisarPaquete(c); if (!r) return null; const imagenes = {}; for (const [k, d] of Object.entries(r.imagenes)) { const b = await aFoto(d); if (b) imagenes[k.slice(0, 200)] = b; }
  const { l, ya } = await ponerLibro({ ...r.libro, imagenes, portada: await aFoto(r.portada) }); const sigue = !ya || r.sigue.t >= (l.t || 0);
  if (sigue) { Object.assign(l, { pos: r.sigue.pos, t: r.sigue.t, fin: r.sigue.fin, dejo: r.sigue.dejo || l.dejo, nota: r.sigue.nota || l.nota, rep: r.sigue.rep || l.rep, serie: r.sigue.serie || l.serie, num: r.sigue.num || l.num, doble: r.sigue.doble || l.doble || 0, lugar: r.sigue.lugar || l.lugar, gente: { ...l.gente, ...r.sigue.gente } }); await guardarLibro(l); const x = await db.leer('textos', l.id); for (const [k, [a, o]] of Object.entries(r.sigue.mano)) await corregirLugar(l, x, +k, a, o); }
  for (const n of r.citas) { const y = S.notas.find((z) => z.id === n.id); if (y && (y.t || 0) >= (n.t || 0)) continue; const z = { ...n, l: l.id }; await db.guardar('notas', z); S.notas = [...S.notas.filter((q) => q.id !== n.id), z]; } return { l, sigue };
}
