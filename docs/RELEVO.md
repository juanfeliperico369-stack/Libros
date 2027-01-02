# Relevo de Like Book (28-dic-2026, versión 1.31.0)

> **Cierre de la IA de apoyo (2-ene-2027):** lo hecho, lo que falta y lo que hay que verificar está en [`ENTREGA-IA-DE-APOYO-2027-01-02.md`](ENTREGA-IA-DE-APOYO-2027-01-02.md).

> **Expediente (28-dic):** los diecisiete documentos están en `docs/expediente/`; los de negocio y derechos, en `privado/`, que no se sube. La página oficial es `web/oficial/` y la arma `tools/oficial.mjs`. **Lo que sigue, en orden:** otra IA audita (`06-PROMPT-DE-AUDITORIA.md`) y deja sus notas en `docs/auditorias/` · se arreglan · se cierra el plan de negocio · se muda lo privado a un repositorio privado.

## Prompt para quien sigue
> Sigues el desarrollo de **Like Book** (repositorio `Libros`), la app de lectura de Infinite Tree, hermana de Like Music. Lee `docs/PLAN-VIVO.md` y la skill `libros-desarrollo`. Trabaja en rama, comprueba con `npm run -s construir && npm run -s prueba`, documenta y entrega una versión completa, nunca una demo a medias.

## Reglas del autor
- **Siempre gratis (28-dic):** nadie paga por la app ni por ninguna función.
- Cada versión, profesional y completa. Diseño original: se inspira, no se copia.
- Divertida, atractiva, intuitiva y profunda. Poco chat. Se decide lo que no esté contestado y se anota aquí.
- **La semilla (27-dic):** se crece en Like Music y Like Book, y se dejan listos los puentes con lo demás de Infinite Tree. Mapa: `docs/ECOSISTEMA.md`.
- Que no parezca hecha por una IA. Español de Colombia, todo público.
- **Unir a `main` (26-dic):** el autor dijo «sí, siempre» para esta app. Una versión terminada y con las pruebas en verde se une por PR sin volver a preguntar; así la web pública queda al día. Nunca directo a `main` ni con `--force`.
- **Minimalismo de las acciones (26-dic):** la gente busca lo más rápido y no quiere añadir nada. Un toque, buenos valores de fábrica y lo opcional en Ajustes.
- Verificar por sintaxis y conexiones; una sola prueba de navegador al final. Las largas, cuando el autor las pida.

## Las leyes de la lectura (no se rompen)
1. **Mientras se lee no se mueve nada.** La luz, el sonido y la vibración cambian al pasar la hoja. Máximo una vibración por hoja.
2. Renglones de 45 a 75 letras (30 a 45 en celular), interlínea de 1,4 a 1,6, texto sin justificar de fábrica.
3. Sin metas, rachas, regaños ni lectura veloz.
4. El libro no sale del equipo. Solo viaja lo que la persona escribe para buscar (una palabra a Wikcionario, una obra a Infinite Tree). El diccionario grande busca en el equipo. Un clásico se baja una vez de la web de la app y después queda en el equipo.
5. Lo que la app deduce (lugares, personajes) sale con reglas, puede fallar, lo dice y se puede corregir. Los personajes, solo hasta donde va la persona.

