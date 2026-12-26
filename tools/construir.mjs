// Une web/ en un solo HTML (dist/index.html) y lo copia a los recursos de Android. Sin dependencias.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); const lee = (r) => readFileSync(new URL(r, raiz), 'utf8'); const { version, nombre } = JSON.parse(lee('package.json')); const bautizar = (t) => t.replaceAll('__NOMBRE__', nombre); // el nombre de la app vive en package.json
// El orden importa: cada archivo solo usa al cargar lo que ya está arriba.
const ORDEN = ['base', 'zip', 'marcado', 'pdf', 'almacen', 'abrir', 'preparar', 'metricas', 'laminas', 'cuadros', 'iconos', 'estado', 'paso', 'acceso', 'ambiente', 'voz', 'lector', 'mando', 'privacidad', 'vistas', 'app'];
const vistos = new Map(); let js = '';
for (const n of ORDEN) {
  let t = lee(`web/js/${n}.js`);
  for (const m of t.matchAll(/^import \{([^}]+)\} from '\.\/(\w+)\.js';$/gm)) for (const x of m[1].split(',').map((s) => s.trim())) { if (vistos.get(x) !== m[2]) throw new Error(`${n}.js importa «${x}» de ${m[2]}.js, pero ahí no existe o va después`); if (t.split(new RegExp(`(?<![\\w$]|[^.]\\.)${x.replaceAll("$", "\\$")}(?![\\w$])`)).length < 3) console.warn(`Aviso: ${n}.js importa «${x}» y no lo usa`); }
  for (const m of t.matchAll(/^(export )?(?:async )?(?:const|let|function|class) ([\w$]+)/gm)) { if (vistos.has(m[2])) throw new Error(`«${m[2]}» está repetido en ${n}.js y ${vistos.get(m[2])}`); vistos.set(m[2], m[1] ? n : `${n} (privado)`); }
  for (const m of t.matchAll(/; export (?:const|let|(?:async )?function) ([\w$]+)/g)) vistos.set(m[1], n);
  t = t.replace(/^import .*$/gm, '').replace(/(^|; )export /gm, '$1'); js += `\n// ---- ${n}.js ----\n${t}`;
}
new Function(js); const { ICO } = await import('../web/js/iconos.js');
const nav = [['estante', 'Estante', 'estante'], ['buscar', 'Buscar', 'buscar'], ['citas', 'Citas', 'citas'], ['lectura', 'Tu lectura', 'lectura'], ['ajustes', 'Ajustes', 'ajustes']].map(([r, t, i]) => `<a href="#/${r}" data-r="${r}">${ICO[i]}<span>${t}</span></a>`).join('');
const html = lee('web/index.html').replace('<!--CABEZA-->', () => `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icono/icono-192.png"><link rel="apple-touch-icon" href="icono/icono-192.png">\n<style>${lee('web/letras.css')}${lee('web/estilos.css')}</style>`).replace('<!--NAV-->', () => nav)
  .replace('<!--CODIGO-->', () => `<script type="text/plain" id="cuento">${lee('web/cuento.md').replaceAll('</', '<\\/')}</script>\n<script>const __VERSION__='${version}';\n${js.replaceAll('</script', '<\\/script')}\n</script>`);
rmSync(new URL('dist/', raiz), { recursive: true, force: true }); mkdirSync(new URL('dist/', raiz)); writeFileSync(new URL('dist/index.html', raiz), bautizar(html)); writeFileSync(new URL('dist/sw.js', raiz), lee('web/sw.js').replace('__VERSION__', version)); writeFileSync(new URL('dist/manifest.webmanifest', raiz), bautizar(lee('web/manifest.webmanifest'))); cpSync(new URL('web/icono/', raiz), new URL('dist/icono/', raiz), { recursive: true });
const { PRIVACIDAD } = await import('../web/js/privacidad.js'); writeFileSync(new URL('dist/privacidad.html', raiz), bautizar(`<!DOCTYPE html>\n<html lang="es-CO"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacidad de __NOMBRE__</title><style>body{font:19px/1.55 Georgia,serif;max-width:36em;margin:3em auto;padding:0 20px;background:#EEF1EE;color:#14202B}h2{margin:1.6em 0 .2em}@media(prefers-color-scheme:dark){body{background:#0B1526;color:#F3E7D2}}</style><h1>Privacidad de __NOMBRE__</h1>${PRIVACIDAD.map(([t, p]) => `<h2>${t}</h2><p>${p}</p>`).join('')}</html>\n`));
const act = new URL('android/app/src/main/assets/', raiz); mkdirSync(act, { recursive: true }); cpSync(new URL('dist/index.html', raiz), new URL('index.html', act)); writeFileSync(new URL('recibir.html', act), bautizar(lee('web/recibir.html')));
console.log(`${nombre} ${version}: dist/index.html, ${(html.length / 1024).toFixed(0)} KB`);
