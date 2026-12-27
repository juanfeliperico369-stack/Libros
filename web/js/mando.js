// El control remoto. Con cuatro flechas y OK se llega a todo: la flecha va a lo más cercano que se vea en esa dirección.
import { $, $$, sinMover } from './base.js';
const TOCABLE = 'a[href],button,input:not([hidden]),select,textarea,[tabindex="0"]';
const RUMBO = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
/** De varias cajas, la que sigue desde «de» hacia un rumbo: pesa más lo que está enfrente que lo que está de lado. Pura. */
export function masCerca(de, cajas, [dx, dy]) {
  let mejor = -1; let nota = Infinity; cajas.forEach((c, i) => {
    const lejos = dx > 0 ? c.left - de.right : dx < 0 ? de.left - c.right : dy > 0 ? c.top - de.bottom : de.top - c.bottom; const centro = dx ? ((c.left + c.right - de.left - de.right) / 2) * dx : ((c.top + c.bottom - de.top - de.bottom) / 2) * dy; if (centro < 2 || lejos < -Math.min(dx ? c.right - c.left : c.bottom - c.top, dx ? de.right - de.left : de.bottom - de.top) / 2) return;
    const lado = dx ? Math.max(0, c.top - de.bottom, de.top - c.bottom) : Math.max(0, c.left - de.right, de.left - c.right); const corrido = dx ? Math.abs(c.top + c.bottom - de.top - de.bottom) / 2 : Math.abs(c.left - de.left); const n = Math.max(0, lejos) + lado * (dx ? 4 : 2) + (lado > 0 ? (dx ? 160 : 40) : 0) + corrido * 0.12; if (n < nota) { nota = n; mejor = i; }
  }); return mejor;
}
const ambito = () => (!$('#panel').hidden ? $('.panel-c') : $('#pistas') || $('#lector') || document.body);
const seVe = (n) => { const r = n.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || n.disabled || n.tabIndex < 0 || n.classList.contains('salto') || getComputedStyle(n).visibility === 'hidden') return false; if (!n.classList.contains('llama')) return true; const e = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return e === n; };
export const alcanzables = () => $$(TOCABLE, ambito()).filter(seVe);
export function enfocar(n) { if (!n) return false; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: sinMover() ? 'auto' : 'smooth' }); return true; }
/** Al entrar a una pantalla, el foco cae en lo primero que la persona querría tocar. */
export const enfocarPrimero = () => enfocar($('.fuerte-b:not(#aj-voz *)', $('#vista')) || $$(TOCABLE, $('#vista')).find(seVe) || $('#nav [aria-current]'));
let ultimo = null;
/** Mueve el foco. Devuelve si atendió la tecla. */
export function mover(tecla) {
  const d = RUMBO[tecla]; if (!d) return false; const a = document.activeElement; const l = alcanzables();
  if (a?.type === 'range' && d[0]) { const t = (a.max - a.min) / 20; a.value = +a.value + d[0] * t; a.dispatchEvent(new Event('input', { bubbles: true })); a.dispatchEvent(new Event('change', { bubbles: true })); return true; }
  if (!a || a === document.body || !l.includes(a)) return enfocar(l.find((n) => n.closest('main,.panel-d,.l-fila,#pistas')) || l[0]);
  const enNav = !!a.closest('#nav'); if (enNav && d[0] > 0 && ultimo?.isConnected && seVe(ultimo)) return enfocar(ultimo);
  const otros = l.filter((n) => n !== a && !(enNav && d[1] && !n.closest('#nav')) && !(!enNav && d[1] && n.closest('#nav'))); const i = masCerca(a.getBoundingClientRect(), otros.map((n) => n.getBoundingClientRect()), d);
  if (i >= 0) { if (!enNav && otros[i].closest('#nav')) ultimo = a; return enfocar(enNav || !otros[i].closest('#nav') ? otros[i] : $('#nav [aria-current]') || otros[i]); }
  if (d[1]) ($('.panel-d', ambito()) || document.scrollingElement).scrollBy({ top: d[1] * innerHeight * 0.55, behavior: sinMover() ? 'auto' : 'smooth' }); return true;
}
