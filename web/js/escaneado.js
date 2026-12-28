// Leer lo que está en papel: fotos de páginas y PDF escaneados. La pantalla, la fila de hojas y el libro que sale. El que mira es lupa.js.
import { $, ES_ANDROID, MIA, esc, espera, num, plural, sinMover } from './base.js';
import { aParrafos, abrirPdf } from './pdf.js';
import { db } from './almacen.js';
import { armarLibro, pistaIdioma } from './abrir.js';
import { bajarLu, borrarLu, dormirLu, faltaLu, fotoChica, hayLupa, hojaFotoLu, hojaPdfLu, leerHojaLu, parejosLu, pesaLu, sabeLu } from './lupa.js';
import { ponerLibro } from './estado.js';
import { boton, miga, soloIco } from './vistas.js';

/** st: nada (escogiendo) · bajando · leyendo · pausa · armando. hojas: lo ya leído, por número de hoja. */
export const FO = { st: 'nada', n: '', archivos: [], pdf: false, tot: 0, hojas: [], l: sabeLu(MIA) ? MIA : 'es', giro: 0, va: 0, ms: 0, mb: 0, mal: '', corre: null, doc: null };
let KF = { avisar() {}, andar() {}, luz() {} }; const LLAVE_FO = 'lupa'; const vistasFo = new Map(); let ultimaFo = null;
const leidasFo = () => FO.hojas.reduce((n, h) => n + (h ? 1 : 0), 0); const quedanFo = () => FO.tot - leidasFo();
const guardaFo = () => db.guardar('varios', { n: FO.n, pdf: FO.pdf, tot: FO.tot, l: FO.l, giro: FO.giro }, LLAVE_FO).catch(() => {}); const guardaArchivosFo = () => db.guardar('varios', FO.archivos, LLAVE_FO + '-f').catch(() => {});
/** ¿Es una foto? Por lo que dice ser o por sus primeros bytes: lo que comparte otra app a veces llega sin tipo. */
export async function esFotoFo(f) { if (/^image\/(?!svg)/.test(f.type)) return true; if (f.type && !/octet/.test(f.type)) return false; const b = new Uint8Array(await f.slice(0, 12).arrayBuffer()); const s = String.fromCharCode(...b); return (b[0] === 0xff && b[1] === 0xd8) || s.startsWith('\x89PNG') || /^RIFF....WEBP/s.test(s) || /^....ftyp(heic|heix|mif1|avif)/s.test(s); }
async function limpiarFo() { for (const u of vistasFo.values()) URL.revokeObjectURL(u); vistasFo.clear(); if (ultimaFo) URL.revokeObjectURL(ultimaFo.u); ultimaFo = null; Object.assign(FO, { st: 'nada', n: '', archivos: [], pdf: false, tot: 0, hojas: [], giro: 0, va: 0, mal: '', doc: null, corre: null }); for (const k of await db.claves('varios').catch(() => [])) if (typeof k === 'string' && (k === LLAVE_FO || k.startsWith(LLAVE_FO + '-'))) await db.borrar('varios', k); }
/** Pone fotos en la mesa, o un PDF escaneado que ya se abrió. Si el lector ya está en el equipo, el PDF empieza solo. */
export async function traerFotos(archivos, doc = null) {
  if (!hayLupa()) { KF.avisar('Este navegador no alcanza a leer fotos. Actualízalo y vuelve a intentar.'); return; } if (FO.st !== 'nada' || (FO.tot && (FO.pdf || doc))) { KF.avisar('Hay otras páginas a medio leer. Termínalas o quítalas, y agrega estas.'); KF.andar('#/papel'); return; }
  if (doc) { await limpiarFo(); FO.pdf = true; FO.doc = doc; FO.archivos = archivos; FO.n = archivos[0].name || ''; FO.tot = doc.fotos.length; } else { const nuevas = [...archivos].sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { numeric: true })); FO.archivos.push(...nuevas); FO.tot = FO.archivos.length; } FO.mal = ''; await guardaArchivosFo(); await guardaFo(); FO.mb = (await faltaLu(FO.l)).mb; if (doc && !FO.mb) leerPapel(); if (location.hash === '#/papel') pintarFo(); else KF.andar('#/papel');
}
/** Al abrir la app: si quedó algo a medias, espera en pausa. Nunca arranca solo. */
export async function iniciarPapel(k) { KF = k; const x = await db.leer('varios', LLAVE_FO).catch(() => null); const a = x && await db.leer('varios', LLAVE_FO + '-f').catch(() => null); if (!x || !a?.length) return; Object.assign(FO, x, { archivos: a, hojas: [] }); for (let i = 0; i < FO.tot; i++) { const h = await db.leer('varios', LLAVE_FO + '-p-' + i); if (h) FO.hojas[i] = h; } if (FO.pdf || leidasFo()) FO.st = 'pausa'; }

