// El formato de un texto, aparte de sus palabras. El párrafo guarda x (el texto limpio) y, si hace falta, r (marcas sobre el texto) y e (cómo es el bloque).
// r: [[desde, hasta, marca, valor?]]. Marcas: b negrita, i cursiva, u subrayado, s tachado, sub, sup, m resaltado, c color, t tamaño, f letra, a enlace, n nota al pie, o comentario.
// e: { k: '' | h2 a h5 | cita | li | ol | ta (tarea) | cod | img | tab | corte | linea, al: c | r | j | l, n: nivel, nd: nivel por la derecha, il: interlineado, pr: primera línea, fr: sangría francesa, sa y sd: puntos antes y después, ni: clase de números, em: en cuál empieza, sn: título sin número, ti: título de la tabla, ok: tarea hecha, im: imagen, w: ancho %, tb: [[{ x, r }]] }
// Todo es puro. Como el texto va limpio, la mesa, las señales, las copias y lo que se escribe por partes siguen igual.
import { esc } from './base.js';
import { SIN_NUMERO_R, rotuloR } from './referencias.js';

export const MARCAS_F = ['b', 'i', 'u', 's', 'sub', 'sup', 'm', 'c', 't', 'f', 'a', 'n', 'o'];
export const COLORES_F = { rojo: 'B3202C', naranja: 'B4540A', verde: '1F6B45', azul: '1F4E9E', morado: '6B3FA0', gris: '5C6670' };
export const RESALTES_F = { sol: 'FFE98A', menta: 'BFEBCB', cielo: 'BFE0FA', rosa: 'FBCBD9', arena: 'E9DCC3' };
/** Las letras: [clave, nombre, familia en pantalla, nombre en Word, letra del PDF]. */
export const LETRAS_F = [['libro', 'Libro', '"LB Libro",Georgia,serif', 'Georgia', 'T'], ['clara', 'Clara', '"LB Clara",Verdana,sans-serif', 'Verdana', 'H'], ['voz', 'Sin remates', '"LB Voz",Arial,sans-serif', 'Arial', 'H'], ['times', 'Times', '"Times New Roman",Tinos,"Liberation Serif",serif', 'Times New Roman', 'T'], ['maquina', 'Máquina', '"Courier New",Cousine,monospace', 'Courier New', 'C'],
  ['arial', 'Arial', 'Arial,"Liberation Sans","LB Voz",sans-serif', 'Arial', 'H'], ['calibri', 'Calibri', 'Calibri,Carlito,"LB Voz",sans-serif', 'Calibri', 'H'], ['cambria', 'Cambria', 'Cambria,Caladea,Georgia,serif', 'Cambria', 'T'], ['garamond', 'Garamond', 'Garamond,"EB Garamond","LB Libro",serif', 'Garamond', 'T'], ['palatino', 'Palatino', '"Palatino Linotype",Palatino,"Book Antiqua","LB Libro",serif', 'Palatino Linotype', 'T'], ['comic', 'Comic Sans', '"Comic Sans MS","Comic Neue","LB Clara",sans-serif', 'Comic Sans MS', 'H']];
