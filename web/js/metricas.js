// Las cuentas de la lectura. Funciones puras: reciben los días guardados y no tocan nada. Un día es { id, d: 20261226, l: libro, ms, n: palabras, oms: oído, h: { hora: ms } }.
import { claveDia, deClave } from './base.js';
/** Lo que cuenta una página: el tiempo quieto se corta y pasar hojas de afán no suma palabras. */
export function contarHoja(ms, palabras) { const tope = Math.max(45000, palabras * 900); const t = Math.min(ms, tope); return { ms: ms < 700 ? 0 : t, n: palabras && t > palabras * 75 ? palabras : 0 }; }
export function anotar(dia, { ms, n = 0, oido = false }, ahora) { dia.ms = (dia.ms || 0) + ms; dia.n = (dia.n || 0) + n; if (oido) dia.oms = (dia.oms || 0) + ms; const h = new Date(ahora).getHours(); dia.h = { ...dia.h, [h]: (dia.h?.[h] || 0) + ms }; return dia; }
/** Palabras por minuto de esta persona; 200 mientras no hay datos. */
export function ritmoDe(dias, libro) { const u = dias.filter((d) => (!libro || d.l === libro) && d.n > 150 && d.ms - (d.oms || 0) > 60000); if (u.length < 1) return libro ? ritmoDe(dias) : 200; const o = u.map((d) => d.n / (d.ms / 60000)).sort((a, b) => a - b); return Math.max(60, Math.min(600, Math.round(o[o.length >> 1]))); }
export function resumen(dias, desde = 0) { const l = dias.filter((d) => d.d >= desde); const s = { ms: 0, n: 0, oms: 0, dias: new Set(), libros: {}, horas: Array(24).fill(0), por: {} }; for (const d of l) { s.ms += d.ms; s.n += d.n; s.oms += d.oms || 0; if (d.ms > 30000) s.dias.add(d.d); s.libros[d.l] = (s.libros[d.l] || 0) + d.ms; s.por[d.d] = (s.por[d.d] || 0) + d.ms; for (const [h, v] of Object.entries(d.h || {})) s.horas[h] += v; } return { ...s, dias: s.dias.size }; }
/** Los días de las últimas semanas, de lunes a domingo, para el calendario. */
export function semanas(por, n, ahora) { const hoy = new Date(ahora); const fin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + ((7 - hoy.getDay()) % 7)); const r = []; for (let i = n * 7 - 1; i >= 0; i--) { const d = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() - i); const k = claveDia(d); r.push({ k, ms: por[k] || 0, futuro: d > hoy }); } return r; }
/** La hora en que más se lee: madrugada, mañana, tarde o noche. */
export function franja(horas) { const s = [0, 0, 0, 0]; horas.forEach((v, h) => { s[Math.floor(h / 6)] += v; }); const m = Math.max(...s); return m ? ['de madrugada', 'en la mañana', 'en la tarde', 'en la noche'][s.indexOf(m)] : ''; }
export const haceDias = (k, ahora) => Math.round((new Date(new Date(ahora).setHours(0, 0, 0, 0)) - deClave(k)) / 864e5);
