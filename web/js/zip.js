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