// ---- Leer ----
async function leerPapel() {
  if (FO.corre || !FO.tot) return; const yo = {}; FO.corre = yo; const sigo = () => FO.corre === yo; FO.mal = '';
  const traer = async (l) => { const f = await faltaLu(l); if (!f.l.length) return; FO.mb = f.mb; FO.va = 0; FO.st = 'bajando'; pintarFo(); await bajarLu(l, (v) => { FO.va = v; latirFo(); }); };
  try {
    await traer(FO.l); if (!sigo()) return; FO.st = 'leyendo'; pintarFo(); KF.luz(true); if (FO.pdf) FO.doc ||= await abrirPdf(FO.archivos[0]);
    for (let i = 0; i < FO.tot && sigo(); i++) {
      if (FO.hojas[i]) continue; const t = performance.now(); const { c, falla } = FO.pdf ? await hojaPdfLu(FO.doc, i) : await hojaFotoLu(FO.archivos[i]); if (!sigo()) return; let r = await leerHojaLu(c, FO.l, FO.pdf ? FO.giro : 0); if (!sigo()) return; const cuantas = (x) => x.ls.reduce((n, y) => n + y.w, 0);
      if (cuantas(r) >= 40) { const p = pistaIdioma(r.ls.map((x) => x.s).join(' ')); if (p.l !== FO.l && p.parte > 0.18 && sabeLu(p.l)) { await traer(p.l); if (!sigo()) return; FO.l = p.l; FO.st = 'leyendo'; pintarFo(); r = await leerHojaLu(c, FO.l, r.giro); } }
      if (!sigo()) return; const n = cuantas(r); const mala = n >= 6 && r.c < 62; if (n >= 6 && FO.pdf) FO.giro = r.giro; const h = { i, l: FO.l, w: r.w, h: r.h, c: Math.round(r.c), n, ls: n < 6 && r.varia > 8 ? [] : r.ls, mala, rota: falla, foto: null }; if (i === 0) h.tapa = await fotoChica(r.lienzo, 620, 0.8); if ((n < 6 && r.varia > 8 && i > 0) || mala) h.foto = await fotoChica(r.lienzo);
      const u = URL.createObjectURL(await fotoChica(r.lienzo, 760, 0.7)); if (ultimaFo) URL.revokeObjectURL(ultimaFo.u); ultimaFo = { u, h }; r.lienzo.width = 0; c.width = 0; FO.hojas[i] = h; await db.guardar('varios', h, LLAVE_FO + '-p-' + i).catch(() => {}); await guardaFo(); const ms = performance.now() - t; FO.ms = FO.ms ? FO.ms * 0.7 + ms * 0.3 : ms; pintarFo(); await espera(0);
    } if (!sigo()) return; FO.corre = null; KF.luz(false); await terminarPapel();
  } catch (e) { console.warn(e); if (!sigo()) return; FO.corre = null; FO.st = 'pausa'; FO.mal = /incompleta|HTTP|fetch|network|load failed/i.test(e.message) ? 'No alcanzó a llegar el lector. Revisa el internet y sigue.' : /[\p{L}]{4,} /u.test(e.message) && !/undefined|not |null|memory/i.test(e.message) ? e.message : 'Se detuvo en esta página. Prueba a seguir.'; KF.luz(false); pintarFo(); }
}
const pausarFo = () => { FO.corre = null; FO.st = FO.tot ? 'pausa' : 'nada'; KF.luz(false); dormirLu(); pintarFo(); };
/** El nombre del libro: lo que diga el archivo, o el primer título que se leyó. Las cámaras ponen nombres que no dicen nada. Pura. */
export function nombreFo(archivo, bloques, dia) { const s = (archivo || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_+]+/g, ' ').trim(); if (s && !/^((img|dsc[nf]?|pxl|image|imagen|fotos?|photo|screenshot|captura( de pantalla)?|scan(ned)?|escane(ad)?o|doc|document[oe]?|untitled)[\s\d().:-]*(wa\d+)?|whatsapp .*|adobe scan.*|camscanner.*|[\d\s().:-]{6,})$/i.test(s)) return archivo; const h = bloques.find((b) => b.k === 'h' && b.x.length > 2 && b.x.length < 90 && /\p{L}{3}/u.test(b.x)); return h ? h.x.replace(/[.:]+$/, '') : `Páginas del ${dia}`; }
/** De las hojas leídas a los párrafos y las fotos del libro. Pura. */
export function deHojasFo(hojas, l) { const l2 = hojas.filter(Boolean); const rs = parejosLu(l2, l); const imagenes = {}; l2.forEach((h, i) => { rs[i] ||= []; if (h.foto) { const k = 'hoja' + (h.i + 1); imagenes[k] = h.foto; rs[i].foto = k; } }); return { bloques: aParrafos(rs), imagenes }; }
async function terminarPapel() {
  FO.st = 'armando'; pintarFo(); const dia = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long' }); const { bloques, imagenes } = deHojasFo(FO.hojas, FO.l); let x;
  try { const t = FO.doc?.titulo || ''; x = armarLibro({ bloques, imagenes, titulo: /^(untitled|microsoft|scan|sin t[íi]tulo|document|.*\.(docx?|indd|odt|pdf|tiff?)$)/i.test(t) ? '' : t, autor: FO.doc?.autor || '', portada: FO.hojas.find(Boolean)?.tapa || null, idioma: FO.l }, 'Escaneado', nombreFo(FO.n || FO.archivos[0]?.name, bloques, dia)); } catch (e) { console.warn(e); FO.st = 'pausa'; FO.mal = 'No encontré letras en estas páginas. Prueba con más luz y con la hoja plana.'; pintarFo(); return; }
  const { l } = await ponerLibro(x); const n = leidasFo(); const lista = (k) => FO.hojas.filter((h) => h?.[k]).map((h) => num(h.i + 1)).slice(0, 12).join(', '); const malas = lista('mala'); const rotas = lista('rota'); FO.ult = l.id; const aqui = location.hash === '#/papel'; await limpiarFo(); dormirLu(); if (aqui) KF.andar(`#/libro/${l.id}`);
  KF.avisar(rotas ? `No pude abrir la imagen de las páginas ${rotas}. Lo demás ya es un libro.` : malas ? `Salieron borrosas las páginas ${malas}. Dejé su foto en el libro, junto a lo que alcancé a leer.` : `Listo: leí ${plural(n, 'página', 'páginas')}. Ya es un libro.`, aqui ? undefined : ['fo-abrir', 'Abrir']);
}

