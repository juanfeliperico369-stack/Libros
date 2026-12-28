# El diccionario, sin internet: el español completo, cada palabra con su igual en otras lenguas, y palabras de más de cien lenguas explicadas en español. Un solo archivo: se arma con el Wikcionario (CC BY-SA 4.0), en la versión legible de kaikki.org, y queda en bloques que se abren de a uno.
# Uso: python3 -I tools/diccionario.py es-extract.jsonl.gz web/diccionario
# Cada bloque lleva las palabras de un tramo del alfabeto. Una línea por palabra: palabra, clases y sentidos, origen, sinónimos, contrarios y dichos. Las formas (cantábamos) salen de reglas; solo las que no las siguen van escritas.
import gzip, json, re, struct, sys, unicodedata
CLASES = {'noun': 's', 'verb': 'v', 'adj': 'a', 'adv': 'd', 'intj': 'i', 'pron': 'p', 'prep': 'r', 'conj': 'c', 'article': 't', 'num': 'n', 'phrase': 'l', 'proverb': 'l', 'suffix': 'f', 'prefix': 'f', 'contraction': 'k', 'participle': 'a', 'abbrev': 'b'}
PAIS = {'Chile': 'CL', 'Argentina': 'AR', 'Mexico': 'MX', 'Mexico-City': 'MX', 'Yucatán': 'MX', 'Venezuela': 'VE', 'Spain': 'ES', 'Andalusia': 'ES', 'Aragon': 'ES', 'Salamanca': 'ES', 'Asturias': 'ES', 'León': 'ES', 'Murcia': 'ES', 'Cantabria': 'ES', 'Navarra': 'ES', 'Extremadura': 'ES', 'Castile': 'ES', 'Galicia': 'ES', 'Canaries': 'ES', 'Colombia': 'CO', 'Uruguay': 'UY', 'Peru': 'PE', 'Honduras': 'HN', 'Bolivia': 'BO', 'Cuba': 'CU', 'El-Salvador': 'SV', 'Ecuador': 'EC', 'Nicaragua': 'NI', 'Puerto-Rico': 'PR', 'Costa-Rica': 'CR', 'Guatemala': 'GT', 'Paraguay': 'PY', 'Dominican-Republic': 'DO', 'Panama': 'PA', 'Philippines': 'PH', 'Equatorial-Guinea': 'GQ', 'US': 'US', 'Chiloé': 'CL', 'Southern-Chile': 'CL', 'Río-de-la-Plata': 'AR UY', 'Lunfardo': 'AR UY'}
USO = {'colloquial': 'c', 'slang': 'c', 'outdated': 'v', 'obsolete': 'v', 'rare': 'r', 'derogatory': 'f', 'vulgar': 'f', 'literary': 'l', 'figurative': 'g', 'jocular': 'j', 'academic': 'a', 'formal': 'a', 'neologism': 'n'}
llano = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
limpio = lambda s: re.sub(r'\s+', ' ', re.sub(r'\[\d+\]|\[cita requerida\]', '', s)).replace('|', '/').replace('~', '-').strip()
MALA = re.compile(r'^(Grafía|Forma|Variante|Escritura)[^.]{0,40}(obsoleta|anticuada|incorrecta|desusada|errónea)|^(Barbarismo|Vulgarismo)', re.I); W = {}; F = {}
def tipo(g, base):
    t = re.sub(r'\s*\([^)]*\)', '', g).rstrip('.'); t = re.sub(r'\s+(de|del verbo)\s+' + re.escape(base) + r'(se)?\b.*$', '', t); return t if len(t) < 90 and base not in t.split() else ''
# Las demás lenguas: X[(palabra, lengua)] = sentidos en español. Fuera quedan las inventadas para la ficción, las de los códigos y las etapas viejas que ya tienen su lengua de hoy.
FUERA = {'es', 'mul', 'tlh', 'fro', 'frm', 'osp', 'enm', 'ang', 'gmh', 'goh', 'dum', 'odt', 'pro', 'roa-opt', 'unknown', 'mxi'}; UNE = {'cmn': 'zh', 'nb': 'no', 'nn': 'no', 'pt-br': 'pt', 'grn': 'gn', 'ain': 'ain'}
X = {}; NOM = {}; TR = {}
def otra(d):
    c = UNE.get(d['lang_code'], d['lang_code']); w = d['word'].strip()
    if c in FUERA or len(w) > 40 or '|' in w or not CLASES.get(d.get('pos')): return
    for s in d.get('senses', []):
        g = limpio(' '.join(s.get('glosses', [])[-1:])).rstrip('.')
        if not g or s.get('form_of') or len(g) > 220 or g.lower() == w.lower() or 'no-gloss' in s.get('tags', []) or re.match(r'^(Forma|Grafía|Plural|Femenino|Participio|Gerundio|(Primera|Segunda|Tercera) persona)', g): continue
        l = X.setdefault((w, c), [])
        if g not in l and len(l) < 5: l.append(g); NOM.setdefault(c, d.get('lang', c))
