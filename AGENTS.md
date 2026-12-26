# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Like Libros
Lee en este orden:
1. `docs/RELEVO.md`: el prompt de relevo, las reglas del autor, el estado y lo que no se ha probado;
2. `docs/PLAN-VIVO.md`: cada pedido con su estado y las fases;
3. la skill `libros-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`): el mapa del código y sus reglas.

- **Comprobar (2 segundos):** `npm run -s construir && npm run -s prueba`. Las pruebas largas, solo cuando el autor las pida.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`. Nunca llaves de firma en el repositorio, ni libros con derechos.
- **Al terminar:** estados en el plan, una línea en `docs/BITACORA.md` y el relevo al día.
