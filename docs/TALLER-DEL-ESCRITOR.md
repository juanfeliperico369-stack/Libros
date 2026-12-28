# El taller del escritor · diseño
Pedido del autor (27-dic-2026): herramientas para quienes escriben, hermanas de las de investigación; un modo guiado para quien empieza; guías por formato (guion, novela, cómic, manga, poesía…) con guiones libres para aprender; corrección que entienda jergas y culturas; un modo que siga lo que se escribe, arme mapas, mida relaciones y señale huecos; todo editable por la persona; subrayado; seguir referencias y explicar de dónde vienen; puente con Industry Art, que es la base del taller; y publicar. Es la fase 16 de `docs/FASES.md`. Estado: ⏳ diseñado, sin empezar.

**Estado (28-dic-2026):** ✅ en 1.19.0 la chispa, las decisiones de la historia, seis formatos, los personajes completos, los versos en español y las salidas. ⏳ En 1.20 los huecos, el mapa vivo, la corrección, las referencias, el cómic y el manga.

## Para qué existe
El autor, 27-dic-2026: «enseñar a aprender de forma empírica, más no enseñar a ser robóticos»; democratizar el aprendizaje con entretenimiento de alta calidad «sin ahogar la creatividad de cada quien, sino siendo la chispa que aviva la llama». Y: «el creador no tiene límites: no fomentamos, pero tampoco limitamos». La app no juzga ni filtra lo que alguien escribe.

