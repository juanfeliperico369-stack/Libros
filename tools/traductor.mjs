// Los modelos del traductor: los trae de Mozilla (MPL-2.0), comprueba la firma y los empaca, uno por dirección, en dist/traductor/.
// No se guardan en el repositorio: pesan 25 MB cada uno. La publicación los arma con esto y los conserva en su caché.
// node tools/traductor.mjs [--firmar] [pares…] · --firmar escribe las firmas nuevas en tools/traductor.json, y de ahí pasan a web/js/traductor.js
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); const lista = JSON.parse(readFileSync(new URL('tools/traductor.json', raiz), 'utf8')); const firmar = process.argv.includes('--firmar'); const pedidos = process.argv.slice(2).filter((x) => !x.startsWith('--')); const guarda = new URL('crudo/traductor/', raiz); const sale = new URL('dist/traductor/', raiz); mkdirSync(guarda, { recursive: true });
const NUESTRA = 'https://juanfeliperico369-stack.github.io/Libros/traductor/'; export const nombreT = (par) => `${par}-1.bin`; const firma = (b) => createHash('sha256').update(b).digest('hex');
const trae = async (u) => { let e; for (let i = 0; i < 3; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return Buffer.from(await r.arrayBuffer()); } catch (x) { e = x; await new Promise((ok) => { setTimeout(ok, 1500 * (i + 1)); }); } } throw e; };
/** El paquete: tres largos de cuatro bytes y, detrás, el modelo, la lista corta y el vocabulario, comprimidos como vienen. */
const empacar = (l) => { const c = Buffer.alloc(12); l.forEach((b, i) => c.writeUInt32LE(b.length, i * 4)); return Buffer.concat([c, ...l]); };
async function uno(par) {
  const m = lista.pares[par]; const f = new URL(nombreT(par), guarda); if (existsSync(f) && m.sha && firma(readFileSync(f)) === m.sha) return 'ya estaba';
  let b = null; let de = 'Mozilla'; try { b = empacar(await Promise.all(m.de.map((x) => trae(`${lista.sitio}/${x}`)))); } catch (e) { if (firmar) throw e; }
  if (!firmar && (!b || firma(b) !== m.sha)) { b = await trae(NUESTRA + nombreT(par)); de = 'nuestra página'; if (firma(b) !== m.sha) throw new Error(`${par}: la firma no es la nuestra`); }
  if (firmar) { m.sha = firma(b); m.mb = Math.round(b.length / 1e5) / 10; } writeFileSync(f, b); return `${de}, ${m.mb} MB`;
}
const pares = pedidos.length ? pedidos : Object.keys(lista.pares); for (let i = 0; i < pares.length; i += 4) await Promise.all(pares.slice(i, i + 4).map(async (p) => console.log(p, await uno(p))));
if (firmar) writeFileSync(new URL('tools/traductor.json', raiz), `${JSON.stringify(lista, null, 1)}\n`);
if (existsSync(new URL('dist/', raiz))) { mkdirSync(sale, { recursive: true }); for (const p of pares) cpSync(new URL(nombreT(p), guarda), new URL(nombreT(p), sale)); }
