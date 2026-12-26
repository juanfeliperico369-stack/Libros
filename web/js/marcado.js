// De HTML a bloques. El libro nunca llega a la pantalla como HTML ajeno: se lee, se queda el texto y se vuelve a escribir con lo nuestro.
// Un bloque es { k, x, m }. k: p párrafo · h título · q cita · v verso · li punto · sep pausa · img imagen. m: [inicio, fin, 'i' o 'b'].
const NOMBRADAS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', iexcl: '¡', iquest: '¿', copy: '©', reg: '®', deg: '°', middot: '·', bull: '•', shy: '', ensp: ' ', emsp: ' ', thinsp: ' ', szlig: 'ß', aelig: 'æ', AElig: 'Æ', oelig: 'œ', OElig: 'Œ', oslash: 'ø', Oslash: 'Ø', ordf: 'ª', ordm: 'º', times: '×', euro: '€', pound: '£' };
const TILDES = { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', uml: '\u0308', cedil: '\u0327', ring: '\u030a', caron: '\u030c' };
export const entidades = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (t, e) => { if (e[0] === '#') { const n = /x/i.test(e[1]) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; } if (e in NOMBRADAS) return NOMBRADAS[e]; const m = e.match(/^([a-z])(acute|grave|circ|tilde|uml|cedil|ring|caron)$/i); return m ? (m[1] + TILDES[m[2].toLowerCase()]).normalize('NFC') : t; });
export const atributo = (et, n) => { const m = et.match(new RegExp(`\\s${n}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m ? entidades(m[2] ?? m[3] ?? m[4]) : ''; };
const BLOQUE = /^(p|div|section|article|header|footer|aside|main|figure|figcaption|blockquote|li|ul|ol|dl|dt|dd|h[1-6]|table|tr|pre|hr|body|center|address)$/; const MUDO = /^(script|style|head|title|svg|math|audio|video|object|iframe|template|noscript|rt|rp)$/;
/** { bloques, anclas }: anclas dice en qué bloque cae cada id, para los índices que apuntan a mitad de un archivo. Puro. */
export function aBloques(html) {
  const r = []; const anclas = {}; let x = ''; let m = []; let abre = []; let verso = 0; let cita = 0; let punto = 0; let titulo = 0; let pre = 0; let mudo = ''; let hondo = 0;
  const soltar = () => {
    let t = pre ? x.replace(/\s+$/, '') : x; const corta = t.length - t.trimStart().length; t = t.trim(); const marcas = m.concat(abre.map(([a, k]) => [a, x.length, k])).map(([a, b, k]) => [Math.max(0, a - corta), Math.min(t.length, b - corta), k]).filter(([a, b]) => b > a); m = []; abre = abre.map(([, k]) => [0, k]); x = '';
    if (!t) return; if (/^([*∗⁂❦·•~\-–—_#]\s*){1,7}$/.test(t) && t.length < 16 && !titulo) { r.push({ k: 'sep' }); return; } const b = { k: titulo ? 'h' : verso ? 'v' : cita ? 'q' : punto ? 'li' : 'p', x: t }; if (titulo > 1) b.n = titulo; if (marcas.length) b.m = marcas; r.push(b);
  };
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<!?\/?([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>|<[?!][^>]*>|[^<]+|</gi;
  for (const [t, et0, resto] of html.matchAll(re)) {
    if (et0 === undefined) { if (mudo || t.startsWith('<!') || t.startsWith('<?')) continue; const y = entidades(t.startsWith('<![') ? t.slice(9, -3) : t); if (pre) { x += y.replace(/\r/g, ''); continue; } const z = y.replace(/[ \t\r\n\f]+/g, ' '); x += z[0] === ' ' && (!x || /[ \n]$/.test(x)) ? z.slice(1) : z; continue; }
    const et = et0.toLowerCase().replace(/^\w+:(?!\w+:)/, (p) => (p === 'svg:' ? 'svg' : '')); const cierra = t[1] === '/'; const sola = /\/\s*>$/.test(t);
    if (mudo) { if (et === mudo) { hondo += cierra ? -1 : sola ? 0 : 1; if (hondo <= 0) mudo = ''; } if (et === 'image' && !cierra) { const s = atributo(t, 'xlink:href') || atributo(t, 'href'); if (s) r.push({ k: 'img', i: s, x: '' }); } continue; }
    if (!cierra) { const id = atributo(t, 'id') || (et === 'a' ? atributo(t, 'name') : ''); if (id) { if (BLOQUE.test(et)) soltar(); anclas[id] = r.length; } }
    if (MUDO.test(et)) { if (!cierra && !sola) { mudo = et; hondo = 1; } continue; }
    if (et === 'br') { if (verso || pre || titulo) x += titulo ? ' ' : '\n'; else x = `${x.trimEnd()}\n`; continue; }
    if (et === 'img' || et === 'image') { const s = atributo(t, 'src') || atributo(t, 'xlink:href') || atributo(t, 'href'); if (s) { soltar(); r.push({ k: 'img', i: s, x: atributo(t, 'alt') }); } continue; }
    if (et === 'hr') { soltar(); r.push({ k: 'sep' }); continue; }
    const estilo = /^(i|em|cite|dfn)$/.test(et) ? 'i' : /^(b|strong)$/.test(et) ? 'b' : ''; if (estilo) { if (!cierra) abre.push([x.length, estilo]); else { const i = abre.findLastIndex((y) => y[1] === estilo); if (i >= 0) { const [a] = abre.splice(i, 1)[0]; if (x.length > a) m.push([a, x.length, estilo]); } } continue; }
    if (!BLOQUE.test(et)) { if (et === 'td' || et === 'th') x += cierra ? '  ' : ''; continue; }
    soltar(); const d = cierra ? -1 : sola ? 0 : 1; const clase = cierra ? '' : `${atributo(resto || '', 'class')} ${atributo(resto || '', 'epub:type')}`;
    if (/^h[1-6]$/.test(et)) titulo = cierra || sola ? 0 : +et[1]; if (et === 'pre') pre = Math.max(0, pre + d); if (et === 'blockquote') cita = Math.max(0, cita + d); if (et === 'li') punto = Math.max(0, punto + d);
    if (!cierra && !sola && /\b(poem|poema|verse|verso|stanza|estrofa)\b/i.test(clase) && et !== 'p') { verso = 1; } else if (cierra && verso && /^(div|section|blockquote)$/.test(et)) verso = 0;
  }
  soltar(); return { bloques: r, anclas };
}
