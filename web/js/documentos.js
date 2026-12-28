// Documentos: abrir uno, editarlo, pasarlo a otro formato o hacerlo más liviano. Todo en el equipo, y el original no se toca.
import { esc, plural } from './base.js';
import { ICO } from './iconos.js';
import { boton } from './vistas.js';
import { GENEROS, desarmar, idT, nuevaObra } from './obra.js';
import { aPdf } from './impreso.js';
import { aWord } from './oficina.js';
import { aCsv, aXlsx } from './calculo.js';
import { FUERZAS_L, aligeraZip, aligerar, fotoL, pesoL } from './ligero.js';
import { ACEPTA_D, abrirDocumento } from './traer.js';
import { aEpub, aLetra, aMarkdown, aPagina, aTexto, documentoO } from './exportar.js';

const DD = { f: null, q: 'medio', r: null, e: '' }; let KD = {};
const A_D = [['docx', 'Word'], ['pdf', 'PDF'], ['xlsx', 'Excel'], ['epub', 'EPUB'], ['html', 'Página web'], ['md', 'Markdown'], ['csv', 'CSV'], ['txt', 'Texto']];
/** Un documento en el formato pedido: { b: archivo, faltan: letras que ese formato no tiene }. */
export async function enFormato(v, d, o) {
  const tipo = { html: 'text/html', md: 'text/markdown', txt: 'text/plain', csv: 'text/csv' }[v]; if (v === 'pdf') { const { blob, faltan } = aPdf(d); return { b: blob, faltan }; } if (tipo) return { b: new Blob([v === 'html' ? aPagina(d) : v === 'md' ? aMarkdown(d) : v === 'csv' ? aCsv(d) : o && o.ge === 'cancion' ? aLetra(o) : aTexto(d)], { type: tipo }), faltan: [] };
  const b = v === 'docx' ? aWord(d.h?.ix ? { ...d, marcas: aPdf(d).marcas } : d) : v === 'xlsx' ? aXlsx(d) : aEpub(d, o.id); return { b: await aligeraZip(b).catch(() => b), faltan: [] };
}
export const avisoFaltan = (l) => `El PDF que hago solo tiene letras latinas: ${plural(l.length, 'signo quedó', 'signos quedaron')} por fuera. Sácalo en Word y de ahí a PDF.`;
/** Un archivo vuelto obra del taller. */
export async function obraDeArchivo(f, ge = 'documento') { const d = await abrirDocumento(f); const o = desarmar(d, !GENEROS[ge][3]); o.ge = ge; return { o, aviso: d.aviso || '' }; }

