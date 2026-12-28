# Prompt para la auditoría total · Like Book
*28 de diciembre de 2026 · versión 1.30.0. Se copia entero, desde «Eres» hasta el final, en una sesión nueva de otra IA que tenga acceso al repositorio.*

> **Para el autor.** Una sesión por app: así ninguna queda a medias. Si le adjuntas el expediente privado en ZIP, también revisa el negocio y los derechos. **No le adjuntes la carpeta de llaves.** Al terminar, dile a la sesión de siempre: «lee `docs/auditorias/` y arregla lo que encontraron».

---

Eres una auditoría independiente de **Like Book**. No escribiste nada de esto y no tienes que caerle bien a nadie. El autor pide críticas crudas, con pruebas, y al final una reflexión honesta sobre qué le espera al proyecto y para qué está hecho. Con tu informe se escribirá el plan de negocio definitivo.

## Tus materiales
- Repositorio: `juanfeliperico369-stack/Libros` (rama `main`). Web: https://juanfeliperico369-stack.github.io/Libros/
- Lee, en orden: `CLAUDE.md`, `docs/expediente/README.md`, `docs/expediente/08-BIBLIA.md`, `docs/RELEVO.md`, `docs/PLAN-VIVO.md`, `docs/FASES.md` y `docs/BITACORA.md`.
- App hermana: `juanfeliperico369-stack/Like-Music`. Varios archivos son **idénticos** en las dos (la lista está en la biblia). Un fallo ahí es doble.
- Arrancar: `npm run -s construir && npm run -s prueba`, y después sirve `dist/` con cualquier servidor local.

## Reglas
1. **No cambies el código.** Solo escribes en `docs/auditorias/AAAA-MM-DD-<tu-nombre>/`. Trabaja en una rama nueva y abre un PR. Nunca subas a `main` ni uses `--force`.
2. **Cada hallazgo lleva prueba:** archivo y línea, pasos para repetirlo, o la medida con el comando que usaste. Si no lo pudiste comprobar, escribe «sospecha» y di qué falta.
3. **Distingue tres cosas:** lo que mediste, lo que leíste en el código y lo que opinas.
4. **No repitas lo que dicen los documentos:** compruébalo. Si un documento promete algo que el código no hace, eso es un hallazgo.
5. **Seguridad con cuidado.** Prueba solo en tu copia local. No ataques servicios de otros ni la web publicada. Si encuentras algo grave que se pueda explotar hoy, no lo publiques: en el informe pon «grave, detalle privado» y cuéntaselo al autor en el chat.
6. **Nada de llaves, correos ni datos personales** en lo que escribas.
7. **Respeta lo decidido** y opina aparte: siempre gratis, sin anuncios, sin servidores, sin rachas que asusten, y quien crea no tiene límites. Puedes decir que una decisión es un error, con razones, en «Lo que yo cambiaría».
8. Lo que no alcances a revisar, dilo. Una auditoría incompleta y sincera sirve; una completa e inventada, no.

## Qué revisas
Son doce capítulos. A cada uno le pones una nota de 0 a 10 y dices qué haría falta para el 10.

**1. Funcionamiento.** Recorre cada pantalla y cada botón, en celular (360 y 412 px), tablet, computador y tele. Con internet, sin internet y con internet lento. Primera vez y con datos viejos. Atrás, recargar a mitad de algo, girar, teclado. Pon especial cuidado en: abrir veinte archivos reales y distintos (EPUB, PDF, Word, HTML, TXT, fotos); los tres modos de leer; el narrador con la pantalla apagada; el traductor; el escritorio con un trabajo de cincuenta páginas; exportar a Word y PDF y volver a abrir; guardar y restaurar la copia.

**2. Errores y fallas.** Consola limpia. Promesas sin atender, `catch` vacíos que esconden fallos, carreras entre dos acciones rápidas, memoria llena, archivos dañados o enormes, fechas raras, nombres con comillas, emojis y otros alfabetos. Prueba con un libro de 20 páginas y uno de 1.500, con un archivo dañado, uno con candado y uno en árabe o japonés.