for linea in gzip.open(sys.argv[1], 'rt', encoding='utf-8'):
    d = json.loads(linea)
    if not d.get('lang_code') or not d.get('word'): continue
    if d['lang_code'] != 'es': otra(d); continue
    w = d['word'].strip(); p = CLASES.get(d.get('pos')); 
    for t in d.get('translations', []):
        c = UNE.get(t.get('lang_code', ''), t.get('lang_code', '')); y = limpio(t.get('word', '')).replace(',', '').replace(';', '').replace(':', '')
        if y and c and c not in FUERA and len(y) < 40:
            NOM.setdefault(c, t.get('lang', c)); l = TR.setdefault(w, {}).setdefault(c, [])
            if y not in l and len(l) < 4: l.append(y)
    if not p or len(w) > 48 or '|' in w or not re.match(r'[\w-]', w): continue
    propios = []
    for s in d.get('senses', []):
        g = limpio(' '.join(s.get('glosses', [])[-1:])); tg = s.get('tags', [])
        if not g or 'no-gloss' in tg: continue
        if s.get('form_of'):
            b = s['form_of'][0]['word'].strip()
            if b and b != w and w.isalpha() and b.isalpha() and tipo(g, b): F.setdefault(b, {}).setdefault(tipo(g, b), []).append(w)
            continue
        m = re.match(r'^(Gerundio|Participio)( irregular)? de (\w+)\.?$', g)
        if m and w.isalpha():
            F.setdefault(m[3], {}).setdefault(m[1], []).append(w); continue
        pais = sorted({x for t in tg if t in PAIS for x in PAIS[t].split()}); uso = ''.join(sorted({USO[t] for t in tg if t in USO}))
        ej = next((limpio(e['text']) for e in s.get('examples', []) if 12 < len(e.get('text', '')) < 120), '') if sum(1 for x in propios if x[3]) < 3 else ''
        propios.append([g[:300], ' '.join(pais), uso, ej, s.get('sense_index', '')])
    if not propios: continue
    e = W.setdefault(w, {'c': [], 'or': '', 'si': [], 'an': [], 'di': []})
    ge = ''.join(k for t, k in (('masculine', 'm'), ('feminine', 'f')) if t in d.get('tags', [])) if p == 's' else ''
    if p == 's' and not ge: t = d.get('pos_title', '').lower(); ge = ('m' if 'masc' in t else '') + ('f' if 'feme' in t else '')
    e['c'].append((p + ge, propios[:9]))
    o = limpio(' '.join(d.get('etymology_texts', [])[:1])); e['or'] = e['or'] or ('' if re.match(r'^(Si puedes|Incorpora)', o) else o[:190])
    for k, c in (('si', 'synonyms'), ('an', 'antonyms')):
        for x in d.get(c, []):
            y = limpio(x['word']).replace(',', '')
            if y and y != w and len(y) < 30 and y not in e[k] and len(e[k]) < 14: e[k].append(y)
    for x in d.get('idioms', [])[:8]:
        if x.get('sense') and len(x['word']) < 50: e['di'].append(limpio(x['word']) + '=' + limpio(x['sense'])[:120])
L = []
for w, e in W.items(): L.append((llano(w), w, '|'.join([w, '¦'.join(c + '¨' + '¨'.join('~'.join(s[:4]).rstrip('~') for s in ss) for c, ss in e['c']), e['or'], ','.join(e['si']), ','.join(e['an']), '¨'.join(e['di'][:4])]).rstrip('|')))
# Las formas: lo que casi todas las de su clase hacen igual es regla; lo demás se guarda de memoria.
LARGAS = ('guar', 'guir', 'quir', 'car', 'gar', 'zar', 'cer', 'cir', 'ger', 'gir', 'eer', 'uir', 'uar', 'iar'); verbal = lambda b, f: b[-2:] in ('ar', 'er', 'ir', 'ír') and any('persona' in t or 'erundio' in t or 'articipio' in t for t in f)
def clase(b, f):
    if verbal(b, f): return 'v' + next((x for x in LARGAS if b.endswith(x)), b[-2:])
    return 'n' + b[-2:]
