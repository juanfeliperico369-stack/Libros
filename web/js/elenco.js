// La historia y su gente. Todo puro: qué se decidió, quién es cada quien y qué conviene mirar. La app pregunta y ordena; lo que se escribe es de la persona.
// Historia (h): { ai: aire, ep: época, lu: lugar, pr: premisa, co: problema, ar: arco }. Personaje: { id, n, gl: 0 él | 1 ella | 2 otra manera, ed: 0…5, ar, of: oficio, v: piezas del retrato y del cuerpo (xpi, xcp…: un color escogido a mano), al: altura en cm, fi: piezas que escogió la persona, q, ne, te, me, se, de: de dónde viene, ra: rasgos -2…2, co: cuándo hace lo contrario, tr: tú | vos | usted, mu: muletilla, vz: perillas de la voz, la: [[id, lazo, detalle]], ca: [inicio, medio, final], si: [[situación, qué hizo]] }
import { llano } from './base.js';
import { AIRES, ARCOS, ARQUETIPOS, EPOCAS, LAZOS, PREMISAS, PROBLEMAS, RASGOS, SITUACIONES, SUGIERE, piezaF, preguntasDe } from './fabrica.js';
import { DEL_CUERPO, LIBRES, NOMBRES_P, PIEZAS, caraAlAzar } from './retrato.js';
import { ALTO, alturaDe } from './figura.js';
import { papelDe } from './preparar.js';

