// Utilidades compartidas. Sin dependencias.
/** La página pública: a donde se invita. */
export const WEB = 'https://juanfeliperico369-stack.github.io/Libros/';
/** La lengua en que se ve la app: al armar cada idioma, «es-CO» se cambia por el suyo. MIA: a la que traduce la máquina (el indonesio no tiene modelo). */
export const LOCAL = 'es-CO'; export const UI = LOCAL.slice(0, 2); export const MIA = UI === 'id' ? 'en' : UI;
/** Lo que viene de una tabla y no del código: de qué va cada libro, por ejemplo. En español queda igual. */
export const nombreU = (x) => (typeof __NOMBRES__ === 'undefined' ? x : __NOMBRES__[x] || x); // eslint-disable-line no-undef
export const ES_ANDROID = typeof window !== 'undefined' && !!window.LBAndroid;
/** Una TV: Android TV y Google TV lo dicen; en un navegador se nota por su nombre, o se fuerza con ?tv. */
export const ES_TV = typeof window !== 'undefined' && (window.LB_TV === true || /[?&]tv\b/.test(window.location?.search || '') || /SMART-TV|SmartTV|Web0S|webOS\.TV|Tizen.*TV|GoogleTV|Android TV|HbbTV|BRAVIA|\bAFT[A-Z]/i.test(window.navigator?.userAgent || ''));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Todo texto que venga de un libro o de la persona pasa por aquí antes de llegar a la pantalla. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
export const num = (n) => Math.round(n || 0).toLocaleString(LOCAL);
export const plural = (n, uno, varios) => `${num(n)} ${Math.round(n) === 1 ? uno : varios}`;
export const duracion = (ms) => { const m = Math.round((ms || 0) / 60000); if (m < 1) return 'menos de un minuto'; if (m < 60) return `${m}\u00a0min`; const h = Math.floor(m / 60); return m % 60 && h < 100 ? `${num(h)}\u00a0h ${m % 60}\u00a0min` : `${num(h)}\u00a0h`; };
export const claveDia = (t) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const deClave = (k) => new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100);
export const fechaLarga = (t) => new Date(t).toLocaleDateString(LOCAL, { day: 'numeric', month: 'long', year: 'numeric' });
export const huella = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** Azar con semilla: el mismo libro da siempre el mismo dibujo. */
export const azarDe = (s) => { let a = huella(String(s)) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));
/** Sin tildes ni mayúsculas, para buscar. Conserva el largo: sirve para saber en qué letra está lo hallado. */
export const llano = (s) => { let r = ''; for (const c of String(s ?? '')) { const x = c.normalize('NFD')[0].toLowerCase(); r += x.length === c.length ? x : c; } return r; };
export const palabras = (s) => (String(s ?? '').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
export const sinMover = () => document.documentElement.classList.contains('quieto');