## Estado
| Qué | Estado |
|---|---|
| Abrir EPUB, PDF, Word, HTML, texto, PDF escaneado y fotos de páginas | ✅ en Chromium · ⏳ cámara y velocidad en celular |
| Lector por hojas, de corrido y una frase | ✅ |
| Grabados, luz y sonido por lugar | ✅ |
| Narrador (web y Android) | ✅ en web con voz simulada · ⏳ en celular |
| «Aprender»: leer, idiomas, pronunciar, Braille, señas, código y pedir | ✅ en Chromium · ⏳ con personas y en celular |
| Citas, notas, tarjetas, búsqueda, estadísticas, copia | ✅ |
| Corregir lugares y personajes, voz por personaje, notas al pie, tablas | ✅ 1.1.0 |
| TV, modo «En grande», recibir por wifi, otros formatos | ✅ 1.2.0; ⏳ sin probar en una TV |
| Seguir en otra pantalla (`paso.js`, `Vecinos.java`, `Recibidor.java`) | ✅ 1.3.0; ⏳ sin probar que dos equipos reales se encuentren en el wifi |
| Música del libro, marca nueva, llevarse las citas, invitar | ✅ 1.4.0; 28 pruebas; el Quijote abre en 1,7 s y pasa hojas sin trabarse (Chromium). ⏳ nadie ha oído la música |
| Biblioteca de cien clásicos, inicio por listas, lector que sigue el dedo | ✅ 1.5.0; 33 pruebas; abrir el Quijote desde la biblioteca toma 0,8 s (Chromium). ⏳ sin probar en un celular |
| Voces propias, apertura, «Leer un rato», orden, repisas, estrellas y letra propia | ✅ 1.6.0; 39 pruebas y una pasada en Chromium (las voces se bajan y leen). ⏳ nadie las ha oído en un celular; un equipo modesto puede quedarse corto y la app vuelve sola a la voz del sistema |
| Faro y Marea rehechas: motor nuevo, más melodía, palabra exacta y una quinta perilla | ✅ 1.7.0; falta que el autor las oiga (`docs/VOCES.md`) |
| Una voz para cada personaje, voces guardadas y código compartido con Like Music | ✅ 1.8.0; 42 pruebas y una pasada en Chromium con las voces de verdad. El reparto viene apagado porque puede equivocarse: se prende en Ajustes, «El narrador». ⏳ sin oír en un celular |
| Faro y Marea con cara: en la tarjeta de voces, en la pausa y en la apertura (Faro de día, Marea de noche) | ✅ 1.6.1; 39 pruebas y una pasada en Chromium |
| Sonido: voz pulida, mezcla por aparato y por hora, cuarto de los personajes, papel y música que deja hablar (`salida.js`) | ✅ 1.9.0; 44 pruebas, medido con las voces de verdad en Chromium. ⏳ falta oírlo en un celular y con audífonos Bluetooth |
| Deshacer, series, índice por niveles, cinco colores, escoger varios y guardar una lista para leer sin internet | ✅ 1.10.0; 46 pruebas y una pasada en Chromium en celular y computador. ⏳ sin probar en un celular |
| Puente con Like Music (`hermana.js`): música para leer y libros que se sienten como la canción | ✅ 1.11.0; 47 pruebas y las dos apps juntas en Chromium. ⏳ sin probar en un celular que la música baje cuando el narrador habla |
| Diseño e interfaces: Buscar como mapa (`vMapaL`, `FUNCIONES_L`), vacíos con salida (`aLeer`) y cada pantalla ordenada | ✅ 1.12.0; 48 pruebas y Chromium de 360 px a la tele. ⏳ aparatos reales. |
| Para todas las personas: «Que pase sola» (`sola.js`), una mano (`tocaHoja`), toques firmes, modo fácil (`facil.js`), rayas de subrayado (`TRAZOS`) y lector de pantalla | ✅ 1.13.0; 49 pruebas, axe-core y Chromium. ⏳ TalkBack y personas. Sigue la fase 11 |
| Livianas: copia en ZIP, descarga de voces que retoma, R8 | ✅ 1.14.0; 50 pruebas y Chromium. ⏳ aparatos reales. Las once fases están hechas |
| El mundo en su idioma: 167 clásicos en ocho lenguas, por país (`paises.js`), dos lenguas a la vez (`parejas.js`, `tools/parejas.mjs`) y significados con región y origen (`diccionario.js`) | ✅ 1.15.0; 52 pruebas y Chromium. ⏳ que personas que hablen cada lengua revisen las parejas. |
| Traductor en el equipo (`traductor.js`, `jerga.js`, `maquina.js`, `enlenguas.js`) y «Tus palabras» (`palabras.js`) | ✅ 1.16.0; 57 pruebas y Chromium con los modelos de verdad. ⏳ celular real y personas que hablen cada lengua. |
| Nueve idiomas (`tools/idiomas.mjs`, `web/idiomas/`, `Idioma.java`) | ✅ 1.17.0; 61 pruebas, Chromium en inglés, francés, alemán, italiano e indonesio. ⏳ personas que hablen cada lengua y Android real |
| El taller de investigar (`taller.js`, `mesa.js`, `obra.js`, `referencias.js`, `exportar.js`, `fuentes.js`) | ✅ 1.18.0; 67 pruebas, Chromium en español y alemán, claro y oscuro, con gestos de dos dedos; Word abierto con LibreOffice. ⏳ aparatos reales y las búsquedas desde la app publicada. Sigue la fase 16 (escribir, personajes y canciones) |
| El taller de escribir (`escribir.js` pantallas, `elenco.js` personajes, `fabrica.js` ideas, `retrato.js` cara, `figura.js` cuerpo, `verso.js` sílabas) | ✅ 1.19.0; 70 pruebas y Chromium en español y alemán, claro y oscuro. ⏳ aparatos reales, alguien que escriba de verdad, y la segunda parte de la fase 16 (`docs/PLAN-VIVO.md`) |
| El escritorio (`hoja.js` editor, `formato.js` formas, `normas.js` y `normar.js` normas y reglas, `dictado.js` y `signos.js` dictar, `oficina.js` Word, `impreso.js` PDF, `documentos.js`) | ✅ 1.20.0; 80 pruebas y Chromium en cuatro anchos. ⏳ dictar en un celular real y abrir los Word en Word de verdad (se miraron en LibreOffice) |
| Android firmado | ✅ compila y firma · ⏳ probar en un celular |
| Precio | ✅ siempre gratis (el autor, 28-dic-2026) |
| Consulta de la marca, publicación | ⏳ decide el autor |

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
- **Nombre: Like Book, definitivo** (el autor, 26-dic: «el nombre es like book, ese es el nombre definitivo»). Se cambia en `nombre`, en `package.json`, y sale en todas partes. El repositorio y la dirección web siguen llamándose `Libros` para no romper los enlaces. Pendiente del autor: «Likebook» es marca de unos lectores electrónicos de Boyue; hay que consultarlo en la SIC antes de publicar en tiendas.
- **Memorias desde el baúl (1.30.0):** Like Music manda los recuerdos en `#/recuerdos/…`; se vuelven una obra `memorias`. La silueta de un personaje se cambia en su ficha.
- **Quién es quién (1.29.0):** `siluetas.js` es puro (sin `document`). `repartoDe(l, caps)` en `app.js` guarda el último reparto, con la llave en el libro, el lugar y las correcciones; todo recibe `hasta` y nada mira más allá. Las palabras de cada rasgo y animal están por idioma en `RASGOS_SI` y `BICHOS`: van sin tildes, porque el texto pasa por `llano`. Un patrón con `\p{L}` y `u` costaba tres veces más que `[a-z]`.
- **Leer papel (1.28.0):** `lupa.js` lee una hoja dibujada y `escaneado.js` lleva la fila, la pausa y el libro. Las piezas (`web/lupa/*.bin`) se arman con `tools/lupa.mjs`, que imprime la tabla de firmas; si cambia una pieza, sube el número del archivo (`-1.bin`) y el de la bodega. `aclararLu` empareja la sombra: sin eso el motor perdía renglones enteros en fotos.
- **Voces en seis idiomas (1.27.0):** `lecturas.js` y `garganta.js`, iguales en Like Music. `estadoG(idioma)` dice si están bajadas; `S.ajustes.voz` guarda una por idioma. Las 27 fases de `docs/FASES.md` están hechas; falta probar en aparatos reales.
- **Las voces de la casa (1.6.0)** se bajan de la página de Like Music (`Like-Music/voces/`), una vez y con huella comprobada: así las dos apps usan los mismos archivos. `garganta.js`, `fonemas.js`, `obertura.js`, `compania.js` y `hermana.js` son iguales en los dos repositorios: se cambian en uno y se copian al otro.
- **«Leer un rato»** no muestra reloj ni cuenta rachas (ley 3). Avisa al pasar la hoja o al acabar una frase, nunca a mitad de renglón.
- **Id de Android `com.onezero.libros`,** sin el nombre comercial a propósito: el nombre puede cambiar sin perder las instalaciones. Después de publicar en Play ya no se cambia.
- **Firma:** la misma llave de Like Music. Se puede usar otra antes de publicar.
- **El taller (1.18.0)** señala y no escribe: no redacta hechos ni inventa fuentes. Los trabajos quedan en el equipo; afuera solo viajan las palabras que se buscan. Si se tapa un nombre, se tapa en todo lo que sale, también al revés («Díaz, Rosa»).
- **El taller de escribir (1.19.0)** no redacta: propone puntas de hilo y pregunta. Lo que alguien escogió a mano queda en `p.fi` y el azar no lo toca.
- **La interfaz en nueve idiomas (1.17.0).** El código se escribe en español y al construir se cambian los textos por los de cada lengua. Quien tenga el equipo en otra lengua la ve en inglés. Los libros pueden estar en ocho idiomas y se reconocen solos.
  - Se tutea en todas las lenguas, menos en portugués («você»).
  - Lo poco conocido de los libros, los países y los dichos va en `web/idiomas/nombres.json`; los juegos de «¿Dónde se dice así?» siguen siendo de español, con la explicación en la lengua de la persona.
  - Los significados salen de Wikcionario en español, o de Wiktionary en inglés para las demás lenguas: es la que explica más palabras de otros idiomas.