/** Un color: el de la app por su nombre, o uno cualquiera en seis cifras. */
export const tonoF = (v, tabla) => (Object.hasOwn(tabla, v) ? tabla[v] : /^[0-9A-F]{6}$/.test(v) ? v : '');
export const TAMANOS_F = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36, 48, 72];
/** Los papeles, en milímetros. */
export const PAPELES_F = { carta: ['Carta', 215.9, 279.4], a4: ['A4', 210, 297], oficio: ['Oficio', 215.9, 330.2], media: ['Media carta', 139.7, 215.9], a5: ['A5', 148, 210], bolsillo: ['Bolsillo', 110, 180], cuadrado: ['Cuadrado', 210, 210], ejecutivo: ['Ejecutivo', 184.2, 266.7], b5: ['B5', 176, 250], a3: ['A3', 297, 420], propio: ['A tu medida', 140, 210] };
export const MARGENES_F = { n: ['Normal', 25.4], e: ['Estrecho', 12.7], a: ['Ancho', 38] };
export const FONDOS_F = { '': 'Blanco', crema: 'Crema', gris: 'Gris', noche: 'Noche' };
export const HOJA_F = { pl: 'libre', pa: 'carta', mg: 'n', ho: 0, fu: 'libro', ta: 12, il: 1.5, sp: 8, pr: 0, ju: 0, co: 1, lc: 0, nu: 1, en: '', pi: '', fo: '' };
/* Lo demás de una hoja va solo cuando hace falta: mi [arriba, derecha, abajo, izquierda] en milímetros; pm papel a la medida; fi sangría en milímetros; tt los cinco estilos de título; nt cómo se numeran; np y nl numerar párrafos y renglones; nf número romano; ap apellido junto al número;
   ci cita larga [izquierda, derecha, puntos menos, interlineado, cursiva]; fr sangría francesa de las referencias; rl su interlineado; rt numerar tablas y figuras (2, como APA); ct color de los títulos; po portada; pd sus datos; ix índice; le lista de reglas al comienzo; nm la norma puesta. */
/** Las plantillas: cambian la hoja entera de un toque. */
export const PLANTILLAS_F = {
  libre: ['Libre', {}], novela: ['Libro', { pa: 'a5', fu: 'libro', ta: 11, il: 1.35, sp: 0, pr: 1, ju: 1, lc: 1 }], manuscrito: ['Manuscrito', { pa: 'carta', fu: 'times', ta: 12, il: 2, sp: 0, pr: 1 }], academico: ['Trabajo académico', { pa: 'carta', fu: 'times', ta: 12, il: 2, sp: 0, pr: 1, nu: 2 }],
  informe: ['Informe', { pa: 'carta', fu: 'voz', ta: 11, il: 1.25, sp: 10 }], carta: ['Carta', { pa: 'carta', fu: 'libro', ta: 12, il: 1.3, sp: 12, nu: 0 }], guion: ['Guion', { pa: 'carta', fu: 'maquina', ta: 12, il: 1, sp: 12, nu: 2 }], periodico: ['Periódico', { pa: 'carta', fu: 'times', ta: 10, il: 1.2, sp: 4, ju: 1, co: 2, mg: 'e', lc: 1 }],
};
export const PLANTILLA_DE = { ensayo: 'academico', articulo: 'academico', tesis: 'academico', monografia: 'academico', novela: 'novela', cuento: 'novela', micro: 'novela', memorias: 'novela', cartas: 'carta', teatro: 'guion', guion: 'guion', monologo: 'guion', sonora: 'guion', noticia: 'informe', reportaje: 'informe', documento: 'informe' };
export const hojaF = (o) => ({ ...HOJA_F, ...(o.d || PLANTILLAS_F[PLANTILLA_DE[o.ge]]?.[1] || {}), ...(o.d ? {} : { pl: PLANTILLA_DE[o.ge] || 'libre' }) });
export const papelF = (h) => { const [, a, b] = h.pa === 'propio' && h.pm ? ['', ...h.pm] : PAPELES_F[h.pa] || PAPELES_F.carta; return h.ho ? [b, a] : [a, b]; };

/** Los márgenes en milímetros: [arriba, derecha, abajo, izquierda]. */
export const margenesF = (h) => h.mi || Array(4).fill((MARGENES_F[h.mg] || MARGENES_F.n)[1]);
export const sangriaF = (h) => h.fi ?? 10; export const citaF = (h) => h.ci || [10, 10, 0, 0, 1];
/** Un título en letras cortas: c centro, r derecha, b negrita, i cursiva, u subrayado, M mayúsculas, V versalitas, s con sangría, p en el mismo renglón del texto, N hoja nueva, y un número con su tamaño en puntos. */
const TITULOS_F = ['b', 'b', 'bi', 'i', 'i']; const CRECE_F = [1.35, 1.15, 1, 1, 1];
export function tituloF(h, n) { const t = h.tt?.[n - 1] ?? TITULOS_F[n - 1]; const z = +(t.match(/\d+(?:\.\d+)?/)?.[0] || 0); const y = (c) => t.includes(c); return { t, al: y('c') ? 'c' : y('r') ? 'r' : '', b: y('b'), i: y('i'), u: y('u'), may: y('M'), ver: y('V'), san: y('s'), cor: y('p'), pag: y('N'), z: z || (h.tt ? h.ta : h.ta * CRECE_F[n - 1]) }; }

