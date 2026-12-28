// Tu manera de hablar: la hoja muestra las palabras de otra lengua o de tu tierra, dice qué conviene según para qué es el texto y deja la decisión a quien escribe.
// También las maneras de escribir que casi nunca se enseñan, cada una con su ejemplo.
import { $, esc, palabras, plural } from './base.js';
import { ICO } from './iconos.js';
import { S, guardarAjustes } from './estado.js';
import { boton } from './vistas.js';
import { idT, modoO } from './obra.js';
import { FINES_V, MUESTRAS_H, convieneV, finDe, igualaV, miraVoz, ritmoV } from './acento.js';
import { HW, MANDOS, apuntaW, cambiaX, cambioW, campoW, camposTodos, dibu, pintaW, ponCampo } from './hoja.js';
import { poneF } from './formato.js';

let KV = {}; let vistasV = []; const lexV = () => S.ajustes.lex || [];
const NOMBRE_V = { voz: 'Mi voz, o la de un personaje', todos: 'Que lo entienda cualquiera', estudio: 'Un estudio o algo formal', prensa: 'Una noticia', redes: 'Redes y conversación' };
const CONSEJO_V = { p: { voz: 'Déjala: así suena tu voz.', redes: 'Déjala: así suena tu voz.', todos: 'Hay una palabra que entiende más gente.', estudio: 'Usa la de tu lengua. Si es un término del oficio, déjala en cursiva.', prensa: 'Mejor la de tu lengua.' }, j: { voz: 'Déjala: así suena tu voz.', redes: 'Déjala. Quien sea de otro lugar tal vez no la entienda.', todos: 'Explícala una vez y sigue usándola.', estudio: 'Aquí se espera la palabra común.', prensa: 'Si alguien lo dijo así, respétalo y explica qué quiere decir.' } };
const finV = () => (FINES_V.includes(HW.o.vo) ? HW.o.vo : finDe(HW.o.ge, modoO(HW.o)));
const vHallada = (h, i, fin) => { const boca = h.l.every((y) => y[3]); const q = boca ? 'queda' : convieneV(h.k, fin); const haz = q !== 'queda'; return `<li><p><b lang="${HW.o.lg}">${esc(h.x)}</b>${h.l.length > 1 ? ` <small>${plural(h.l.length, 'vez', 'veces')}</small>` : ''}${h.d ? ` <small>${esc(h.d)}</small>` : ''}</p><p class="nota">${boca ? 'La dice alguien, así que se queda como la dijo.' : CONSEJO_V[h.k][fin]}</p><span class="juntos">${h.alt.map((a) => boton('v-cambia', esc(igualaV(h.x, a)), { clase: haz && q !== 'explica' ? '' : 'suave-b', d: { v: i, a: esc(a) } })).join('')}${h.k === 'p' && fin === 'estudio' && !boca ? boton('v-cursiva', 'En cursiva', { clase: 'suave-b', d: { v: i } }) : ''}${h.k === 'j' && h.alt.length ? boton('v-explica', 'Explicarla', { clase: q === 'explica' ? '' : 'suave-b', d: { v: i } }) : ''}${boton('v-mia', 'Es mía', { clase: 'suave-b', d: { v: i } })}</span></li>`; };
const RITMO_V = { parejo: 'Tus frases miden casi lo mismo. Si quieres calma, déjalo así. Si quieres despertar a quien lee, corta una.', vivo: 'Tus frases cambian de tamaño: el texto respira.', salta: 'Saltas de frases muy cortas a muy largas. Suena a alguien hablando.' };
function vRitmo(t) { const r = ritmoV(t); if (!r) return ''; const l = r.l.slice(0, 60); const max = Math.max(...l, 12); return `<section><h3>Tu ritmo</h3><div class="ritmo-v" role="img" aria-label="Cuántas palabras lleva cada frase">${l.map((n) => `<i style="height:${Math.max(6, Math.round((n / max) * 100))}%"></i>`).join('')}</div><p class="nota">Cada barra es una frase. En promedio llevan ${plural(r.m, 'palabra', 'palabras')}. ${RITMO_V[r.v]}</p></section>`; }
function cuerpoV() {
  const fin = finV(); const campos = camposTodos().map((w) => { const c = campoW(w); return [w, c.x, c.r]; }); vistasV = miraVoz(campos, HW.o.lg, lexV()); const t = campos.map(([, x]) => x).join('\n'); const jerga = vistasV.filter((h) => h.k === 'j' && h.alt.length);
  return `<p>¿Para qué es este texto?</p><div class="opc" role="radiogroup" aria-label="¿Para qué es este texto?">${FINES_V.map((k) => `<button type="button" role="radio" aria-checked="${k === fin}" data-a="v-fin" data-v="${k}">${NOMBRE_V[k]}</button>`).join('')}</div>${vistasV.length ? `<ul class="habla-v">${vistasV.map((h, i) => vHallada(h, i, fin)).join('')}</ul>${jerga.length ? `<p>${boton('v-glosario', 'Poner un glosario al final', { ico: 'lista' })}</p>` : ''}` : `<p class="nota">${palabras(t) < 5 ? 'Escribe un poco y vuelve.' : 'No vi palabras de otra lengua ni de un lugar.'}</p>`}
  ${vRitmo(t)}${lexV().length ? `<details><summary>Mis palabras</summary><p class="nota">Estas no las vuelvo a señalar.</p><p class="opc">${lexV().map((w) => `<button type="button" data-a="v-soltar" data-v="${esc(w)}" aria-label="Quitar ${esc(w)}">${esc(w)} ×</button>`).join('')}</p></details>` : ''}<p class="nota">Conozco muchas palabras, no todas. Ninguna manera de hablar es un error. <a href="#/taller/hablas">Ver maneras de escribir</a></p>`;
}
const abreV = () => KV.abrirHoja('Tu manera de hablar', `<div id="cuerpo-v">${cuerpoV()}</div>`); const otraV = () => { const n = $('#cuerpo-v'); if (n) n.innerHTML = cuerpoV(); };
/** Aplica un cambio en cada lugar donde sale la palabra, del final hacia el comienzo. Lo que dice un personaje no se toca, salvo que solo salga ahí. */
function enTodas(h, f) { const sin = h.l.filter((y) => !y[3]); const l = (sin.length ? sin : h.l).slice(); apuntaW(); for (const [w, a, z] of l.sort((x, y) => y[1] - x[1])) f(w, a, z); pintaW(); cambioW(); otraV(); return l.length; }
Object.assign(MANDOS, { mihabla: { n: 'Mi manera de hablar', c: dibu('M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5'), pal: 'jerga parlache anglicismos extranjerismos estilo voz registro', f: abreV } });
export const HACE_V = {
  'v-fin': (b) => { HW.o.vo = b.dataset.v; KV.guardarO(HW.o); otraV(); $(`#cuerpo-v [data-v="${b.dataset.v}"]`)?.focus(); }, 'v-cambia': (b) => { const h = vistasV[+b.dataset.v]; const n = enTodas(h, (w, a, z) => cambiaX(w, a, z, igualaV(campoW(w).x.slice(a, z), b.dataset.a))); KV.avisar(plural(n, 'cambio hecho.', 'cambios hechos.')); },
  'v-cursiva': (b) => { enTodas(vistasV[+b.dataset.v], (w, a, z) => { const c = campoW(w); ponCampo(w, { x: c.x, r: poneF(c.r, a, z, 'i') }); }); }, 'v-explica': (b) => { const h = vistasV[+b.dataset.v]; apuntaW(); const [w, , z] = h.l.find((y) => !y[3]) || h.l[0]; cambiaX(w, z, z, ` (${h.alt[0]})`); pintaW(); cambioW(); hazMia(h.x); },
  'v-mia': (b) => hazMia(vistasV[+b.dataset.v].x), 'v-soltar': (b) => { S.ajustes.lex = lexV().filter((w) => w !== b.dataset.v); guardarAjustes(); otraV(); },
  'v-glosario': () => { const l = vistasV.filter((h) => h.k === 'j' && h.alt.length).sort((a, b) => a.x.localeCompare(b.x)); apuntaW(); const t = 'Glosario'; let p = HW.o.p.find((a) => a.t === t); if (!p) { p = { id: idT('p'), t, g: '', f: '', ps: [] }; HW.o.p.push(p); } p.ps = l.map((h) => ({ id: idT('t'), x: `${h.x}: ${h.alt[0]}${h.d ? ` (${h.d})` : ''}.`, s: [], h: [], r: [[0, h.x.length, 'b']] })); KV.cerrarHoja(); pintaW(); cambioW(); KV.avisar('El glosario quedó al final.'); },
  'v-probar': (b) => { const m = MODOS_H.find(([k]) => k === b.dataset.v); KV.nota(`${m[1]}\n\n`); },
};
function hazMia(x) { S.ajustes.lex = [...new Set([...lexV(), x.toLowerCase()])].slice(-400); guardarAjustes(); otraV(); }

