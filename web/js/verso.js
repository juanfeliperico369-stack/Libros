// Contar versos en español: sílabas con sus sinalefas, el acento del final y la rima. Todo puro. Regla de siempre: aguda suma una, esdrújula resta una.
import { llano } from './base.js';
const FUERTE = 'aeoáéíóú'; const VOCV = 'aeiouáéíóúü'; const esVo = (c) => !!c && VOCV.includes(c); const MUTA = /^(?:[bcfgp][lr]|[dt]r|ch|ll|rr|qu|gu(?=[eiéí]))/;
/** Las sílabas de una palabra: «cigüeña» son ci, güe, ña. */
export function silabasDe(palabra) {
  const p = palabra.toLowerCase().normalize('NFC').replace(/[^\p{L}]/gu, ''); if (!p) return []; const nu = []; let i = 0; const vocal = (k) => esVo(p[k]) || (p[k] === 'y' && (k === p.length - 1 || !esVo(p[k + 1])));
  while (i < p.length) { if (!vocal(i) || (p[i] === 'u' && ((p[i - 1] === 'q') || (p[i - 1] === 'g' && 'eiéí'.includes(p[i + 1] || '-'))))) { i++; continue; } let j = i + 1; while (j < p.length) { const a = p[j - 1]; let b = p[j]; if (b === 'h' && vocal(j + 1) && !(FUERTE.includes(a) && FUERTE.includes(p[j + 1]))) b = p[j + 1]; if (!esVo(b) && !(b === 'y' && vocal(j))) break; if (FUERTE.includes(a) && FUERTE.includes(b)) break; if (a === b && b !== 'u') break; j += p[j] === 'h' ? 2 : 1; if (j - i >= 3 && j < p.length && esVo(p[j])) break; } nu.push([i, j]); i = j; }
  if (!nu.length) return [p]; const cortes = [0]; for (let k = 1; k < nu.length; k++) { const a = nu[k - 1][1]; const z = nu[k][0]; const con = p.slice(a, z); let c = a; if (con.length === 2) c = MUTA.test(con) ? a : a + 1; else if (con.length === 3) c = MUTA.test(con.slice(1)) ? a + 1 : a + 2; else if (con.length > 3) c = a + 2; cortes.push(c); } return cortes.map((c, k) => p.slice(c, cortes[k + 1]));
}
/** Dónde cae la fuerza, contando desde el final: 1 aguda, 2 llana, 3 esdrújula. */
export function fuerzaDe(s) { const n = s.length; const t = s.findIndex((x) => /[áéíóú]/.test(x)); if (t >= 0) return n - t; return n === 1 || !/[aeiouns]$/.test(s[n - 1]) || /[aeou]y$/.test(s[n - 1]) ? 1 : 2; }
const ABRE_V = /^h?[aeiouáéíóúü]/; const HIATO = /^h?(?:u|i)[aeoáéó]/;
/** Un verso medido: { n: sílabas, k: fuerza del final, s: cuántas sinalefas, r: desde la última vocal fuerte }. */
export function medirV(x) {
  const w = (x.match(/[\p{L}’']+/gu) || []).map((y) => y.replace(/[’']/g, '')); if (!w.length) return null; const l = w.map(silabasDe); let n = 0; let s = 0; l.forEach((y, i) => { n += y.length; const an = l[i - 1]; const p = w[i].toLowerCase(); const entre = p === 'y' && ABRE_V.test((w[i + 1] || '').toLowerCase()); if (an && !entre && (/[aeiouáéíóúü]$/.test(an.at(-1)) || /^(?:y|muy|soy|voy|hay|rey|ley|estoy|doy)$/i.test(w[i - 1])) && (ABRE_V.test(p) || p === 'y') && !HIATO.test(p)) { n--; s++; } });
  const u = l.at(-1); const k = fuerzaDe(u); const ton = u.length - k; let r = u.slice(ton).join(''); const h = [...r]; let i = h.findIndex((c) => /[áéíóú]/.test(c)); if (i < 0) { i = h.findIndex((c, q) => esVo(c) && !((h[q - 1] === 'q' || h[q - 1] === 'g') && c === 'u' && 'eiéí'.includes(h[q + 1] || '-'))); if (i >= 0 && 'iu'.includes(h[i]) && 'aeo'.includes(h[i + 1] || '-')) i++; } r = i >= 0 ? h.slice(i).join('') : r; return { n: n + (k === 1 ? 1 : k > 2 ? -1 : 0), k, s, r };
}
const igualR = (r) => llano(r).replace(/ll/g, 'y').replace(/v/g, 'b').replace(/h/g, '').replace(/z/g, 's').replace(/c(?=[ei])/g, 's').replace(/[y]$/, 'i'); const soloV = (r) => { const v = igualR(r).replace(/[^aeiou]/g, ''); return v.length > 2 ? v[0] + v.at(-1) : v.length === 2 && r.length === 2 && /^[aeo][iu]$/.test(v) ? v[0] : v; };
/** Un poema medido: por renglón, sus sílabas, la letra de su rima y si es toda la rima o solo las vocales. */
export function metrica(texto) {
  const l = texto.split('\n').map(medirV); const con = new Map(); const aso = new Map(); const suma = (m, k) => m.set(k, (m.get(k) || 0) + 1); for (const v of l) if (v) { suma(con, igualR(v.r)); suma(aso, soloV(v.r)); } const letra = new Map(); const da = (k) => { if (!letra.has(k)) letra.set(k, String.fromCharCode(97 + (letra.size % 26))); return letra.get(k); };
  return l.map((v) => { if (!v) return null; const c = igualR(v.r); const a = soloV(v.r); const total = con.get(c) > 1; return { n: v.n, s: v.s, k: v.k, r: total ? da(`c${c}`) : aso.get(a) > 1 ? da(`a${a}`) : '', e: total ? 1 : 0 }; });
}
/** La medida que más se repite y los renglones que se salen por poco: casi siempre son descuidos. */
export function comoSuena(texto) { const l = metrica(texto); const v = l.map((x, i) => x && [i, x.n]).filter(Boolean); if (v.length < 3) return { m: 0, fuera: [] }; const c = new Map(); for (const [, n] of v) c.set(n, (c.get(n) || 0) + 1); const [m, k] = [...c].sort((a, b) => b[1] - a[1])[0]; return k / v.length >= 0.5 ? { m, todos: k === v.length, fuera: v.filter(([, n]) => n !== m && Math.abs(n - m) <= 2) } : { m: 0, fuera: [] }; }
