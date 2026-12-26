// Dibuja los íconos de la web y de Android desde web/js/marca.js. Solo hace falta si cambia la marca. Necesita Playwright: node tools/iconos.mjs
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { PIEZAS_MARCA, TINTAS_MARCA, marcaChica } from '../web/js/marca.js';
const { chromium } = createRequire(import.meta.url)('playwright'); const F = TINTAS_MARCA.noche; const aqui = (x) => new URL(`../${x}`, import.meta.url).pathname; const R = 'android/app/src/main/res';
/** esc: cuánto ocupa la marca; radio: las esquinas. El mismo cielo de noche de Like Music. */
const hoja = (t, esc, radio) => `<style>*{margin:0}body{width:${t}px;height:${t}px;overflow:hidden;border-radius:${radio}px;background:radial-gradient(circle at 50% 64%,#24386B 0,#16264A 30%,${F} 68%)}svg{position:absolute;left:${t * (1 - esc) / 2}px;top:${t * (1 - esc) / 2 - t * 0.03 * esc}px;width:${t * esc}px;height:${t * esc}px;filter:drop-shadow(0 0 ${t * 0.02}px #FF2B4588)}</style>${marcaChica()}`;
const b = await chromium.launch(); const p = await b.newPage();
for (const [donde, t, e, r] of [['web/icono/icono-192.png', 192, 0.84, 36], ['web/icono/icono-512.png', 512, 0.84, 96], ['web/icono/icono-512-recorte.png', 512, 0.66, 0], [`${R}/mipmap-xxxhdpi/icono.png`, 192, 0.84, 36]]) { await p.setViewportSize({ width: t, height: t }); await p.setContent(hoja(t, e, r)); await p.screenshot({ path: aqui(donde), omitBackground: true }); }
await b.close();
/** Los dibujos de Android. En los de un solo color se deja por fuera lo que tapa. */
const vector = (lado, caja, esc, tx, ty, piezas, uno) => `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${lado}dp" android:height="${lado}dp" android:viewportWidth="${caja}" android:viewportHeight="${caja}">\n    <group android:scaleX="${esc}" android:scaleY="${esc}" android:translateX="${tx}" android:translateY="${ty}">\n${piezas.map(([d, c, w]) => { const col = uno ? '#FFFFFFFF' : TINTAS_MARCA[c]; return `        <path ${w ? `android:strokeColor="${col}" android:strokeWidth="${w}" android:strokeLineCap="round" android:strokeLineJoin="round"` : `android:fillColor="${col}"`} android:pathData="${d}"/>`; }).join('\n')}\n    </group>\n</vector>\n`;
writeFileSync(aqui(`${R}/drawable/icono_frente.xml`), vector(108, 108, 0.58, 25, 23, PIEZAS_MARCA));
// Sin colores, el libro va en contorno para que las cabezas y la luz se distingan.
const solo = PIEZAS_MARCA.slice(1).filter((x) => x[1] === 'rojo').concat([['M50 80C41 72 24 69.500 6 73V91C24 87.500 41 90 50 97.500C59 90 76 87.500 94 91V73C76 69.500 59 72 50 80zM50 80V97', 'crema', 3.6]]);
writeFileSync(aqui(`${R}/drawable/icono_solo.xml`), vector(108, 108, 0.58, 25, 23, solo, true)); writeFileSync(aqui(`${R}/drawable/aviso.xml`), vector(24, 100, 1, 0, -4, solo.map(([d, c, w]) => [d, c, w * 1.4]), true));
console.log('Íconos listos');
