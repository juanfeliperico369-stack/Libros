# Entrega de la IA de apoyo · Like Book (rama `claude/epic-darwin-sdneeh`) · 2-ene-2027

> Cierre a pedido del autor: se para y se entrega lo hecho. **La IA central verifica y añade lo que falte.**
> La otra mitad está en `Like-Music/docs/ENTREGA-IA-DE-APOYO-2027-01-02.md`, con lo común a las dos apps. Si algo de aquí choca con el código, manda el código.

## En cinco renglones
1. Like Book va en la **1.31.0**, en la web y en la APK.
2. Las fases de `docs/FASES.md` que le tocan están hechas en código. Pasan 132 pruebas automáticas.
3. **Nadie la ha auditado de afuera** y casi todo se probó en el navegador de un computador.
4. No está en ninguna tienda. «Likebook» es la marca de unos lectores electrónicos: hay que buscarla en la SIC antes de lanzar.
5. No queda código de esta sesión sin subir.

## Qué hizo esta sesión
Casi toda la app: 55 commits. Se ven con `git log --grep=session_01LAFvufiKkTE7ZWRPkhkJBH`.

| Versiones | Qué trajeron |
|---|---|
| 1.0 a 1.5 | Abrir libros, grabados, luz y sonido por lugar, narrador, citas, tele, otra pantalla y cien clásicos |
| 1.6 a 1.14 | Voces propias, una voz por personaje, mecánicas, diseño, inclusión y peso |
| 1.15 a 1.17 | 167 clásicos, traductor en el equipo y nueve idiomas |
| 1.18 a 1.22 | Taller de investigar y de escribir, personajes, escritorio con normas, cómic y publicar en un enlace |
| 1.23 a 1.27 | Diccionario, figuras literarias, Infinite Tree, puente para cantar, «Aprender» y voces en otros idiomas |
| 1.28 a 1.30 | Leer fotos y PDF escaneados, «Quién es quién» y memorias desde el baúl |
| 1.31.0 | PDF de varias columnas en su orden, y título propio cuando el archivo se llama con un código |

El detalle está en `docs/BITACORA.md` y `docs/FASES.md`.

## Lo último, medido
Tres artículos de dos columnas, con el archivo desordenado a propósito: el texto en orden pasó de 47 a 57 % a 89 a 92 %. Con cuatro de una columna, el resultado fue idéntico al de antes. Se comparó con `pdftotext`, que tampoco es perfecto.

## Lo que quedó sin terminar
| Qué | Estado |
|---|---|
| Tablas de un PDF: pierden sus casillas | ❌ Solo miré el código. No hay nada escrito |
| Fórmulas de un PDF: salen como renglones sueltos | ❌ No empezado |
| Revistas y periódicos en español a varias columnas | ❌ Sin probar: las muestras eran artículos en inglés |
| Auditoría total (`docs/expediente/06-PROMPT-DE-AUDITORIA.md`) y sus arreglos | ⏳ No empezada |
| Plan de negocio y simulación definitivos, y mudanza a un repositorio privado | ⏳ Después de la auditoría |
| Preguntas al autor | ⏳ Catorce, en `docs/expediente/16-PREGUNTAS.md` |
| Lo demás abierto | ⏳ Las líneas con ese signo en `docs/PLAN-VIVO.md` |

## Lo que nunca se comprobó
- Celular modesto, tablet, tele y cámara reales.
- Las voces en inglés, portugués, francés, italiano y alemán, por alguien que los hable.
- Ocho traducciones de la interfaz, por hablantes.
- Las señas, el Braille y el aprender a leer, por personas sordas, ciegas o docentes. **Es lo más delicado: enseña.**
- Los archivos de Word, en Word: se miraron en LibreOffice.

## Para que la IA central verifique
1. Ejecutar `npm run construir && npm run prueba`. Deben salir 132 pruebas bien.
2. Abrir la [web](https://juanfeliperico369-stack.github.io/Libros/) y confirmar que dice 1.31.0 en Ajustes.
3. Lanzar la auditoría con el prompt de `docs/expediente/`.
4. Abrir un PDF propio de dos columnas en español y leer la primera hoja completa.
5. Revisar que cada clásico cumpla la regla: autor y traductor muertos antes de 1946 y obra publicada antes de 1931.
6. Mantener iguales en los dos repositorios estos once archivos de `web/js`: `garganta`, `fonemas`, `lecturas`, `obertura`, `compania`, `hermana`, `ficha`, `arbol`, `raices`, `jerga` y `traductor`.
7. Decidir qué ramas entran: `bold-archimedes-28xeje`, `bold-keller-jmonhv`, `cool-fermi-6681fn`, `focused-dirac-47vjos`, `happy-mendel-6rj9ej` y `upbeat-bell-dh083d`. Solo agregan skills de otros proyectos. No las toqué.

## Lo que no está en git
Las APK firmadas, los documentos privados y la llave de firma, que es la misma de Like Music, se le entregaron al autor como archivos. Los guiones que armaban `docs/expediente/` no se guardaron: esos documentos se editan a mano.