// ---- Las marcas ----
const mismo = (x, y) => x[2] === y[2] && String(x[3] ?? '') === String(y[3] ?? '');
/** Ordena, une las que se tocan y quita las vacías. */
export function limpiaF(r) { const l = r.filter((x) => x[1] > x[0]).map((x) => [...x]).sort((a, b) => MARCAS_F.indexOf(a[2]) - MARCAS_F.indexOf(b[2]) || String(a[3] ?? '').localeCompare(String(b[3] ?? '')) || a[0] - b[0]); const s = []; for (const x of l) { const u = s.at(-1); if (u && mismo(u, x) && x[0] <= u[1]) u[1] = Math.max(u[1], x[1]); else s.push(x); } return s.sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
export const quitaF = (r, a, z, k) => limpiaF(r.flatMap((x) => (k && x[2] !== k ? [x] : x[1] <= a || x[0] >= z ? [x] : [[x[0], a, x[2], x[3]], [z, x[1], x[2], x[3]]].map((y) => (y[3] === undefined ? y.slice(0, 3) : y)))));
export const poneF = (r, a, z, k, v) => limpiaF([...quitaF(k === 'sub' ? quitaF(r, a, z, 'sup') : k === 'sup' ? quitaF(r, a, z, 'sub') : r, a, z, k), v === undefined ? [a, z, k] : [a, z, k, v]]);
/** El valor de una marca en todo el trozo, o null si no lo cubre. Sin valor propio, true. */
export function valorF(r, a, z, k) { const l = r.filter((x) => x[2] === k && x[1] > a && x[0] < Math.max(z, a + 1)).sort((x, y) => x[0] - y[0]); if (!l.length) return null; let p = a; for (const x of l) { if (x[0] > p || !mismo(x, l[0])) return null; p = Math.max(p, x[1]); } return p >= z ? l[0][3] ?? true : null; }
/** El texto cambió por otro lado: corre las marcas a su lugar. Lo que cambió en la mitad se queda con las marcas que lo cubrían entero. */
export function correF(r, antes, ahora) { if (!r?.length || antes === ahora) return r || []; let a = 0; const m = Math.min(antes.length, ahora.length); while (a < m && antes[a] === ahora[a]) a++; let z = 0; while (z < m - a && antes.at(-1 - z) === ahora.at(-1 - z)) z++; const fa = antes.length - z; const d = ahora.length - antes.length; const va = (p, fin) => (p < a || (p === a && !fin) ? p : p >= fa ? p + d : fin ? Math.min(p, ahora.length - z) : fa + d); return limpiaF(r.map((x) => [Math.min(ahora.length, va(x[0], 0)), Math.min(ahora.length, va(x[1], 1)), ...x.slice(2)])); }
export const cortaF = (r, a, z) => limpiaF((r || []).filter((x) => x[1] > a && x[0] < z).map((x) => [Math.max(x[0], a) - a, Math.min(x[1], z) - a, ...x.slice(2)]));
export const suma = (r, d) => r.map((x) => [x[0] + d, x[1] + d, ...x.slice(2)]);
/** El texto en tramos parejos: [texto, { marca: valor }]. */
export function tramosF(x, r) { if (!r?.length) return x ? [[x, {}]] : []; const p = [...new Set([0, x.length, ...r.flatMap((y) => [y[0], y[1]])])].filter((y) => y >= 0 && y <= x.length).sort((a, b) => a - b); return p.slice(1).map((z, i) => [x.slice(p[i], z), Object.fromEntries(r.filter((y) => y[0] <= p[i] && y[1] >= z).map((y) => [y[2], y[3] ?? true]))]); }
export const URL_F = /^(?:https?:\/\/|mailto:)[^\s"'<>]+$/i;

// ---- A HTML ----
const familiaF = (k) => LETRAS_F.find(([y]) => y === k)?.[2];
/** Un trozo con sus marcas. nota(texto) devuelve el número de una nota al pie; en la hoja, los comentarios se ven. */
export function htmlF(x, r, nota = null) {
  return tramosF(x, r).map(([t, m], i, l) => {
    const st = [m.c && tonoF(m.c, COLORES_F) ? `--c:#${tonoF(m.c, COLORES_F)}` : '', m.t ? `font-size:${+m.t}pt` : '', m.f && familiaF(m.f) ? `font-family:${familiaF(m.f).replace(/"/g, '&quot;')}` : ''].filter(Boolean).join(';'); let h = esc(t).replace(/\n/g, '<br>');
    if (m.b) h = `<b>${h}</b>`; if (m.i) h = `<i>${h}</i>`; if (m.u) h = `<u>${h}</u>`; if (m.s) h = `<s>${h}</s>`; if (m.sub) h = `<sub>${h}</sub>`; if (m.sup) h = `<sup>${h}</sup>`; if (st) h = `<span${m.c ? ` data-c="${esc(m.c)}"` : ''}${m.t ? ` data-t="${+m.t}"` : ''}${m.f ? ` data-f="${esc(m.f)}"` : ''} style="${st}">${h}</span>`; if (m.m) h = `<mark data-m="${esc(m.m)}"${RESALTES_F[m.m] ? '' : ` style="background:#${tonoF(m.m, RESALTES_F)}"`}>${h}</mark>`; if (m.a && URL_F.test(m.a)) h = `<a href="${esc(m.a)}">${h}</a>`; if (m.o && !nota) h = `<span class="com-h" data-o="${esc(m.o)}">${h}</span>`;
    if (m.n) { const sigue = l[i + 1]?.[1].n === m.n; h = nota ? `${h}${sigue ? '' : nota(m.n)}` : `<span class="nota-h${sigue ? '' : ' fin-h'}" data-n="${esc(m.n)}">${h}</span>`; } return h;
  }).join('');
}

// ---- Desde HTML ----
const DE_ETIQUETA = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', INS: 'u', S: 's', STRIKE: 's', DEL: 's', SUB: 'sub', SUP: 'sup' };
/** Lee un elemento de la hoja: { x, r }. Solo entiende lo suyo; lo demás queda como texto. */
export function leeF(n) {
  let x = ''; const r = []; const va = (y, m) => {
    if (y.nodeType === 3) { const t = y.data.replace(/[\u200b\ufeff]/g, '').replace(/\u00a0/g, ' '); if (!t) return; const a = x.length; x += t; for (const [k, v] of m) r.push(v === undefined ? [a, x.length, k] : [a, x.length, k, v]); return; }
    if (y.nodeType !== 1) return; if (y.nodeName === 'BR') { x += '\n'; return; } const s = [...m]; const d = y.dataset || {}; const p = (k, v) => { const i = s.findIndex(([z]) => z === k); if (i >= 0) s.splice(i, 1); s.push(v === undefined ? [k] : [k, v]); };
    const e = DE_ETIQUETA[y.nodeName]; const st = y.style; if (e && !(e === 'b' && /^(normal|[1-4]00)$/.test(st?.fontWeight || ''))) p(e); if (/^(DIV|P|LI)$/.test(y.nodeName) && x && !x.endsWith('\n')) x += '\n'; if (st) { if (/^(bold|[6-9]00)$/.test(st.fontWeight)) p('b'); if (st.fontStyle === 'italic') p('i'); const de = st.textDecorationLine || st.textDecoration || ''; if (/underline/.test(de)) p('u'); if (/line-through/.test(de)) p('s'); }
    if (d.c && tonoF(d.c, COLORES_F)) p('c', d.c); if (+d.t >= 6 && +d.t <= 96) p('t', +d.t); if (d.f && familiaF(d.f)) p('f', d.f); if (d.m && tonoF(d.m, RESALTES_F)) p('m', d.m); if (d.o) p('o', d.o.slice(0, 2000)); if (d.n) p('n', d.n.slice(0, 4000)); if (y.nodeName === 'A') { const u = y.getAttribute('href') || ''; if (URL_F.test(u)) p('a', u); }
    for (const h of y.childNodes) va(h, s);
  }; for (const h of n.childNodes) va(h, []); if (x.endsWith('\n') && n.lastChild && /^(BR|B|I|U|S|SPAN)$/.test(n.lastChild.nodeName)) { x = x.slice(0, -1); } return { x, r: cortaF(r, 0, x.length) };
}

// ---- Lo que llega de afuera ----
const txF = (s, n) => (typeof s === 'string' ? s.slice(0, n) : ''); const enF = (v, l) => (l.includes(v) ? v : undefined);
/** Las marcas de una copia, revisadas una por una. */
export function marcasLimpias(r, largo) { if (!Array.isArray(r)) return []; return limpiaF(r.slice(0, 4000).filter((y) => Array.isArray(y) && MARCAS_F.includes(y[2]) && Number.isInteger(y[0]) && Number.isInteger(y[1]) && y[0] >= 0 && y[1] <= largo).map(([a, z, k, v]) => { const w = { m: () => (typeof v === 'string' && tonoF(v, RESALTES_F) ? v : undefined), c: () => (typeof v === 'string' && tonoF(v, COLORES_F) ? v : undefined), t: () => (+v >= 6 && +v <= 96 ? +v : undefined), f: () => enF(v, LETRAS_F.map(([y]) => y)), a: () => (URL_F.test(txF(v, 2000)) ? v : undefined), n: () => txF(v, 4000) || undefined, o: () => txF(v, 2000) || undefined }[k]; if (!w) return [a, z, k]; const y = w(); return y === undefined ? [0, 0, k] : [a, z, k, y]; })); }
export const BLOQUES_F = ['h2', 'h3', 'h4', 'h5', 'cita', 'li', 'ol', 'ta', 'cod', 'img', 'tab', 'corte', 'linea'];
export const IMAGEN_F = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
/** Cómo es un bloque, limpio. Devuelve null si es un párrafo normal. */
export function bloqueLimpio(e) {
  if (!e || typeof e !== 'object') return null; const r = {}; if (BLOQUES_F.includes(e.k)) r.k = e.k; if (['c', 'r', 'j', 'l'].includes(e.al)) r.al = e.al; const n = Math.round(+e.n); if (n > 0) r.n = Math.min(6, n); if (+e.il >= 0.8 && +e.il <= 4) r.il = +e.il; if (e.pr === 0 || e.pr === 1) r.pr = e.pr; if (e.fr) r.fr = 1; const nd = Math.round(+e.nd); if (nd > 0) r.nd = Math.min(6, nd); for (const k of ['sa', 'sd']) if (typeof e[k] === 'number' && e[k] >= 0 && e[k] <= 144) r[k] = Math.round(e[k] * 10) / 10; if (r.k === 'ol' && e.ni && Object.hasOwn(NUMEROS_F, e.ni)) r.ni = e.ni; if (r.k === 'ol' && +e.em >= 1 && +e.em < 1e5) r.em = Math.round(+e.em); if (e.sn && /^h/.test(r.k || '')) r.sn = 1; if (e.ok && r.k === 'ta') r.ok = 1;
  if (r.k === 'img') { if (typeof e.im !== 'string' || e.im.length > 3e6 || !IMAGEN_F.test(e.im)) return null; r.im = e.im; r.w = Math.max(10, Math.min(100, Math.round(+e.w) || 100)); if (+e.an > 0 && +e.lt > 0) { r.an = Math.round(+e.an); r.lt = Math.round(+e.lt); } }
  if (r.k === 'tab') { const t = (Array.isArray(e.tb) ? e.tb : []).slice(0, 1000).map((f) => (Array.isArray(f) ? f : []).slice(0, 50).map((c) => { const x = txF(c?.x, 8000); return { x, r: marcasLimpias(c?.r, x.length) }; })); const an = Math.max(0, ...t.map((f) => f.length)); if (!an) return null; if (e.ti) r.ti = txF(e.ti, 400); r.tb = t.map((f) => [...f, ...Array.from({ length: an - f.length }, () => ({ x: '', r: [] }))]); } return Object.keys(r).length ? r : null;
}
const milF = (l, n, tope) => (Array.isArray(l) && l.length === n && l.every((x) => typeof x === 'number' && x >= 0 && x <= tope) ? l.map((x) => Math.round(x * 10) / 10) : undefined);
export const DATOS_F = ['in', 'fa', 'cu', 'pr', 'ci', 'fe', 'tr']; export const PORTADAS_F = ['no', 'apa', 'mla', 'tesis', 'libro'];
export function hojaLimpia(d) {
  if (!d || typeof d !== 'object') return undefined; const s = (v, l, b) => (l.includes(v) ? v : b); const nu = (v, a, z, b) => (typeof v === 'number' && v >= a && v <= z ? v : b); const r = { pl: s(d.pl, Object.keys(PLANTILLAS_F), 'libre'), pa: s(d.pa, Object.keys(PAPELES_F), 'carta'), mg: s(d.mg, Object.keys(MARGENES_F), 'n'), ho: d.ho ? 1 : 0, fu: s(d.fu, LETRAS_F.map(([k]) => k), 'libro'), ta: nu(d.ta, 6, 72, 12), il: nu(d.il, 0.8, 4, 1.5), sp: nu(d.sp, 0, 60, 8), pr: d.pr ? 1 : 0, ju: d.ju ? 1 : 0, co: d.co === 2 ? 2 : 1, lc: d.lc ? 1 : 0, nu: nu(d.nu, 0, 4, 1), en: txF(d.en, 200), pi: txF(d.pi, 200), fo: s(d.fo, Object.keys(FONDOS_F), '') };
  const pon = (k, v) => { if (v !== undefined && v !== '' && v !== 0) r[k] = v; }; const pm = milF(d.pm, 2, 1200); if (pm && Math.min(...pm) >= 40) r.pm = pm; const [w, a] = papelF(r); const mi = milF(d.mi, 4, 200); if (mi && mi[1] + mi[3] < w - 25 && mi[0] + mi[2] < a - 25) r.mi = mi; if (typeof d.fi === 'number' && d.fi >= 0 && d.fi <= 60) r.fi = d.fi;
  if (Array.isArray(d.tt) && d.tt.length === 5 && d.tt.every((t) => typeof t === 'string' && /^[crbiuMVspN]{0,10}(\d{1,2}(\.\d)?)?$/.test(t))) r.tt = [...d.tt]; pon('nt', s(d.nt, Object.keys(ESQUEMAS_F), '')); for (const k of ['np', 'nl', 'nf', 'ap', 'ix', 'le']) pon(k, d[k] ? 1 : 0); pon('rt', nu(d.rt, 0, 2, 0)); if (Array.isArray(d.ci) && d.ci.length === 5 && d.ci.every((x) => typeof x === 'number' && x >= -4 && x <= 80) && d.ci[0] + d.ci[1] < 120) r.ci = [...d.ci]; if (typeof d.fr === 'number' && d.fr >= 0 && d.fr <= 40) r.fr = d.fr; pon('rl', nu(d.rl, 0.8, 4, 0)); pon('ct', /^[0-9A-F]{6}$/.test(d.ct) ? d.ct : ''); pon('po', s(d.po, PORTADAS_F, '')); pon('nm', txF(d.nm, 60));
  if (d.pd && typeof d.pd === 'object') { const y = Object.fromEntries(DATOS_F.map((k) => [k, txF(d.pd[k], 200)]).filter(([, v]) => v)); if (Object.keys(y).length) r.pd = y; } return r;
}
/** El texto de una tabla, para contar palabras y para lo que no sabe de tablas. */
export const textoTabla = (tb) => tb.map((f) => f.map((c) => c.x.replace(/\s+/g, ' ').trim()).join(' | ')).join('\n');
/** La numeración de una lista: a cada bloque, su número. */
export function numeraF(l) { const c = []; return l.map((p) => { const n = p.e?.n || 0; if (p.e?.k !== 'ol') { if (!['li', 'ta'].includes(p.e?.k) || !n) c.length = p.e?.k === 'li' || p.e?.k === 'ta' ? Math.min(c.length, n) : 0; return 0; } c.length = n + 1; c[n] = p.e.em || (c[n] || 0) + 1; return c[n]; }); }
// ---- Las numeraciones ----
/** Clases de lista: el dibujo de cada nivel. «d» es 1.1.1. */
export const NUMEROS_F = { '': ['1.', 'a.', 'i.'], a: ['a)', '1)', 'i)'], A: ['A.', '1.', 'a.'], I: ['I.', 'A.', '1.'], i: ['i.', 'a.', '1.'], p: ['(1)', '(a)', '(i)'], d: ['1', '1', '1'] };
/** Maneras de numerar los títulos, del nivel 1 al 5. Sin lista propia, cada nivel lleva los de arriba: 1.1.1. */
export const ESQUEMAS_F = { '': null, dec: null, decp: null, cap: null, par: null, zet: null, rom: ['I.', 'A.', '1)', 'a)', '(1)'], cla: ['I.', 'A.', '1.', 'a.', '(1)'], leg: ['1.', '(a)', '(i)', '(A)', '(1)'] };
export const romanoF = (n) => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((r, [v, l]) => { while (n >= v) { r += l; n -= v; } return r; }, '');
const letrasF = (n) => { let r = ''; while (n > 0) { n--; r = String.fromCharCode(97 + (n % 26)) + r; n = Math.floor(n / 26); } return r; };
export const cifraF = (d, n) => d.replace(/[1aAiI]/, (c) => ({ 1: () => String(n), a: () => letrasF(n), A: () => letrasF(n).toUpperCase(), i: () => romanoF(n).toLowerCase(), I: () => romanoF(n) })[c]());
/** Lo que se ve antes de cada renglón de una lista: puntos, números o letras. */
export function etiquetasF(l) { const va = []; const nn = numeraF(l); return l.map((p, i) => { const e = p.e || {}; const n = e.n || 0; if (e.k === 'li') return '•–▪'[n % 3]; if (e.k !== 'ol') return ''; va.length = n; va[n] = nn[i]; if (e.ni === 'd') return `${Array.from({ length: n + 1 }, (_, k) => va[k] || 1).join('.')}${n ? '' : '.'}`; return cifraF(NUMEROS_F[e.ni || ''][n % 3], nn[i]); }); }
/** El número de cada título: ps son las partes { t, l } con sus bloques. Devuelve [{ t, l }] con las etiquetas. */
export function titulosNF(ps, nt, lg = 'es') {
  const c = [0, 0, 0, 0, 0]; const libre = (x) => SIN_NUMERO_R.test(x.trim()); let sin = false; const da = (n) => { c[n - 1]++; c.fill(0, n); const f = ESQUEMAS_F[nt]; if (f) return cifraF(f[n - 1], c[n - 1]); const v = c.slice(0, n); while (v.length > 1 && !v[0]) v.shift(); const y = v.map((x) => x || 1); if (nt === 'zet') return y.map((x, i) => (i % 2 ? letrasF(x) : x)).join(''); if (nt === 'cap' && n === 1) return `${rotuloR('cap', lg)} ${y[0]}.`; return `${nt === 'par' ? '§ ' : ''}${y.join('.')}${nt === 'decp' && y.length < 2 ? '.' : ''}`; };
  return ps.map((a) => { let t = ''; if (a.t && nt) { sin = libre(a.t); if (!sin) t = da(1); } else if (a.t) sin = false; return { t, l: a.l.map((p) => (nt && !sin && /^h[2-5]$/.test(p.e?.k || '') && !p.e.sn && p.x.trim() ? da(+p.e.k[1]) : '')) }; });
}
/** «Tabla 1» y «Figura 1», en orden, por bloque. */
export function leyendasF(ps, lg = 'es') { let t = 0; let f = 0; return ps.map((a) => a.l.map((p) => (p.e?.k === 'tab' ? `${rotuloR('tab', lg)} ${++t}` : p.e?.k === 'img' ? `${rotuloR('img', lg)} ${++f}` : ''))); }