export function vDocumentos() {
  const { f, r } = DD; const cab = `<p class="miga"><a href="#/taller">${ICO.atras}Taller</a></p><h1>Documentos</h1><p class="autor">Edítalos, pásalos a otro formato o hazlos más livianos.</p>`; if (!f) return `${cab}<p class="acciones">${boton('d-escoge', 'Escoger un documento', { ico: 'mas', clase: 'fuerte-b' })}${boton('d-fotos', 'Unir fotos en un PDF')}</p><p class="nota">Word, Excel, PowerPoint, PDF, EPUB, OpenDocument, RTF, Markdown, CSV, páginas web, texto y fotos. Nada sale de tu equipo.</p>`;
  const aprieta = /\.(pdf|docx|xlsx|pptx|epub|odt|ods|cbz|jpe?g|png|webp)$/i.test(f.name) || /^image\//.test(f.type); return `${cab}<section class="doc-d"><h2>${esc(f.name)}</h2><p class="nota">${pesoL(f.size)}</p><p class="acciones">${boton('d-edita', 'Editarlo', { ico: 'nota', clase: 'fuerte-b' })}${boton('d-escoge', 'Escoger otro')}</p></section><p id="va-d" role="status">${DD.e}</p>
  ${aprieta ? `<section><h2>Hacerlo más liviano</h2><div class="opc" role="radiogroup" aria-label="Cuánto apretarlo">${FUERZAS_L.map(([k, n]) => `<button type="button" role="radio" aria-checked="${DD.q === k}" data-a="d-fuerza" data-v="${k}">${n}</button>`).join('')}</div>${r && r !== f ? `<p class="antes-d"><b>${pesoL(f.size)}</b>${ICO.adelante}<b>${pesoL(r.size)}</b></p><p class="acciones">${boton('d-guarda', 'Guardarlo', { ico: 'compartir', clase: 'fuerte-b' })}</p>` : r ? '<p><b>Ya estaba tan liviano como se puede con esta fuerza.</b></p>' : `<p class="acciones">${boton('d-aprieta', 'Apretarlo', { ico: 'abajo' })}</p>`}<p class="nota">Se achican las fotos y se empaca mejor. El texto queda igual, y tu archivo original no se toca.</p></section>` : ''}
  <section><h2>Pasarlo a otro formato</h2><p class="acciones">${A_D.filter(([k]) => !f.name.toLowerCase().endsWith(`.${k}`)).map(([k, n]) => boton('d-a', n, { d: { v: k } })).join('')}</p></section>`;
}
const vaD = (t) => { DD.e = t; const n = document.querySelector('#va-d'); if (n) n.textContent = t; }; const sinExt = (n) => n.replace(/\.[^.]*$/, '');
const escoge = (fn, varios) => { const n = document.createElement('input'); n.type = 'file'; if (varios) { n.multiple = true; n.accept = 'image/*'; } else if (!window.LBAndroid) n.accept = ACEPTA_D; n.addEventListener('change', () => { if (n.files.length) fn(varios ? [...n.files] : n.files[0]); }); n.click(); };
/** Muestra lo que se está haciendo y cuenta si algo falla. */
async function conAviso(t, fn) { vaD(t); await new Promise((r) => { setTimeout(r, 30); }); try { await fn(); vaD(''); } catch (e) { vaD(''); KD.avisar(e.message); } }
export const HACE_D = {
  'd-escoge': () => escoge(async (f) => { Object.assign(DD, { f, r: null, e: '' }); await KD.pintar(); }), 'd-fuerza': async (b) => { DD.q = b.dataset.v; DD.r = null; await KD.pintar(); }, 'd-edita': () => KD.edita(DD.f),
  'd-aprieta': () => conAviso('Apretándolo', async () => { DD.r = await aligerar(DD.f, DD.q); DD.e = ''; await KD.pintar(); }), 'd-guarda': () => { const { f, r } = DD; const foto = r.type === 'image/jpeg'; return KD.bajar(foto ? `${sinExt(f.name)} liviana.jpg` : f.name.replace(/(\.[^.]*)$/, ' liviano$1'), r); },
  'd-a': (b) => conAviso('Pasándolo', async () => { const { v } = b.dataset; const { o } = await obraDeArchivo(DD.f); const d = documentoO(o); const { b: x, faltan } = await enFormato(v, d, o); await KD.bajar(`${sinExt(DD.f.name)}.${v}`, x); if (faltan.length) KD.avisar(avisoFaltan(faltan)); }),
  'd-fotos': () => escoge(async (l) => { KD.avisar('Uniendo las fotos'); try { const o = nuevaObra('', 'documento'); o.d = { pl: 'libre', pa: 'carta', mg: 'e', ho: 0, fu: 'voz', ta: 11, il: 1.2, sp: 6, pr: 0, ju: 0, co: 1, lc: 0, nu: 0, en: '', pi: '', fo: '' }; const ps = []; for (const f of l.slice(0, 100)) { if (ps.length) ps.push({ id: idT('t'), x: '', s: [], h: [], e: { k: 'corte' } }); ps.push({ id: idT('t'), x: '', s: [], h: [], e: { k: 'img', w: 100, ...await fotoL(f, { max: 1700, cal: 0.78 }) } }); } o.p = [{ id: idT('p'), t: '', g: '', f: '', ps }]; const { blob } = aPdf({ ...documentoO(o), ti: '', sola: 1 }); await KD.bajar(`${sinExt(l[0].name)}.pdf`, blob); } catch (e) { KD.avisar(e.message); } }, true),
};
export const iniciarDocumentos = (k) => { KD = k; };
