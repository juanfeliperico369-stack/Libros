// El narrador. En Android habla un servicio, y por eso sigue con la pantalla apagada; en la web, la voz del navegador. El libro no se envía a ningún lado… salvo que la voz escogida diga que es «en línea».
import { ES_ANDROID, espera } from './base.js';
import { S } from './estado.js';
export const V = { suena: false, cola: [], i: 0, al: null, voces: [], pide: null, turno: 0, dormir: 0, finCap: false };
const orden = (o) => window.LBAndroid.orden(JSON.stringify(o));
/** Las voces instaladas: [{ id, n: nombre, l: idioma, red }]. */
export function vocesDe(idioma) { const l = V.voces.filter((v) => v.l.slice(0, 2).toLowerCase() === idioma); return l.sort((a, b) => (b.co || 0) - (a.co || 0) || Number(a.red) - Number(b.red) || a.n.localeCompare(b.n)); }
export function cargarVoces() { if (ES_ANDROID) return orden({ o: 'voces' }); const s = window.speechSynthesis; if (!s) return undefined; const lee = () => { V.voces = s.getVoices().map((v) => ({ id: v.voiceURI, n: v.name.replace(/^(Microsoft|Google) /, ''), l: v.lang.replace('_', '-'), red: !v.localService, co: /es[-_](CO|MX|US|419)/i.test(v.lang) ? 1 : 0 })); V.al?.('voces'); }; lee(); s.addEventListener?.('voiceschanged', lee); return undefined; }
export const hayVoz = () => ES_ANDROID || typeof window.speechSynthesis === 'object';
const ajuste = (p) => ({ ritmo: Math.max(0.4, Math.min(3, S.ajustes.ritmo * (S.ajustes.actuar ? p.ritmo : 1))), tono: Math.max(0.5, Math.min(1.8, S.ajustes.tono * (S.ajustes.actuar ? p.tono : 1))) });
const vozDe = (l) => { const id = S.ajustes.voz[l]; const v = vocesDe(l); return v.find((x) => x.id === id) || v[0]; };
/** La voz de un pedazo: la del personaje, si la persona le escogió una y está instalada, o la del narrador. */
const vozPara = (p) => (S.ajustes.actuar && p.v && V.voces.find((x) => x.id === p.v)) || vozDe(p.l);
/** Empieza a decir una cola de pedazos { t: texto, l: idioma, tono, ritmo, pausa, ...lugar }. `al(que, dato)` avisa cada paso; `pide()` trae lo que sigue. */
export function hablar(cola, al, pide) { callarVoz(true); V.cola = cola; V.i = 0; V.al = al; V.pide = pide; V.suena = true; al('estado'); if (ES_ANDROID) mandar(true); else decirWeb(++V.turno); }
function mandar(nueva) { const l = V.cola.slice(nueva ? V.i : V.mandado); V.mandado = V.cola.length; const base = nueva ? V.i : V.cola.length - l.length; if (nueva || l.length) orden({ o: 'hablar', nueva, titulo: V.titulo || '', autor: V.autor || '', p: l.map((p, j) => ({ i: base + j, t: p.t, l: p.l, v: vozPara(p)?.id || '', pausa: S.ajustes.actuar ? p.pausa : 160, ...ajuste(p) })) }); }
async function decirWeb(turno) {
  const s = window.speechSynthesis; while (V.suena && turno === V.turno) { if (V.i >= V.cola.length - 6 && V.pide) { const mas = await V.pide(); if (mas?.length) V.cola.push(...mas); else V.pide = null; } const p = V.cola[V.i]; if (!p) { V.suena = false; V.al('fin'); return; } V.al('pedazo', p); const a = ajuste(p);
    const bien = await new Promise((ok) => { const u = new SpeechSynthesisUtterance(p.t); u.lang = p.l; const v = vozPara(p); const nativa = v && s.getVoices().find((x) => x.voiceURI === v.id); if (nativa) { u.voice = nativa; u.lang = nativa.lang; } u.rate = a.ritmo; u.pitch = a.tono; u.onboundary = (e) => { if (e.name !== 'sentence' && turno === V.turno) V.al('palabra', { p, a: e.charIndex, z: e.charIndex + (e.charLength || (p.t.slice(e.charIndex).match(/^[\p{L}\p{N}'’-]+/u) || [''])[0].length) }); }; u.onend = () => ok(true); u.onerror = (e) => ok(e.error === 'interrupted' || e.error === 'canceled'); V.u = u; s.speak(u); });
    if (turno !== V.turno) return; if (!bien) { V.suena = false; V.al('fallo'); return; } await espera((S.ajustes.actuar ? p.pausa : 160) / S.ajustes.ritmo); if (turno !== V.turno) return; V.i++; if (revisarSueno(p)) return; }
}
/** El temporizador: por minutos o al acabar el capítulo. */
function revisarSueno(p) { const sig = V.cola[V.i]; if ((V.dormir && Date.now() > V.dormir) || (V.finCap && sig && sig.c !== p.c)) { V.dormir = 0; V.finCap = false; pausarVoz(); V.al('dormido'); return true; } return false; }
export function pausarVoz() { V.suena = false; V.turno++; if (ES_ANDROID) orden({ o: 'callar', deja: 1 }); else window.speechSynthesis?.cancel(); V.al?.('estado'); }
export function seguirVoz() { if (!V.cola.length) return; V.suena = true; V.al('estado'); if (ES_ANDROID) mandar(true); else decirWeb(++V.turno); }
export function callarVoz(interno) { const habia = V.suena || V.cola.length; V.suena = false; V.turno++; V.cola = []; V.pide = null; if (!interno) { V.dormir = 0; V.finCap = false; if (ES_ANDROID) orden({ o: 'callar' }); else window.speechSynthesis?.cancel(); if (habia) V.al?.('estado'); } else if (!ES_ANDROID) window.speechSynthesis?.cancel(); }
export function saltarVoz(n) { const f = V.cola[V.i]; if (!f) return; let i = V.i; if (n > 0) while (i < V.cola.length - 1 && V.cola[i].f === f.f) i++; else { while (i > 0 && V.cola[i - 1].f === f.f) i--; if (i === V.i || V.i - i < 1) { if (i > 0) { const g = V.cola[i - 1].f; i--; while (i > 0 && V.cola[i - 1].f === g) i--; } } } V.i = i; V.al('pedazo', V.cola[i]); if (V.suena) { if (ES_ANDROID) mandar(true); else { window.speechSynthesis.cancel(); decirWeb(++V.turno); } } }
export const cambiarVoz = () => { if (V.suena) { if (ES_ANDROID) mandar(true); else { window.speechSynthesis.cancel(); decirWeb(++V.turno); } } };
/** Lo que cuenta el servicio de Android. */
export async function eventoVoz(e) {
  if (e.que === 'voces') { V.voces = e.l; V.al?.('voces'); return; } if (e.que === 'pedazo') { const antes = V.cola[V.i]; V.i = e.i; const p = V.cola[V.i]; if (!p) return; if (antes && revisarSueno(antes)) return; V.al('pedazo', p); if (V.i > V.cola.length - 40 && V.pide && !V.pidiendo) { V.pidiendo = true; const mas = await V.pide(); V.pidiendo = false; if (mas?.length) { V.cola.push(...mas); mandar(false); } else V.pide = null; } }
  else if (e.que === 'palabra') { const p = V.cola[V.i]; if (p && e.i === V.i) V.al('palabra', { p, a: e.a, z: e.z }); } else if (e.que === 'fin') { V.suena = false; V.al?.('fin'); } else if (e.que === 'pausa') { V.suena = false; V.al?.('estado'); } else if (e.que === 'suena') { if (!V.suena && V.cola.length) { V.suena = true; V.al?.('estado'); } } else if (e.que === 'salta') saltarVoz(e.n); else if (e.que === 'fallo') { V.suena = false; V.al?.('fallo'); }
}
