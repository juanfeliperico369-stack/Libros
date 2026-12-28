# Las normas del escritorio
46 normas en `web/js/normas.js`. Cada universidad y cada editorial ajusta la suya: la app lo dice y deja cambiarlas.

| Grupo | Cuáles |
|---|---|
| De hoy | APA 7, ICONTEC, MLA 9, Chicago 18 (dos), Harvard, ABNT, ISO 690, IEEE, Vancouver, AMA, ACS, ASA, CSE, MHRA, OSCOLA, Bluebook, GB/T 7714, GOST |
| De oficio | original para editorial, guion de cine, carta comercial, escrito legal, página de periódico |
| Para que lo lea todo el mundo | lectura fácil, dislexia, letra grande, lenguaje técnico claro, memo de seis páginas |
| Inventadas aquí | semáforo, cuaderno de laboratorio, para leer en voz alta, voces de adentro |
| Poco conocidas | canon secreto, fichas de Luhmann, Cornell, párrafos numerados, RFC, tratado con § |
| Descontinuadas | APA 6, ICONTEC sexta, MLA 7, Chicago 17, DIN 1505-2, SIST 02, original a máquina |

## De dónde sale cada dato (consultado el 28-dic-2026)
- ICONTEC NTC 1486: [UIS](https://biblioteca.uis.edu.co/wp-content/uploads/2025/05/ICONTEC_Presentacion.pdf) y [Bogotá](https://bogota.gov.co/que-hacer/educacion/nueva-norma-icontec-de-trabajos-escritos-ntc-1486-documentacion-pre)
- APA 7: [Purdue](https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/apa_headings_and_seriation.html) · ABNT: [UFRGS](https://www.ufrgs.br/bibeco/apresentacao-grafica/) · IEEE: [Utah](https://my.ece.utah.edu/~ece1270/_IEEE_PaperFormat.pdf)
- Chicago 18: [novedades](https://www.chicagomanualofstyle.org/help-tools/what-s-new.html) · GB/T 7714-2025, vigente desde el 1-jul-2026: [ficha](https://www.chinesestandard.net/Related.aspx/GBT7714-2015)
- DIN 1505-2, reemplazada en 2013: [DIN](https://www.dinmedia.de/de/norm/din-1505-2/1081718) · SIST 02: [JST](https://jipsti.jst.go.jp/sist/pdf/SIST02.pdf)
- Canon de página: [Wikipedia](https://en.wikipedia.org/wiki/Canons_of_page_construction) · Shunn: [su autor](https://shunn.net/format/short_stories) · dislexia: [Dyslexia Scotland](https://dyslexiascotland.org.uk/dyslexia-friendly-typed-formats) · STE100: [Wikipedia](https://en.wikipedia.org/wiki/Simplified_Technical_English) · UNE 153101: [ficha](https://www.en-standard.eu/une-153101-2018-ex-easy-to-read-guidelines-and-recommendations-for-the-elaboration-of-documents/)

## Las reglas
Una regla es una señal con un significado: `{ k: entre|linea|palabra|color|resalte|marca, v, z, n, m, c, b, i, u, q: queda|limpia|fuera }`. Se hallan con `hallaRe`, se cumplen con `aplicaRe` al sacar, y la lista puede salir al comienzo («Convenciones»).
