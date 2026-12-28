// Arma los archivos de «La lupa» (web/lupa): el lector de letras en fotos y sus idiomas. Se corre una vez, cuando cambia el motor.
// Antes, en una carpeta aparte: npm i --ignore-scripts tesseract.js-core@6 pdfjs-dist@5 esbuild @tesseract.js-data/{spa,eng,por,fra,ita,deu,nld,cat,ind}
// Uso: node tools/lupa.mjs <carpeta>. Imprime la tabla que va en web/js/lupa.js.
import { createHash } from 'node:crypto'; import { gunzipSync, gzipSync } from 'node:zlib'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { join } from 'node:path';
const N = join(process.argv[2], 'node_modules'); const sale = new URL('../web/lupa/', import.meta.url); mkdirSync(sale, { recursive: true }); const lee = (r) => readFileSync(join(N, r));
/** Un paquete: tantos largos de cuatro bytes como piezas y, detrás, cada pieza comprimida. */
function guardar(k, piezas) { const l = piezas.map((p) => gzipSync(p, { level: 9 })); const cab = Buffer.alloc(l.length * 4); l.forEach((x, i) => cab.writeUInt32LE(x.length, i * 4)); const b = Buffer.concat([cab, ...l]); writeFileSync(new URL(`${k}-1.bin`, sale), b); return `${k}: ['${createHash('sha256').update(b).digest('hex')}', ${(b.length / 1e6).toFixed(1)}]`; }
writeFileSync(join(process.argv[2], 'entra.mjs'), "import { Jbig2Image, JpxImage } from 'pdfjs-dist/image_decoders/pdf.image_decoders.mjs'; self.DECO = { Jbig2Image, JpxImage };\n");
execFileSync(join(N, '.bin/esbuild'), [join(process.argv[2], 'entra.mjs'), '--bundle', '--minify', '--format=iife', `--outfile=${join(process.argv[2], 'deco.js')}`, '--log-level=error']);
const js = Buffer.concat([lee('tesseract.js-core/tesseract-core-simd-lstm.js'), Buffer.from('\n;\n'), readFileSync(join(process.argv[2], 'deco.js'))]);
const t = [guardar('motor', [js, lee('tesseract.js-core/tesseract-core-simd-lstm.wasm'), lee('pdfjs-dist/wasm/jbig2.wasm'), lee('pdfjs-dist/wasm/openjpeg.wasm')])];
for (const [l, k] of Object.entries({ es: 'spa', en: 'eng', pt: 'por', fr: 'fra', it: 'ita', de: 'deu', nl: 'nld', ca: 'cat', id: 'ind' })) t.push(guardar(l, [gunzipSync(lee(`@tesseract.js-data/${k}/4.0.0_best_int/${k}.traineddata.gz`))]));
console.log(`const PIEZAS_LU = { ${t.join(', ')} };`);