C = {}
for b, f in F.items(): C.setdefault(clase(b, f), []).append(b)
REGLAS = {}
for c, bs in C.items():
    if len(bs) < 25: continue
    q = {}; tot = {}
    for b in bs:
        r = b[:len(b) - len(c) + 1]
        for t, ws in F[b].items():
            tot[t] = tot.get(t, 0) + 1
            for w in set(ws):
                if w.startswith(r): q[(t, w[len(r):])] = q.get((t, w[len(r):]), 0) + 1
    x = [(t, s) for (t, s), n in q.items() if n > tot[t] * 0.55 and tot[t] > len(bs) * 0.25]
    if x: REGLAS[c] = x
TL = sorted({t for r in REGLAS.values() for t, _ in r}); NT = {t: i for i, t in enumerate(TL)}; IRR = set(); FI = []
def codigo(w, b):
    i = 0
    while i < min(len(w), len(b)) and w[i] == b[i]: i += 1
    return f'{len(b) - i or ""}{w[i:]}'
for b, f in F.items():
    c = clase(b, f); r = b[:len(b) - len(c) + 1]; esp = {}
    for t, s in REGLAS.get(c, []): esp.setdefault(t, set()).add(r + s)
    malo = any(t in f and not (set(f[t]) & e) for t, e in esp.items()); sobra = {}
    if malo: IRR.add(b)
    for t, ws in f.items():
        for w in ws:
            if malo or w not in esp.get(t, ()):
                if t not in NT: NT[t] = len(TL); TL.append(t)
                sobra.setdefault(w, set()).add(NT[t])
    if sobra: FI.append(b + ' ' + ' '.join(codigo(w, b) + ':' + '.'.join(map(str, sorted(ts))) for w, ts in sobra.items()))
print(len(REGLAS), 'clases', len(IRR), 'irregulares', sum(x.count(':') for x in FI), 'formas de memoria')
CU = {}
for (w, c), l in X.items(): CU[c] = CU.get(c, 0) + 1
for t in TR.values():
    for c in t: CU[c] = CU.get(c, 0) + 1
VAN = {c for c, n in CU.items() if n >= 40}
for w, t in TR.items():
    if w not in W: continue
    for c, l in t.items():
        for y in l:
            if c in VAN:
                z = X.setdefault((y, c), [])
                if len(z) < 5 and not any(re.search(r'(?<!\w)' + re.escape(w.lower()) + r'(?!\w)', g.lower()) for g in z): z.append('=' + w)
L = [(k, w, r + ('|' * (6 - r.count('|')) + ';'.join(c + ':' + ','.join(l) for c, l in sorted(TR[w].items()) if c in VAN) if w in TR else '')) for k, w, r in L]
for (w, c), l in X.items():
    if c in VAN and l: L.append((llano(w), w + '|~' + c, w + '|~' + c + '|' + '¨'.join(l)))
L.sort(); print(len(W), 'palabras', len(X), 'de otras', len(VAN), 'lenguas')
bloques = []; idx = []; b = []; n = 0
def cierra():
    global b, n
    if b: bloques.append(gzip.compress('\n'.join(x[2] for x in b).encode(), 9, mtime=0)); idx.append(b[0][0]); b = []; n = 0
for x in L:
    if n > 90000 and b[-1][0] != x[0]: cierra()
    b.append(x); n += len(x[2].encode()) + 1
cierra()
lista = gzip.compress('\n'.join(w + ('!' if w in IRR else '') + ('?' if all(MALA.match(x[0]) for _, l in W[w]['c'] for x in l) else '') for w in sorted((w for w in W if ' ' not in w), key=lambda w: (llano(w), w))).encode(), 9, mtime=0)
suelta = gzip.compress('\n'.join(sorted(FI)).encode(), 9, mtime=0)
cab = gzip.compress(json.dumps({'v': 1, 'g': {c: [NOM[c], sum(1 for (w, k), l in X.items() if k == c and l)] for c in sorted(VAN)}, 'i': idx, 'l': [len(x) for x in bloques], 't': TL, 'r': {c: [[NT[t], s] for t, s in r] for c, r in REGLAS.items()}, 'p': len(lista), 'm': len(suelta), 'n': [len(W), sum(len(ws) for f in F.values() for ws in f.values())]}, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0)
r = b'ITD1' + struct.pack('<I', len(cab)) + cab + lista + suelta + b''.join(bloques); open(sys.argv[2] + '/mundo-1.bin', 'wb').write(r); print(len(r), 'bytes', len(bloques), 'bloques', len(lista), 'lista', len(suelta), 'formas', len(cab))
