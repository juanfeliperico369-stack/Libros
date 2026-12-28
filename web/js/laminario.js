// Las palabras con dibujo, en nueve lenguas. De aquí salen la cartilla para aprender a leer, los idiomas desde cero, los sonidos y las prácticas de Braille.
// Cada fila: dibujo|es|en|pt|fr|it|de|nl|ca|id
export const LENGUAS_M = ['es', 'en', 'pt', 'fr', 'it', 'de', 'nl', 'ca', 'id'];
const FILAS = `☀️|sol|sun|sol|soleil|sole|Sonne|zon|sol|matahari
🌙|luna|moon|lua|lune|luna|Mond|maan|lluna|bulan
⭐|estrella|star|estrela|étoile|stella|Stern|ster|estrella|bintang
💧|agua|water|água|eau|acqua|Wasser|water|aigua|air
🔥|fuego|fire|fogo|feu|fuoco|Feuer|vuur|foc|api
🌧️|lluvia|rain|chuva|pluie|pioggia|Regen|regen|pluja|hujan
🌳|árbol|tree|árvore|arbre|albero|Baum|boom|arbre|pohon
🌸|flor|flower|flor|fleur|fiore|Blume|bloem|flor|bunga
🏠|casa|house|casa|maison|casa|Haus|huis|casa|rumah
🚪|puerta|door|porta|porte|porta|Tür|deur|porta|pintu
🛏️|cama|bed|cama|lit|letto|Bett|bed|llit|tempat tidur
🪑|silla|chair|cadeira|chaise|sedia|Stuhl|stoel|cadira|kursi
🔑|llave|key|chave|clé|chiave|Schlüssel|sleutel|clau|kunci
👁️|ojo|eye|olho|œil|occhio|Auge|oog|ull|mata
👂|oreja|ear|orelha|oreille|orecchio|Ohr|oor|orella|telinga
👃|nariz|nose|nariz|nez|naso|Nase|neus|nas|hidung
✋|mano|hand|mão|main|mano|Hand|hand|mà|tangan
🦶|pie|foot|pé|pied|piede|Fuß|voet|peu|kaki
❤️|corazón|heart|coração|cœur|cuore|Herz|hart|cor|hati
👶|bebé|baby|bebê|bébé|bebè|Baby|baby|bebè|bayi
👩|mamá|mum|mamãe|maman|mamma|Mama|mama|mama|ibu
👨|papá|dad|papai|papa|papà|Papa|papa|papa|ayah
👧|niña|girl|menina|fille|bambina|Mädchen|meisje|nena|anak perempuan
👦|niño|boy|menino|garçon|bambino|Junge|jongen|nen|anak laki-laki
🐶|perro|dog|cachorro|chien|cane|Hund|hond|gos|anjing
🐱|gato|cat|gato|chat|gatto|Katze|kat|gat|kucing
🐦|pájaro|bird|pássaro|oiseau|uccello|Vogel|vogel|ocell|burung
🐟|pez|fish|peixe|poisson|pesce|Fisch|vis|peix|ikan
🐄|vaca|cow|vaca|vache|mucca|Kuh|koe|vaca|sapi
🐴|caballo|horse|cavalo|cheval|cavallo|Pferd|paard|cavall|kuda
🐸|sapo|frog|sapo|grenouille|rana|Frosch|kikker|granota|katak
🦆|pato|duck|pato|canard|anatra|Ente|eend|ànec|bebek
🐻|oso|bear|urso|ours|orso|Bär|beer|ós|beruang
🦁|león|lion|leão|lion|leone|Löwe|leeuw|lleó|singa
🐭|ratón|mouse|rato|souris|topo|Maus|muis|ratolí|tikus
🐝|abeja|bee|abelha|abeille|ape|Biene|bij|abella|lebah
🍞|pan|bread|pão|pain|pane|Brot|brood|pa|roti
🧀|queso|cheese|queijo|fromage|formaggio|Käse|kaas|formatge|keju
🥚|huevo|egg|ovo|œuf|uovo|Ei|ei|ou|telur
🥛|leche|milk|leite|lait|latte|Milch|melk|llet|susu
☕|café|coffee|café|café|caffè|Kaffee|koffie|cafè|kopi
🍲|sopa|soup|sopa|soupe|zuppa|Suppe|soep|sopa|sup
🧂|sal|salt|sal|sel|sale|Salz|zout|sal|garam
🍎|manzana|apple|maçã|pomme|mela|Apfel|appel|poma|apel
🍇|uva|grapes|uva|raisin|uva|Trauben|druiven|raïm|anggur
🍅|tomate|tomato|tomate|tomate|pomodoro|Tomate|tomaat|tomàquet|tomat
🍋|limón|lemon|limão|citron|limone|Zitrone|citroen|llimona|lemon
🍚|arroz|rice|arroz|riz|riso|Reis|rijst|arròs|nasi
👕|camisa|shirt|camisa|chemise|camicia|Hemd|hemd|camisa|baju
👖|pantalón|trousers|calça|pantalon|pantaloni|Hose|broek|pantalons|celana
👟|zapato|shoe|sapato|chaussure|scarpa|Schuh|schoen|sabata|sepatu
🎩|sombrero|hat|chapéu|chapeau|cappello|Hut|hoed|barret|topi
👜|bolsa|bag|bolsa|sac|borsa|Tasche|tas|bossa|tas
📖|libro|book|livro|livre|libro|Buch|boek|llibre|buku
✏️|lápiz|pencil|lápis|crayon|matita|Bleistift|potlood|llapis|pensil
🗺️|mapa|map|mapa|carte|mappa|Karte|kaart|mapa|peta
📞|teléfono|phone|telefone|téléphone|telefono|Telefon|telefoon|telèfon|telepon
⏰|reloj|clock|relógio|horloge|orologio|Uhr|klok|rellotge|jam
🎲|dado|dice|dado|dé|dado|Würfel|dobbelsteen|dau|dadu
⚽|pelota|ball|bola|ballon|palla|Ball|bal|pilota|bola
🎵|música|music|música|musique|musica|Musik|muziek|música|musik
🚗|carro|car|carro|voiture|auto|Auto|auto|cotxe|mobil
🚌|bus|bus|ônibus|bus|autobus|Bus|bus|bus|bus
🚲|bicicleta|bicycle|bicicleta|vélo|bicicletta|Fahrrad|fiets|bicicleta|sepeda
🚂|tren|train|trem|train|treno|Zug|trein|tren|kereta
⛵|barco|boat|barco|bateau|barca|Boot|boot|vaixell|perahu
✈️|avión|plane|avião|avion|aereo|Flugzeug|vliegtuig|avió|pesawat
💵|dinero|money|dinheiro|argent|soldi|Geld|geld|diners|uang`;
export const LAMINAS_M = FILAS.split('\n').map((f) => { const [d, ...l] = f.split('|'); return { d, ...Object.fromEntries(LENGUAS_M.map((k, i) => [k, l[i]])) }; });
// Lo que más se usa el primer día. Mismo orden de lenguas.
export const DECIRES_M = `Hola|Hello|Olá|Bonjour|Ciao|Hallo|Hallo|Hola|Halo
Buenos días|Good morning|Bom dia|Bonjour|Buongiorno|Guten Morgen|Goedemorgen|Bon dia|Selamat pagi
Buenas noches|Good night|Boa noite|Bonne nuit|Buonanotte|Gute Nacht|Welterusten|Bona nit|Selamat malam
Gracias|Thank you|Obrigado|Merci|Grazie|Danke|Dank je wel|Gràcies|Terima kasih
Por favor|Please|Por favor|S’il vous plaît|Per favore|Bitte|Alsjeblieft|Si us plau|Tolong
Perdón|Sorry|Desculpe|Pardon|Scusi|Entschuldigung|Sorry|Perdó|Maaf
Sí|Yes|Sim|Oui|Sì|Ja|Ja|Sí|Ya
No|No|Não|Non|No|Nein|Nee|No|Tidak
No entiendo|I don’t understand|Não entendo|Je ne comprends pas|Non capisco|Ich verstehe nicht|Ik begrijp het niet|No ho entenc|Saya tidak mengerti
¿Puede repetir?|Can you repeat that?|Pode repetir?|Vous pouvez répéter ?|Può ripetere?|Können Sie das wiederholen?|Kunt u dat herhalen?|Ho pot repetir?|Bisa diulang?
¿Cuánto cuesta?|How much is it?|Quanto custa?|Combien ça coûte ?|Quanto costa?|Wie viel kostet das?|Hoeveel kost het?|Quant costa?|Berapa harganya?
¿Dónde está el baño?|Where is the toilet?|Onde fica o banheiro?|Où sont les toilettes ?|Dov’è il bagno?|Wo ist die Toilette?|Waar is het toilet?|On és el lavabo?|Di mana toilet?
Me llamo Ana|My name is Ana|Meu nome é Ana|Je m’appelle Ana|Mi chiamo Ana|Ich heiße Ana|Ik heet Ana|Em dic Ana|Nama saya Ana
Necesito ayuda|I need help|Preciso de ajuda|J’ai besoin d’aide|Ho bisogno di aiuto|Ich brauche Hilfe|Ik heb hulp nodig|Necessito ajuda|Saya butuh bantuan
Tengo hambre|I’m hungry|Estou com fome|J’ai faim|Ho fame|Ich habe Hunger|Ik heb honger|Tinc gana|Saya lapar
Hasta mañana|See you tomorrow|Até amanhã|À demain|A domani|Bis morgen|Tot morgen|Fins demà|Sampai besok`.split('\n').map((f) => Object.fromEntries(f.split('|').map((x, i) => [LENGUAS_M[i], x])));
/** El orden en que se enseñan las letras: primero las que arman más palabras. Lo que va junto se lee junto. */
export const PASOS_M = {
  es: 'a á e é i í o ó u ú/m p/s l/t n/d r rr/c qu/b v/g gu f/h j ñ/ch ll y/z x k w ü',
  en: 's a t p i n/m d o g/c k ck e/u r h b/f ff l ll/j v w x y z qu/sh ch th ng/ee ea oo ou ow oa ai ay/ir or ar er wh igh ph',
  pt: 'a á â ã e é ê i í o ó ô õ u ú/m p/s l/t n/d r rr/c qu/b v/g gu f/h j ç/ch lh nh/z x k w y ão ãe',
  fr: 'a à i o u é/l r m/s p t/n d v/e c f/b g j/ch ou/on om an en am em/in ain ien oi/ai ei è ê au eau/eu œ œu gn ill qu/h k x z y ç ph',
  it: 'a à e è é i ì o ò u ù/m p/s l/t n/d r/c b/v f g/z h/ch gh/gl gn sc qu/j k w x y',
  de: 'm a i o l e/s n t r u/d h f w/b g k p/z ch sch ei/ä ö ü ß/au eu ie ck/ng st sp tz v j qu x y',
  nl: 'm a s i r o/v n t e/aa oo ee k p/b d h g l/oe ie eu ui/ei ij ou au/w z j u uu f/ng nk sch ch c q x y',
  ca: 'a à e è é i í ï o ó ò u ú ü/m p/s l/t n/d r rr/c qu/b v/g gu f/h j ç/ll ny ss l·l/ix tx ig tg tj z x k w y',
  id: 'a i u e o/m p/s l/t n/b d/k g/r h/j y w/ng ny/c z f v q x -',
};
/** Pares que solo cambian en un sonido. [lengua, pista de boca, pares]. Las pistas viven en aprender.js. */
export const PARES_M = `es erre pero perro|caro carro|coro corro|cero cerro|ahora ahorra
es ene cana caña|mono moño|una uña|pena peña|campana campaña
es sorda beso peso|bata pata|gasa casa|dos tos|vino pino
en corta ship sheep|bit beat|live leave|fill feel|sit seat
en zeta think sink|mouth mouse|thick sick|path pass|thumb some
en ueve berry very|ban van|boat vote|best vest|curb curve
en abierta cat cut|hat hut|bag bug|match much|cap cup
en sonora ice eyes|price prize|rice rise|bus buzz|peace peas
fr redonda vie vue|dire dure|lit lu|riz rue|si su
fr nariz beau bon|lot long|plat plan|mot mon|bas banc
fr sonora poisson poison|dessert désert|coussin cousin|casse case|basse base
pt nariz pau pão|mau mão|vi vim|lá lã|si sim
pt abierta avô avó|pôde pode|poça possa
pt sonora caça casa|doce doze|roça rosa|assa asa
it doble pala palla|casa cassa|nono nonno|capello cappello|sete sette
it moja sono sogno|campana campagna|lena legna
de redonda Tier Tür|vier für|Kiste Küste|lesen lösen|kennen können
de larga Staat Stadt|Ofen offen|Miete Mitte|Hüte Hütte|Beet Bett
de suave Kirche Kirsche|wich wisch|Männchen Menschen
nl larga maan man|boom bom|been ben|raam ram
nl redonda huis hoes|buik boek|muis moes|tuin toen
nl ge goed hoed|gaan haan|gek hek|gok hok
ca sonora caça casa|rossa rosa|caçar casar
ca moja cana canya|pena penya|cala calla
id erre rupa lupa|rusa lusa|bara bala
id nariz dalam dalang|malam malang|padan padang`.split('\n').map((f) => { const [, l, p, x] = f.match(/^(\S+) (\S+) (.+)$/); return { l, p, x: x.split('|').map((y) => y.split(' ')) }; });
