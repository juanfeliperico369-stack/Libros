// Braille: qué puntos lleva cada letra, el paso de un texto a celdas y la vuelta. Los puntos se numeran 1-2-3 a la izquierda y 4-5-6 a la derecha, de arriba abajo.
const BASE_B = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245' };
for (const [i, c] of [...'klmnopqrst'].entries()) BASE_B[c] = BASE_B['abcdefghij'[i]] + '3'; for (const [i, c] of [...'uvxyz'].entries()) BASE_B[c] = BASE_B['abcde'[i]] + '36'; BASE_B.w = '2456';
// Las tildes cambian de una lengua a otra.
const DE_B = { es: 'á12356 é2346 í34 ó346 ú23456 ü1256 ñ12456', pt: 'á12356 é123456 í34 ó346 ú23456 â16 ê126 ô1456 ã345 õ246 à1246 ç12346', fr: 'é123456 è2346 ê126 à12356 â16 î146 ô1456 û156 ù23456 ë1246 ï12456 ü1256 ç12346 œ246', it: 'à12356 è2346 é123456 ì34 ò346 ù23456', de: 'ä345 ö246 ü1256 ß2346', ca: 'à12356 è2346 é123456 í34 ï12456 ò346 ó246 ú23456 ü1256 ç12346', nl: '', en: '', id: '' };
// Los signos y las mayúsculas, solo donde están comprobados.
const SIGNO_B = { es: { '.': '3', ',': '2', ';': '23', ':': '25', '¿': '26', '?': '26', '¡': '235', '!': '235', '-': '36', '«': '236', '»': '236', '"': '236', '“': '236', '”': '236', '(': '126', ')': '345', may: '46' }, en: { ',': '2', ';': '23', ':': '25', '.': '256', '!': '235', '?': '236', "'": '3', '’': '3', '-': '36', may: '6' } }; SIGNO_B.pt = { '.': '3', ',': '2', ';': '23', ':': '25', '?': '26', '!': '235', '-': '36', may: '46' };
const NUM_B = '3456'; export const LENGUAS_B = ['es', 'en', 'pt'];
const ordena = (p) => [...p].sort().join('');
export const letrasB = (l) => Object.fromEntries([...Object.entries(BASE_B).map(([c, p]) => [c, ordena(p)]).sort((a, b) => a[0].localeCompare(b[0])), ...(DE_B[l] || '').split(' ').filter(Boolean).map((x) => [x[0], ordena(x.slice(1))])]);
/** Los puntos como un carácter de Braille: '125' → ⠓. */
export const celdaB = (p) => String.fromCharCode(0x2800 + [...p].reduce((a, n) => a + (1 << (n - 1)), 0)); export const puntosB = (c) => [1, 2, 3, 4, 5, 6].filter((n) => (c.charCodeAt(0) - 0x2800) & (1 << (n - 1))).join('');
/** Las cuatro tandas: la primera se aprende y las otras salen de ella. */
export const TANDAS_B = ['abcdefghij', 'klmnopqrst', 'uvxyzw'];
/** Un texto en Braille de grado 1. Devuelve { x, raros } con lo que no supo pasar. Pura. */
export function aBraille(t, l = 'es') {
  const L = letrasB(l); const G = SIGNO_B[l] || SIGNO_B.es; const raros = new Set(); let x = ''; let num = false;
  for (const c of t.normalize('NFC')) {
    if (/\d/.test(c)) { if (!num) x += celdaB(NUM_B); num = true; x += celdaB(BASE_B['jabcdefghi'[+c]]); continue; } if (num && /[.,]/.test(c)) { x += celdaB(G[c]); continue; } const b = c.toLowerCase(); if (num && /[a-j]/.test(b)) x += celdaB(l === 'en' ? '56' : '5'); num = false;
    if (/\s/.test(c)) x += c === '\n' ? '\n' : '\u2800'; else if (L[b]) x += (c !== b ? celdaB(G.may) : '') + celdaB(L[b]); else if (G[c]) x += celdaB(G[c]); else { raros.add(c); x += '\u2800'; }
  } return { x, raros: [...raros] };
}
/** De celdas a letras. Lo que puede ser dos cosas se decide por lo que lleva al lado. Pura. */
export function deBraille(x, l = 'es') {
  const v = new Map(Object.entries(letrasB(l)).map(([c, p]) => [p, c])); const G = SIGNO_B[l] || SIGNO_B.es; const s = new Map(Object.entries(G).filter(([c]) => c !== 'may' && !'¿¡«“’'.includes(c)).map(([c, p]) => [p, c])); let r = ''; let may = false; let num = false;
  const q = [...x]; q.forEach((c, i) => {
    if (c === '\u2800' || c === ' ' || c === '\n') { r += c === '\n' ? c : ' '; num = false; may = false; return; } const p = puntosB(c); if (p === NUM_B) { num = true; return; } if (num) { const d = 'jabcdefghi'.split('').findIndex((y) => BASE_B[y] === p); if (d >= 0) { r += d; return; } if (p === '3' || p === '2' || p === '256') { r += s.get(p) || ''; return; } num = false; if (p === '5' || p === '56') return; }
    if (p === G.may && v.has(puntosB(q[i + 1] || '\u2800'))) { may = true; return; } if (v.has(p)) { const y = v.get(p); r += may ? y.toUpperCase() : y; may = false; return; }
    const abre = !i || q[i - 1] === '\u2800' || q[i - 1] === '\n'; r += l === 'es' && p === '26' && abre ? '¿' : l === 'es' && p === '235' && abre ? '¡' : l === 'es' && p === '236' ? (abre ? '«' : '»') : s.get(p) || '?';
  }); return r;
}
/** Un renglón de papel Braille lleva 28 celdas; se parte por palabras. */
export const renglonesB = (x, ancho = 28) => x.split('\n').flatMap((p) => { const r = []; let y = ''; for (const w of p.split('\u2800')) { if (y && y.length + 1 + w.length > ancho) { r.push(y); y = w; } else y += (y ? '\u2800' : '') + w; } r.push(y); return r; });
/** Para una impresora Braille: el código de siempre, el que entienden casi todas (BRF). */
const ASCII_B = ' A1B\'K2L@CIF/MSP"E3H9O6R^DJG>NTQ,*5<-U8V.%[$+X!&;:4\\0Z7(_?W]#Y)=';
export const aBrf = (x) => renglonesB(x).map((r) => [...r].map((c) => ASCII_B[c.charCodeAt(0) - 0x2800]).join('')).reduce((a, r, i) => a + (i && i % 25 === 0 ? '\f' : '') + r + '\r\n', '');
