// Versión de muestra para publicar como página suelta en claude.ai: sin política propia, manifiesto ni salida a internet.
// Uso: node tools/construir.mjs && node tools/enlace.mjs  →  dist-enlace/index.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); let h = readFileSync(new URL('dist/index.html', raiz), 'utf8');
const { nombre } = JSON.parse(readFileSync(new URL('package.json', raiz), 'utf8')); const cambiar = (a, b) => { if (!a.test(h)) throw new Error(`No se encontró ${a}`); h = h.replace(a, () => b); };
cambiar(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '');
cambiar(/<link rel="manifest"[^\n]*\n/, '');
cambiar(/<title>[^<]*<\/title>/, `<title>${nombre}</title>\n<meta name="claude:search" content="${nombre}, un lector en español. Abre EPUB, PDF con texto, Word y texto; cada capítulo empieza con un grabado de su lugar, con narrador, sonido del lugar, citas y ayudas para leer. Trae un cuento para probar.">\n<script>window.LB_ENLACE=true</script>`);
mkdirSync(new URL('dist-enlace/', raiz), { recursive: true }); writeFileSync(new URL('dist-enlace/index.html', raiz), h);
console.log(`dist-enlace/index.html, ${(h.length / 1024).toFixed(0)} KB`);