// ---- La pantalla ----
const demoraFo = () => { const m = Math.round((FO.ms * quedanFo()) / 60000); return !FO.ms ? '' : m < 1 ? 'Falta menos de un minuto.' : `Faltan unos ${m} min.`; };
const miraFo = () => { if (!ultimaFo) return ''; const { u, h } = ultimaFo; const t = h.ls.filter((x) => x.s.length > 24).slice(0, 2).map((x) => x.s).join(' '); return `<figure class="mira-fo ${sinMover() ? 'quieta-fo' : 'anda'}" style="--w:${h.w};--h:${h.h}"><div><img src="${u}" alt=""><svg viewBox="0 0 ${h.w} ${h.h}" preserveAspectRatio="none" aria-hidden="true">${h.ls.map((x, i) => `<rect x="${x.x}" y="${h.h - x.y - x.t}" width="${x.x2 - x.x}" height="${x.t}" style="animation-delay:${Math.round((i * 900) / h.ls.length)}ms"/>`).join('')}</svg></div><figcaption><b>${`Página ${num(h.i + 1)}`}</b>${t ? `<q>${esc(t)}</q>` : `<span>${h.n < 6 ? 'Sin letras: queda como dibujo.' : ''}</span>`}</figcaption></figure>`; };
const mesaFo = () => `<ul class="mesa-fo">${FO.archivos.map((f, i) => { if (!vistasFo.has(f)) vistasFo.set(f, URL.createObjectURL(f)); return `<li><img src="${vistasFo.get(f)}" alt="${`Página ${i + 1}`}" loading="lazy">${soloIco('fo-quitar', 'cerrar', `Quitar la página ${i + 1}`, { i })}</li>`; }).join('')}</ul>`;
const traeFo = (fuerte) => `${ES_ANDROID || matchMedia('(pointer:coarse)').matches ? boton('fo-camara', FO.tot ? 'Otra foto' : 'Tomar foto', { ico: 'imagen', clase: fuerte ? 'fuerte-b' : '' }) : ''}${boton('fo-traer', FO.tot ? 'Agregar más' : 'Escoger fotos o un PDF', { ico: 'mas' })}`;
const PESA_FO = () => `La primera vez se baja el lector, ${num(Math.max(1, Math.round(FO.mb)))} MB. Después funciona sin internet, y las fotos no salen de este equipo.`;
const cuerpoFo = () => {
  const n = leidasFo(); const mal = FO.mal ? `<p class="mal" role="alert">${esc(FO.mal)}</p>` : '';
  if (FO.st === 'bajando') return `<p role="status">Bajando el lector, una sola vez</p><progress class="ancho" id="va-fo" max="100" value="${Math.round(FO.va * 100)}"></progress><p class="acciones">${boton('fo-pausa', 'Parar')}</p>${miraFo()}`;
  if (FO.st === 'armando') return '<p role="status">Armando el libro</p>';
  if (FO.st === 'leyendo') return `<p role="status">${`Voy en la página ${num(Math.min(FO.tot, n + 1))} de ${num(FO.tot)}.`} ${demoraFo()}</p><progress class="ancho" max="${FO.tot}" value="${n}"></progress><p class="acciones">${boton('fo-pausa', 'Pausar', { ico: 'pausa' })}</p>${miraFo()}<p class="nota">Puedes usar lo demás de la app mientras tanto. Si la cierras, no se pierde lo leído.</p>`;
  if (FO.st === 'pausa') return `${mal}<p>${n ? `Van ${num(n)} de ${plural(FO.tot, 'página', 'páginas')}.` : plural(FO.tot, 'página por leer', 'páginas por leer')}</p><progress class="ancho" max="${FO.tot}" value="${n}"></progress><p class="acciones">${n < FO.tot ? boton('fo-leer', n ? 'Seguir leyendo' : 'Leer las páginas', { ico: 'play', clase: 'fuerte-b' }) : ''}${n ? boton('fo-armar', 'Hacer el libro con lo leído', { ico: 'libro' }) : ''}${boton('fo-soltar', 'Quitar', { clase: 'peligro' })}</p>${miraFo()}`;
  if (FO.pdf) return `${mal}<p>${esc(FO.n)}</p><p>${`Son ${plural(FO.tot, 'foto de página', 'fotos de páginas')}, sin letras adentro. Las puedo leer y hacer de esto un libro.`}</p><p class="acciones">${boton('fo-leer', 'Leer las páginas', { ico: 'libro', clase: 'fuerte-b' })}${boton('fo-soltar', 'Quitar')}</p>${FO.mb ? `<p class="nota">${PESA_FO()}</p>` : ''}`;
  if (FO.tot) return `${mal}${mesaFo()}<p class="acciones">${boton('fo-leer', FO.tot > 1 ? `Leer las ${num(FO.tot)} páginas` : 'Leer la página', { ico: 'libro', clase: 'fuerte-b' })}${traeFo(false)}</p>${FO.mb ? `<p class="nota">${PESA_FO()}</p>` : ''}`;
  return `<p>Una foto de cada página de un libro, unas fotocopias o un PDF escaneado se vuelven un libro: lo lees con tu letra, lo oyes y buscas adentro.</p><p class="acciones">${traeFo(true)}</p><ul class="mira-u"><li>Luz pareja, sin la sombra de tu mano.</li><li>La hoja lo más plana posible y llenando la foto.</li><li>Si queda un poco torcida, no importa.</li></ul><p class="nota">Lee letra impresa en nueve idiomas. La letra a mano todavía no.</p>`;
};
export const vPapel = () => `${miga('estante', 'Estante')}<h1>Leer lo que está en papel</h1><section class="papel-fo" id="papel-fo">${cuerpoFo()}</section>`;
/** El renglón que sale en el estante mientras hay páginas por leer. */
export const vPapelAqui = () => (FO.tot && FO.st !== 'nada' ? `<a class="aqui-fo" id="aqui-fo" href="#/papel">${avanceFo()}</a>` : '');
const avanceFo = () => `<b>${FO.st === 'pausa' ? 'Páginas a medio leer' : 'Leyendo tus páginas'}</b><span>${`${num(leidasFo())} de ${num(FO.tot)}`}</span><progress class="ancho" max="${FO.tot}" value="${leidasFo()}"></progress>`;
function pintarFo() { const n = $('#papel-fo'); if (n) { const d = document.activeElement?.dataset?.a; n.innerHTML = cuerpoFo(); if (d?.startsWith('fo-')) $(`[data-a="${d}"]`, n)?.focus({ preventScroll: true }); } const a = $('#aqui-fo'); if (a) { if (FO.st === 'nada') a.remove(); else a.innerHTML = avanceFo(); } }
function latirFo() { const n = $('#va-fo'); if (n) n.value = Math.round(FO.va * 100); }
/** Al entrar: cuánto falta por bajar. */
export async function alAbrirPapel() { if (FO.st === 'leyendo') KF.luz(true); if (FO.st === 'nada' && hayLupa()) { const { mb } = await faltaLu(FO.l); if (mb !== FO.mb) { FO.mb = mb; pintarFo(); } } }
export const accionesFo = {
  'fo-camara': () => $('#camara').click(), 'fo-traer': () => $('#archivo').click(), 'fo-leer': () => leerPapel(), 'fo-pausa': pausarFo, 'fo-armar': () => terminarPapel(), 'fo-soltar': async () => { pausarFo(); await limpiarFo(); FO.mb = (await faltaLu(FO.l)).mb; pintarFo(); }, 'fo-abrir': () => { $('#aviso').hidden = true; KF.andar(`#/libro/${FO.ult}`); },
  'fo-quitar': async (b) => { const [f] = FO.archivos.splice(+b.dataset.i, 1); URL.revokeObjectURL(vistasFo.get(f)); vistasFo.delete(f); FO.tot = FO.archivos.length; pintarFo(); await guardaArchivosFo(); await guardaFo(); }, 'fo-borrar': async () => { await borrarLu(); verPesoFo(); KF.avisar('Quitado. Tus libros se quedan.'); },
};
/** En Ajustes: lo que ocupa el lector de fotos. */
export async function verPesoFo() { const n = $('#fo-peso'); if (!n) return; const mb = await pesaLu(); n.innerHTML = `${mb ? `<p>${`Ya lee fotos sin internet. Ocupa ${num(Math.max(1, Math.round(mb)))} MB.`}</p><p class="acciones">${boton('fo-borrar', 'Borrar el lector', { clase: 'peligro' })}</p>` : '<p>Lee fotos de páginas y PDF escaneados. Se baja una sola vez, la primera vez que lo uses.</p>'}<p class="acciones"><a class="boton" href="#/papel"><span>Leer lo que está en papel</span></a></p><p class="nota">Está hecho con piezas libres, con licencia Apache 2.0: <a href="https://github.com/tesseract-ocr/tesseract" target="_blank" rel="noopener">Tesseract</a>, <a href="https://github.com/mozilla/pdf.js" target="_blank" rel="noopener">pdf.js</a>.</p>`; }
