// El modo fácil: una sola pantalla con lo necesario y botones enormes. Es el mismo gesto que en Like Music.
import { esc } from './base.js';
import { S } from './estado.js';
import { ICO } from './iconos.js';
import { hayVoz } from './voz.js';
import { elDeAhora } from './vistas.js';

const tecla = (ico, t, a, clase = '', d = {}) => (a[0] === '#' ? `<a class="tecla ${clase}" href="${a}">${ICO[ico]}<span>${t}</span></a>` : `<button type="button" class="tecla ${clase}" data-a="${a}"${Object.entries(d).map(([k, v]) => ` data-${k}="${v}"`).join('')}>${ICO[ico]}<span>${t}</span></button>`);
export function vFacilL() {
  const l = elDeAhora(); return `<div class="facil"><header class="cab"><h1>${l ? esc(l.ti) : 'Vamos a leer'}</h1>${tecla('cerrar', 'Salir', 'facil-salir', 'chica')}</header>
  ${l ? tecla('libro', 'Seguir leyendo', `#/leer/${l.id}`, 'principal') : tecla('libro', 'Escoger un libro', '#/biblioteca', 'principal')}
  <div class="teclas-f">${l && hayVoz() ? tecla('oir', 'Que me lo lean', `#/leer/${l.id}/oir`) : ''}${l ? tecla('sigue', 'Que pase sola', `#/leer/${l.id}/sola`) : ''}${l ? tecla('estante', 'Otro libro', '#/biblioteca') : ''}${S.libros.length ? tecla('lista', 'Mis libros', '#/estante') : ''}</div>
  <p class="muestra-f" style="font-size:${S.ajustes.cuerpo}px">Así de grande sale la letra.</p>
  <div class="teclas-f">${tecla('mas', 'Más grande', 'paso', '', { k: 'cuerpo', v: 2 })}${tecla('menos', 'Más pequeña', 'paso', '', { k: 'cuerpo', v: -2 })}</div>
  <label class="fila"><span><b>Empezar siempre aquí</b></span><input type="checkbox" role="switch" data-aj="facil"${S.ajustes.facil ? ' checked' : ''}></label></div>`;
}