/** Maneras de escribir: [id, cómo se llama, de dónde sale y cómo se hace]. Los ejemplos son nuestros y están en acento.js, en su lengua. */
export const MODOS_H = [
  ['parlache', 'Parlache', 'Medellín, desde los años ochenta. Voltea sílabas (calle, lleca) y le cambia el sentido a palabras de siempre.'],
  ['lunfardo', 'Lunfardo', 'Buenos Aires y Montevideo, desde el siglo XIX. Mezcla el italiano de los barcos con el habla del puerto y también voltea: tango, gotán.'],
  ['verlan', 'Verlan', 'Francia. Es el francés al revés, y su nombre también: l’envers, verlan.'],
  ['cockney', 'Jerga rimada', 'Este de Londres. Cambia una palabra por otra que rima y después calla la rima: escaleras, stairs, apples and pears, apples.'],
  ['espanglish', 'Espanglish', 'Cambia de lengua a mitad de la frase, justo donde las dos gramáticas caben. Muchas autoras no lo ponen en cursiva: no es una lengua ajena.'],
  ['portunol', 'Portuñol', 'La frontera de Uruguay y Brasil. Hay poesía entera escrita así.'],
  ['tratos', 'Vos, tú, usted y sumercé', 'Pasar de una a otra dice lo que la frase calla: cariño, rabia o distancia.'],
  ['suena', 'Como suena', 'Escribir las letras que se pierden al hablar. Con dos o tres rasgos basta: si son todos, cansa y puede parecer burla.'],
  ['cuentero', 'Contado de viva voz', 'Quien narra parece estar al frente, con sus muletillas y sus regaños. En ruso tiene nombre: skaz.'],
  ['corriente', 'Corriente de conciencia', 'El pensamiento sin peinar: sin puntos, saltando de una cosa a otra.'],
  ['segunda', 'En segunda persona', 'Le pasa a quien lee. Sirve para lo que cuesta decir en primera.'],
  ['seco', 'Frase seca', 'Lo que duele, sin adjetivos. Lo importante queda por fuera.'],
  ['aliento', 'De un solo aliento', 'Una frase que no se detiene y arrastra a quien lee hasta el final.'],
  ['chat', 'En mensajes', 'La hora, el visto y lo que se borró también cuentan.'],
  ['tachado', 'Con lo tachado a la vista', 'Se deja ver lo que casi se dijo.'],
  ['sinletra', 'Sin una letra', 'Lipograma. Una regla absurda obliga a buscar palabras nuevas. Este ejemplo no lleva la a.'],
  ['jitanjafora', 'Jitanjáfora', 'Palabras que no quieren decir nada y suenan bien. El nombre se lo puso Alfonso Reyes en 1929.'],
  ['jerigonza', 'Jerigonza', 'El secreto de los niños: a cada sílaba le sigue otra con pe.'],
  ['rap', 'Rima por dentro', 'La rima no espera al final del verso: aparece en la mitad y empuja.'],
  ['oficio', 'Habla de un oficio', 'Quien trabaja en algo tiene palabras exactas. No las expliques todas: la escena las explica.'],
  ['zuihitsu', 'Siguiendo el pincel', 'Japón, hace mil años. Zuihitsu: listas y notas sueltas, sin plan, que juntas retratan a alguien.'],
];
export const vHablas = () => `<p class="miga"><a href="#/taller">${ICO.atras}Taller</a></p><h1>Maneras de escribir</h1><p class="autor">Las que casi nunca se enseñan. Ninguna es incorrecta: cada una sirve para algo.</p><ul class="modos-h">${MODOS_H.map(([k, n, d]) => `<li><h2>${n}</h2><blockquote lang="${MUESTRAS_H[k][1]}">${esc(MUESTRAS_H[k][0]).replace(/\n/g, '<br>')}</blockquote><p>${d}</p>${boton('v-probar', 'Probarla en una nota', { clase: 'suave-b', d: { v: k } })}</li>`).join('')}</ul>`;
/** k: abrirHoja, cerrarHoja, avisar, guardarO y nota(texto), que abre una nota nueva. */
export const iniciarHabla = (k) => { KV = k; };
