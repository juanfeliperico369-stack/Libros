// La cartilla: en qué orden llegan las letras, qué palabras ya se pueden leer con las que uno tiene y qué ejercicio toca. Todo puro: no toca la pantalla.
import { LAMINAS_M, PASOS_M } from './laminario.js';

const SILABEA = new Set(['es', 'pt', 'it', 'ca', 'id']); const VOCAL_M = /^[aeiouáéíóúàèìòùâêôãõïüäöyœ]/i; 
export const barajaM = (l, az) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const pasosDe = new Map();
export const pasosM = (l) => { if (!pasosDe.has(l)) pasosDe.set(l, (PASOS_M[l] || PASOS_M.es).split('/').map((p) => p.split(' '))); return pasosDe.get(l); };
/** Una palabra partida en lo que se lee junto: «queso» → qu·e·s·o. */
export function trozosM(w, l) { const g = pasosM(l).flat().sort((a, b) => b.length - a.length); const r = []; let x = w.toLowerCase(); const en = w; let i = 0; while (x) { let t = g.find((y) => x.startsWith(y)) || x[0]; if (t === 'gu' && l === 'es' && !/^gu[eiéí]/.test(x)) t = 'g'; r.push(en.slice(i, i + t.length)); i += t.length; x = x.slice(t.length); } return r; }
/** En qué paso se puede leer cada palabra con dibujo. */
const cuandoM = (w, l) => { const p = pasosM(l); return Math.max(...trozosM(w, l).map((t) => { const i = p.findIndex((y) => y.includes(t.toLowerCase())); return i < 0 ? p.length - 1 : i; })); };
const listasM = new Map();
export function palabrasM(l) { if (!listasM.has(l)) listasM.set(l, LAMINAS_M.filter((x) => !/[ ]/.test(x[l])).map((x, i) => ({ i: LAMINAS_M.indexOf(x), d: x.d, w: x[l], p: cuandoM(x[l], l) }))); return listasM.get(l); }
/** Las sílabas de un paso: la letra nueva con las vocales. En las lenguas donde la letra engaña, no hay: se oye la palabra entera. */
export function silabasM(l, paso) {
  if (!SILABEA.has(l)) return []; const v = l === 'id' ? ['a', 'i', 'u', 'e', 'o'] : ['a', 'e', 'i', 'o', 'u']; if (!paso) return v; const mala = { es: { c: /[ei]/, z: /[ei]/, g: /[ei]/, qu: /[aou]/, gu: /[aou]/, k: /$^/, rr: /./, 'ü': /./, x: /./, w: /./ }, pt: { c: /[ei]/, g: /[ei]/, qu: /[aou]/, gu: /[aou]/, 'ç': /[ei]/, rr: /./ }, ca: { c: /[ei]/, g: /[ei]/, qu: /[aou]/, gu: /[aou]/, 'ç': /[ei]/, rr: /./, 'l·l': /./, ss: /./, ix: /./, tx: /./, ig: /./, tg: /./, tj: /./ }, it: { c: /[ei]/, g: /[ei]/, ch: /[aou]/, gh: /[aou]/, gl: /[aeou]/, sc: /[aou]/, qu: /[u]/, h: /./ } }[l] || {};
  return pasosM(l)[paso].filter((c) => !VOCAL_M.test(c) && c !== '-').flatMap((c) => v.filter((x) => !(mala[c]?.test(x))).map((x) => c + x));
}
/** Un ejercicio. que: oye (suena y se toca), lee (se lee y se busca el dibujo), arma (se ponen las letras), traza (con el dedo). flojas: palabras que costaron. Puro. */
export function tocaM(l, paso, n, flojas = [], az = Math.random) {
  const todas = palabrasM(l); const ya = todas.filter((x) => x.p <= paso); const nuevas = ya.filter((x) => x.p === paso); const s = silabasM(l, paso); const letras = pasosM(l)[paso]; const uno = (y) => y[Math.floor(az() * y.length)];
  const debe = n % 4 === 3 ? ya.filter((x) => flojas.includes(x.w)) : []; const de = debe.length ? debe : nuevas.length && az() < 0.7 ? nuevas : ya; const w = de.length ? uno(de) : null; const orden = ['traza', 'oye', 'oye', 'lee', 'arma', 'oye', 'lee', 'arma']; let que = debe.length ? 'lee' : orden[n % orden.length];
  if ((que === 'lee' && ya.length < 3) || (que === 'arma' && !w) || (que === 'oye' && !s.length && ya.length < 3)) que = s.length ? 'oye' : 'traza';
  if (que === 'traza') { const c = letras.filter((x) => x.length === 1 && x !== '-'); return { que, x: uno(c.length ? c : letras) }; }
  if (que === 'oye') { if (s.length) { const x = uno(s); const otras = barajaM([...new Set([...s, ...(paso > 1 ? silabasM(l, paso - 1) : [])])].filter((y) => y !== x && suenaM(y, l) !== suenaM(x, l)), az).slice(0, 2); return { que, x, dice: x, ops: barajaM([x, ...otras], az) }; } return { que, x: w.w, dice: w.w, ops: barajaM([w.w, ...barajaM(ya.filter((y) => y.w !== w.w), az).slice(0, 2).map((y) => y.w)], az) }; }
  if (que === 'lee') return { que, x: w.w, d: w.d, ops: barajaM([w.d, ...barajaM(ya.filter((y) => y.d !== w.d), az).slice(0, 2).map((y) => y.d)], az) };
  const t = trozosM(w.w, l); const sobra = barajaM(pasosM(l).slice(0, paso + 1).flat().filter((y) => !t.includes(y) && y !== '-'), az).slice(0, t.length < 5 ? 1 : 0); return { que, x: w.w, d: w.d, t, ops: barajaM([...t, ...sobra], az) };
}
/** Dos sílabas que suenan igual no pueden competir: va y ba, ja y… nada más. */
const suenaM = (s, l) => (l === 'es' ? s.replace(/^v/, 'b').replace(/^z|^c(?=[ei])/, 's').replace(/^qu|^k|^c/, 'k').replace(/^y/, 'll').replace(/^h/, '').replace(/^g(?=[ei])/, 'j') : l === 'ca' ? s.replace(/^v/, 'b').replace(/^ç/, 's').replace(/^h/, '') : s);
/** Cuándo vuelve algo que ya se vio: mañana, a los tres días, a los ocho… y si falla, mañana otra vez. */
export const vuelveM = (n) => [0.4, 1, 3, 8, 21, 60][Math.min(5, n)] * 864e5;
/** Las palabras de un idioma para hoy: primero las que toca repasar, después hasta seis nuevas. libreta: { i: { n, t } }. Pura. */
export function hoyM(libreta, hoy = Date.now(), nuevas = 6) { const pend = LAMINAS_M.map((_, i) => i).filter((i) => libreta[i] && hoy - libreta[i].t > vuelveM(libreta[i].n)); const sin = LAMINAS_M.map((_, i) => i).filter((i) => !libreta[i]).slice(0, pend.length > 10 ? 2 : nuevas); return { repaso: pend.slice(0, 14), nuevas: sin }; }
