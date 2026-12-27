// El significado de una palabra: qué quiere decir, dónde se dice así y de dónde viene. Lo cuenta Wikcionario.
import { UI, esc, plural } from './base.js';
import { EN_LENGUA } from './paises.js';
import { ICO } from './iconos.js';

/** Una ficha de Wikcionario en limpio: { lengua, origen, otras, sentidos: [{ clase, d, donde, uso, sin, feo }], de }. Prefiere la lengua del libro. de: la palabra de la que esta es una forma. Pura. */
export const LENGUA_W = { es: 'Español', en: 'Inglés', pt: 'Portugués', fr: 'Francés', it: 'Italiano', de: 'Alemán', ca: 'Catalán', nl: 'Neerlandés' };
export function fichaW(t, lengua = 'es') {
  const partes = `\n${t}`.split(/\n== (?=[^=])/).slice(1).map((s) => ({ n: s.slice(0, s.indexOf(' ==')), s })).filter((p) => !/^Referencias/.test(p.n)); if (!partes.length) return null; const p = partes.find((x) => x.n === LENGUA_W[lengua]) || partes.find((x) => x.n === 'Español') || partes[0];
  const r = { lengua: p.n, origen: '', otras: partes.filter((x) => x !== p).map((x) => x.n), sentidos: [], de: '' }; let clase = ''; let en = ''; let s = null; const limpio = (x) => x.replace(/\[cita requerida\]/g, '').replace(/^\([^)]*\) (?=\p{Lu})/u, '').trim(); const nuevo = (d) => { s.d = limpio(d); if (/^\(Carica|^\(/.test(d) && !s.d) s.d = d; };
  for (const x of p.s.split('\n').map((y) => y.trim()).filter(Boolean).slice(1)) {
    const h = x.match(/^=+ ?(.+?) ?=+$/); if (h) { s = null; en = /^Etimolog/i.test(h[1]) ? 'origen' : /traducc|conjug|véase|locuc|referen|declin|informaci|pronunci/i.test(h[1]) ? '' : 'clase'; clase = en === 'clase' ? h[1] : ''; continue; }
    if (en === 'origen') { if (!r.origen && !/^Si puedes|^\W*$/.test(x)) r.origen = x; continue; } if (en !== 'clase') continue;
    const n = x.match(/^\d+(?:\.\d+)?(?:\s+(.*))?$/); if (n) { s = { clase, d: '', donde: '', uso: '', sin: '', feo: 0, tema: n[1]?.length < 24 ? n[1] : '' }; r.sentidos.push(s); if (n[1]?.length >= 24) nuevo(n[1]); continue; } if (!s) continue;
    const k = x.match(/^(Ámbito|Uso|Sinónimos?|Ejemplos?|Antónimos?|Hip[óe]r?[óo]nimos?|Hipónimos?|Relacionad[oa]s?|Variantes?|Derivad[oa]s?):\s*(.*)$/); if (!k) { if (!s.d) nuevo(x); continue; } const v = k[2].replace(/\.$/, ''); if (k[1] === 'Ámbito') s.donde = v; else if (k[1] === 'Uso') { s.uso = v; if (/malsonante|vulgar|ofensiv|despectiv/i.test(v)) s.feo = 1; } else if (/^Sin/.test(k[1])) s.sin = v;
  }
  r.sentidos = r.sentidos.filter((x) => x.d); const f = r.sentidos.length && r.sentidos.every((x) => FORMA_W.test(x.d)) ? r.sentidos[0].d.match(FORMA_W) : null; if (f) r.de = f[1]; return r.sentidos.length ? r : null;
}
const FORMA_W = /^(?:Forma|Primera|Segunda|Tercera|Gerundio|Participio|Infinitivo|Plural|Pasado|Presente|Femenino|Masculino|Pretérito|Comparativo|Superlativo)[^.]*? de (?:la |el )?[«"']?([\p{L}-]+)[»"']?(?:\s*\([^)]*\))?\.?$/u;
const vSentido = (s) => `<li><small>${esc([s.clase, s.tema].filter(Boolean).join(' · '))}</small>${esc(s.d)}${s.donde ? `<span class="donde-w">${ICO.lugar || ''}Se dice en ${esc(s.donde)}</span>` : ''}${s.uso ? `<span class="nota">Uso ${esc(s.uso)}</span>` : ''}${s.sin ? `<span class="nota">También: ${esc(s.sin)}</span>` : ''}</li>`;
/** Los sentidos vulgares se avisan y se abren con un toque: la app es para todas las edades. Pura. */
export function vFichaW(r) { const bien = r.sentidos.filter((s) => !s.feo).slice(0, 7); const feos = r.sentidos.filter((s) => s.feo); return `<p class="nota">En ${UI === 'es' ? r.lengua.toLowerCase() : EN_LENGUA[r.lengua]}</p>${bien.length ? `<ol class="sentidos">${bien.map(vSentido).join('')}</ol>` : ''}${feos.length ? `<details><summary>${plural(feos.length, 'sentido vulgar u ofensivo', 'sentidos vulgares u ofensivos')}</summary><ol class="sentidos">${feos.map(vSentido).join('')}</ol></details>` : ''}${r.origen ? `<h3>De dónde viene</h3><p>${esc(r.origen)}</p>` : ''}${r.otras.length ? `<p class="nota">La misma palabra existe en ${r.otras.slice(0, 5).map((x) => x.toLowerCase()).join(', ')}.</p>` : ''}`; }
const sinHtml = (h) => h.replace(/<(style|sup)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' })[e]).replace(/\s+/g, ' ').trim();
/** La misma ficha, sacada del Wikcionario en inglés, que explica palabras de todas las lenguas. Para cuando la app no está en español. Pura. */
export function fichaI(j, l) {
  const r = { lengua: l, origen: '', otras: [], sentidos: [], de: '' }; let formas = 0; for (const g of j?.[l] || []) for (const x of g.definitions || []) { const d = sinHtml(x.definition || ''); if (!d) continue; r.sentidos.push({ clase: g.partOfSpeech || '', d, donde: '', uso: '', sin: '', tema: '', feo: /\((?:[^)]*\b)?(?:vulgar|offensive|derogatory|slur)\b/i.test(d) ? 1 : 0 }); if (/form-of-definition/.test(x.definition)) { formas++; r.de ||= (x.definition.match(/mention[^>]*>\s*<a[^>]*title="([^"#]+)"/) || [])[1] || ''; } }
  if (formas !== r.sentidos.length) r.de = ''; return r.sentidos.length ? r : null;
}
export const pedirW = async (w, l) => { if (UI !== 'es') { const q = await fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(w)}`, { signal: AbortSignal.timeout?.(12000) }); if (q.status === 404) return null; if (!q.ok) throw new Error(q.status); return fichaI(await q.json(), l); } const u = `https://es.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(w)}`; const r = await fetch(u, { signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw new Error(r.status); return fichaW(Object.values((await r.json()).query?.pages || {})[0]?.extract || '', l); };
