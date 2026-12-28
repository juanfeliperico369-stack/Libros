// El mapa vivo de una historia: quién está en cada parte y con quién se cruza, dibujado como las líneas de un metro. Y los huecos: lo que se quedó sin cerrar.
// Todo sale del texto cada vez que se mira. Señala y pregunta; no afirma que algo esté mal, porque a veces un hueco es el cuento.
import { esc, llano, palabras } from './base.js';
import { ANOS_H, COSAS_H, DICE_H, MUERE_H, OJOS_H } from './acento.js';
import { ICO } from './iconos.js';
import { primerN } from './elenco.js';
import { modoO } from './obra.js';

const L_NO = '(?<![\\p{L}])'; const R_NO = '(?![\\p{L}])'; const seguro = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nombreRe = (p) => new RegExp(`${L_NO}(?:${seguro(llano(p.n))}|${seguro(llano(primerN(p.n)))})${R_NO}`, 'gu');
/** Cuánto sale cada persona en cada parte: [{ p, v: [veces por parte] }]. Pura. */
export function presencias(o) { const t = o.p.map((a) => llano(a.ps.map((p) => p.x).join('\n'))); return o.e.filter((p) => p.n.trim().length > 1).map((p) => { const re = nombreRe(p); return { p, v: t.map((x) => (x.match(re) || []).length) }; }); }

// ---- Los huecos ----
const raizH = (c) => c.replace(/(?:es|en|s|e|n)$/, '').slice(0, 4);
/** Lo que se quedó abierto: { k, a, b, i: parte, t: párrafo, c: clave }. Lo que ya se dejó por bueno está en o.ok. Pura. */
export function huecosO(o) {
  const r = []; const pon = (k, a, b, i, t) => { const c = `h|${k}|${a}`; if (!o.ok.includes(c)) r.push({ k, a, b, i, t: t || o.p[i]?.ps[0]?.id || '', c }); }; const n = o.p.length; const con = o.p.map((a) => a.ps.some((p) => p.x.trim())); const hasta = con.lastIndexOf(true); const lg = o.lg in COSAS_H ? o.lg : 'es'; const pr = presencias(o); const todos = o.p.flatMap((a, i) => a.ps.filter((p) => p.x.trim()).map((p) => ({ i, t: p.id, x: p.x, ll: llano(p.x) })));
  if (hasta >= 2) for (const { p, v } of pr) { const total = v.reduce((a, b) => a + b, 0); if (total < 3) continue; const ult = v.reduce((a, y, i) => (y ? i : a), -1); const pri = v.findIndex(Boolean); if (ult < hasta - Math.max(0, Math.floor(hasta / 3))) pon('pierde', p.n, '', ult); if (hasta >= 4 && pri >= hasta - 1) pon('tarde', p.n, '', pri); }
  for (const { p } of pr) {
    const re = new RegExp(nombreRe(p).source, 'u'); const suyos = todos.filter((y) => re.test(y.ll)); const nom = nombreRe(p).source; const muere = new RegExp(`${nom}[^.!?\\n]{0,30}${L_NO}(?:${MUERE_H[lg]})${R_NO}|${L_NO}(?:${MUERE_H[lg]})${R_NO}[^.!?\\n,]{0,14}${nom}`, 'u'); const im = todos.findIndex((y) => muere.test(y.ll));
    if (im >= 0) { const habla = new RegExp(`${nom}\\s*(?:\\([^)]*\\)\\s*)?:|${nom} (?:${DICE_H[lg]})${R_NO}|(?:${DICE_H[lg]}) ${nom}`, 'u'); const v = todos.slice(im + 1).find((y) => habla.test(y.ll)); if (v) pon('vuelve', p.n, '', v.i, v.t); }
    const [forma, cs] = OJOS_H[lg]; const ojos = new RegExp(L_NO + forma.replace('C', cs) + R_NO, 'u'); const vistos = suyos.map((y) => [y, y.ll.split(/[.!?\n]/).filter((f) => re.test(f)).map((f) => f.match(ojos)?.[1]).find(Boolean)]).filter(([, c]) => c); const otro = vistos.find(([, c]) => raizH(c) !== raizH(vistos[0][1])); if (otro) pon('ojos', p.n, `${vistos[0][1]} / ${otro[1]}`, otro[0].i, otro[0].t);
    const anos = new RegExp(ANOS_H[lg], 'u'); const ed = suyos.map((y) => [y, y.ll.split(/[.!?\n]/).filter((f) => re.test(f)).map((f) => { const m = f.match(anos); return m && (m[1] || m[2]); }).find(Boolean)]).filter(([, c]) => c); const mal = ed.find(([, c]) => c !== ed[0][1]); if (mal) pon('edad', p.n, `${ed[0][1]} / ${mal[1]}`, mal[0].i, mal[0].t);
  }
  const largo = todos.reduce((a, y) => a + palabras(y.x), 0); if (largo > 350) { const de = todos.map((y) => y.x); let va = 0; const donde = de.map((x) => { const y = va / largo; va += palabras(x); return y; }); for (const c of COSAS_H[lg].split('|')) { const re = new RegExp(`${L_NO}${c}(?:e?[sn])?${R_NO}`, 'iu'); const l = todos.map((y, i) => (re.test(y.x) ? i : -1)).filter((i) => i >= 0); if (l.length && l.length < 3 && donde[l.at(-1)] < 0.34) pon('cosa', c, '', todos[l.at(-1)].i, todos[l.at(-1)].t); } }
  for (const y of todos) if (/\[\s*(?:\.\.\.|…)\s*\]|\bXXX+\b|\bTODO\b|\bTK\b|\?\?\?/.test(y.x)) pon('marca', y.t, y.x.trim().slice(0, 60), y.i, y.t);
  con.forEach((si, i) => { if (!si && i < hasta) pon('vacia', String(i + 1), o.p[i].t, i); }); return r.slice(0, 30);
}

