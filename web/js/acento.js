// La manera de hablar de cada quien: qué palabras vienen de otra lengua, cuáles son de un lugar y qué conviene según para qué es el texto. Nada se corrige solo.
import { HAY_DICHOS, enLlano } from './jerga.js';
import { frases } from './preparar.js';

/** Préstamos y lo que ya existe en la propia lengua: palabra=opción, opción. Solo los que tienen un reemplazo que la gente sí usa. */
const PRESTADAS_T = {
  es: `feedback=comentarios, respuesta
deadline=fecha límite, plazo
brainstorming=lluvia de ideas
meeting=reunión
e-?mail|mail=correo
link=enlace
on-?line=en línea
off-?line=sin conexión
marketing=mercadeo
coaching=acompañamiento
streaming=en directo, transmisión
podcast=pódcast
spoiler=destripe
trailer=tráiler, avance
casting=audición, selección
remake=nueva versión
show=espectáculo
playlist=lista
hit=éxito
fake news=noticias falsas
hashtag=etiqueta
selfie=autofoto
post=publicación
hater=odiador
crush=amor platónico
random=al azar, cualquiera
cringe=pena ajena
outfit=pinta, atuendo
look=estilo, apariencia
shopping=compras
ticket=tiquete, boleta
manager=representante, gerente
staff|team=equipo
target=público
branding=marca
start-?up=empresa emergente
networking=contactos
freelance|freelancer=independiente
workshop=taller
webinar=seminario en línea
paper=artículo
test=prueba
performance=rendimiento, acción artística
background=trasfondo, experiencia
back-?up=copia de seguridad
bug=error
software=programa
hardware=equipo
smartphone=celular
tablet=tableta
laptop=portátil
password=contraseña
login=inicio de sesión
upgrade=mejora
stock=existencias
stand=puesto
sponsor=patrocinador
snack=pasabocas, refrigerio
lunch=almuerzo
running=correr
bullying=acoso escolar, matoneo
mobbing=acoso laboral
gap=brecha
mindset=mentalidad
mindfulness=atención plena
burn-?out=agotamiento
speech=discurso
storytelling=contar historias, narración
plot twist=giro
flashback=salto atrás
thriller=suspenso
best-?seller=superventas
amateur=aficionado
tour=gira, recorrido
tips?=consejo
sorry=perdón
bye=chao
parking=estacionamiento
shampoo=champú
croissant=cruasán
souvenir=recuerdo, suvenir
hobby|hobbies=afición, pasatiempo
mainstream=dominante
gamer=jugador
engagement=interacción
insight=hallazgo
big data=macrodatos
machine learning=aprendizaje automático
deep learning=aprendizaje profundo
prompt=instrucción, petición
stalkear=espiar
influencer=creador de contenido
newsletter=boletín
website=sitio web
home office=trabajo en casa
delivery=domicilio`,
  fr: `e-?mail|mail=courriel
feedback=retour
meeting=réunion
deadline=échéance, date limite
brainstorming=remue-méninges
streaming=diffusion en continu
spoiler=divulgâcher
hashtag=mot-dièse
fake news=infox
start-?up=jeune pousse
coworking=cotravail
crowdfunding=financement participatif
challenge=défi
newsletter=infolettre, lettre d’information
playlist=liste de lecture
replay=rattrapage
live=en direct
teaser=aguiche
workshop=atelier
burn-?out=épuisement professionnel
check-?list=liste de contrôle
shopping=courses, magasinage
think tank=groupe de réflexion
flyer=prospectus
look=allure
background=arrière-plan, parcours`,
  pt: `feedback=retorno
deadline=prazo
meeting=reunião
call=chamada
brainstorming=chuva de ideias
delivery=entrega
fake news=notícias falsas
hit=sucesso
playlist=lista
performance=desempenho
background=fundo, formação
insight=percepção, ideia
mindset=mentalidade
burn-?out=esgotamento
freelancer=autônomo
workshop=oficina
paper=artigo
budget=orçamento
job=trabalho
smartphone=celular
home office=trabalho em casa
networking=contatos
target=público-alvo
crush=paquera
random=aleatório
cringe=vergonha alheia`,
  it: `feedback=riscontro
meeting=riunione
call=chiamata
deadline=scadenza
brainstorming=raccolta di idee
smart working=lavoro agile
lockdown=confinamento
fake news=notizie false
competitor=concorrente
trend=tendenza
location=luogo
week-?end=fine settimana
performance=prestazione
selfie=autoscatto
spoiler=anticipazione
gossip=pettegolezzo
know-how=competenze
background=contesto
workshop=laboratorio
burn-?out=esaurimento`,
  de: `Meeting=Besprechung
Deadline=Frist
Feedback=Rückmeldung
Brainstorming=Ideensammlung
Call=Anruf
Event=Veranstaltung
Location=Ort
Skills=Fähigkeiten
Challenge=Herausforderung
Performance=Leistung
Newsletter=Rundbrief
Fake News=Falschmeldungen
Background=Hintergrund
random=zufällig
cringe=peinlich
downloaden=herunterladen
canceln=absagen
checken=prüfen`,
  nl: `meeting=vergadering
deadline=uiterste datum
feedback=terugkoppeling
call=gesprek
event=evenement
random=willekeurig
awkward=ongemakkelijk
skills=vaardigheden
challenge=uitdaging
performance=prestatie
background=achtergrond
mindset=denkwijze
fake news=nepnieuws
issue=probleem`,
  ca: `feedback=retorn
e-?mail=correu
link=enllaç
on-?line=en línia
off-?line=fora de línia
meeting=reunió
deadline=termini
brainstorming=pluja d’idees
streaming=en directe
spoiler=espòiler
hashtag=etiqueta
selfie=autofoto
marketing=màrqueting
password=contrasenya
smartphone=telèfon intel·ligent
tablet=tauleta
fake news=notícies falses
bullying=assetjament escolar
burn-?out=esgotament
workshop=taller
post=publicació
podcast=pòdcast`,
  id: `meeting=rapat
deadline=tenggat
feedback=masukan, umpan balik
online=daring
offline=luring
download=unduh
upload=unggah
link=tautan
e-?mail=surel
update=pembaruan
gadget=gawai
website=situs web
password=kata sandi
smartphone=ponsel pintar
selfie=swafoto
event=acara
brainstorming=curah pendapat
mindset=pola pikir
budget=anggaran
random=acak
webinar=seminar daring
hoax=hoaks
podcast=siniar
screenshot=tangkapan layar`,
};
/** Palabras de un lugar que no están en los dichos: palabra = lo mismo en llano | dónde. Se dejaron por fuera las que en otro lado quieren decir otra cosa, como «parche» o «golpe». */
const LUGARES_T = {
  es: `lleca=calle|Medellín, al revés
bezaca=cabeza|Medellín, al revés
ofri=frío|Medellín, al revés
cucho=señor mayor|Colombia
cucha=señora mayor, mamá|Colombia
pelad[oa]=muchacho|Colombia y Ecuador
sisas=sí|Medellín
nonas=no|Medellín
tombo=policía|Colombia, Perú y Venezuela
visajoso=llamativo|Colombia
gomel[oa]=presumido|Colombia
ñer[oa]=compañero|Colombia y México
parchar|parchamos|parchando=pasar el rato|Colombia
guandoca=cárcel|Colombia
guaro=aguardiente|Colombia y Costa Rica
chicanear|chicanero=presumir|Colombia
amañad[oa]=a gusto|Colombia
encartad[oa]=con un problema encima|Colombia
zanahorio=juicioso|Colombia
severo parche=muy buen grupo|Colombia
paila=ni modo|Colombia
lucas=miles de pesos|Colombia, Chile y Argentina
culicagad[oa]=niño|Antioquia
güey|wey=amigo|México
neta=verdad|México
chamba=trabajo|México, Perú y otros
órale=vamos|México
chid[oa]=genial|México
chav[oa]=muchacho|México
laburo|laburar=trabajo|Argentina y Uruguay
guita=dinero|Argentina y otros
pib[ea]=muchacho|Argentina y Uruguay
morfar=comer|Argentina
bondi=bus|Argentina y Uruguay
quilombo=desorden|Argentina y Uruguay
fiaca=pereza|Argentina
gotán=tango|Buenos Aires, al revés
polol[oa]=novio|Chile
fome=aburrido|Chile
al tiro=enseguida|Chile
currar|curro=trabajar|España
mola|molan|molaba=gusta|España
flipar=asombrarse|España
majo|maja=simpático|España
jato=casa|Perú
jeva=novia|El Caribe
asere=amigo|Cuba
corotos=cosas|Colombia y Venezuela`,
};
const BORDE_A = '(?<![\\p{L}\\p{N}@#/._-])'; const BORDE_Z = '(?![\\p{L}\\p{N}@/_-]|\\.\\p{L})'; const listas = {};
function listaV(lg) {
  return (listas[lg] ||= [...(PRESTADAS_T[lg] || '').split('\n').filter(Boolean).map((x) => { const [q, a] = x.split('='); return { k: 'p', uno: new RegExp(`^(?:${q})$`, 'iu'), re: new RegExp(`${BORDE_A}(?:${q})${/[sx]$|\?$/.test(q) ? '' : 's?'}${BORDE_Z}`, 'giu'), alt: a.split(', '), d: '' }; }),
    ...(LUGARES_T[lg] || '').split('\n').filter(Boolean).map((x) => { const [y, d] = x.split('|').length > 2 ? [x.slice(0, x.lastIndexOf('|')), x.slice(x.lastIndexOf('|') + 1)] : x.split('|'); const [q, a] = y.split('='); return { k: 'j', uno: new RegExp(`^(?:${q})$`, 'iu'), re: new RegExp(`${BORDE_A}(?:${q})${/[sr?]$/.test(q) ? '' : 's?'}${BORDE_Z}`, 'giu'), alt: a.split(', '), d }; })]);
}
export const LENGUAS_V = [...new Set([...Object.keys(PRESTADAS_T), ...HAY_DICHOS])];
/** ¿Eso lo está diciendo alguien? Dentro de comillas o en un renglón de diálogo, la palabra es de quien habla. Pura. */
export function enBoca(x, i) {
  if (/^\s*[—–-]\s?\p{L}/u.test(x) || /^\s*[—–]/.test(x)) return true; const antes = x.slice(0, i); for (const [a, z] of [['«', '»'], ['“', '”'], ['„', '“'], ['‘', '’']]) { const p = antes.lastIndexOf(a); if (p >= 0 && !antes.slice(p + 1).includes(z) && x.slice(i).includes(z)) return true; } return (antes.match(/"/g) || []).length % 2 === 1;
}
/** Para qué es el texto. De ahí sale el consejo. */
export const FINES_V = ['voz', 'todos', 'estudio', 'prensa', 'redes'];
/** El fin que casi siempre lleva un formato. */
export const finDe = (ge, modo) => (['prosa', 'dialogo', 'verso'].includes(modo) || ['cronicav', 'columna'].includes(ge) ? 'voz' : ['noticia', 'reportaje', 'perfil', 'entrevista', 'resena'].includes(ge) ? 'prensa' : modo === 'libre' ? 'todos' : 'estudio');
/** Qué conviene: queda, cambia, cursiva o explica. */
export const convieneV = (k, fin) => ({ p: { voz: 'queda', redes: 'queda', todos: 'cambia', estudio: 'cursiva', prensa: 'cambia' }, j: { voz: 'queda', redes: 'queda', todos: 'explica', estudio: 'cambia', prensa: 'explica' } }[k][fin] || 'queda');
/** campos: [[dónde, texto, marcas]]. Devuelve lo hallado, junto por palabra: { x, k, alt, d, l: [[dónde, desde, hasta, loDiceAlguien]] }. lex: las palabras que la persona ya hizo suyas. Pura. */
export function miraVoz(campos, lg, lex = []) {
  const m = new Map(); const enPlural = (a) => (['es', 'pt', 'ca'].includes(lg) && !a.includes(' ') ? (/[aeiouáéó]$/.test(a) ? `${a}s` : /[sx]$/.test(a) || lg !== 'es' ? a : `${a.replace(/z$/, 'c').replace(/ión$/, 'ion')}es`) : a); const mias = new Set(lex.map((w) => w.toLowerCase())); const pon = (w, a, z, x, y) => { const q = x.toLowerCase(); if (mias.has(q)) return; const o = m.get(q) || { x, k: y.k, alt: y.re && /[^s]s$/i.test(x) && y.uno.test(x.slice(0, -1)) ? y.alt.map(enPlural) : y.alt, d: y.d, l: [] }; if (!o.l.some(([v, i, f]) => v === w && i < z && a < f)) o.l.push([w, a, z, y.boca]); m.set(q, o); };
  for (const [w, t, r = []] of campos) {
    const tapado = (a, z) => r.some(([i, f, k]) => (k === 'i' || k === 'a') && i <= a && f >= z); const ya = [];
    for (const v of HAY_DICHOS.includes(lg) ? enLlano(lg, t).v : []) { if (!v.ll && !v.que) continue; const a = t.indexOf(v.x); if (a < 0) continue; ya.push([a, a + v.x.length]); pon(w, a, a + v.x.length, v.x, { k: 'j', alt: v.ll ? [v.ll] : [], d: v.donde || '', boca: enBoca(t, a) }); }
    for (const y of listaV(lg)) for (const c of t.matchAll(y.re)) { const z = c.index + c[0].length; if (ya.some(([i, f]) => i < z && c.index < f) || (y.k === 'p' && tapado(c.index, z))) continue; pon(w, c.index, z, c[0], { ...y, boca: enBoca(t, c.index) }); }
  }
  return [...m.values()].sort((a, b) => b.l.length - a.l.length);
}
/** Que el cambio respete la mayúscula de lo que reemplaza. Pura. */
export const igualaV = (de, a) => (/^\p{Lu}/u.test(de) && !/^\p{Lu}/u.test(a) ? a[0].toUpperCase() + a.slice(1) : a);
/** La huella de quien escribe: cuántas palabras lleva cada frase y si el ritmo cambia o va parejo. Pura. */
export function ritmoV(t) {
  const l = t.split('\n').flatMap((p) => frases(p).map(([a, z]) => (p.slice(a, z).match(/\p{L}+/gu) || []).length)).filter(Boolean); if (l.length < 4) return null;
  const m = l.reduce((a, b) => a + b, 0) / l.length; const s = Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length); return { l, m: Math.round(m), v: s / m < 0.3 ? 'parejo' : s / m > 0.62 ? 'salta' : 'vivo' };
}
/** Un ejemplo de cada manera de escribir, inventado aquí, y su lengua. */
export const MUESTRAS_H = {
  parlache: ['Parce, nos vemos en la lleca. Todo bien, sin visaje.', 'es'],
  lunfardo: ['El gotán no se baila: se mastica, piba.', 'es'],
  verlan: ['T’es ouf, la meuf a ramené la teuf entière.', 'fr'],
  cockney: ['Up the apples, mate, and mind your plates.', 'en'],
  espanglish: ['Te llamo pa’ trás when I get home, mami.', 'es'],
  portunol: ['Eu vim de longe, pero mi casa es acá nomás.', 'es'],
  tratos: ['—Vos sabés que te espero. —Usted verá.', 'es'],
  suena: ['Ya no hay na’ pa’ comer, comadre.', 'es'],
  cuentero: ['Le cuento, pues, y no me interrumpa, que se me va el hilo.', 'es'],
  corriente: ['y la olla y el bus de las seis y su voz que era como una puerta y la olla', 'es'],
  segunda: ['Abres la puerta. No hay nadie. Igual saludas.', 'es'],
  seco: ['Vendió la cama. Dejó la cuna.', 'es'],
  aliento: ['Salió, y con ella salió el perro, y detrás del perro los niños, y detrás de los niños la calle entera.', 'es'],
  chat: ['23:14 ¿llegaste?\n23:15 visto\n02:40 ok', 'es'],
  tachado: ['Te extrañé. No: te aviso que ya llegué.', 'es'],
  sinletra: ['El río siguió su rumbo, quieto, profundo.', 'es'],
  jitanjafora: ['Lirumba, lirondo, la luna en lo hondo.', 'es'],
  jerigonza: ['Tepe quiéperopo.', 'es'],
  rap: ['Vengo del cerro, me aferro al cuaderno, de perro viejo.', 'es'],
  oficio: ['Largá la escota y orzá, que nos come el viento.', 'es'],
  zuihitsu: ['Cosas que se oyen mejor de noche: la nevera, el río, lo que uno no dijo.', 'es'],
};

// ---- Para el mapa de una historia: cosas que quien lee se queda esperando, y cómo se dice morir, hablar, los ojos y la edad ----
export const COSAS_H = {
  es: 'pistola|revólver|escopeta|cuchillo|puñal|carta|llave|mapa|veneno|diario|testamento|herencia|anillo|medallón|maleta|cofre|fotografía|deuda|promesa|amenaza|secreto', en: 'gun|pistol|knife|dagger|letter|key|map|poison|diary|will|inheritance|ring|locket|suitcase|chest|photograph|debt|promise|threat|secret', pt: 'pistola|revólver|faca|punhal|carta|chave|mapa|veneno|diário|testamento|herança|anel|mala|baú|fotografia|dívida|promessa|ameaça|segredo', fr: 'pistolet|revolver|couteau|poignard|lettre|clé|clef|carte|poison|journal|testament|héritage|bague|valise|coffre|photographie|dette|promesse|menace|secret', it: 'pistola|coltello|pugnale|lettera|chiave|mappa|veleno|diario|testamento|eredità|anello|valigia|baule|fotografia|debito|promessa|minaccia|segreto', de: 'Pistole|Revolver|Messer|Dolch|Brief|Schlüssel|Karte|Gift|Tagebuch|Testament|Erbe|Ring|Koffer|Truhe|Fotografie|Schulden|Versprechen|Drohung|Geheimnis', nl: 'pistool|mes|dolk|brief|sleutel|kaart|gif|dagboek|testament|erfenis|ring|koffer|kist|foto|schuld|belofte|dreiging|geheim', ca: 'pistola|ganivet|punyal|carta|clau|mapa|verí|diari|testament|herència|anell|maleta|cofre|fotografia|deute|promesa|amenaça|secret', id: 'pistol|pisau|belati|surat|kunci|peta|racun|buku harian|wasiat|warisan|cincin|koper|peti|foto|utang|janji|ancaman|rahasia',
};
export const MUERE_H = { es: 'murio|fallecio|ha muerto|habia muerto|esta muert[oa]|se murio', en: 'died|is dead|was dead|had died|passed away', pt: 'morreu|faleceu|esta mort[oa]|tinha morrido', fr: 'est morte?|mourut|etait morte?|est decedee?', it: 'mori|e mort[oa]|era mort[oa]', de: 'starb|ist tot|war tot|ist gestorben', nl: 'stierf|is dood|was dood|is overleden', ca: 'va morir|es mort[a]?|era mort[a]?', id: 'meninggal|telah mati|sudah mati|tewas' };
export const DICE_H = { es: 'dijo|dice|respondio|pregunto|grito|contesto|susurro', en: 'said|says|asked|answered|replied|shouted|whispered', pt: 'disse|diz|respondeu|perguntou|gritou', fr: 'dit|repondit|demanda|cria|murmura', it: 'disse|dice|rispose|chiese|grido', de: 'sagte|sagt|fragte|antwortete|rief', nl: 'zei|zegt|vroeg|antwoordde|riep', ca: 'va dir|diu|va respondre|va preguntar|digue', id: 'kata|berkata|menjawab|bertanya|berteriak' };
export const OJOS_H = { es: ['ojos (?:de color )?(C)', 'verdes?|azules|azul|negros?|cafes?|marrones|marron|grises|miel'], en: ['(C) eyes', 'green|blue|black|brown|grey|gray|hazel'], pt: ['olhos (C)', 'verdes|azuis|negros|pretos|castanhos|cinzentos'], fr: ['yeux (C)', 'verts|bleus|noirs|marron|bruns|gris'], it: ['occhi (C)', 'verdi|azzurri|blu|neri|marroni|castani|grigi'], de: ['(C) augen', 'grunen?|blauen?|schwarzen?|braunen?|grauen?'], nl: ['(C) ogen', 'groene|blauwe|zwarte|bruine|grijze'], ca: ['ulls (C)', 'verds|blaus|negres|marrons|grisos'], id: ['mata (C)', 'hijau|biru|hitam|cokelat|coklat|abu-abu'] };
export const ANOS_H = { es: '(\\d{1,3}) anos', en: '(\\d{1,3}) years old|aged (\\d{1,3})', pt: '(\\d{1,3}) anos', fr: '(\\d{1,3}) ans', it: '(\\d{1,3}) anni', de: '(\\d{1,3}) jahre alt', nl: '(\\d{1,3}) jaar', ca: '(\\d{1,3}) anys', id: '(\\d{1,3}) tahun' };
