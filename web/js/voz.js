// El narrador. En Android habla un servicio, y por eso sigue con la pantalla apagada; en la web, la voz del navegador. El libro no se envía a ningún lado… salvo que la voz escogida diga que es «en línea».
import { ES_ANDROID, espera } from './base.js';
import { S } from './estado.js';
import { GA, RECETAS, adelantarG, alcanzaG, callarG, decirG, haciendoDe, recetaDe } from './garganta.js';
import { cadenaVoz } from './salida.js';
export const V = { suena: false, cola: [], i: 0, al: null, voces: [], pide: null, turno: 0, dormir: 0, finCap: false };
const orden = (o) => window.LBAndroid.orden(JSON.stringify(o));
/** Las voces de la casa. Se bajan una vez y hablan sin internet; leen en español. */
export const PROPIAS = [{ id: 'propia:faro', n: 'Faro', d: 'Hombre, voz grave y pareja. Para oír una hora seguida.', l: 'es', propia: 'faro' }, { id: 'propia:marea', n: 'Marea', d: 'Mujer, voz serena y con aire entre frases.', l: 'es', propia: 'marea' }, { id: 'propia:mia', n: 'A tu medida', d: 'La armas tú con cinco perillas.', l: 'es', propia: 'mia' }];
const guardadasV = () => (S.ajustes.mias || []).map((x) => ({ id: `propia:mia:${x.id}`, n: x.n, d: 'Voz tuya.', l: 'es', propia: `mia:${x.id}` }));
/** Las cinco perillas de una voz armada por la persona. */
export const medidaDe = (cual) => (cual === 'mia' ? S.ajustes.medida : (S.ajustes.mias || []).find((x) => `mia:${x.id}` === cual)?.medida);
const hayPropias = () => GA.estado === 'lista' && !V.sinPropia;
/** Cómo suena una voz propia en un pedazo: un personaje cambia un poco el tamaño de la garganta y las identidades, y sigue siendo la misma persona actuando. Pura. */
export const recetaPara = (cual, tono = 1, medida = {}) => haciendoDe(cual.startsWith('mia') ? recetaDe(medida) : RECETAS[cual] || RECETAS.faro, tono);
/** Las voces instaladas: [{ id, n: nombre, l: idioma, red }]. Primero las de la casa. */
export function vocesDe(idioma) { const l = V.voces.filter((v) => v.l.slice(0, 2).toLowerCase() === idioma); return [...(idioma === 'es' && hayPropias() ? [...PROPIAS, ...guardadasV()] : []), ...ordenarV(l)]; }
const ordenarV = (l) => l.sort((a, b) => (b.co || 0) - (a.co || 0) || Number(a.red) - Number(b.red) || a.n.localeCompare(b.n));
export function cargarVoces() { if (ES_ANDROID) return orden({ o: 'voces' }); const s = window.speechSynthesis; if (!s) return undefined; const lee = () => { V.voces = s.getVoices().map((v) => ({ id: v.voiceURI, n: v.name.replace(/^(Microsoft|Google) /, ''), l: v.lang.replace('_', '-'), red: !v.localService, co: /es[-_](CO|MX|US|419)/i.test(v.lang) ? 1 : 0 })); V.al?.('voces'); }; lee(); s.addEventListener?.('voiceschanged', lee); return undefined; }
export const hayVoz = () => ES_ANDROID || typeof window.speechSynthesis === 'object' || GA.estado !== 'no';
const ajuste = (p) => ({ ritmo: Math.max(0.4, Math.min(3, S.ajustes.ritmo * (S.ajustes.actuar ? p.ritmo : 1))), tono: Math.max(0.5, Math.min(1.8, S.ajustes.tono * (S.ajustes.actuar ? p.tono : 1))) });
const vozDe = (l) => { const id = S.ajustes.voz[l]; const v = vocesDe(l); return v.find((x) => x.id === id) || v[0]; };
/** La voz de un pedazo: la del personaje, si la persona le escogió una y está instalada, o la del narrador. */
const vozPara = (p) => (S.ajustes.actuar && p.v && V.voces.find((x) => x.id === p.v)) || vozDe(p.l);
/** Con qué voz de la casa se dice un pedazo, o null si le toca a una del equipo. Orden: la que la persona le puso al personaje, la del reparto y la del narrador. */
function recetaDePedazo(p) {
  const narra = vozDe(p.l)?.propia || (ES_ANDROID ? 'faro' : ''); const con = (cual, t) => recetaPara(cual, t, medidaDe(cual)); const t = ajuste(p).tono; if ((!S.ajustes.actuar && !p.suyo) || !p.q) return narra ? con(narra, t) : null; const suya = p.v && vocesDe(p.l).find((x) => x.id === p.v); const solo = Math.max(0.5, Math.min(1.8, S.ajustes.tono * (p.tonoR || 1)));
  if (suya?.propia) return con(suya.propia, solo); if (suya && !ES_ANDROID) return null; if (narra && !suya && (S.ajustes.reparto || p.suyo) && p.papel) return haciendoDe(recetaDe(p.papel), solo); return narra ? con(narra, t) : null;
}
/** ¿Lee una voz de la casa? Entonces habla la página, también en Android; el servicio solo la acompaña para que siga con la pantalla apagada. */
const conPropia = () => { const p = V.cola[V.i] || V.cola[0]; return !!p && !!vozDe(p.l)?.propia; };
const porPagina = () => !ES_ANDROID || conPropia(); const acompana = (si) => { if (ES_ANDROID) orden(si ? { o: 'acompanar', con: !!V.con, titulo: V.titulo || '', autor: V.autor || '' } : { o: 'callar', deja: 1 }); };
const arranca = () => { if (porPagina()) { if (conPropia()) acompana(true); decirWeb(++V.turno); } else mandar(true); };
const calla = () => { callarG(); window.speechSynthesis?.cancel(); };
/** Empieza a decir una cola de pedazos { t: texto, l: idioma, tono, ritmo, pausa, ...lugar }. `al(que, dato)` avisa cada paso; `pide()` trae lo que sigue. */
export function hablar(cola, al, pide) { callarVoz(true); V.cola = cola; V.i = 0; V.al = al; V.pide = pide; V.suena = true; al('estado'); arranca(); }
function mandar(nueva) { const l = V.cola.slice(nueva ? V.i : V.mandado); V.mandado = V.cola.length; const base = nueva ? V.i : V.cola.length - l.length; if (nueva || l.length) orden({ o: 'hablar', nueva, con: !!V.con, titulo: V.titulo || '', autor: V.autor || '', p: l.map((p, j) => ({ i: base + j, t: p.t, l: p.l, v: vozPara(p)?.id || '', pausa: S.ajustes.actuar ? p.pausa : 160, ...ajuste(p) })) }); }
async function decirWeb(turno) {
  const s = window.speechSynthesis; while (V.suena && turno === V.turno) { if (V.i >= V.cola.length - 6 && V.pide) { const mas = await V.pide(); if (mas?.length) V.cola.push(...mas); else V.pide = null; } const p = V.cola[V.i]; if (!p) { V.suena = false; if (ES_ANDROID) orden({ o: 'callar' }); V.al('fin'); return; } V.al('pedazo', p); const a = ajuste(p); const pr = recetaDePedazo(p);
    if (pr) {
      const r = recetaDePedazo; const sig = V.cola[V.i + 1]; let siguio = true; try { siguio = await decirG(p.t, pr, { vel: a.ritmo, sale: cadenaVoz, alEmpezar: () => { const rs = sig && turno === V.turno && r(sig); if (rs) adelantarG(sig.t, rs, ajuste(sig).ritmo); }, alPalabra: (x, z) => { if (turno === V.turno) V.al('palabra', { p, a: x, z }); } }); } catch (e) { console.warn(e); siguio = null; } if (turno !== V.turno) return;
      if (siguio === null || (!alcanzaG() && (ES_ANDROID || s?.getVoices().length))) { V.sinPropia = siguio === null ? 'falla' : 'lenta'; if (siguio) V.i++; V.al('sinpropia'); if (ES_ANDROID) { mandar(true); return; } continue; }
      if (siguio) { await espera((S.ajustes.actuar ? p.pausa : 160) / S.ajustes.ritmo); if (turno !== V.turno) return; V.i++; if (revisarSueno(p)) return; } continue;
    } if (!s) { V.suena = false; V.al('fallo'); return; }
    const bien = await new Promise((ok) => { const u = new SpeechSynthesisUtterance(p.t); u.lang = p.l; const v = vozPara(p); const nativa = v && s.getVoices().find((x) => x.voiceURI === v.id); if (nativa) { u.voice = nativa; u.lang = nativa.lang; } u.rate = a.ritmo; u.pitch = a.tono; u.onboundary = (e) => { if (e.name !== 'sentence' && turno === V.turno) V.al('palabra', { p, a: e.charIndex, z: e.charIndex + (e.charLength || (p.t.slice(e.charIndex).match(/^[\p{L}\p{N}'’-]+/u) || [''])[0].length) }); }; u.onend = () => ok(true); u.onerror = (e) => ok(e.error === 'interrupted' || e.error === 'canceled'); V.u = u; s.speak(u); });
    if (turno !== V.turno) return; if (!bien) { V.suena = false; V.al('fallo'); return; } await espera((S.ajustes.actuar ? p.pausa : 160) / S.ajustes.ritmo); if (turno !== V.turno) return; V.i++; if (revisarSueno(p)) return; }
}
/** El temporizador: por minutos o al acabar el capítulo. */
function revisarSueno(p) { const sig = V.cola[V.i]; if ((V.dormir && Date.now() > V.dormir) || (V.finCap && sig && sig.c !== p.c)) { V.dormir = 0; V.finCap = false; pausarVoz(); V.al('dormido'); return true; } return false; }
export function pausarVoz() { V.suena = false; V.turno++; calla(); if (ES_ANDROID) orden({ o: 'callar', deja: 1 }); V.al?.('estado'); }
export function seguirVoz() { if (!V.cola.length) return; V.suena = true; V.al('estado'); arranca(); }
export function callarVoz(interno) { const habia = V.suena || V.cola.length; V.suena = false; V.turno++; V.cola = []; V.pide = null; calla(); if (!interno) { V.dormir = 0; V.finCap = false; if (ES_ANDROID) orden({ o: 'callar' }); if (habia) V.al?.('estado'); } }
export function saltarVoz(n) { const f = V.cola[V.i]; if (!f) return; let i = V.i; if (n > 0) while (i < V.cola.length - 1 && V.cola[i].f === f.f) i++; else { while (i > 0 && V.cola[i - 1].f === f.f) i--; if (i === V.i || V.i - i < 1) { if (i > 0) { const g = V.cola[i - 1].f; i--; while (i > 0 && V.cola[i - 1].f === g) i--; } } } V.i = i; V.al('pedazo', V.cola[i]); if (V.suena) { calla(); arranca(); } }
export const cambiarVoz = () => { V.sinPropia = ''; if (V.suena) { V.turno++; calla(); arranca(); } };
/** Lo que cuenta el servicio de Android. */
export async function eventoVoz(e) {
  if (e.que === 'voces') { V.voces = e.l; V.al?.('voces'); return; } if (e.que === 'pedazo') { const antes = V.cola[V.i]; V.i = e.i; const p = V.cola[V.i]; if (!p) return; if (antes && revisarSueno(antes)) return; V.al('pedazo', p); if (V.i > V.cola.length - 40 && V.pide && !V.pidiendo) { V.pidiendo = true; const mas = await V.pide(); V.pidiendo = false; if (mas?.length) { V.cola.push(...mas); mandar(false); } else V.pide = null; } }
  else if (e.que === 'palabra') { const p = V.cola[V.i]; if (p && e.i === V.i) V.al('palabra', { p, a: e.a, z: e.z }); } else if (e.que === 'fin') { V.suena = false; V.al?.('fin'); } else if (e.que === 'pausa') { V.suena = false; V.turno++; calla(); V.al?.('estado'); } else if (e.que === 'suena') { if (!V.suena && V.cola.length) { V.suena = true; V.al?.('estado'); if (conPropia()) decirWeb(++V.turno); } } else if (e.que === 'salta') saltarVoz(e.n); else if (e.que === 'fallo') { V.suena = false; V.al?.('fallo'); }
}
