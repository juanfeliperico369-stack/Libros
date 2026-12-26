// La biblioteca de clásicos (web/biblioteca/): baja cada libro de Wikisource o del Proyecto Gutenberg, lo prepara con el lector de la app y lo deja listo para abrirse con un toque.
// Lo recién bajado queda en crudo/ (no va al repositorio); de ahí se pule siempre igual: sin papeleo del impresor, con las escenas dentro de su acto y los títulos sin gritar.
// Solo entran autores que murieron antes de 1946 y obras publicadas antes de 1931 (la web se sirve desde Estados Unidos): así son de dominio público en Colombia (80 años), y se mira también a quien tradujo. El texto de Wikisource se comparte con licencia CC BY-SA 4.0, y cada libro lo dice.
// Uso: node tools/biblioteca.mjs [id…]   Sin nada, baja los que falten.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
import { abrirLibro } from '../web/js/abrir.js'; import { mapaDe } from '../web/js/preparar.js';
const DIR = new URL('../web/biblioteca/', import.meta.url); const CRUDO = new URL('../crudo/', import.meta.url); for (const d of [DIR, CRUDO]) mkdirSync(d, { recursive: true }); 
/** id: [página de Wikisource o número de Gutenberg, título, autor, año, murió (el último: quien escribió o quien tradujo), estante, de qué va] */
const L = {
  maria: ['María (Isaacs)', 'María', 'Jorge Isaacs', 1867, 1895, 'Colombia', 'Un amor en una hacienda del Valle del Cauca'],
  voragine: ['La vorágine', 'La vorágine', 'José Eustasio Rivera', 1924, 1928, 'Colombia', 'Una huida que se traga la selva del caucho'],
  sobremesa: ['De sobremesa', 'De sobremesa', 'José Asunción Silva', 1925, 1896, 'Colombia', 'El diario de un poeta rico y perdido'],
  diestra: ['En la diestra de Dios Padre', 'En la diestra de Dios Padre', 'Tomás Carrasquilla', 1897, 1940, 'Colombia', 'Peralta, la Muerte y el Diablo, contado como en Antioquia'],
  selva: ['Cuentos de la selva', 'Cuentos de la selva', 'Horacio Quiroga', 1918, 1937, 'Cuentos', 'Tortugas, flamencos y un loro sin cola'],
  locura: ['Cuentos de amor de locura y de muerte', 'Cuentos de amor de locura y de muerte', 'Horacio Quiroga', 1917, 1937, 'Cuentos', 'Para leer con la luz prendida'],
  anaconda: ['Anaconda', 'Anaconda', 'Horacio Quiroga', 1921, 1937, 'Cuentos', 'Las serpientes se reúnen contra los humanos'],
  desterrados: ['Los desterrados', 'Los desterrados', 'Horacio Quiroga', 1926, 1937, 'Cuentos', 'Gente rara en la frontera de Misiones'],
  edad: ['La Edad de Oro', 'La Edad de Oro', 'José Martí', 1889, 1895, 'Cuentos', 'Una revista escrita para los niños de América'],
  azul: ['Azul...', 'Azul…', 'Rubén Darío', 1888, 1916, 'Cuentos', 'Los cuentos y versos que cambiaron el español'],
  tradiciones: ['Tradiciones peruanas', 'Tradiciones peruanas', 'Ricardo Palma', 1872, 1919, 'Cuentos', 'Chismes con siglos de antigüedad'],
  matadero: ['El matadero', 'El matadero', 'Esteban Echeverría', 1871, 1851, 'América', 'Sangre y política en Buenos Aires'],
  sombra: ['Don Segundo Sombra', 'Don Segundo Sombra', 'Ricardo Güiraldes', 1926, 1927, 'América', 'Un muchacho aprende a ser gaucho'],
  cumanda: ['Cumandá', 'Cumandá', 'Juan León Mera', 1879, 1894, 'América', 'Un drama entre los ríos de la selva ecuatoriana'],
  zarco: ['El Zarco', 'El Zarco', 'Ignacio Manuel Altamirano', 1901, 1893, 'América', 'Bandidos, plata y un amor equivocado'],
  navidad: ['La Navidad en las montañas', 'La Navidad en las montañas', 'Ignacio Manuel Altamirano', 1871, 1893, 'América', 'Una Nochebuena en un pueblo perdido'],
  amalia: ['Amalia', 'Amalia', 'José Mármol', 1851, 1871, 'América', 'Un amor escondido de la dictadura'],
  ariel: ['Ariel', 'Ariel', 'José Enrique Rodó', 1900, 1917, 'América', 'Un maestro se despide de sus alumnos'],
  gitano: ['Romancero gitano', 'Romancero gitano', 'Federico García Lorca', 1928, 1936, 'Poesía', 'La luna, los gitanos y la pena negra'],
  castilla: ['Campos de Castilla', 'Campos de Castilla', 'Antonio Machado', 1912, 1939, 'Poesía', 'Caminos, encinas y la tierra de Alvargonzález'],
  versos: ['Versos sencillos', 'Versos sencillos', 'José Martí', 1891, 1895, 'Poesía', 'De donde salió la «Guantanamera»'],
  marianela: ['Marianela', 'Marianela', 'Benito Pérez Galdós', 1878, 1920, 'España', 'La guía de un joven ciego teme que él vea'],
  perfecta: ['Doña Perfecta', 'Doña Perfecta', 'Benito Pérez Galdós', 1876, 1920, 'España', 'Un ingeniero llega al pueblo equivocado'],
  trafalgar: ['Trafalgar', 'Trafalgar', 'Benito Pérez Galdós', 1873, 1920, 'España', 'Un muchacho en la batalla naval más grande'],
  regenta: ['La Regenta', 'La Regenta', 'Leopoldo Alas, «Clarín»', 1884, 1901, 'España', 'Una ciudad entera vigila a una mujer'],
  pepita: ['Pepita Jiménez', 'Pepita Jiménez', 'Juan Valera', 1874, 1905, 'España', 'Un seminarista empieza a dudar por carta'],
  niebla: ['Niebla', 'Niebla', 'Miguel de Unamuno', 1914, 1936, 'España', 'Un personaje le reclama a su autor'],
  lazarillo: [320, 'Lazarillo de Tormes', 'Anónimo', 1554, 1554, 'España', 'Un niño con hambre y nueve amos'],
  quijote: [2000, 'Don Quijote de la Mancha', 'Miguel de Cervantes', 1605, 1616, 'España', 'El lector más famoso del mundo sale a la calle'],
  ejemplares: [61202, 'Novelas ejemplares', 'Miguel de Cervantes', 1613, 1616, 'España', 'Gitanas, pícaros y dos perros que hablan'],
  entremeses: [57955, 'Los entremeses', 'Miguel de Cervantes', 1615, 1616, 'Teatro', 'Piezas cortas para reírse de los vecinos'],
  buscon: [32315, 'El Buscón', 'Francisco de Quevedo', 1626, 1645, 'Risa', 'Un pícaro que solo quiere subir'],
  lucanor: [65738, 'El conde Lucanor', 'Don Juan Manuel', 1335, 1347, 'España', 'Cuentos con consejo de hace siete siglos'],
  manrique: [49333, 'Coplas por la muerte de su padre', 'Jorge Manrique', 1476, 1479, 'Poesía', '«Nuestras vidas son los ríos»'],
  ovejuna: [60198, 'Fuente Ovejuna', 'Lope de Vega', 1619, 1635, 'Teatro', 'Un pueblo entero responde a una sola voz'],
  castigo: [78160, 'El castigo sin venganza', 'Lope de Vega', 1631, 1635, 'Teatro', 'Un duque, su hijo y una boda equivocada'],
  sospechosa: [57590, 'La verdad sospechosa', 'Juan Ruiz de Alarcón', 1634, 1639, 'Teatro', 'A un mentiroso nadie le cree la verdad'],
  sinninas: [50027, 'El sí de las niñas', 'Leandro Fernández de Moratín', 1806, 1828, 'Teatro', 'Le escogieron marido sin preguntarle'],
  alvaro: [59492, 'Don Álvaro o la fuerza del sino', 'Duque de Rivas', 1835, 1865, 'Teatro', 'El destino lo persigue a donde vaya'],
  mendo: [49013, 'La venganza de don Mendo', 'Pedro Muñoz Seca', 1918, 1936, 'Risa', 'La tragedia medieval más chistosa del teatro'],
  trevelez: [53947, 'La señorita de Trevélez', 'Carlos Arniches', 1916, 1943, 'Risa', 'Una broma de pueblo que se sale de las manos'],
  bohemia: [68745, 'Luces de bohemia', 'Ramón del Valle-Inclán', 1924, 1936, 'Teatro', 'La última noche de un poeta ciego en Madrid'],
  tirano: [68154, 'Tirano Banderas', 'Ramón del Valle-Inclán', 1926, 1936, 'América', 'Un dictador, dos días y una revuelta'],
  primavera: [42440, 'Sonata de primavera', 'Ramón del Valle-Inclán', 1904, 1936, 'Amor', 'Un donjuán feo, católico y sentimental'],
  perez: [36558, 'Ratón Pérez', 'Luis Coloma', 1902, 1915, 'Para los más chicos', 'Un rey niño acompaña al ratón de los dientes'],
  samaniego: [55206, 'Fábulas', 'Félix María Samaniego', 1781, 1801, 'Para los más chicos', 'La lechera, la cigarra y las moscas'],
  iriarte: [29497, 'Fábulas literarias', 'Tomás de Iriarte', 1782, 1791, 'Para los más chicos', 'El burro que tocó la flauta por casualidad'],
  nuncaacabar: [69164, 'Cuentos chilenos de nunca acabar', 'Ramón A. Laval', 1910, 1929, 'Para los más chicos', 'Los que se cuentan para que nadie se duerma'],
  gaviota: [23600, 'La gaviota', 'Fernán Caballero', 1849, 1877, 'Amor', 'Una muchacha con una voz que lo cambia todo'],
  clavo: [67248, 'El clavo', 'Pedro Antonio de Alarcón', 1853, 1891, 'Miedo y misterio', 'Un juez encuentra un cráneo con un clavo'],
  obrasb: [53552, 'Rimas y leyendas', 'Gustavo Adolfo Bécquer', 1871, 1870, 'Miedo y misterio', '«El monte de las ánimas», «El rayo de luna» y las rimas'],
  murcielagos: [64656, 'Los siete murciélagos', 'Manuel Fernández y González', 1863, 1888, 'Miedo y misterio', 'Una leyenda árabe de Granada'],
  ulloa: [18005, 'Los pazos de Ulloa', 'Emilia Pardo Bazán', 1886, 1921, 'España', 'Un cura joven en una casa que se cae'],
  amorpb: [55514, 'Cuentos de amor', 'Emilia Pardo Bazán', 1898, 1921, 'Amor', 'Cuarenta y tantas maneras de equivocarse'],
  tranvia: [75814, 'En tranvía', 'Emilia Pardo Bazán', 1890, 1921, 'Cuentos', 'Un viaje de domingo que se pone serio'],
  novtranvia: [53355, 'La novela en el tranvía', 'Benito Pérez Galdós', 1871, 1920, 'Risa', 'Un pasajero confunde la vida con el folletín'],
  misericordia: [21831, 'Misericordia', 'Benito Pérez Galdós', 1897, 1920, 'España', 'Una criada pide limosna para su señora'],
  fortunata: [17013, 'Fortunata y Jacinta', 'Benito Pérez Galdós', 1887, 1920, 'España', 'Dos mujeres, un hombre y todo Madrid'],
  barraca: [14944, 'La barraca', 'Vicente Blasco Ibáñez', 1898, 1928, 'España', 'Una familia siembra donde nadie quería que sembraran'],
  canas: [57781, 'Cañas y barro', 'Vicente Blasco Ibáñez', 1902, 1928, 'España', 'Tres generaciones en una laguna'],
  jinetes: [24536, 'Los cuatro jinetes del Apocalipsis', 'Vicente Blasco Ibáñez', 1916, 1928, 'Aventura', 'Una familia partida por la Gran Guerra'],
  sangre: [26983, 'Sangre y arena', 'Vicente Blasco Ibáñez', 1908, 1928, 'España', 'Subida y caída de un torero'],
  tula: [44358, 'La tía Tula', 'Miguel de Unamuno', 1921, 1936, 'España', 'Una mujer que quiso ser madre sin marido'],
  abel: [44512, 'Abel Sánchez', 'Miguel de Unamuno', 1917, 1936, 'España', 'La envidia, contada por el que la siente'],
  anacronopete: [62359, 'El anacronópete', 'Enrique Gaspar', 1887, 1902, 'Aventura', 'Una máquina del tiempo, ocho años antes que la de Wells'],
  fierro: [-14765, 'El gaucho Martín Fierro', 'José Hernández', 1872, 1886, 'América', 'Un gaucho canta su desgracia'],
  fierro2: [15066, 'La vuelta de Martín Fierro', 'José Hernández', 1879, 1886, 'América', 'El gaucho regresa, con consejos para sus hijos'],
  facundo: [33267, 'Facundo', 'Domingo Faustino Sarmiento', 1845, 1888, 'América', 'La pampa, un caudillo y un país por hacer'],
  extranas: [65689, 'Las fuerzas extrañas', 'Leopoldo Lugones', 1906, 1938, 'Miedo y misterio', 'Inventos que se salen de las manos'],
  laucha: [62952, 'El casamiento de Laucha', 'Roberto J. Payró', 1906, 1928, 'Risa', 'Un vividor se casa con una pulpería'],
  ranqueles: [63600, 'Una excursión a los indios ranqueles', 'Lucio V. Mansilla', 1870, 1913, 'Aventura', 'Un coronel se va a conversar tierra adentro'],
  juvenilla: [41575, 'Juvenilla', 'Miguel Cané', 1884, 1905, 'América', 'Travesuras de un internado en Buenos Aires'],
  sab: [75126, 'Sab', 'Gertrudis Gómez de Avellaneda', 1841, 1873, 'Amor', 'Un hombre esclavizado ama a la hija del dueño'],
  cecilia: [28281, 'Cecilia Valdés', 'Cirilo Villaverde', 1882, 1894, 'América', 'La Habana colonial y un secreto de familia'],
  amistad: [18166, 'Amistad funesta', 'José Martí', 1885, 1895, 'Amor', 'La única novela que escribió Martí'],
  monja: [49560, 'Monja y casada, virgen y mártir', 'Vicente Riva Palacio', 1868, 1896, 'Aventura', 'Intrigas e Inquisición en el México virreinal'],
  lirored: [52795, 'El libro rojo', 'Vicente Riva Palacio y otros', 1870, 1896, 'América', 'Las muertes más sonadas de la historia de México'],
  nolime: [47584, 'Noli me tángere', 'José Rizal', 1887, 1896, 'Del mundo', 'La novela que despertó a Filipinas'],
  bernal: [64945, 'Verdadera historia de la conquista de la Nueva España, I', 'Bernal Díaz del Castillo', 1632, 1584, 'Aventura', 'Un soldado cuenta lo que vio'],
  samper: [14329, 'Viajes de un colombiano en Europa', 'José María Samper', 1862, 1888, 'Colombia', 'Un bogotano mira a Europa sin tragar entero'],
  eneida: [61508, 'Eneida, I', 'Virgilio, en versos de Miguel Antonio Caro', 1873, 1909, 'Colombia', 'El clásico romano, traducido por un presidente de Colombia'],
  cantos: [50341, 'Cantos de vida y esperanza', 'Rubén Darío', 1905, 1916, 'Poesía', '«Juventud, divino tesoro»'],
  profanas: [47650, 'Prosas profanas', 'Rubén Darío', 1896, 1916, 'Poesía', 'La princesa está triste'],
  sar: [70984, 'En las orillas del Sar', 'Rosalía de Castro', 1884, 1885, 'Poesía', 'Sombras, campanas y una tristeza sin nombre'],
  lorca1: [75703, 'Libro de poemas', 'Federico García Lorca', 1921, 1936, 'Poesía', 'El primer Lorca, con caracoles y lluvia'],
  mediocre: [64974, 'El hombre mediocre', 'José Ingenieros', 1913, 1925, 'Ideas', 'Contra vivir en piloto automático'],
  prudencia: [28929, 'El criterio', 'Jaime Balmes', 1845, 1848, 'Ideas', 'Cómo pensar bien, sin latines'],
  sentimiento: [59852, 'Del sentimiento trágico de la vida', 'Miguel de Unamuno', 1912, 1936, 'Ideas', 'Querer creer y no poder'],
  cajal: [66373, 'Reglas y consejos sobre investigación científica', 'Santiago Ramón y Cajal', 1899, 1934, 'Ideas', 'Un Nobel explica cómo se hace un científico'],
  larra: [31541, 'Artículos de Fígaro', 'Mariano José de Larra', 1835, 1837, 'Risa', '«Vuelva usted mañana» y otras verdades'],
  poe: [46196, 'Cuentos clásicos del norte: Poe', 'Edgar Allan Poe. Traducción de Carmen Torres Calderón de Pinillos', 1919, 1943, 'Miedo y misterio', 'El gato negro, la casa Usher y los crímenes de la calle Morgue'],
  tesoro: [45438, 'La isla del tesoro', 'Robert Louis Stevenson. Traducción de Manuel Caballero', 1889, 1926, 'Aventura', 'Un mapa, un muchacho y un cocinero con pata de palo'],
  alhambra: [52262, 'Cuentos de la Alhambra', 'Washington Irving. Traducción de Luis Lamarca', 1833, 1859, 'Miedo y misterio', 'Tesoros encantados en un palacio vacío'],
  hamlet: [56454, 'Hamlet', 'William Shakespeare. Traducción de Leandro Fernández de Moratín', 1798, 1828, 'Teatro', 'Un fantasma le pide algo a su hijo'],
  shakes: [53207, 'El mercader de Venecia, Macbeth, Romeo y Julieta y Otelo', 'William Shakespeare. Traducción de Marcelino Menéndez y Pelayo', 1881, 1912, 'Teatro', 'Cuatro dramas en un solo tomo'],
  fausto: [68566, 'Fausto', 'Goethe. Traducción de Teodoro Llorente', 1882, 1911, 'Teatro', 'Un sabio aburrido firma con el diablo'],
  iliada: [57654, 'La Ilíada', 'Homero. Traducción de Luis Segalá', 1908, 1938, 'Aventura', 'Cincuenta y un días de rabia frente a Troya'],
  odisea: [58221, 'La Odisea', 'Homero. Traducción de Luis Segalá', 1910, 1938, 'Aventura', 'Veinte años para volver a la casa'],
  comedia: [57303, 'La Divina Comedia', 'Dante. Traducción de Manuel Aranda y Sanjuán', 1868, 1900, 'Aventura', 'Infierno, Purgatorio y Paraíso, con guía'],
  salambo: [66285, 'Salambó', 'Gustave Flaubert. Traducción de Ciro Bayo', 1911, 1939, 'Aventura', 'Cartago, un velo robado y una guerra'],
};
/** Dónde empieza y dónde acaba cada libro, contando los capítulos recién bajados. Lo de afuera es del editor o de la imprenta. */
const CORTE = { amistad: [9], sab: [1], facundo: [4, 19], lucanor: [4], sospechosa: [3], cecilia: [2, 49], larra: [2, 39], maria: [2], nolime: [3], fausto: [2], iliada: [2, 26], odisea: [2, 26], samaniego: [4, 163], sar: [2, 98], tradiciones: [3], poe: [7], tesoro: [2], ranqueles: [1], juvenilla: [2], mediocre: [1, 52], quijote: [5], navidad: [1], obrasb: [2], murcielagos: [1], nuncaacabar: [1], clavo: [1], comedia: [1], bernal: [1], eneida: [5], samper: [6], castigo: [4], cajal: [1, 47], iriarte: [1], trevelez: [2], mendo: [2, 6], anacronopete: [2, 22], extranas: [1], primavera: [2], profanas: [0, 41], prudencia: [2, 185], fierro2: [0, 33], fortunata: [1, 209], shakes: [2], hamlet: [2], alvaro: [2], bohemia: [2], sinninas: [2], ovejuna: [2], barraca: [0, 11], cantos: [0], lazarillo: [0], canas: [1], regenta: [1], salambo: [1], gitano: [1], castilla: [1], abel: [1], misericordia: [1], marianela: [1] };
/** Notas de editores modernos: no se copian. */
const SIN_NOTAS = new Set(['lucanor', 'sospechosa', 'samaniego', 'nolime', 'castigo']);
/** Libros con pedacitos numerados que se leen mejor juntos: las escenas en su acto, las octavas en su canto. */
const UNE = new Set(['tirano', 'lirored', 'murcielagos', 'obrasb', 'eneida', 'prudencia', 'fortunata', 'sar', 'manrique', 'versos', 'lorca1', 'alvaro', 'hamlet', 'sinninas', 'sospechosa', 'trevelez', 'shakes']); const PEDAZO = /^(\*[ *]*|\d+|-?[ivxlc]+[.-]*|§ .*|escena .*|II+V? .*|I?V?I* (De|El|Las?|Los|Do[sñ]a?|Refi[ée]rese|Tonatiuh|Epilogo)\b.*)$/i; const PAGINA = /\s*(\[\s*(pg|p[áa]g|p)\.?\s*[\divxlc]+\s*\]|\{[\divxlc]+\})\s*/gi; const ADORNO = /\s*\[?(imagen decorativa|decoraci[óo]n|ilustraci[óo]n|vi[ñn]eta)( ornamental)?( no disponible)?\]?\s*$|^\s*\[?(imagen decorativa|decoraci[óo]n|ilustraci[óo]n|vi[ñn]eta)( ornamental)?( no disponible)?\]?\s*/gi;
const SOBRA = /^\W*(t[íi]tulo|[íi]ndice|sobre|portada|about|tabla|es propiedad|erratas?|fe de erratas|tasa|nota del? transcri\w*|notas? de transcripci[óo]n|transcriber.*|notas?|glosario.*|l[ée]xico|obras (del?|completas|citadas).*|bibliograf[íi]a|abreviaturas|reparto|personas|correcciones|sumario|colof[óo]n|fin)\W*$/i; const TIRAR = /^(nota del? transcriptor|transcriber.s note|imprenta|es propiedad|fin del pr[óo]logo|p[áa]gs?\.?$|ilo[pt]?\w{0,3}$|logo(tipo.*)?$|image\d*$|tpage\S*$|copyright|end of (the )?project|esta obra se encuentra en wikisource)/i; const cuenta = (b) => b.reduce((q, y) => q + (y.x?.match(/[\p{L}\p{N}]+/gu) || []).length, 0);
/** Quita lo que halla `re` y corre las cursivas y las llamadas a su nuevo lugar. */
const sacar = (b, re, por) => { let x = ''; let u = 0; const c = []; for (const m of b.x.matchAll(re)) { x += b.x.slice(u, m.index); const p = x && m.index + m[0].length < b.x.length ? por : ''; c.push([m.index, m[0].length, p.length]); x += p; u = m.index + m[0].length; } if (!c.length) return b; x += b.x.slice(u); const va = (i) => { let d = 0; for (const [a, l, p] of c) { if (i >= a + l) d += p - l; else if (i > a) return a + d; } return Math.min(i + d, x.length); }; const r = { ...b, x }; if (b.m) r.m = b.m.map(([a, z, k]) => [va(a), va(z), k]).filter(([a, z]) => z > a); if (b.r) r.r = b.r.map(([a, ...y]) => [va(a), ...y]); return r; };
/** «LA MONJA GITANA» → «La monja gitana». Un nombre propio conserva la mayúscula si así sale en el resto del libro. */
const bajar = (t, propio) => { if (/\p{Ll}/u.test(t)) return t.replace(/^[^\p{Ll}]{6,}(?=\s\p{Lu}?\p{Ll}|\s\d|\s[(·])|(?<=· |\) )[^\p{Ll}]{6,}$/u, (y) => bajar(y, propio)); const l = t.replace(/[^\p{L}]/gu, ''); if (l.length < 4 || l !== l.toUpperCase()) return t; let ini = true; return t.replace(/[\p{L}\p{M}]+|[.:!?¡¿]\s*/gu, (w) => { if (!/\p{L}/u.test(w)) { if (/[.:!?]\s/.test(w)) ini = true; return w; } if ((/^(?=[IVXLC]{2})C{0,3}(X[CL]|L?X{0,3})(I[XV]|V?I{0,3})$|^[IVX]$/.test(w))) { ini = false; return w; } const m = w.toLowerCase(); const r = ini || propio(m) ? m[0].toUpperCase() + m.slice(1) : m; ini = false; return r; }); };
function pulir(id, x) {
  const [de = 0, a] = CORTE[id] || []; const voces = new Map(); for (const c of x.caps) for (const b of c.b) if (b.k !== 'h' && b.x) for (const m of b.x.matchAll(/[\p{Ll},;] ([\p{L}]+)/gu)) { const k = m[1].toLowerCase(); const v = voces.get(k) || [0, 0]; v[/^\p{Lu}/u.test(m[1]) ? 0 : 1]++; voces.set(k, v); } const propio = (w) => { const [m, n] = voces.get(w) || [0, 0]; return m > 1 && m > n * 2; };
  let r = x.caps.slice(de, a).filter((c) => !SOBRA.test(c.t) || /^vocabulario/i.test(c.t)).map((c) => ({ t: c.t.replace(/[<>]|\[\d+\]/g, '').replace(PAGINA, ' ').replace(ADORNO, '').trim(), pag: !c.t.replace(PAGINA, '').trim(), b: c.b.map((b) => (b.x ? sacar(sacar(b, PAGINA, ' '), ADORNO, '') : b)).map((b) => (b.k === 'h' ? { ...b, x: bajar(b.x.replace(/\s+/g, ' ').trim(), propio), m: undefined } : b)).filter((b) => b.k === 'sep' || (b.x?.trim() && !TIRAR.test(b.x) && !(b.k === 'li' && b.x === 'i'))) })).filter((c) => c.b.some((b) => b.x));
  if (id === 'fierro') { const q = []; for (const b of r.flatMap((c) => c.b)) { if (/^[IVX]+ - /.test(b.x || '')) q.push({ t: b.x, b: [{ k: 'h', x: b.x, n: 2 }] }); else if (q.length && b.x) { const l = q.at(-1).b; if (/^\d+$/.test(b.x)) l.push({ k: 'v', x: '' }); else if (/^\d+\s*\n/.test(b.x) || l.at(-1).k !== 'v') l.push({ k: 'v', x: b.x.replace(/^\d+\s*\n/, '') }); else l.at(-1).x += `${l.at(-1).x ? '\n' : ''}${b.x}`; } } r = q; }
  if (id === 'shakes') { let o = ''; r.forEach((c) => { if (/^acto/i.test(c.t)) c.t = `${o.replace(/\.$/, '')}. ${c.t}`; else if (!/^escena/i.test(c.t)) o = c.t; }); }
  const suya = (y) => y.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''); while (id !== 'shakes' && r.length > 2 && cuenta(r[0].b) < 160 && (suya(r[0].t).startsWith(suya(L[id][1]).slice(0, 12)) || /^\W*$/.test(r[0].t))) r.shift(); r = r.map((c) => (/^\W*$/.test(c.t) && !UNE.has(id) ? { ...c, t: `${(c.b.find((b) => b.x && b.k !== 'h')?.x || '').split(/\s+/).slice(0, 5).join(' ').replace(/[,;:.]+$/, '')}…` } : c));
  const fin = r.at(-1); const corte = fin.b.findIndex((b) => /^(notas? del? transcri|errores corregidos por el transcriptor)/i.test(b.x || '')); if (corte > 0) fin.b = fin.b.slice(0, corte);
  const s = []; for (const c of r) { if (id === 'versos' && c.t === 'I') { s.push({ ...c, t: L[id][1] }); continue; } if (id === 'sar' && !s.length) { s.push({ ...c, t: 'A través del follaje' }); continue; } if (s.length && (c.pag || (UNE.has(id) && PEDAZO.test(c.t)))) { s.at(-1).b.push(...c.b.map((b) => (b.k === 'h' ? { ...b, n: Math.max(3, b.n || 1) } : b))); continue; } s.push(c); } r = [];
  let prefijo = null; for (const c of s) { if (cuenta(c.b) < 13 && c.b.every((b) => b.k !== 'p' || b.x.length < 30) && s.length > 2 && c !== s.at(-1)) { prefijo = prefijo ? { t: `${prefijo.t}. ${c.t}`, b: [...prefijo.b, ...c.b] } : c; continue; } if (prefijo) { c.t = `${prefijo.t.replace(/[.:]+$/, '')}. ${c.t}`; c.b = [...prefijo.b, ...c.b]; prefijo = null; } r.push(c); }
  if (UNE.has(id)) r.forEach((c) => { c.t = c.t.replace(/ · (\d+|[IVXLC]+\.?)$/, ''); }); r = r.map((c, i) => ({ t: (bajar(c.t, propio).replace(/^-?([ivxlc]+)-(?=$| )/i, (_, y) => y.toUpperCase()).replace(/\s+-[ivx]+-$|\s+·$/, '').replace(/\s*\.$/, '') || `Parte ${i + 1}`).slice(0, 110), n: cuenta(c.b), b: c.b })); if (r.length === 1 || id === 'primavera') { r[0].t = L[id][1]; if (id === 'primavera') r[0].b.shift(); }
  const usadas = new Set(SIN_NOTAS.has(id) ? [] : r.flatMap((c) => c.b.flatMap((b) => (b.r || []).map((y) => y[1])))); for (const c of r) for (const b of c.b) if (b.r) { b.r = b.r.filter((y) => usadas.has(y[1]) && x.notas?.[y[1]]); if (!b.r.length) delete b.r; } return { caps: r, notas: Object.fromEntries(Object.entries(x.notas || {}).filter(([k]) => usadas.has(k))), n: r.reduce((q, c) => q + c.n, 0) };
}
const espera = (ms) => new Promise((r) => setTimeout(r, ms)); const pide = process.argv.slice(2); const mal = [];
for (const [id, [pag, ti, , , murio]] of Object.entries(L)) {
  if (murio > 1945) throw new Error(`${ti}: todavía tiene derechos`); const f = new URL(`${id}.gz`, CRUDO); if (pide.length ? !pide.includes(id) : existsSync(f)) continue; const de = typeof pag === 'number' ? `${pag < 0 ? `https://www.gutenberg.org/cache/epub/${-pag}/pg${-pag}.txt` : `https://www.gutenberg.org/ebooks/${pag}.epub.noimages`}` : `https://ws-export.wmcloud.org/?${new URLSearchParams({ format: 'epub', lang: 'es', page: pag, images: 'false', credits: 'false' })}`;
  let r; for (let i = 0; i < 3; i++) { r = await fetch(de, { headers: { 'User-Agent': 'LikeLibros/1.5 (lector libre; biblioteca de clasicos)' }, signal: AbortSignal.timeout(90000) }).catch(() => null); if (r && r.status !== 429 && r.status !== 503) break; await espera(1000 * (+r?.headers.get('retry-after') || 15)); }
  if (!r?.ok) mal.push(`${id} (${r?.status || 'red'})`); else try { const x = await abrirLibro(new File([await r.arrayBuffer()], `${id}.${pag < 0 ? 'txt' : 'epub'}`)); writeFileSync(f, gzipSync(JSON.stringify({ caps: x.caps.map((c) => ({ t: c.t, n: c.n, b: c.b.filter((b) => b.k !== 'img') })), notas: x.notas }))); console.log(`Bajé ${id}`); } catch (e) { mal.push(`${id} (${e.message.slice(0, 60)})`); } await espera(1200);
}
/** La escena de la carátula cuando la cuenta de palabras da «casa» para medio estante. */
const ESCENA = { maria: 'montana', regenta: 'ciudad', diestra: 'camino', amalia: 'ciudad', marianela: 'montana', pepita: 'camino', niebla: 'lluvia', ejemplares: 'camino', buscon: 'camino', entremeses: 'mercado', gaviota: 'mar', ulloa: 'montana', fortunata: 'ciudad', extranas: 'espacio', sab: 'bosque', cecilia: 'mar', monja: 'carcel', nolime: 'mar', poe: 'lluvia', alhambra: 'desierto', mendo: 'fuego', salambo: 'desierto', profanas: 'bosque', sentimiento: 'montana', prudencia: 'escuela', mediocre: 'camino', manrique: 'mar', fierro: 'desierto', fierro2: 'desierto', perez: 'ciudad', tranvia: 'lluvia', locura: 'bosque', shakes: 'ciudad', hamlet: 'fuego', fausto: 'fuego', tirano: 'fuego', facundo: 'desierto', ranqueles: 'desierto', castigo: 'casa', alvaro: 'montana', eneida: 'fuego' };
const ANTES = /^\W*(pr[óo]logo|prefacio|dedicatoria|introducci[óo]n|al lector|advertencia|dos palabras|palabras (limi|de just)|a los (hermanos de|niños que)|al señor|el autor$|explicaci[óo]n|post-pr|al libro de|a don rub[ée]n|personajes|el editor|el viage|«\.\.\.)/i; const lista = []; for (const [id, [pag, ti, au, a, , e, d]] of Object.entries(L)) { const f = new URL(`${id}.gz`, CRUDO); if (!existsSync(f)) continue; const { caps, notas, n } = pulir(id, JSON.parse(gunzipSync(readFileSync(f)))); if (n < 900) { mal.push(`${id} (${n} palabras)`); continue; } writeFileSync(new URL(`${id}.gz`, DIR), gzipSync(JSON.stringify({ id, ti, au, l: 'es', caps, notas, n, pag }), { level: 9 })); const peso = {}; let os = 0; for (const c of caps) { const m = mapaDe(c.b); if (m.a) peso[m.a] = (peso[m.a] || 0) + c.n; if (m.noche) os++; } const i = Math.max(0, caps.findIndex((c) => !ANTES.test(c.t))); lista.push({ id, ti, au, a, e, d, n, c: caps.length, lu: ESCENA[id] || Object.entries(peso).sort((x, y) => y[1] - x[1])[0]?.[0] || '', ...(os > caps.length / 2 ? { o: 1 } : {}), ...(i && i < 6 && caps.length > 2 && !['tirano', 'clavo'].includes(id) ? { i } : {}), ...(typeof pag === 'number' ? {} : { w: 1 }) }); }
for (const f of readdirSync(DIR)) if (f.endsWith('.gz') && !lista.some((x) => `${x.id}.gz` === f)) rmSync(new URL(f, DIR));
writeFileSync(new URL('../web/js/catalogo.js', import.meta.url), `// Los clásicos de la biblioteca. Lo escribe tools/biblioteca.mjs: no se edita a mano.\n// id, título, autor, año, estante, de qué va, palabras, capítulos, lugar, de noche, capítulo donde empieza, si viene de Wikisource.\nexport const CATALOGO = [\n${lista.map((x) => JSON.stringify(x)).join(',\n')}\n];\n`); console.log(`${lista.length} libros, ${lista.reduce((q, x) => q + x.n, 0)} palabras. Sin bajar: ${mal.join(', ') || 'ninguno'}`);