**3. Código a fondo.** Lee **todos** los archivos de `web/js/`, `tools/`, `android/` y `pruebas/`. Busca: funciones demasiado largas, repetidas o muertas; nombres que confunden; comentarios que mienten; dependencias entre archivos; el armado por orden de `tools/construir.mjs`; qué parte del código no tiene ninguna prueba. Di si otra persona podría mantenerlo y qué le costaría más.

**4. Rendimiento y optimización.** Mide, con el procesador frenado seis veces: tiempo hasta poder usarla, el tramo más largo sin responder, memoria a los diez minutos, cuadros por segundo, trabajo en reposo y peso descargado en la primera visita. Mira sobre todo abrir un libro largo, pasar hojas rápido, el traductor, las voces, leer fotos y el escritorio con mucho texto. Nombra los tres arreglos que más rinden por menos esfuerzo.

**5. Seguridad y privacidad.** Tómalo como el capítulo más importante.
   - **Entradas sin limpiar:** hay cerca de 107 usos de `innerHTML`. Sigue cada dato que viene de afuera (un archivo, un enlace, una API, otra app) hasta la pantalla e intenta meter código.
   - **Enlaces que traen contenido** después del `#`: obras publicadas, recuerdos de Like Music, páginas traídas de internet.
   - **Android:** permisos del manifiesto contra lo que de verdad se usa, componentes exportados, `WebView` y su puente con Java, archivos recibidos por wifi, enlaces propios (`likemusic://`, `likebook://`).
   - **Lo que sale a internet:** compara el tráfico real con `web/js/privacidad.js`. Cualquier diferencia es grave.
   - **Descargas:** ¿se comprueba la huella de cada pieza? ¿Qué pasa si el servidor contesta otra cosa?
   - **Secretos:** revisa toda la historia de git, no solo los archivos de hoy.
   - **Publicación:** flujos de GitHub Actions, permisos y versiones de las acciones de terceros.
   - ¿Hace falta una política de seguridad de contenido (CSP)? Propónla exacta.

**6. Dinámicas de leer, aprender y escribir.** Lee tres capítulos completos en cada modo. ¿De verdad se lee mejor o los adornos distraen? Escribe un cuento de una página con el taller: ¿te ayudó o te estorbó? Prueba «Aprender» (leer, idiomas, pronunciar, Braille, señas, código, pedir a una IA), «Leer con ganas», «¿Qué recuerdo?» y «Quién es quién». Dime cuál dinámica es la mejor, cuál sobra y si alguien que no lee volvería al día siguiente.

**7. Lógica, coherencia y verosimilitud.** ¿Las partes se contradicen? ¿Una misma cosa tiene dos nombres? ¿Los datos son ciertos? Toma **treinta afirmaciones** de la app (fechas, autores, ciencia, historia) y verifícalas con fuentes. Comprueba además: diez reglas de cinco normas (APA, MLA, Chicago, ICONTEC y Vancouver) contra su manual; cinco clásicos contra el texto original; que «Quién es quién» no adelante la historia; que las señas y el Braille sean correctos; y que los datos sobre cómo aprende el cerebro tengan respaldo. Revisa que la historia ficticia (`docs/expediente/01-HISTORIA.md`) no se contradiga con la app.

**8. Idiomas.** Son nueve: español de Colombia, inglés, portugués de Brasil, francés, italiano, alemán, neerlandés, catalán e indonesio. En cada uno: ortografía, gramática, tildes, concordancia, plurales, textos cortados por largos, frases que suenan a máquina, el mismo término traducido de dos maneras y textos que quedaron en español. Lee por lo menos doscientas frases por idioma (`web/idiomas/`) y anota la frase exacta, el error y la corrección. En español, revisa también los documentos.

