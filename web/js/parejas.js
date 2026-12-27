// Dos lenguas: el mismo libro en su idioma y en la traducción que hizo una persona, párrafo con párrafo.
/** Los párrafos de un libro, uno tras otro: { c: capítulo, b: lugar en el capítulo, x }. Los separadores y las imágenes no cuentan. orden: en qué orden van los capítulos, si quien tradujo los cambió de sitio. corta: si va, una entrada por frase, para casar versos con una traducción en prosa. Pura. */
export const planos = (caps, orden, corta) => (orden || caps.map((_, i) => i)).flatMap((i) => caps[i].b.flatMap((b, j) => (!b.x || b.k === 'img' ? [] : corta && b.k !== 'h' ? corta(b.x).map(([a, z]) => ({ c: i, b: j, x: b.x.slice(a, z).trim() })) : [{ c: i, b: j, x: b.x }])));
/** Cuántos van juntos, en una letra: 0-9, a-z y A-Z. Hasta 61. Puras. */
const CIFRAS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const enCifra = (n) => { if (n >= CIFRAS.length) throw new Error(`grupo de ${n}`); return CIFRAS[n]; };
/** Un párrafo largo se lee mejor por trozos. Si las dos versiones tienen las mismas frases y de largo parecido, dice dónde cortar: [cuántas frases del original, trozo de la traducción]. Si no es seguro, null: es mejor el párrafo entero que una pareja falsa. Pura. */
export function porTrozos(a, fa, b, fb, meta = 200) {
  if (fa.length < 2 || fa.length !== fb.length || a.length < meta * 1.6) return null; const razon = b.length / a.length; const r = []; let i = 0;
  for (let j = 0; j < fa.length; j++) { const fin = j === fa.length - 1; if (!fin && (fa[j][1] - fa[i][0] < meta || a.length - fa[j][1] < meta * 0.5)) continue; const x = b.slice(fb[i][0], fb[j][1]).trim(); const q = x.length / (fa[j][1] - fa[i][0]) / razon; if (q < 0.62 || q > 1.6) return null; r.push([j + 1, x]); i = j + 1; }
  return r.length > 1 ? r : null;
}
export const lugarP = (c, b) => `${c}.${b}`;
/** Une los párrafos de A con los de B. p dice cuántos de cada lado van juntos, con enCifra («11», «12», «10», «1c»…); alReves, si A es la traducción. Si dos parejas parten un mismo párrafo de A, se vuelven una. Devuelve null si los libros cambiaron y ya no casan. Pura. */
export function casar(A, B, p, alReves) {
  const fin = new Map(); const de = new Map(); let i = 0; let j = 0;
  for (let q = 0; q < p.length; q += 2) { const a = CIFRAS.indexOf(p[q + (alReves ? 1 : 0)]); const b = CIFRAS.indexOf(p[q + (alReves ? 0 : 1)]); if (a && b && i + a <= A.length) { let g = { a: A.slice(i, i + a), b: B.slice(j, j + b) }; const y0 = g.a[0]; const h = de.get(lugarP(y0.c, y0.b)); if (h) { const z = h.a[h.a.length - 1]; fin.delete(lugarP(z.c, z.b)); h.a.push(...g.a); h.b.push(...g.b); g = h; } for (const y of g.a) de.set(lugarP(y.c, y.b), g); const u = g.a[g.a.length - 1]; fin.set(lugarP(u.c, u.b), g); } i += a; j += b; }
  return i === A.length && j === B.length ? { fin, de } : null;
}