- **Los lomos se leen de abajo hacia arriba,** como se acostumbra en los libros en español.
- **Las parejas (1.15.0)** se calcularon con un traductor de máquina abierto (los modelos de Firefox) que solo sirve de guía para saber qué párrafo va con cuál: ese texto no llega a la app. Lo que se lee es siempre de quien tradujo. Si dos trozos no casan con seguridad, sale el párrafo entero. «South American Jungle Tales» es una versión libre: por eso deja más párrafos sueltos.
- **El traductor (1.16.0):** el motor es Bergamot (MPL 2.0) y va en `web/traductor/motor-1.bin`. Los modelos son de Mozilla (MPL 2.0), pesan 346 MB entre las catorce direcciones y **no van en el repositorio**: `tools/traductor.mjs` los trae, comprueba su huella contra `tools/traductor.json` y los deja en `dist/traductor/`. La publicación de la web lo corre sola y los guarda en caché. Entre dos lenguas que no son inglés se pasa por el inglés.
  - No se tradujo de vuelta para medir la fidelidad, como decía el plan: costaba el doble y aprobaba frases malas. En su lugar, `dudosa()` busca señales claras (cifras que no están, repeticiones, largos raros).
  - La copia privada en claude.ai no puede bajar modelos; ahí lo dice y ya.
