// Dictar: se habla y la hoja escribe. En el navegador, con su reconocedor de voz; en Android, con el del celular. Aquí no se guarda ningún audio.
import { $, ES_ANDROID, UI } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { boton } from './vistas.js';
import { callarVoz } from './voz.js';
import { ordenD, puntuaD, regionD, uneD } from './signos.js';
import { HW, MANDOS, alMesaW, campoW, dibu, entraW, meteW, papelW, volverW } from './hoja.js';

let KDI = {}; const D = { si: false, rec: null, lg: '', desde: 0, dijo: 0, nota: '' }; const NIDO = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition; const PAUSA_D = 120000;
/** ¿Este equipo puede dictar? */
export const hayDictado = () => ES_ANDROID || !!NIDO;
const ordenDi = (o) => window.LBAndroid.orden(JSON.stringify({ o: 'dictar', ...o }));
function barraD(parcial = '') { let b = $('#dicta'); if (!D.si) { b?.remove(); return; } if (!b) { const e = $('#escritorio') || $('#nota-s'); if (!e) { pararDictado(); return; } e.insertAdjacentHTML('beforeend', `<div id="dicta" role="region" aria-label="Dictado"><i aria-hidden="true"></i><p id="oye-d" aria-live="off"></p>${boton('dic-listo', 'Listo', { clase: 'fuerte-b' })}</div>`); b = $('#dicta'); } $('#oye-d').textContent = parcial || D.nota || 'Te escucho. Di «punto», «coma» o «nuevo párrafo».'; }
/** En una caja de texto corriente: entra donde está el cursor, o se quita lo último si se dijo «borra eso». */
function enCaja(x) { const n = D.en; if (!x) { n.value = D.antes ?? n.value; } else { D.antes = n.value; const [a, z] = [n.selectionStart, n.selectionEnd]; const y = uneD(n.value.slice(0, a), puntuaD(x, D.lg), n.value.slice(z)); n.setRangeText(y, a, z, 'end'); } n.dispatchEvent(new Event('input', { bubbles: true })); }
/** Lo que ya quedó dicho entra donde está el cursor. */
function escribeD(t) {
  if (D.en ? !D.en.isConnected : !papelW()) { pararDictado(); return; } const x = t.trim(); if (!x) return; D.dijo = Date.now(); D.nota = ''; const o = ordenD(x, D.lg); if (o === 'para') { pararDictado(); return; } if (D.en) { enCaja(o === 'borra' ? '' : x); return; } if (o === 'borra') { volverW(); return; }
  alMesaW(); puntuaD(x, D.lg).split('\n').forEach((y, i) => { if (i) entraW(); const { w, i: en } = HW.s.a; const c = campoW(w); const z = uneD(c.x.slice(0, en), y.trim(), c.x.slice(en)); if (z) meteW(z); });
}
const QUIETO_D = 'Dejé de escuchar, para cuidar la batería.'; const FALLO_D = { permiso: 'Falta el permiso del micrófono. Dalo en los ajustes y vuelve a tocar Dictar.', red: 'El dictado de este equipo necesita internet, y ahora no hay.', lengua: 'Este equipo no sabe dictar en esa lengua.', nada: 'No pude usar el micrófono.' };
function falloD(k) { pararDictado(); KDI.avisar(FALLO_D[k] || FALLO_D.nada); }
/** Lo que cuenta Android mientras oye. */
export function eventoD(e) { if (!D.si) return; if (e.que === 'parcial') { D.dijo = Date.now(); barraD(e.t); } else if (e.que === 'texto') { escribeD(e.t); barraD(); } else if (e.que === 'quieto') { D.si = false; barraD(); KDI.avisar(QUIETO_D); } else if (e.que === 'fallo') falloD(e.t); }
async function oyeWeb() {
  const r = new NIDO(); D.rec = r; r.lang = regionD(D.lg, navigator.languages); r.continuous = true; r.interimResults = true; try { if (NIDO.available && 'processLocally' in r && await NIDO.available({ langs: [r.lang], processLocally: true }) === 'available') r.processLocally = true; } catch { /* sin reconocedor en el equipo: sigue con el del navegador */ } if (!D.si || D.rec !== r) return;
  r.onresult = (e) => { let va = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const y = e.results[i]; if (y.isFinal) escribeD(y[0].transcript); else va += y[0].transcript; } D.dijo = Date.now(); if (D.si) barraD(va); };
  r.onerror = (e) => { if (['no-speech', 'aborted'].includes(e.error)) return; falloD({ 'not-allowed': 'permiso', 'service-not-allowed': 'permiso', network: 'red', 'language-not-supported': 'lengua' }[e.error] || 'nada'); };
  r.onend = () => { if (!D.si || D.rec !== r) return; if (Date.now() - D.dijo > PAUSA_D) { pararDictado(); KDI.avisar(QUIETO_D); return; } const corto = Date.now() - D.desde < 400; D.desde = Date.now(); setTimeout(() => { if (D.si && D.rec === r) try { r.start(); } catch { falloD('nada'); } }, corto ? 700 : 60); };
  D.desde = Date.now(); try { r.start(); } catch { falloD('nada'); }
}
function empezarD() { callarVoz(); if (!D.en) alMesaW(); D.si = true; D.lg = D.en ? UI : HW.o.lg || 'es'; D.dijo = Date.now(); D.nota = ''; barraD(); if (ES_ANDROID) ordenDi({ si: true, l: regionD(D.lg, navigator.languages) }); else oyeWeb(); }
export function pararDictado() { if (!D.si) return; D.si = false; const r = D.rec; D.rec = null; if (ES_ANDROID) ordenDi({ si: false }); else try { r?.stop(); } catch { /* ya estaba quieto */ } barraD(); }
/** Dictar en una caja de texto, sin la hoja. */
export function dictarEn(n) { D.en = n; dictar(); }
/** La primera vez dice a dónde va la voz. Después, un toque empieza y otro termina. */
function dictar() {
  if (D.si) { pararDictado(); return; } if (!hayDictado()) { KDI.avisar('Este navegador no sabe dictar. Prueba con Chrome, Edge o Safari, o con el micrófono de tu teclado.'); return; } if (S.ajustes.dicta) { empezarD(); return; }
  KDI.abrirHoja('Hablar y que se escriba', `<p>Habla como hablas. Di «punto», «coma», «nuevo párrafo» o «borra eso».</p><p class="nota">${ES_ANDROID ? 'Quien convierte tu voz en texto es el celular.' : 'Quien convierte tu voz en texto es tu navegador.'} Algunos lo hacen en el equipo y otros envían el audio a su fabricante. Aquí no se guarda ni se envía.</p><p class="acciones">${boton('dic-ya', 'Empezar', { clase: 'fuerte-b' })}</p>`);
}
Object.assign(MANDOS, { dictar: { n: 'Dictar', c: dibu('M12 3.500a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6 11.500a6 6 0 0 0 12 0M12 17.500v3M9 20.500h6'), pal: 'hablar micrófono voz transcribir audio', si: () => D.si, f: () => dictarEn(null) } });
export const HACE_DI = { 'dic-listo': pararDictado, 'dic-ya': () => { S.ajustes.dicta = 1; guardarAjustes(); KDI.cerrarHoja(); setTimeout(empezarD, 80); } };
/** Conecta el dictado con la app. Se detiene al salir de la hoja o de la app. */
export function iniciarDictado(k) { KDI = k; addEventListener('hashchange', pararDictado); document.addEventListener('visibilitychange', () => { if (document.hidden) pararDictado(); }); addEventListener('keydown', (e) => { if (e.key === 'Escape' && D.si) pararDictado(); }); }
