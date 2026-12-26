# Relevo de Like Libros (26-dic-2026, versión 1.4.0)

## Prompt para quien sigue
> Sigues el desarrollo de **Like Libros** (repositorio `Libros`), la app de lectura de Infinite Tree, hermana de Like Music. Lee `docs/PLAN-VIVO.md` y la skill `libros-desarrollo`. Trabaja en rama, comprueba con `npm run -s construir && npm run -s prueba`, documenta y entrega una versión completa, nunca una demo a medias.

## Reglas del autor
- Cada versión, profesional y completa. Diseño original: se inspira, no se copia.
- Divertida, atractiva, intuitiva y profunda. Poco chat. Se decide lo que no esté contestado y se anota aquí.
- Que no parezca hecha por una IA. Español de Colombia, todo público.
- **Unir a `main` (26-dic):** el autor dijo «sí, siempre» para esta app. Una versión terminada y con las pruebas en verde se une por PR sin volver a preguntar; así la web pública queda al día. Nunca directo a `main` ni con `--force`.
- **Minimalismo de las acciones (26-dic):** la gente busca lo más rápido y no quiere añadir nada. Un toque, buenos valores de fábrica y lo opcional en Ajustes.
- Verificar por sintaxis y conexiones; una sola prueba de navegador al final. Las largas, cuando el autor las pida.

## Las leyes de la lectura (no se rompen)
1. **Mientras se lee no se mueve nada.** La luz, el sonido y la vibración cambian al pasar la hoja. Máximo una vibración por hoja.
2. Renglones de 45 a 75 letras (30 a 45 en celular), interlínea de 1,4 a 1,6, texto sin justificar de fábrica.
3. Sin metas, rachas, regaños ni lectura veloz.
4. El libro no sale del equipo. Lo único que viaja es una palabra a Wikcionario, si la persona lo pide.
5. Lo que la app deduce (lugares, personajes) sale con reglas, puede fallar, lo dice y se puede corregir. Los personajes, solo hasta donde va la persona.

## Estado
| Qué | Estado |
|---|---|
| Abrir EPUB, PDF con texto, Word, HTML y texto | ✅ |
| Lector por hojas, de corrido y una frase | ✅ |
| Grabados, luz y sonido por lugar | ✅ |
| Narrador (web y Android) | ✅ en web con voz simulada · ⏳ en celular |
| Citas, notas, tarjetas, búsqueda, estadísticas, copia | ✅ |
| Corregir lugares y personajes, voz por personaje, notas al pie, tablas | ✅ 1.1.0 |
| TV, modo «En grande», recibir por wifi, otros formatos | ✅ 1.2.0; ⏳ sin probar en una TV |
| Seguir en otra pantalla (`paso.js`, `Vecinos.java`, `Recibidor.java`) | ✅ 1.3.0; ⏳ sin probar que dos equipos reales se encuentren en el wifi |
| Música del libro, marca nueva, llevarse las citas, invitar | ✅ 1.4.0; 28 pruebas; el Quijote abre en 1,7 s y pasa hojas sin trabarse (Chromium). ⏳ nadie ha oído la música |
| Android firmado | ✅ compila y firma · ⏳ probar en un celular |
| Consulta de la marca, precio, publicación | ⏳ decide el autor |

**La web pública** es https://juanfeliperico369-stack.github.io/Libros/ y se renueva al unir a `main`. La muestra es una página privada del autor en claude.ai (se arma con `node tools/enlace.mjs`; identificador `265a2c76-1d52-4b58-9ba9-97510fba5f29`). Ahí no se puede guardar archivos ni consultar Wikcionario.

## Lo que NO se ha probado
- Ningún celular, tableta ni iPhone de verdad. Tampoco una voz de verdad: el navegador de aquí no trae ninguna.
- El narrador con la pantalla apagada por horas, los audífonos y las llamadas.
- El sonido del lugar se armó por cálculo y nadie lo ha oído todavía.
- El modo de una frase con TalkBack.

- Los cinco sonidos y las voces por personaje de la 1.1.
- La 1.2 en una TV: el control remoto, los botones de reproducir y recibir un libro por wifi se probaron en Chromium y en Java suelto, no en un aparato.

## Decisiones tomadas mientras el autor contesta
- **Los libros abiertos en la 1.0** aprenden solos los lugares nuevos. Para ver sus notas al pie y sus tablas hay que volver a abrir el archivo: se conserva por dónde iba, las citas y lo corregido.
- **Nombre: Like Libros** (el autor, 26-dic). Se cambia en `nombre`, en `package.json`, y sale en todas partes. «Like Book» se descartó: «Likebook» es marca de unos lectores electrónicos de Boyue. Falta consultar «Like Libros» en la SIC antes de publicar.
- **Id de Android `com.onezero.libros`,** sin el nombre comercial a propósito: el nombre puede cambiar sin perder las instalaciones. Después de publicar en Play ya no se cambia.
- **Firma:** la misma llave de Like Music. Se puede usar otra antes de publicar.
- **Solo español en la interfaz.** Los libros pueden estar en ocho idiomas (español, inglés, portugués, francés, italiano, alemán, catalán, neerlandés): se reconocen solos.
- **Los lomos se leen de abajo hacia arriba,** como se acostumbra en los libros en español.
- **Wikisource, Gutenberg y Standard Ebooks van como enlaces:** no dejan bajar el archivo desde otra página.