const alFin = () => Math.random().toString(36).slice(2, 7); export const VOZ_P = ['quien', 'grave', 'calma', 'cerca', 'viva'];
export const primerN = (n) => (n || '').trim().split(/\s+/)[0] || ''; export const personaE = (o, id) => (o.e || []).find((x) => x.id === id);
export const vozAlAzar = (gl, ed, az = Math.random) => { const r = (a, b) => Math.round(a + az() * (b - a)); return { quien: gl === 1 ? r(72, 100) : gl === 0 ? r(0, 28) : r(30, 70), grave: ed < 2 ? r(0, 18) : ed > 3 ? r(45, 90) : r(20, 80), calma: ed > 3 ? r(55, 90) : r(15, 80), cerca: r(15, 65), viva: ed < 2 ? r(65, 95) : r(30, 95) }; };
/** Un nombre que no empiece como otro del elenco: así nadie se confunde al leer. */
export function nombreLibre(gl, gente = [], az = Math.random) { const ya = new Set(gente.map((p) => llano(p.n)[0])); const l = NOMBRES_P.filter(([, g]) => gl === 2 || g === gl || g === 2); const libre = l.filter(([n]) => !ya.has(llano(n)[0])); const de = libre.length ? libre : l; return de[Math.floor(az() * de.length)][0]; }
export function nuevaPersona(n = '', mas = {}) { return { id: `g${Date.now().toString(36)}${alFin()}`, n: n.trim(), gl: 2, ed: 2, al: alturaDe(2, 2), ar: '', of: '', v: Object.fromEntries(Object.keys(PIEZAS).map((k) => [k, 0])), fi: [], q: '', ne: '', te: '', me: '', se: '', de: '', ra: RASGOS.map(() => 0), co: '', tr: '', mu: '', vz: null, la: [], ca: ['', '', ''], si: [], ...mas }; }
/** Una persona completa en un toque. Solo llena lo que está vacío; lo que alguien ya escogió o escribió no se toca. solo: una sola capa. */
export function sorprender(p, { ep = '', gente = [], solo = '', az = Math.random } = {}) {
  const otros = gente.filter((x) => x.id !== p.id); const de = (l) => l[Math.floor(az() * l.length)]; const x = { ...p, ra: [...p.ra], fi: [...p.fi] }; const fija = (k) => p.fi.includes(k); const va = (k) => !solo || solo === k;
  if (!solo) { if (!fija('gl') && !p.n) x.gl = Math.floor(az() * 2.3); if (!fija('ed')) x.ed = de([2, 2, 3, 3, 3, 4, 1, 5, 0]); }
  if (!x.n) x.n = nombreLibre(x.gl, otros, az); if (va('cara') || solo === 'cuerpo') x.v = caraAlAzar(p.v, { ed: x.ed, ep, gl: x.gl, fijas: [...p.fi, ...(solo ? Object.keys(PIEZAS).filter((k) => DEL_CUERPO.includes(k) === (solo === 'cara')) : [])] }, az); if (va('cuerpo') && !fija('al')) x.al = alturaDe(x.ed, x.gl, az); if (va('ser')) { if (!fija('ar')) x.ar = de(ARQUETIPOS)[0]; x.ra = p.ra.map((r, i) => (fija(`r${i}`) ? r : Math.floor(az() * 5) - 2)); }
  if (va('mueve')) for (const k of Object.keys(SUGIERE)) if (!fija(k)) x[k] = de(SUGIERE[k].filter((s) => !otros.some((y) => y[k] === s))) || de(SUGIERE[k]); if (va('habla') && !fija('vz')) x.vz = vozAlAzar(x.gl, x.ed, az); return x;
}
/** El rasgo que más pesa: [índice, de qué lado], o nada si es una persona de término medio. */
export const masFuerte = (p) => { let m = -1; p.ra.forEach((r, i) => { if (Math.abs(r) > (m < 0 ? 0 : Math.abs(p.ra[m]))) m = i; }); return m < 0 ? null : [m, p.ra[m] > 0 ? 1 : 0]; };
/** Qué tanto se sabe ya de alguien, capa por capa. No es una nota: es por dónde seguir. */
export const capasDe = (p) => ({ cara: p.fi.some((k) => k in PIEZAS) || Object.values(p.v).some(Boolean), cuerpo: p.fi.some((k) => k === 'al' || DEL_CUERPO.includes(k)) || DEL_CUERPO.some((k) => p.v[k]), vida: !!(p.of || p.de), ser: p.ra.some(Boolean) || !!p.co, mueve: !!(p.q || p.te), habla: !!(p.vz || p.mu || p.tr), lazos: p.la.length > 0, cambia: p.ca.some(Boolean) });
/** Lo que confunde a quien lee: nombres que empiezan igual y dos personas que son casi la misma. [[qué, a, b]] */
export function seParecen(gente) {
  const r = []; const l = gente.filter((p) => p.n.trim()); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i]; const b = l[j]; const x = llano(primerN(a.n)); const y = llano(primerN(b.n)); if (x === y || (Math.min(x.length, y.length) > 2 && (x.startsWith(y) || y.startsWith(x))) || (x.slice(0, 2) === y.slice(0, 2) && Math.abs(x.length - y.length) < 3)) r.push(['nombre', a, b]); if (a.ra.some(Boolean) && b.ra.some(Boolean) && a.ra.reduce((s, v, k) => s + Math.abs(v - b.ra[k]), 0) <= 2) r.push(['ser', a, b]); else if (a.q && llano(a.q) === llano(b.q)) r.push(['quiere', a, b]); } return r;
}
/** Con qué voz se oye: la suya, o la que le toca por su nombre. */
export const papelP = (p) => p.vz || papelDe(p.n, p.gl === 1); export const tonoP = (p) => { const v = papelP(p); return Math.round(Math.max(0.62, Math.min(1.48, 0.86 + v.quien * 0.0036 - (v.grave - 50) * 0.0032)) * 50) / 50; };
/** Quién habla en un renglón de guion o de teatro: «ROSA: ya voy». Devuelve [personaje o nombre, dónde empieza lo que dice]. */
export function quienEsG(x, gente = []) { const m = x.match(/^\s*([\p{L}][\p{L}\p{M}.’' -]{0,38}?)\s*(?:\([^)\n]{0,60}\)\s*)?[:：]\s*/u); if (!m) return null; const n = llano(m[1]).trim(); const p = gente.find((y) => y.n && (llano(y.n) === n || llano(primerN(y.n)) === n)); if (!p && m[1] !== m[1].toUpperCase()) return null; return { p, n: p ? p.n : m[1].trim(), d: m[0].length }; }
/** Las preguntas para cada parte, según la forma escogida. Reparte las de la curva si hay más o menos partes. */
export function guiasArco(h, cuantas) { const a = piezaF(ARCOS, h?.ar); if (!a) return []; const q = preguntasDe(a[2]); return Array.from({ length: cuantas }, (_, i) => q[cuantas < 2 ? 0 : Math.round((i * (q.length - 1)) / (cuantas - 1))]); }
/** Dónde cae cada parte en la curva: [x, y] de 0 a 1. */
export function puntoArco(forma, t) { const k = Math.max(0, Math.min(forma.length - 1, t * (forma.length - 1))); const i = Math.min(forma.length - 2, Math.floor(k)); const f = (1 - Math.cos((k - i) * Math.PI)) / 2; return forma[i] + (forma[i + 1] - forma[i]) * f; }

// ---- Lo que llega de afuera ----
const txE = (x, n = 2000) => (typeof x === 'string' ? x.slice(0, n) : ''); const li = (x, n) => (Array.isArray(x) ? x.slice(0, n) : []); const ide = (x) => typeof x === 'string' && /^[\w-]{3,40}$/.test(x); const ent = (x, a, b, d) => (Number.isFinite(+x) && x !== null ? Math.max(a, Math.min(b, Math.round(+x))) : d); const en = (l, x) => (piezaF(l, x) ? x : '');
export const historiaLimpia = (x) => ({ ai: en(AIRES, x?.ai), ep: en(EPOCAS, x?.ep), lu: txE(x?.lu, 200), pr: en(PREMISAS, x?.pr), co: en(PROBLEMAS, x?.co), ar: en(ARCOS, x?.ar) });
export const personaLimpia = (x) => (ide(x?.id) ? { id: x.id, n: txE(x.n, 80), gl: ent(x.gl, 0, 2, 2), ed: ent(x.ed, 0, 5, 2), al: ent(x.al, ...ALTO, alturaDe(ent(x.ed, 0, 5, 2), ent(x.gl, 0, 2, 2))), ar: en(ARQUETIPOS, x.ar), of: txE(x.of, 200), v: Object.fromEntries(Object.entries(PIEZAS).map(([k, n]) => [k, ent(x.v?.[k], 0, n - 1, 0)]).concat(LIBRES.map((k) => [`x${k}`, x.v?.[`x${k}`]]).filter(([, c]) => /^#[0-9a-f]{6}$/i.test(c)))), fi: li(x.fi, 60).filter((k) => typeof k === 'string' && k.length < 5), ...Object.fromEntries(['q', 'ne', 'te', 'me', 'se', 'de', 'co', 'mu'].map((k) => [k, txE(x[k])])), ra: RASGOS.map((_, i) => ent(x.ra?.[i], -2, 2, 0)), tr: ['tu', 'vos', 'usted'].includes(x.tr) ? x.tr : '', vz: x.vz && typeof x.vz === 'object' ? Object.fromEntries(VOZ_P.map((k) => [k, ent(x.vz[k], 0, 100, 50)])) : null, la: li(x.la, 60).filter((y) => ide(y?.[0])).map((y) => [y[0], en(LAZOS, y[1]), txE(y[2], 400)]), ca: [0, 1, 2].map((i) => txE(x.ca?.[i])), si: li(x.si, 40).filter((y) => SITUACIONES[y?.[0]] && txE(y[1])).map((y) => [+y[0], txE(y[1])]) } : null);
export const elencoLimpio = (l) => li(l, 120).map(personaLimpia).filter(Boolean);
