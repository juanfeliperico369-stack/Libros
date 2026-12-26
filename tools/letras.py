#!/usr/bin/env python3
"""Recorta las letras a lo que se usa y las deja dentro del CSS. Solo hace falta si se cambia una letra:
  pip install fonttools brotli && python3 tools/letras.py
Las originales y su licencia (SIL OFL 1.1) están en tools/letras/. Al recortarlas llevan otro nombre: «LB …»."""
import base64, io, pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
R = pathlib.Path(__file__).resolve().parent.parent; F = R / 'tools/letras'
SIGNOS = ''.join(map(chr, [*range(32, 127), *range(160, 384)])) + 'ȘșȚț‐‑–—―‘’‚“”„†‡•…‰‹›€™←→−×¼½¾ﬁﬂ'
L = [('alegreya', 'LB Libro', '400 900', 'normal'), ('alegreya-italica', 'LB Libro', '400 900', 'italic'), ('alegreya-sans-media', 'LB Voz', '500', 'normal'), ('alegreya-sans-negra', 'LB Voz', '800', 'normal'), ('atkinson', 'LB Clara', '400', 'normal'), ('atkinson-negra', 'LB Clara', '700', 'normal')]
css = '/* Hecho por tools/letras.py. Copyright 2011 The Alegreya Project Authors; 2013 The Alegreya Sans Project Authors; 2020 Braille Institute of America (Atkinson Hyperlegible).\nLicensed under the SIL Open Font License, Version 1.1: https://openfontlicense.org. Recortadas y con otro nombre. Créditos: docs/LETRAS.md. */\n'
for arch, nombre, peso, estilo in L:
    f = TTFont(F / f'{arch}.ttf'); o = subset.Options(); o.layout_features = ['kern', 'liga', 'onum', 'pnum', 'lnum', 'mark', 'ccmp', 'locl', 'calt']; o.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]; o.hinting = False; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=SIGNOS); s.subset(f)
    for n in f['name'].names:
        if n.nameID in (1, 3, 4, 16): n.string = nombre
        if n.nameID == 6: n.string = nombre.replace(' ', '')
    f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); d = b.getvalue(); print(arch, len(d))
    css += f'@font-face{{font-family:"{nombre}";font-weight:{peso};font-style:{estilo};font-display:block;src:url(data:font/woff2;base64,{base64.b64encode(d).decode()}) format("woff2")}}\n'
(R / 'web/letras.css').write_text(css)