## Una regla antes que todas
**La app no escribe por la persona.** Pregunta, señala, explica y ordena. Quienes escriben cuidan su voz y sienten suya la obra cuando mandan en el proceso ([18 escritores, 2024](https://arxiv.org/html/2411.03137v1); [19 profesionales, 2024](https://arxiv.org/html/2411.13032v1)). Todo lo deducido se puede corregir, y lo corregido manda.

## Lo que se encontró
| Lo que pasa | Fuente | Qué hace el taller |
|---|---|---|
| Final Draft pesa por su formato de archivo y por la producción, no por ayudar a escribir; el precio frena a quien empieza | [No Film School](https://nofilmschool.com/best-screenwriting-software), [Filmmaker](https://filmmakermagazine.com/?p=120862) | Formato de guion solo, y sale en Fountain, un texto abierto que otros programas leen, y en PDF |
| La «biblia» de la historia se abandona porque hay que llenarla a mano | [Novela](https://novela.so/en/blog/story-bible-that-gets-used), que vende una herramienta | Se llena sola mientras se escribe |
| Los errores de continuidad no se ven capítulo por capítulo: los dos leen bien, juntos se rompen | [Guía de biblias](https://www.janefriedman.com/the-story-bible/) | Compara lo que dice cada capítulo del mismo personaje, lugar u objeto |
| Los correctores tratan como error lo que es de una región | [NADE Digest, 2016](https://files.eric.ed.gov/fulltext/EJ1178209.pdf), en inglés | «¿Quién habla y de dónde es?»: en un diálogo, el voseo paisa no es un error |
| En Wattpad molestan los anuncios, los muros de pago y las cuentas borradas sin explicar | [Reseñas](https://www.complaintsboard.com/wattpad-read-write-stories-b150180), [petición](https://www.change.org/p/urge-wattpad-to-reinstate-unfairly-removed-accounts-and-reform-automated-moderation): son quejas, no cifras | La obra vive en el equipo de quien la escribe: nadie se la puede borrar |

## Un solo taller, dos puertas
Investigar y escribir comparten la mesa, las capas, el cuentagotas, el historial y «Lo siguiente» (`docs/TALLER-DE-INVESTIGACION.md`). Se construye una vez. Al entrar se escoge: **«Tengo una idea»**, **«Quiero aprender»** o **«Traer lo que ya escribí»**.

## El modo guiado
Una pregunta por pantalla, con ejemplo de un clásico de la biblioteca y salida en cualquier momento. Al terminar ya hay una escena escrita, no un formulario lleno.

| Formato | Lo que guía | Se aprende con |
|---|---|---|
| Guion de cine o serie | Escena, acción, personaje y diálogo; una página es cerca de un minuto; escaleta | Teatro de dominio público puesto en formato de guion, y guiones con licencia libre comprobada |
| Teatro | Actos, entradas, acotaciones | Los de la biblioteca: *Hamlet*, *Fausto* y *Fuente Ovejuna* |
| Novela y cuento | Quién cuenta, qué quiere, qué lo impide, qué cambia | Los cuentos de Quiroga, línea por línea |
| Cómic | Página, viñeta y globo, en guion completo o al estilo de trama primero | Páginas propias, dibujadas por la app |
| Manga | El *name* (ネーム): el boceto de páginas que manda sobre el guion, y se lee de derecha a izquierda | Plantillas de página que se mueven con el dedo |
| Poesía y letra de canción | Sílabas, sinalefas, rima, acento y verso libre | Bécquer, Silva, Darío; la letra se manda a Like Music y se canta ahí (abajo, «El puente de la canción») |
| Ensayo y crónica | Idea, prueba, vuelta | Martí y sus crónicas para niños en *La Edad de Oro* |

## Crear un personaje
El autor, 27-dic: «muy importante», y con el gusto de armar un sim, donde se decide un montón de cosas de alguien. Aquí no se copia nada de ese juego: lo que se arma es alguien para una historia, y cada decisión sirve al escribir.

**Se crea jugando, no llenando un formulario.** El personaje está en la pantalla desde el primer toque y cambia con cada decisión. Se puede tocar «Sorpréndeme» en todo o en una sola parte, y fijar lo que ya gustó.

| Capa | Qué se decide | Para qué sirve al escribir |
|---|---|---|
| **Cómo se ve** | Cuerpo, cara, pelo, piel, edad, ropa por época y lugar, marcas y objetos que carga. Retrato propio en SVG, en las estéticas de la app | La descripción sale redactada y la app avisa si en el capítulo 9 cambió el color de los ojos |
| **De dónde viene** | Pueblo, ciudad, familia, oficio, plata, lengua y jerga (con el glosario de `jerga.js`) | Le da su manera de hablar |
| **Cómo es** | Perillas entre dos extremos: calla o habla, planea o improvisa, confía o sospecha. Con contradicción: en qué momento hace lo contrario | Un personaje sin contradicción se lee plano |
| **Qué lo mueve** | Lo que quiere, lo que necesita y no sabe, lo que teme, la mentira que se cree, el secreto | El arco. «Lo siguiente» pregunta por lo que falte |
| **Cómo habla** | Trato (tú, vos, usted), largo de las frases, muletillas, lo que nunca diría. Una voz de la garganta | Se le hace una pregunta y se oye. El lector de escenas usa esa voz |
| **Con quién** | Lazos con los demás: qué siente cada uno por el otro, que no siempre es igual de ida y de vuelta | Alimenta el mapa vivo |
| **Cómo cambia** | La misma ficha en tres momentos: al empezar, en la crisis y al final | Se ve qué cambió y en qué escena |

- **Tres velocidades:** en un minuto (nombre, quiere, teme y retrato), a fondo, o al revés: el personaje que ya aparece en el texto se vuelve ficha con lo que el texto dice de él, con cada dato unido a su frase.
- **Ponerlo a prueba:** «¿Qué haría si…?», con situaciones cortas. Responde quien escribe, y la respuesta queda en la ficha. La app pregunta, no inventa por la persona.
- **El reparto junto:** todos en fila, para ver si dos se parecen demasiado en nombre, voz o deseo.
- **Va y viene:** se exporta como imagen, como ficha en texto y en el paquete de Industry Art, que ya tiene arquetipos e importancia. Sirve igual para novela, guion, cómic, manga y videojuego.

## Mientras se escribe
- **Mapa vivo:** personajes, lugares y objetos con sus lazos. El lazo se engruesa cuando aparecen juntos. Se arrastra, se une, se corrige.
- **Huecos:** alguien que desaparece sin explicación, un objeto que nunca vuelve, dos edades que no cuadran, un viaje imposible para el tiempo contado, una pregunta abierta que nadie responde. Dice «mira esto», nunca «está mal», y se puede contestar «es a propósito».
- **La línea del tiempo** en dos órdenes: como pasa y como se cuenta.
- **El pulso:** diálogo, acción y descripción por capítulo, y dónde el ritmo se cae.
- **Subrayado que trabaja:** una frase subrayada se vuelve ficha de personaje, regla del mundo, pendiente o pista por cerrar.
- **La voz de cada quien:** qué palabras solo dice ese personaje, y cuándo empieza a sonar como los demás.
- **Oírlo:** el narrador lee la escena con una voz por personaje. Es la forma más rápida de oír un diálogo falso.

## Corregir enseñando
Tres colores: **error** (ortografía, concordancia), **duda** (se entiende mal) y **estilo** (muletillas, adverbios, frases calcadas). Cada aviso explica la regla en una línea y muestra a un clásico resolviéndolo. Diccionario libre RLA-ES, con el de Colombia (⏳ leer la licencia antes de incluirlo), y reglas propias. Todo en el equipo: el manuscrito no sale.

**Lo que no sabe:** una regla no entiende ironías ni un final abierto. Se dice en la pantalla.

## Las referencias
- **«¿De dónde viene?»** Se toca una frase y la app la busca en los once millones de palabras de su biblioteca, y en refranes, mitos y pasajes bíblicos.
- **Al escribir,** «¿A quién le estás hablando?»: dice qué guiño entenderá quien no conoce la obra.
- **Culturas y fanaticadas:** palabras con quién las usa, dónde y desde cuándo. Lo escribe gente que sabe y cada entrada dice su fuente.
- **Derechos:** avisa si un nombre o un mundo es de otra persona, y qué cambia si se quiere publicar.

## El puente de la canción
El autor, 27-dic: escribir la letra aquí y cantarla en Like Music.
1. En el taller se escoge el formato canción: estrofa, coro, puente, sílabas por verso, rima y acento.
2. **«Cantarla en Like Music»** pasa la letra con sus partes. En el mismo navegador va por el almacén que las dos comparten; en Android, como texto entre las dos apps; y siempre queda el archivo `.lrc` o `.txt`.
3. Allá se escoge sobre qué va: un ritmo del Estudio, una mezcla, una pista propia o nada, a capela.
4. La letra sale como en el karaoke. Si todavía no tiene tiempos, avanza con un pulso o con un toque por verso; ese primer canto deja los tiempos puestos y la letra queda sincronizada para siempre.
5. Se graba con la grabadora, y la toma, la letra y la pista quedan juntas. Cantar es opcional: también se puede solo oír o leer.
6. De vuelta: si al cantar se cambia un verso, el cambio vuelve al taller.

## Industry Art, la base del taller
El autor, 27-dic: «Ten mucho en cuenta Industry Art, el juego ya contiene muchas cosas para un taller de escritura… podrían conectarse con Like Book de una forma mejor pulida, más intuitiva y en general mejor hecha». Se leyó la V36: la fábrica de ideas (`02_taxonomia.js`, `06_ideas.js`, `16_creacion.js`), el documento (`14_documento.js`), las franquicias y los paquetes (`12_metas.js`). Todo es del autor, así que se puede traer.

**La diferencia de fondo:** en el juego se decide una obra para producirla y ver cómo le va; en el taller se decide para escribirla. Las listas sirven igual. Cambia la manera de llegar a ellas y lo que pasa después de escoger.

| Lo que ya tiene el juego | Cómo llega al taller |
|---|---|
| **7 arcos** con su curva de fortuna: De la pobreza a la riqueza, De la riqueza a la ruina, Hombre en el pozo, Doble pozo, Ícaro, Edipo y Cenicienta. Más 10 subarcos | La curva se dibuja con el dedo y la app dice a cuál se parece. Cada escena es un punto que se sube o se baja; después se compara lo planeado con lo escrito |
| **53 problemáticas** en 7 familias, cada una con su frase («pelea contra sus propios demonios») | Una pregunta: «¿Qué se le atraviesa?». Se ven seis que encajan, no 53; las demás, buscando |
| **56 premisas** en 8 familias, con aviso de «muy usada» | «Esto ya lo has visto»: la premisa, su vuelta de siempre y tres preguntas para torcerla |
| **227 temas, 48 subgéneros y las familias de ficción**, con lo que encaja entre sí | Etiquetas que la app propone al leer lo escrito y la persona confirma. El encaje se explica con palabras: «terror y comedia se pelean; así lo resolvió otro» |
| **23 arquetipos** en femenino y masculino, y **5 rangos**: protagonista, secundario, extra, invitado y cameo | Punto de partida del creador de personajes, no su final: después vienen el deseo, la contradicción y el habla. El rango se deduce de cuánto aparece |
| **14 épocas** (de la prehistoria a un mundo inventado) y lugares | Se escogen en una línea del tiempo. Avisa si algo no existía todavía en esa época |
| **Contenido y clasificación** calculados por partes, con cuidado de los menores | «¿Para quién es?»: sale sola de lo escrito y dice qué escena la sube |
| **33 públicos, 5 ritmos, 16 estilos y 30 corrientes de cine** | Ritmo medido en el texto, y corrientes explicadas con una escena de ejemplo |
| **82 obras de dominio público** para adaptar, con el año en que quedan libres | Se toca una y, si está en la biblioteca (*La Odisea*, *Hamlet*, el *Quijote*, *Fausto*, *Frankenstein*, *Jekyll*…), se lee ahí mismo y se empieza a adaptar con el original al lado |
| **Franquicias:** canon, continuidades, precuelas y cruces | «El mundo de tus obras»: varias historias comparten personajes, lugares y línea del tiempo |
| **«Desarrolla tu idea»:** Word con trama, escaleta, personajes y curva | El primer borrador de la escaleta. En el juego las frases salen al azar de una lista; aquí se vuelven **preguntas**: «En el punto medio cae. ¿Qué pierde?» |
| **Póster, retratos y logos** hechos por código | La tapa de la obra, con las estéticas de Like Book |

**Qué se hace mejor aquí:**
- **Primero la chispa, después las listas.** El juego muestra muchas decisiones juntas porque así se juega. El taller empieza con una frase («Una celadora encuentra una carta dirigida a ella») y de ahí propone género, problema y arco. Una decisión por pantalla, tres a seis opciones, y la escena escrita antes de cinco minutos.
- **Nada se queda en ficha.** Cada elección aparece en la mesa, en el mapa o en una pregunta mientras se escribe. Lo que no sirva para escribir, no se pide.
- **Todo se puede dejar en blanco o cambiar.** En el juego el arco es obligatorio; aquí se descubre también al final, mirando lo escrito.
- **Sin nota ni taquilla.** No se puntúa la obra. Para saber cómo le iría en el mercado está el juego.
- **Vale para todos los formatos.** Las listas de libros, televisión, teatro, música y videojuegos ya están separadas en el juego y se usan según lo que se escriba.
- **En nueve idiomas,** igual que la app.

### El viaje de una obra
1. **Nace** en cualquiera de las dos: la idea del juego, con su Word, o la chispa del taller.
2. **Se escribe** en Like Book.
3. **Se produce** en Industry Art: quién la dirige, cuánto cuesta, cómo le va.
4. **Se canta** en Like Music, si es canción o si la obra tiene una.
5. **Vuelve:** las notas del juego quedan como apuntes en el taller, por si se quiere otra versión.

### Las conexiones, sin tocar el juego
- **De allá para acá:** el Word de «Desarrolla tu idea» se abre con «Traer lo que ya escribí» y cada parte cae en su lugar: la escaleta en la mesa, los personajes en el mapa, la curva en su dibujo.
- **De aquí para allá:** el juego ya recibe paquetes de otras personas (`importarPaquete` en `12_metas.js`). Un archivo `{ "tipo": "paquete-industry-art", "v": 1, "materiales": [{ "tit", "gen", "pers" }] }` deja la obra en **Crear → Usar material**, lista para adaptarla. Caben 100 por paquete y 2 MB. Hay que saber que al importar se activa el modo Sandbox de esa partida: el taller lo avisa.
- **Lo que pediría cambiar el juego** (⏳ con el visto bueno del autor): que el paquete lleve también arco, premisas, sinopsis, y edad y arquetipo de cada personaje. Hoy solo viajan título, géneros y nombres.

### Cómo se construye
- Las listas se copian a `web/js/fabrica.js` como datos, sin la economía del juego, con el mismo `id` de allá: así las dos apps se entienden aunque cambien los nombres. Una prueba comprueba que el paquete que sale lo acepta el código real del juego.
- Se revisan antes de traerlas: hay repetidos («Culpa» y «Culpabilidad», «Dictadura» y «Dictaduras»), y los clásicos que en el juego están libres se vuelven a mirar con la regla de Like Book, más estricta, que también cuenta a quien tradujo.

## Publicar
Lo dice la fase 17. Para competir con Wattpad falta algo que ninguna función reemplaza: gente leyendo. Sin servidores se puede publicar, leer, seguir y comentar por archivos y enlaces; **no** se puede tener un muro mundial con moderación. Eso pide dinero y personas, y con menores de edad pide además cuidado legal. Se decide cuando haya lectores.
