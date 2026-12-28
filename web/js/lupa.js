// La lupa: lee las letras que hay en una foto. Tesseract (Apache 2.0) corre en un hilo de este equipo; las fotos no salen de aquí.
// El motor y cada idioma se bajan una vez. Cómo se arman: tools/lupa.mjs.
const SITIO_LU = 'https://juanfeliperico369-stack.github.io/Libros/lupa/'; const BODEGA_LU = 'infinite-tree-lupa-1';
const PIEZAS_LU = { motor: ['6e5c847f4200babdb4861d4513884afb7fa550cfa410821efbcbd4e40c6d272d', 1.2], es: ['4fdcce0106392d1372360c0ee02f49cc84a8c7a5f44cf97f32c292e507c4c00d', 2.1], en: ['a2b8163a2784dac1537da985fc56553d1d063f419d8f46761fb9956b4a60206a', 2.9], pt: ['584ffe2f8bed3eb7b8a7b1304e9949488fca66209fbb18b35b099d738463caf0', 1.4], fr: ['ac6a504f936642b64753a8fdce96944117856d25e9b26af886e126244562164b', 0.7], it: ['02de951ef72d17e533d8a01fc19bb7addb87ded36fbbd2315dd00233a0af20a7', 1.6], de: ['2ca1f4653a6f75f2df4d6d8a0c2c0ab591849981b06b3c9bf8f36c730bade415', 1.3], nl: ['df5207e6b09b0a49d23f58956746e8d3965c0a208b9937c066922776e1a4d626', 3.0], ca: ['bee88f00681707a00a77c0951c9e24f565867fe9d17bfdc12a9522c38a7ab481', 0.6], id: ['20d46a424d103e0d7a4b3092a7d12c2f2729944301b8636c5cc56436fb8e33a5', 1.2] };
const SIN_LU = typeof Worker === 'undefined' || typeof WebAssembly === 'undefined' || typeof DecompressionStream === 'undefined' || typeof caches === 'undefined'; const dondeLu = (k) => `${SITIO_LU}${k}-1.bin`;
/** ¿Se puede leer fotos en este equipo? */
export const hayLupa = () => !SIN_LU;
/** Los idiomas que sabe leer. */
export const sabeLu = (l) => l !== 'motor' && l in PIEZAS_LU;
/** Lo que falta por bajar para leer en un idioma: { l: piezas, mb }. */
export async function faltaLu(l) { if (SIN_LU) return { l: [], mb: 0 }; const c = await caches.open(BODEGA_LU); const r = []; for (const k of ['motor', l]) if (!(await c.match(dondeLu(k)))) r.push(k); return { l: r, mb: r.reduce((s, k) => s + PIEZAS_LU[k][1], 0) }; }
const huellaLu = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
/** Baja lo que falte y comprueba que sea exactamente lo que se espera. alPaso recibe de 0 a 1. */
export async function bajarLu(l, alPaso = () => {}) {
  const f = await faltaLu(l); const c = await caches.open(BODEGA_LU); let ya = 0; for (const k of f.l) {
    const r = await fetch(dondeLu(k)); if (!r.ok) throw new Error(`HTTP ${r.status}`); const lee = r.body.getReader(); const partes = []; for (;;) { const q = await lee.read(); if (q.done) break; partes.push(q.value); ya += q.value.length; alPaso(Math.min(0.99, ya / (f.mb * 1e6))); }
    const b = await new Blob(partes).arrayBuffer(); if (await huellaLu(b) !== PIEZAS_LU[k][0]) throw new Error('La descarga llegó incompleta'); await c.put(dondeLu(k), new Response(b));
  } navigator.storage?.persist?.().catch(() => {}); alPaso(1);
}
/** Lo que ocupa en el equipo, y quitarlo. */
export async function pesaLu() { if (SIN_LU || !(await caches.has(BODEGA_LU))) return 0; const l = await (await caches.open(BODEGA_LU)).keys(); return l.reduce((s, q) => s + (PIEZAS_LU[q.url.slice(SITIO_LU.length).replace(/-1\.bin$/, '')]?.[1] || 0), 0); }
export async function borrarLu() { dormirLu(); if (!SIN_LU) await caches.delete(BODEGA_LU); }