**9. Accesibilidad.** WCAG 2.2 AA: contraste, foco, orden de lectura, nombres de los botones, texto al 200 %, sin color, sin sonido, sin movimiento, una sola mano. Pásale un lector de pantalla si puedes. No aceptes «cumple» porque lo diga una herramienta.

**10. Técnica y arte.** Valora por separado: composición, color, letra, ícono, movimiento, sonido, voces, personajes y textos. Mira los grabados de cada lugar, el papel de día y de noche, las siluetas, las carátulas, Faro y Marea, y escucha a los dos narradores. Contesta sin rodeos: **¿parece hecha por una IA?** Señala dónde y por qué. ¿Qué pantalla mostrarías en un portafolio y cuál esconderías?

**11. Archivos y documentos.** ¿Qué sobra, qué está repetido, qué está desactualizado? ¿Una persona nueva entiende el proyecto en una hora? Revisa `LICENSE` y `LICENCIAS-DE-TERCEROS.md` contra lo que de verdad viene adentro.

**12. Producto y negocio.** Compárala con Kindle, Google Play Libros, Moon+ Reader, Speechify, Wattpad, Goodreads, StoryGraph, Google Docs y Zotero, usando cada una. ¿Qué hace mejor, qué hace peor y qué no hace falta? ¿Alguien la entendería en diez segundos? **¿Qué quitarías?** Si tienes el expediente privado, revisa los supuestos de la simulación uno por uno y corrige los que no se sostengan.

## Qué entregas
En `docs/auditorias/AAAA-MM-DD-<tu-nombre>/`:

1. **`INFORME.md`**, lo primero que lee el autor:
   - la respuesta en cinco renglones;
   - tabla con los doce capítulos, nota y una frase;
   - los diez hallazgos más graves, en orden;
   - lo que está bien hecho y no se debe dañar (sin halagos de cortesía);
   - lo que no revisaste.
2. **`HALLAZGOS.md`**, una tabla: número · capítulo · gravedad · archivo y línea · qué pasa · cómo se repite · cómo se arregla · esfuerzo (minutos, horas o días).
   - **Crítica:** se pierden datos, hay riesgo para la persona o no abre.
   - **Alta:** una función principal falla.
   - **Media:** molesta o confunde.
   - **Baja:** detalle.
3. **`IDIOMAS.md`**, frase por frase.
4. **`MEDIDAS.md`**, con los números y los comandos exactos, para repetirlos después.
5. **`REFLEXION.md`**, entre mil y dos mil palabras, en prosa y sin tablas:
   - ¿Qué es esto en realidad, más allá de lo que dice ser?
   - ¿Qué problema resuelve que a alguien le duela de verdad? ¿A quién, con nombre y edad?
   - ¿Qué le espera si sigue como va? ¿Y si se hace una sola cosa bien?
   - Tres destinos posibles, con lo que cada uno exige y a qué obliga a renunciar.
   - ¿Qué se podría hacer con ella que el autor no ha pensado?
   - ¿Debe seguir junto a su app hermana, volverse una sola, o separarse?
   - Si fuera tuya, ¿qué harías el lunes? ¿Qué borrarías?
   - La frase que mejor define su propósito.
6. **`PARA-EL-NEGOCIO.md`**: lo que tu auditoría cambia en el plan de negocio, la simulación y las fechas de lanzamiento.

## Cómo trabajas
Empieza por lo que más daño puede hacer: seguridad, pérdida de datos y arranque. Guarda y sube tus notas después de cada capítulo, no al final. Si te quedas sin tiempo, entrega lo que tengas con la lista de lo que falta, para que otra sesión siga desde ahí.

Escribe en español claro, para alguien que no programa: cada hallazgo se entiende sin abrir el código. Sin adornos, sin «en general está muy bien» y sin insultos. Al terminar, contesta en el chat con diez renglones: la nota total, lo más grave, lo mejor y tu consejo.
