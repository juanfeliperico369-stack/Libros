// Lector de ZIP: índice central y DecompressionStream. Un EPUB y un Word son archivos ZIP por dentro.
export async function abrirZip(f) {
  const cola = new DataView(await f.slice(Math.max(0, f.size - 65558)).arrayBuffer()); let p = cola.byteLength - 22; while (p >= 0 && cola.getUint32(p, true) !== 0x06054b50) p--;
  if (p < 0) throw new Error('El archivo está incompleto. Descárgalo otra vez.');
  const n = cola.getUint16(p + 10, true); const tam = cola.getUint32(p + 12, true); const ini = cola.getUint32(p + 16, true); if (ini === 0xffffffff) throw new Error('El archivo es demasiado grande para abrirlo aquí.');
  const d = new DataView(await f.slice(ini, ini + tam).arrayBuffer()); const r = new Map();
  for (let i = 0, q = 0; i < n && q + 46 <= d.byteLength; i++) {
    const metodo = d.getUint16(q + 10, true); const comp = d.getUint32(q + 20, true); const ln = d.getUint16(q + 28, true); const pos = d.getUint32(q + 42, true); const nombre = new TextDecoder().decode(new Uint8Array(d.buffer, q + 46, ln));
    const trozo = async () => { const cab = new DataView(await f.slice(pos, pos + 30).arrayBuffer()); const a = pos + 30 + cab.getUint16(26, true) + cab.getUint16(28, true); const b = f.slice(a, a + comp); return metodo ? new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))) : new Response(b); };
    r.set(nombre, { texto: async () => leerTexto(new Uint8Array(await (await trozo()).arrayBuffer())), bytes: async () => new Uint8Array(await (await trozo()).arrayBuffer()) }); q += 46 + ln + d.getUint16(q + 30, true) + d.getUint16(q + 32, true);
  }
  return r;
}
/** Un texto en la codificación que traiga: UTF-8, UTF-16 o la vieja de Windows. */
export function leerTexto(b) {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}
/** Guarda un texto comprimido en un ZIP que abre cualquier equipo: una copia queda como en la sexta parte. Devuelve null si el navegador no sabe comprimir. */
export async function enZip(nombre, texto) {
  if (typeof CompressionStream === 'undefined') return null; const b = new TextEncoder().encode(texto); let d; try { d = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch { return null; }
  const T = new Int32Array(256).map((_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; return c; }); let c = -1; for (let i = 0; i < b.length; i++) c = (c >>> 8) ^ T[(c ^ b[i]) & 255];
  const n = new TextEncoder().encode(nombre); const h = new Date(); const pieza = (l) => { const v = new DataView(new ArrayBuffer(l.reduce((s, [k]) => s + k, 0))); let i = 0; for (const [k, x] of l) { if (k === 2) v.setUint16(i, x, true); else v.setUint32(i, x >>> 0, true); i += k; } return v; };
  const suyo = [[2, 20], [2, 0x800], [2, 8], [2, (h.getHours() << 11) | (h.getMinutes() << 5) | (h.getSeconds() >> 1)], [2, ((h.getFullYear() - 1980) << 9) | ((h.getMonth() + 1) << 5) | h.getDate()], [4, ~c], [4, d.length], [4, b.length], [2, n.length], [2, 0]];
  return new Blob([pieza([[4, 0x04034b50], ...suyo]), n, d, pieza([[4, 0x02014b50], [2, 20], ...suyo, [2, 0], [2, 0], [2, 0], [4, 0], [4, 0]]), n, pieza([[4, 0x06054b50], [2, 0], [2, 0], [2, 1], [2, 1], [4, 46 + n.length], [4, 30 + n.length + d.length], [2, 0]])], { type: 'application/zip' });
}