// ---- El mapa ----
export const COLOR_H = ['#c8372d', '#1f6f9f', '#2f7d4a', '#b8791a', '#7a4a9c', '#0f7c7c', '#a8456f', '#5a6b2f', '#8a5a3a', '#4a5a9c'];
/** Dónde va cada línea en cada parte: quienes coinciden se juntan en una estación. Pura. */
export function trazaH(pr, n) { const base = pr.map((_, i) => 34 + i * 38); return Array.from({ length: n }, (_, c) => { const y = [...base]; const l = pr.map((x, i) => (x.v[c] ? i : -1)).filter((i) => i >= 0); if (l.length > 1) { const m = l.reduce((a, i) => a + base[i], 0) / l.length; l.forEach((i, k) => { y[i] = m + (k - (l.length - 1) / 2) * 13; }); } return { y, l }; }); }
/** Las líneas de cualquiera que salga en una historia. pr: [{ n: nombre, col, v: [veces por parada] }]; pie: un botón por parada. */
export function lineasH(pr, n, pie, letrero) {
  const t = trazaH(pr, n); const X = (c) => 112 + c * 76; const W = X(n - 1) + 60; const nace = pr.map((x) => x.v.findIndex(Boolean)); const letra = []; let va = 0; for (const [y, i] of pr.map((_, i) => [t[nace[i]].y[i], i]).sort((a, b) => a[0] - b[0])) letra[i] = va = Math.max(y, va + 14); const ultima = pr.map((x) => x.v.length - 1 - [...x.v].reverse().findIndex(Boolean)); const H = Math.max(va, ...t.flatMap(({ y }, c) => y.filter((_, i) => c >= nace[i] && c <= ultima[i]))) + 22; let g = '';
  pr.forEach((x, i) => { const color = x.col || COLOR_H[i % COLOR_H.length]; const vive = nace[i]; const fin = ultima[i]; const y1 = t[vive].y[i]; let d = vive ? `M${X(vive)} ${y1}` : `M96 ${y1}`; if (vive) g += `<path d="M96 ${y1}H${X(vive)}" class="lejos-h" stroke="${color}"/>`; let gris = ''; for (let c = vive; c <= fin; c++) { const y = t[c].y[i]; if (c === vive) d += `H${X(c) + 0.1}`; else { const y0 = t[c - 1].y[i]; const tramo = `C${X(c) - 38} ${y0} ${X(c) - 38} ${y} ${X(c)} ${y}`; if (x.v[c]) { d += gris ? `M${X(c)} ${y}` : tramo; if (gris) { gris += tramo; g += `<path d="${gris}" class="lejos-h" stroke="${color}"/>`; gris = ''; } } else gris = `${gris || `M${X(c - 1)} ${y0}`}${tramo}`; } } g += `<path d="${d}" stroke="${color}"/><text x="90" y="${letra[i] + 5}" text-anchor="end" style="fill:${color}">${esc(x.n.slice(0, 11))}</text>`; });
  t.forEach(({ y, l }, c) => { if (l.length) { const a = Math.min(...l.map((i) => y[i])); const z = Math.max(...l.map((i) => y[i])); g += `<rect x="${X(c) - 9}" y="${a - 9}" width="18" height="${z - a + 18}" rx="9" class="esta-h"/>`; } });
  return `<div class="mapa-h" tabindex="0" role="group" aria-label="${letrero}"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${g}</svg><div class="esta-t" style="width:${W}px">${pie.map((h, c) => h.replace('<button', `<button style="left:${X(c) - 36}px"`)).join('')}</div></div>`;
}
export function vLineasH(o) {
  const n = o.p.length; const pr = presencias(o).filter((x) => x.v.some(Boolean)).sort((a, b) => b.v.reduce((x, y) => x + y, 0) - a.v.reduce((x, y) => x + y, 0)).slice(0, 10); if (!pr.length) return ''; return lineasH(pr.map((x) => ({ n: primerN(x.p.n), v: x.v })), n, o.p.map((a, c) => `<button type="button" data-a="hu-ir" data-p="${a.id}" title="${esc(a.t || String(c + 1))}">${esc(a.t || String(c + 1))}</button>`), 'Mapa de la historia');
}
/** Parejas que nunca han compartido una parte, y son de las que más salen. Pura. */
export function sinCruzar(o) { const pr = presencias(o).map((x) => ({ ...x, s: x.v.filter(Boolean).length })).filter((x) => x.s > 1).sort((a, b) => b.s - a.s).slice(0, 5); const r = []; pr.forEach((a, i) => pr.slice(i + 1).forEach((b) => { if (!a.v.some((y, c) => y && b.v[c])) r.push([primerN(a.p.n), primerN(b.p.n)]); })); return r.slice(0, 3); }
const DICE_HU = { pierde: () => ['%s no vuelve a salir', '¿Se fue a propósito, o se te perdió?'], tarde: () => ['%s llega casi al final', '¿Hay alguna señal antes, para que no caiga del cielo?'], vuelve: () => ['%s murió, y después habla', '¿Es un recuerdo, un fantasma o un descuido?'], ojos: () => ['Los ojos de %s cambian de color', ''], edad: () => ['%s tiene dos edades', '¿Pasó el tiempo?'], cosa: () => ['%s sale al comienzo y no vuelve', 'Quien lee lo está esperando.'], marca: () => ['Dejaste algo por terminar', ''], vacia: () => ['La parte %s está en blanco', '¿Es un salto, o falta escribirla?'] };
export function vMapaH(o) {
  const l = huecosO(o); const pr = presencias(o); const m = vLineasH(o); const s = sinCruzar(o); const poco = !o.e.length;
  return `<section>${m ? `<h2>Quién se cruza con quién</h2><p class="nota">Cada línea es un personaje y cada estación, una parte. Donde se juntan, comparten escena. Se dibuja solo con lo que escribes.</p>${m}${s.length ? `<p>${s.map(([a, b]) => `<b>${esc(a)}</b> y <b>${esc(b)}</b> nunca se encuentran.`).join(' ')} <span class="nota">¿Y si pasara?</span></p>` : ''}` : `<h2>El mapa</h2><p class="nota">${poco ? 'Aparece cuando la historia tiene personajes.' : 'Aparece cuando nombras a tus personajes en el texto.'}</p>${poco ? `<p class="acciones"><button type="button" data-a="hu-gente">${ICO.gente}<span>Buscarlos en el texto</span></button><a class="boton" href="#/taller/${o.id}/gente"><span>Crear uno</span></a></p>` : ''}`}</section>
  <section><h2>Huecos</h2>${l.length ? `<p class="nota">La app pregunta y tú decides. A veces el hueco es el cuento.</p><ul class="huecos-h">${l.map((y) => { const [a, b] = DICE_HU[y.k](y); return `<li><b>${a.replace('%s', () => esc(y.k === 'cosa' ? `«${y.a}»` : y.a))}</b>${y.b ? ` <span>${esc(y.b)}</span>` : ''}${b ? `<p class="nota">${b}</p>` : ''}<span class="juntos"><button type="button" data-a="hu-ir" data-p="${o.p[y.i]?.id}" data-t="${y.t}"><span>Verlo</span></button><button type="button" class="suave-b" data-a="hu-ok" data-v="${esc(y.c)}"><span>Es a propósito</span></button></span></li>`; }).join('')}</ul>` : `<p class="nota">${pr.length && modoO(o) ? 'No vi ninguno. Eso no quiere decir que no haya: pídele a alguien que lo lea.' : 'Escribe un poco más y vuelve.'}</p>`}</section>`;
}