- **La biblioteca (1.5.0):** clásicos en `web/biblioteca/*.gz` (26 MB), que `tools/biblioteca.mjs` baja y pule. No van dentro del APK: la app los trae de la web la primera vez. Reglas para agregar uno:
  - quien lo escribió **y quien lo tradujo** murieron antes de 1946 (en Colombia son 80 años);
  - se publicó antes de 1931, porque la web se sirve desde Estados Unidos. Por eso no están *Bodas de sangre*, *Yerma* ni *San Manuel Bueno, mártir*;
  - no se copian prólogos ni notas de editores modernos;
  - si no se sabe quién tradujo, no entra (por eso falta *Corazón*).
- **Los pedacitos numerados se unen:** las escenas en su acto, las octavas de la Eneida en su libro.
- **Ajustes ya no está abajo:** se entra por «Tú». Quedaron cinco botones: Inicio, Biblioteca, Buscar, Citas y Tú.
- **Wikisource, Gutenberg y Standard Ebooks siguen como enlaces** al final de la biblioteca, para quien busque otro.
- **Las normas (1.20.0)** son datos en `normas.js`: `d` es la hoja, `es` la manera de citar, `rv` lo que se revisa, `re` sus reglas. Lo que cambie de una edición a otra se corrige ahí. La fecha y la fuente de cada dato, en `docs/NORMAS.md`.
- **Qué sigue:** `docs/FASES.md`, desde la 19. Los pedidos del 28-dic están ahí completos.
