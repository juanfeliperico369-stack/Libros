# Publicar
## La llave
Nunca va en el repositorio. Llega por variables: `LB_LLAVE` (ruta), `LB_CLAVE` y `LB_ALIAS`. Con ellas:
```bash
npm run -s construir && cd android && gradle assembleRelease bundleRelease lintDebug
```
Sin ellas compila igual, sin firmar.
## Antes de Play
1. Consultar la marca «Like Libros» en la SIC.
2. Un correo público y la página de privacidad (`dist/privacidad.html`) en una dirección fija.
3. Seguridad de los datos: no recoge ni comparte nada. Declarar el servicio en primer plano de tipo «reproducción multimedia»: el narrador.
4. Cuentas personales nuevas: prueba cerrada con 12 personas durante 14 días.
## La web
GitHub Pages con el contenido de `dist/`. Sale sola desde `main` cuando el autor la active: Settings, Pages, Source: GitHub Actions. Hasta entonces ese paso se salta.
