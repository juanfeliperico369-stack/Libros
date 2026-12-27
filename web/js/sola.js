// La hoja que pasa sola: para quien no puede o no quiere tocar la pantalla. Va al ritmo con que esa persona lee y espera si algo se abre encima.
import { $, sinMover } from './base.js';
import { S } from './estado.js';
import { ritmoDe } from './metricas.js';
import { enFrase } from './acceso.js';
import { L, capitulo, pasar } from './lector.js';

export const PS = { va: false, reloj: 0, cuadro: 0, y: 0, t: 0, dedo: false };
/** Cuánto se queda una hoja: sus palabras al ritmo de la persona, y nunca tan poco que no alcance a mirarla. Pura. */
export const quedaHoja = (palabras, porMinuto, vez = 1, frase = false) => Math.round(Math.max(frase ? 1400 : 3500, (palabras / Math.max(40, porMinuto * vez)) * 60000 + (frase ? 500 : 1200)));
const ritmo = () => ritmoDe(S.dias, L.l.id); const cuentaP = (a, z) => { let n = 0; for (let i = Math.max(0, a); i < Math.min(z, L.f.length); i++) n += L.f[i].n; return n; };
/** Las palabras que tiene por delante quien lee: una frase, la hoja entera o lo que mueve la guía. */
function aLaVista() {
  if (enFrase()) return cuentaP(L.i, L.i + 1); const h = $('#hoja'); const todo = S.ajustes.modo === 'corrido' ? capitulo().n * Math.min(1, h.clientHeight / (h.scrollHeight || 1)) : cuentaP(L.i, L.z);
  return S.ajustes.guia ? (todo * S.ajustes.cuerpo * S.ajustes.renglon * 2) / Math.max(1, h.clientHeight) : todo;
}
const ocupado = () => document.hidden || PS.dedo || !$('#panel').hidden || !!$('#pistas') || (!!$('#l-sel') && !$('#l-sel').hidden);
const corre = () => S.ajustes.modo === 'corrido' && !S.ajustes.guia && !sinMover();
/** De corrido el texto sube despacio y parejo; al llegar abajo espera un momento y sigue con el otro capítulo. */
function subir(t) {
  if (!PS.va || !L.l) return; const h = $('#hoja'); const dt = Math.min(100, t - PS.t); PS.t = t; if (!corre()) return armar(); if (ocupado()) { PS.y = h.scrollTop; PS.cuadro = requestAnimationFrame(subir); return; }
  if (Math.abs(h.scrollTop - PS.y) > 3) PS.y = h.scrollTop; PS.y += (dt * h.scrollHeight * ritmo() * S.ajustes.sola) / (60000 * Math.max(60, capitulo().n)); h.scrollTop = PS.y;
  if (h.scrollTop + h.clientHeight >= h.scrollHeight - 2) { PS.reloj = setTimeout(async () => { if (!PS.va) return; if (ocupado()) return armar(); await pasar(1); armar(); }, 2500); return; } PS.cuadro = requestAnimationFrame(subir);
}
/** Vuelve a contar desde ahora. Se llama al pasar una hoja, sola o con la mano. */
export function armar() {
  clearTimeout(PS.reloj); cancelAnimationFrame(PS.cuadro); if (!PS.va || !L.l) return; if (corre()) { PS.y = $('#hoja').scrollTop; PS.t = performance.now(); PS.cuadro = requestAnimationFrame(subir); return; }
  const da = () => { if (!PS.va || !L.l) return; if (ocupado()) { PS.reloj = setTimeout(da, 700); return; } pasar(1); }; PS.reloj = setTimeout(da, quedaHoja(aLaVista(), ritmo(), S.ajustes.sola, enFrase()));
}
export function ponerSola(si) { PS.va = si; if (si) armar(); else { clearTimeout(PS.reloj); cancelAnimationFrame(PS.cuadro); } }
