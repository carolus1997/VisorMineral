"""Resume los inventarios del IGME por municipio para el buscador de excursiones.

Entrada: una carpeta con indicios.json, explotaciones.json y lig.json, descargados de
https://mapas.igme.es/gis/rest/services/BasesDatos (IGME_BDMIN_Indicios, IGME_BDMIN_Explotaciones, IGME_IELIG).
Se agrupa por municipio a propósito: no se publican posiciones exactas de minas abandonadas.
"""
import collections, json, re, statistics, sys

ent, sal = sys.argv[1], sys.argv[2]
lee = lambda n: json.load(open(f'{ent}/{n}.json', encoding='utf-8'))

# Sustancia del inventario -> mineral de la app
SUST = [('yeso', r'\byeso'), ('halita', r'halita|sal gema|sal com'), ('galena', r'\bplomo'), ('esfalerita', r'\bzinc|\bcinc'),
        ('cobre', r'\bcobre'), ('fluorita', r'fluorita'), ('barita', r'baritina'), ('hierro', r'\bhierro|\bocres'), ('pirita', r'\bpirita'),
        ('oro', r'\boro\b'), ('casiterita', r'esta.o\b'), ('wolframita', r'wolframio'), ('cinabrio', r'mercurio'), ('estibina', r'antimonio'),
        ('azufre', r'\bazufre'), ('celestina', r'estroncio|celestina'), ('manganeso', r'manganeso'), ('sepiolita', r'sepiolita|arcilla magn'),
        ('silex', r'\bs.lex|falsa .gata|.gata'), ('cuarzo', r'^\s*cuarzo|, *cuarzo'), ('feldespato', r'feldespatos \(grupo'), ('mica', r'micas \(grupo'),
        ('granate', r'granate'), ('andalucita', r'andalucita'), ('serpentina', r'serpentin'), ('olivino', r'olivino'), ('aragonito', r'aragonito')]
SUST = [(m, re.compile(r, re.I)) for m, r in SUST]

mun = collections.defaultdict(lambda: dict(x=[], y=[], m=collections.Counter()))
sin = collections.Counter()
for fila in lee('indicios') + lee('explotaciones'):
    s, x, y = fila.get('Sustancia') or '', fila.get('X'), fila.get('Y')
    n, p = (fila.get('Municipio') or '').strip(), (fila.get('Provincia') or '').strip()
    if not n or not x or not (-19 < x < 5 and 27 < y < 44.5):
        sin['sin municipio o coordenadas'] += 1
        continue
    ms = {m for m, r in SUST if r.search(s)}
    if not ms:
        continue
    d = mun[(n, p)]
    d['x'].append(x); d['y'].append(y)
    d['m'].update(ms)
provs = sorted({p for _, p in mun})
filas = [[n, provs.index(p), round(statistics.median(d['x']), 2), round(statistics.median(d['y']), 2), dict(d['m'])] for (n, p), d in sorted(mun.items())]
json.dump(dict(provincias=[p.title() for p in provs], municipios=filas), open(f'{sal}/municipios.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# Lugares de interés geológico con interés minero o mineralógico: para mirar, no para coger.
lig = []
for l in lee('lig'):
    i1, i2 = l.get('InteresPrincipal') or '', l.get('InteresSecundario') or ''
    g = l.get('g') or {}
    if not re.search('Miner', i1 + i2) or 'x' not in g or (l.get('Confidencialidad') or '') != 'Público':
        continue
    lig.append([l['Codigo'], ' '.join(l['Denominacion'].split()), round(g['x'], 3), round(g['y'], 3), int('Miner' in i1)])
json.dump(lig, open(f'{sal}/lig.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
tot = collections.Counter()
for f in filas: tot.update(f[4].keys())
print('municipios', len(filas), 'lig', len(lig), dict(sin)); print('municipios por mineral', tot.most_common())
