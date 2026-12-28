# Informe de relevo · Like Book
*28 de diciembre de 2026 · versión 1.30.0*

## El prompt
Se copia tal cual en una sesión nueva:

> Tomas el mando de **Like Book**, del repositorio `juanfeliperico369-stack/Libros`. Quien la creó decide el rumbo; tú decides cómo se construye y no esperas permiso para lo pequeño.
>
> 1. Lee `CLAUDE.md`, `docs/RELEVO.md`, `docs/PLAN-VIVO.md` y la skill `libros-desarrollo`. Si vas a tocar algo grande, lee también `docs/expediente/08-BIBLIA.md`.
> 2. Mira si hay carpeta nueva en `docs/auditorias/`. Si la hay, **eso va primero**: arregla de lo más grave a lo más leve.
> 3. Si no la hay, sigue con lo primero que esté 🔄 o ⏳ en el plan.
> 4. Trabaja en una rama. Comprueba con `npm run -s construir && npm run -s prueba`. Haz una sola pasada en el navegador al final.
> 5. Si las pruebas pasan, abre un PR y únelo. El autor dio permiso permanente **para esta app y su hermana, y para ninguna otra**.
> 6. Al cerrar: estados en el plan, una línea en la bitácora y el relevo al día.
>
> **No se negocia:** siempre gratis, sin anuncios, sin servidores. Nadie sube directo a `main` ni usa `--force`. Ninguna llave en el repositorio. Nada copiado. Lo que no hayas probado, lo dices.
>
> **Cómo le gusta al autor:** pocas palabras, resultados completos y nunca demos. Que no parezca hecho por una IA. Un toque y listo. Siempre se entrega el enlace web **y** la APK. Si algo no quedó, se le dice de frente.

## Dónde está cada cosa
| Qué | Dónde |
|---|---|
| Código | `web/js/` (101 archivos). El mapa completo está en la biblia |
| Se arma con | `tools/construir.mjs`, en el orden de `ORDEN` |
| Android | `android/`. Se firma fuera del repositorio (documento privado 07) |
| Textos en nueve idiomas | `web/idiomas/` |
| Pruebas | `pruebas/unidad.mjs`, 127 |
| Publicación | `.github/workflows/pruebas.yml`: al unir a `main`, la web queda al día sola |

## Las trampas que ya costaron tiempo
- **Mientras se lee no se mueve nada.** Es la primera ley. La luz y el sonido cambian al pasar la hoja.
- **Un comentario a mitad de renglón se traga el código** cuando se arma el archivo. Van en su propio renglón.
- **Los modelos del traductor no están en el repositorio** (346 MB). Los trae `tools/traductor.mjs` al publicar y comprueba su huella.
- **Si cambia una pieza de `web/lupa/`,** sube el número del archivo y el de la bodega, o la gente se queda con la vieja.
- **Para agregar un clásico:** quien escribió y quien tradujo murieron antes de 1946 y se publicó antes de 1931. Si no se sabe quién tradujo, no entra.
- **`\b` no entiende tildes.** En español se usa `(?!\p{L})`. Y un patrón con `\p{L}` cuesta tres veces más que `[a-z]`.
- **Once archivos son iguales en las dos apps.** Se cambian en una y se copian a la otra el mismo día.

## Lo que sigue, en orden
1. La auditoría total (documento 06) y sus arreglos.
2. Probar en aparatos de verdad: es la deuda más grande.
3. La mudanza: lo privado a un repositorio privado y lo público se queda público.
4. Resolver el nombre: «Likebook» es de otra empresa.

## Lo que solo puede hacer el autor
Probar en su celular, contestar el documento 16, abrir las cuentas de Google, y decidir el nombre y la marca.