// ---- El hilo ----
function obreroLu() {
  Promise.withResolvers ||= () => { const r = {}; r.promise = new Promise((a, b) => { r.resolve = a; r.reject = b; }); return r; }; let M = null; let api = null; let puesto = ''; const crudos = {}; const DATO = 'traineddata';
  const mirar = (pgm, giro, umbral) => { api.SetVariable('tessedit_pageseg_mode', '3'); api.SetVariable('thresholding_method', String(umbral)); M.FS.writeFile('/input', pgm); if (api.SetImageFile(1, giro) === 1) throw new Error('No se pudo leer la imagen'); };
  self.onmessage = async ({ data: d }) => {
    try {
      if (d.motor) { M = await TesseractCore({ wasmBinary: d.motor[0], print: () => {}, printErr: () => {} }); crudos['jbig2.wasm'] = d.motor[1]; crudos['openjpeg.wasm'] = d.motor[2]; const handler = { sendWithPromise: async (n, { filename: f }) => new Uint8Array(crudos[f]) }; for (const k of ['Jbig2Image', 'JpxImage']) self.DECO[k].setOptions({ handler, useWasm: true, useWorkerFetch: false, wasmUrl: 'x/' }); return self.postMessage({ n: d.n, ok: 1 }); }
      if (d.idioma) { M.FS.writeFile(`./${d.idioma}.${DATO}`, new Uint8Array(d.b)); return self.postMessage({ n: d.n, ok: 1 }); }
      if (d.deco) { const { f, b, w, h, n, k, glob } = d.deco; const r = f === 'JPX' ? await self.DECO.JpxImage.decode(b, { numComponents: n }) : await self.DECO.Jbig2Image.decode(b, w, h, glob, f === 'CCI' || f === 'CCF' ? k : null); const o = new Uint8Array(r); return self.postMessage({ n: d.n, o }, [o.buffer]); }
      if (puesto !== d.l) { api?.End(); api = new M.TessBaseAPI(); if (api.Init(null, d.l, 1) === -1) throw new Error('No abrió el idioma'); puesto = d.l; }
      const cab = new TextEncoder().encode(['P5', d.w, d.h, 255, ''].join('\n')); const pgm = new Uint8Array(cab.length + d.g.length); pgm.set(cab); pgm.set(d.g, cab.length); mirar(pgm, 0, d.umbral || 0); api.FindLines(); const giro = api.GetGradient ? api.GetGradient() : api.GetAngle(); if (Math.abs(giro) >= 0.005) mirar(pgm, giro, d.umbral || 0);
      api.Recognize(null); const r = { n: d.n, hocr: api.GetHOCRText(0), c: api.MeanTextConf() }; api.Clear?.(); self.postMessage(r);
    } catch (e) { self.postMessage({ n: d.n, mal: String(e?.message || e) }); }
  };
}
let hiloLu = null; let turnoLu = 0; let siestaLu = 0; let puestosLu = new Set(); const esperaLu = new Map();
const pideLu = (h, d, t) => new Promise((ok, no) => { const n = ++turnoLu; esperaLu.set(n, { ok, no }); h.postMessage({ ...d, n }, t || []); });
/** Apaga el hilo y devuelve la memoria. */
export function dormirLu() { clearTimeout(siestaLu); hiloLu?.then((h) => h.terminate()).catch(() => {}); hiloLu = null; puestosLu = new Set(); for (const x of esperaLu.values()) x.no(new Error('dormido')); esperaLu.clear(); }
async function abrirLu(k, cuantas) { const r = await (await caches.open(BODEGA_LU)).match(dondeLu(k)); if (!r) throw new Error('Falta bajar el lector de fotos'); const b = await r.arrayBuffer(); const v = new DataView(b); let o = cuantas * 4; const l = []; for (let i = 0; i < cuantas; i++) { const n = v.getUint32(i * 4, true); l.push(new Response(new Blob([b.slice(o, o + n)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); o += n; } return Promise.all(l); }
async function despertarLu(l) {
  clearTimeout(siestaLu); siestaLu = setTimeout(() => { if (!esperaLu.size) dormirLu(); }, 60000);
  hiloLu ||= (async () => { const [js, ...motor] = await abrirLu('motor', 4); const u = URL.createObjectURL(new Blob([js, `\n(${obreroLu})();`], { type: 'text/javascript' })); const h = new Worker(u); h.onmessage = ({ data: d }) => { const x = esperaLu.get(d.n); esperaLu.delete(d.n); if (d.mal) x?.no(new Error(d.mal)); else x?.ok(d); }; h.onerror = () => { for (const x of esperaLu.values()) x.no(new Error('El lector de fotos no abrió')); esperaLu.clear(); }; await pideLu(h, { motor }, motor); URL.revokeObjectURL(u); return h; })().catch((e) => { hiloLu = null; throw e; });
  const h = await hiloLu; if (l && !puestosLu.has(l)) { const [b] = await abrirLu(l, 1); await pideLu(h, { idioma: l, b }, [b]); puestosLu.add(l); } return h;
}
/** Descomprime una imagen que el navegador no sabe abrir: fax, JBIG2 y JPEG 2000. */
export const decoLu = async (foto) => (await pideLu(await despertarLu(''), { deco: { ...foto, b: foto.b.slice() } })).o;
const leerLu = async (g, w, h, l, umbral) => { const r = await pideLu(await despertarLu(l), { g, w, h, l, umbral }); return { c: r.c, ls: lineasDe(r.hocr, h) }; };

// ---- De lo que dice el motor a renglones ----
const SUELTA_LU = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }; const claraLu = (s) => s.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (_, k) => SUELTA_LU[k]);
/** En las puntas de un renglón, una sombra o un doblez parecen signos. En la mitad no se toca nada: perder una palabra es peor que dejarla mal. */
const manchaLu = ([k, s]) => !/^[-–—¿¡«»“”"(.…]+$/.test(s) && (/[\p{L}\p{N}]/u.test(s) ? k < 20 && s.length < 2 : k < 60);
/** Los renglones de una hoja: { x, x2, y (hacia arriba, como en un PDF), t: tamaño, s, c: qué tan seguro, w: palabras }. Quita las manchas que parecen letras y pone cada bloque en su orden. Pura. */
export function lineasDe(hocr, alto) {
  const cajas = []; for (const parte of hocr.split(/<div class='ocr_carea'/).slice(1)) {
    const c = { l: [], x: 1e9, x2: 0, y: 1e9, y2: 0 }; for (const z of parte.split(/<span class='ocr_(?=line|caption|header|textfloat)/).slice(1)) {
      const m = z.match(/bbox (\d+) (\d+) (\d+) (\d+).*?x_size ([\d.]+)/); if (!m) continue; const [x, y, x2, y2, t] = m.slice(1).map(Number); const w = [...z.matchAll(/<span class='ocrx_word'[^>]*?x_wconf (\d+)'[^>]*>([\s\S]*?)<\/span>/g)].map((q) => [+q[1], claraLu(q[2]).trim()]).filter(([, s]) => s && !/^[|_~`´^\\{}<>]+$/.test(s)); while (w.length && manchaLu(w[0])) w.shift(); while (w.length && manchaLu(w.at(-1))) w.pop();
      if (!w.length) continue; const s = w.map((q) => q[1]).join(' '); const k = w.reduce((a, q) => a + q[0], 0) / w.length; const letras = (s.match(/[\p{L}\p{N}]/gu) || []).length; if (!letras || (k < 45 && letras < s.replace(/[\s.…—-]/g, '').length * 0.6) || (k < 30 && letras < 12) || (k < 40 && letras < 5)) continue;
      c.l.push({ x, x2, y: alto - y2, t, s, c: Math.round(k), w: w.length }); c.x = Math.min(c.x, x); c.x2 = Math.max(c.x2, x2); c.y = Math.min(c.y, y); c.y2 = Math.max(c.y2, y2);
    } if (c.l.length) cajas.push(c);
  }
  // En dos columnas el motor a veces lee el título después de la primera: lo que está encima y la toca va antes.
  const r = []; for (const c of cajas) { const i = r.findIndex((a) => c.y2 <= a.y + 4 && Math.min(a.x2, c.x2) - Math.max(a.x, c.x) > 4); if (i < 0) r.push(c); else r.splice(i, 0, c); } for (const c of r) { const q = r.filter((a) => Math.min(a.x2, c.x2) - Math.max(a.x, c.x) > (a.x2 - a.x) * 0.6 || a === c); const xi = Math.min(...q.map((a) => a.x)); const xd = Math.max(...q.map((a) => a.x2)); for (const l of c.l) { l.xi = xi; l.xd = xd; } } return r.flatMap((c) => c.l);
}
/** Lo que una máquina confunde y la ortografía de cada lengua sí sabe: espacios pegados a los signos y rayas de diálogo. Pura. */
export function pulirLu(s, l) {
  let r = s.replace(/[-–—]{2,}/g, '—').replace(/^(\p{L}{4,8}\.? )([1Il|]*[Il|][1Il|]*|111)([.:]?)$/u, (m, a, b, c) => (/^(cap|parte|libro|book|part|chap|acto|canto|kapitel|teil|hoofd|bab)/i.test(a) && b.length < 4 ? a + 'I'.repeat(b.length) + c : m)).replace(/([¿¡«“‘([]) +(?=[\p{L}\p{N}¿¡])/gu, l === 'fr' ? (m, a) => (a === '«' ? m : a) : '$1'); r = l === 'fr' ? r.replace(/ +([,.)\]…])/g, '$1') : r.replace(/ +([,.;:!?»”)\]…])/g, '$1');
  if (/^(es|ca|pt|fr|it)$/.test(l)) r = r.replace(/^(?:[-–] ?|— )(?=[\p{L}¿¡«])/u, l === 'es' || l === 'ca' ? '—' : '— ').replace(/ [-–](?=\p{L})/gu, l === 'es' || l === 'ca' ? ' —' : ' — ');
  if (l === 'es') r = r.replace(/ [-–—]«(?=\p{Ll}[^»]*$)/u, ' —').replace(/ [-–—«]{1,2}ijo\b/, ' —dijo'); if (l === 'es' || l === 'ca') r = r.replace(/([?!.,…»”]) — (?=\p{Ll})/gu, '$1 —');
  return r.replace(/''|,,/g, '"').replace(/\s+/g, ' ').trim();
}
const mitadLu = (ls) => { const l = ls.map((r) => [r.t, r.s.length]).sort((a, b) => a[0] - b[0]); const mitad = l.reduce((a, x) => a + x[1], 0) / 2; let van = 0; return l.find((x) => (van += x[1]) >= mitad)?.[0] || 0; };
/** Cada foto se toma a otra distancia: el tamaño de letra de siempre se mira hoja por hoja y todas quedan en la misma medida. Lo que empieza en minúscula o termina en guion no es un título. Pura. */
export function parejosLu(paginas, l) {
  const base = mitadLu(paginas.flatMap((p) => p.ls.map((r) => ({ ...r, t: r.t / p.h })))); if (!base) return paginas.map(() => []); const T = 11;
  return paginas.map((p) => { const suyo = p.ls.reduce((a, r) => a + r.s.length, 0) > 300 ? mitadLu(p.ls) : base * p.h; const k = T / suyo; return p.ls.map((r, i) => { const t = r.t * k; let s = pulirLu(r.s, p.l || l); if (/^\p{Ll}/u.test((p.ls[i + 1]?.s || '').replace(/^[^\p{L}]+/u, ''))) s = s.replace(/(\p{Ll})\W?[—–-]$/u, '$1-').replace(/(\p{Ll})\.{1,2}$/u, r.x2 > r.xd - (r.xd - r.xi) * 0.03 ? '$1' : '$&'); if (i && /\p{Ll}[-—–]$/u.test(p.ls[i - 1].s)) s = s.replace(/^[^\p{L}\d]+(?=\p{Ll})/u, ''); const medio = r.y > p.h * 0.12 && r.y < p.h * 0.88; const romano = medio && /^[IVXLC]{1,7}\.?$/.test(s); const corre = s.length > 24 && /^\p{Ll}/u.test(p.ls[i + 1]?.s || ''); return { x: r.x * k, x2: r.x2 * k, xi: r.xi * k, xd: r.xd * k, y: r.y * k, ...(medio ? { centro: 1 } : {}), t: romano ? T * 1.5 : corre || Math.abs(t - T) < T * 0.22 || /^[^\p{L}]*\p{Ll}|\p{Ll}[-,;]$/u.test(s) ? T : t, s }; }); });
}

// ---- Leer una hoja dibujada ----
/** Una foto trae sombras: un lado de la hoja queda gris y el motor lo toma por mancha. Mide qué tan claro es el papel en cada parte y lo empareja. Una hoja ya pareja se deja como está. Pura. */
export function aclararLu(g, w, h) {
  const n = 36; const lado = Math.max(16, Math.round(w / n)); const cw = Math.ceil(w / lado); const ch = Math.ceil(h / lado); const f = new Float32Array(cw * ch);
  for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) { const c = new Uint16Array(64); let k = 0; const y1 = Math.min(h, (cy + 1) * lado); const x1 = Math.min(w, (cx + 1) * lado); for (let y = cy * lado; y < y1; y += 2) for (let x = cx * lado; x < x1; x += 2) { c[g[y * w + x] >> 2]++; k++; } let v = 63; for (let q = k * 0.15; v > 0; v--) { q -= c[v]; if (q <= 0) break; } f[cy * cw + cx] = v * 4 + 2; }
  const orden = [...f].sort((a, b) => a - b); const papel = orden[Math.floor(orden.length * 0.9)]; if (papel < 40 || papel - orden[Math.floor(orden.length * 0.12)] < 22) return g;
  const pasa = (a, fn) => { const o = new Float32Array(a.length); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const v = []; for (let j = Math.max(0, y - 1); j <= Math.min(ch - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(cw - 1, x + 1); i++) v.push(a[j * cw + i]); o[y * cw + x] = fn(v); } return o; };
  const suave = pasa(pasa(f, (v) => Math.max(...v)), (v) => v.reduce((a, b) => a + b, 0) / v.length).map((v) => 240 / Math.max(v, papel * 0.35)); const o = new Uint8Array(g.length);
  for (let y = 0; y < h; y++) { const fy = Math.min(ch - 1, Math.max(0, y / lado - 0.5)); const a = Math.floor(fy); const b = Math.min(ch - 1, a + 1); const ty = fy - a; for (let x = 0; x < w; x++) { const fx = Math.min(cw - 1, Math.max(0, x / lado - 0.5)); const c = Math.floor(fx); const d = Math.min(cw - 1, c + 1); const tx = fx - c; const k = (suave[a * cw + c] * (1 - tx) + suave[a * cw + d] * tx) * (1 - ty) + (suave[b * cw + c] * (1 - tx) + suave[b * cw + d] * tx) * ty; const i = y * w + x; o[i] = Math.min(255, g[i] * k); } }
  return o;
}
/** Grises de un lienzo, y si hay algo escrito: { g, w, h, tinta: qué parte es oscura, varia }. */
function grisLu(c) { const w = c.width; const h = c.height; const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; const g = new Uint8Array(w * h); let s = 0; let s2 = 0; for (let i = 0, j = 0; i < g.length; i++, j += 4) { const v = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; g[i] = v; s += v; s2 += v * v; } const m = s / g.length; const varia = Math.sqrt(Math.max(0, s2 / g.length - m * m)); return { g: varia < 3 ? g : aclararLu(g, w, h), w, h, varia }; }
function girarLu(c, g) { if (!g) return c; const o = document.createElement('canvas'); const v = g % 180 !== 0; o.width = v ? c.height : c.width; o.height = v ? c.width : c.height; const x = o.getContext('2d'); x.translate(o.width / 2, o.height / 2); x.rotate((g * Math.PI) / 180); x.drawImage(c, -c.width / 2, -c.height / 2); return o; }
const valeLu = (r) => (r.c * r.ls.reduce((a, x) => a + x.w, 0)) || 0; const palabrasLu = (r) => r.ls.reduce((a, x) => a + x.w, 0);
/** Lee una hoja. Si salió mal, prueba mirando la sombra por pedazos y después de lado. Devuelve { ls, c, h, w, giro, varia }. */
export async function leerHojaLu(lienzo, l, giro = 0) {
  let c = girarLu(lienzo, giro); let p = grisLu(c); if (p.varia < 3) return { ls: [], c: 0, w: c.width, h: c.height, giro, varia: p.varia, lienzo: c };
  let r = await leerLu(p.g, p.w, p.h, l, 0); const varia = p.varia; if (r.c < 72 || palabrasLu(r) < 4) { const q = await leerLu(grisLu(c).g, p.w, p.h, l, 2); if (valeLu(q) > valeLu(r) * 1.05) r = q; }
  if (r.c < 55 || palabrasLu(r) < 4) for (const g of [90, 270, 180]) { const c2 = girarLu(lienzo, (giro + g) % 360); p = grisLu(c2); const q = await leerLu(p.g, p.w, p.h, l, 0); if (q.c >= 60 && palabrasLu(q) >= 4 && valeLu(q) > valeLu(r) * 1.4) { r = q; c = c2; giro = (giro + g) % 360; break; } }
  return { ...r, w: c.width, h: c.height, giro, varia, lienzo: c };
}

// ---- Dibujar las fotos de un PDF ----
/** De los números de una imagen a puntos de color. Pura. */
export function puntosLu(b, { w, h, bits, n, pal, de, vuelta }) {
  const o = new Uint8ClampedArray(w * h * 4); const fila = Math.ceil((w * n * bits) / 8); const tope = 2 ** Math.min(bits, 8) - 1; const paso = bits === 16 ? 2 : 1; const v = [0, 0, 0, 0];
  for (let y = 0, q = 0; y < h; y++) for (let x = 0; x < w; x++, q += 4) {
    for (let k = 0; k < n; k++) { const i = x * n + k; if (bits >= 8) v[k] = b[y * fila + i * paso] ?? 255; else { const e = i * bits; v[k] = ((b[y * fila + (e >> 3)] ?? 255) >> (8 - bits - (e & 7))) & tope; } if (!pal) { v[k] = (v[k] * 255) / tope; if (vuelta) v[k] = 255 - v[k]; } }
    let m = n; if (pal) { const i = v[0] * de; m = de; for (let k = 0; k < de; k++) v[k] = pal[i + k] || 0; }
    if (m >= 4) { const t = 1 - v[3] / 255; o[q] = (255 - v[0]) * t; o[q + 1] = (255 - v[1]) * t; o[q + 2] = (255 - v[2]) * t; } else { o[q] = v[0]; o[q + 1] = m > 2 ? v[1] : v[0]; o[q + 2] = m > 2 ? v[2] : v[0]; } o[q + 3] = 255;
  } return o;
}
async function dibujoLu(f) {
  if (/^DCT/.test(f.f)) return createImageBitmap(new Blob([f.b], { type: 'image/jpeg' })); if (!f.w || !f.h || f.w * f.h > 9e7) throw new Error('Imagen dañada'); let { b, bits, n } = f; if (f.f) { b = await decoLu(f); if (f.f === 'JPX') { bits = 8; n = f.pal ? 1 : Math.max(1, Math.round(b.length / (f.w * f.h))); } } return createImageBitmap(new ImageData(puntosLu(b, { ...f, bits, n }), f.w, f.h));
}
/** Pinta una hoja de un PDF con sus fotos, en el tamaño que mejor se lee. */
export async function hojaPdfLu(pdf, i) {
  const { c, giro } = pdf.cajas[i]; const [x0, x1] = [Math.min(c[0], c[2]), Math.max(c[0], c[2])]; const [y0, y1] = [Math.min(c[1], c[3]), Math.max(c[1], c[3])]; const W = x1 - x0 || 595; const H = y1 - y0 || 842; const l = pdf.fotos[i].filter((z) => Math.hypot(z.m[0], z.m[1]) * Math.hypot(z.m[2], z.m[3]) > W * H * 0.002); const partes = []; let fino = 0;
  for (const z of l) { try { let f = await pdf.foto(z.x); let sobre = f.mascara; if (f.capa) { const p = f.capa.f && !/^DCT/.test(f.capa.f) ? await decoLu(f.capa) : f.capa.b; const q = /^DCT/.test(f.capa.f) ? null : puntosLu(p, f.capa); let llena = 0; if (q) for (let k = 0; k < q.length; k += 4) llena += q[k]; if (q && llena / (q.length / 4) < 150) { f = { ...f.capa, b: p, f: '', vuelta: !f.capa.vuelta }; sobre = true; } } partes.push({ d: await dibujoLu(f), m: z.m, sobre }); fino = Math.max(fino, f.w / (Math.hypot(z.m[0], z.m[1]) || 1)); } catch (e) { console.warn('imagen', e); } }
  const esc = Math.max(1600 / Math.max(W, H), Math.min(fino || 2, 2700 / Math.max(W, H))); const o = document.createElement('canvas'); o.width = Math.round(W * esc); o.height = Math.round(H * esc); const x = o.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high';
  partes.forEach(({ d, m, sobre }, k) => { x.globalCompositeOperation = k && sobre ? 'multiply' : 'source-over'; x.setTransform((m[0] / d.width) * esc, (-m[1] / d.width) * esc, (-m[2] / d.height) * esc, (m[3] / d.height) * esc, (m[2] + m[4] - x0) * esc, (y1 - m[3] - m[5]) * esc); x.drawImage(d, 0, 0); d.close(); }); x.setTransform(1, 0, 0, 1, 0, 0); return { c: girarLu(o, giro), falla: l.length > 0 && !partes.length };
}
/** Una foto suelta, derecha según la cámara y en un tamaño que se lee bien. */
export async function hojaFotoLu(f) {
  let d; try { d = await createImageBitmap(f); } catch { throw new Error('Este equipo no abre ese tipo de foto. Guárdala como JPG.'); } const m = Math.max(d.width, d.height); const k = m > 2600 ? 2600 / m : m < 1500 ? Math.min(2, 1800 / m) : 1; const c = document.createElement('canvas'); c.width = Math.round(d.width * k); c.height = Math.round(d.height * k); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(d, 0, 0, c.width, c.height); d.close(); return { c, falla: false };
}
/** La hoja como foto liviana, para lo que es dibujo y no letra. */
export const fotoChica = (c, lado = 1100, q = 0.74) => new Promise((ok) => { const k = Math.min(1, lado / Math.max(c.width, c.height)); const o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); o.toBlob(ok, 'image/jpeg', q); });
