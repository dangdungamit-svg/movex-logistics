"""Builds public/addr/*.txt: every street in Finland with its postal codes, for the address field of the booking form.
Source: Finnish Environment Institute (Syke), building addresses (open_address), CC BY 4.0. Standard library only.
Line: street|municipality index|code:odd min-odd max:even min-even max,code:...   (first line of index.txt = municipality names)
"""
import csv, io, json, os, sys, time, unicodedata, urllib.parse, urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor

WFS = 'https://paikkatiedot.ymparisto.fi/geoserver/ryhti_building/ows?'
CODES = 'https://raw.githubusercontent.com/theikkila/postinumerot/master/postcode_map.json'
OUT = 'public/addr'
PAGE = 50000
FIELDS = 'address_name_fin,address_name_swe,number_part_of_address_number,postal_code,municipality_number'

def get(url):
    for n in range(5):
        try:
            with urllib.request.urlopen(url, timeout=300) as r: return r.read().decode('utf-8')
        except Exception as e:
            print('retry', n, e, file=sys.stderr); time.sleep(5 * (n + 1))
    raise SystemExit('failed: ' + url)

def fetch(prefix):
    rows, start = [], 0
    while True:
        q = {'service': 'WFS', 'version': '2.0.0', 'request': 'GetFeature', 'typeNames': 'ryhti_building:open_address', 'outputFormat': 'csv',
             'propertyName': FIELDS, 'cql_filter': f"postal_code LIKE '{prefix}%'", 'sortBy': 'address_key', 'count': PAGE, 'startIndex': start}
        text = get(WFS + urllib.parse.urlencode(q))
        if text.lstrip().startswith('<'): raise SystemExit(text[:800])
        page = list(csv.DictReader(io.StringIO(text)))
        rows += page
        if len(page) < PAGE: break
        start += PAGE
    print(prefix, len(rows), flush=True)
    return rows

def plain(x):
    return ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if not unicodedata.combining(c))

def main():
    raw = json.loads(get(CODES))
    recs = raw.values() if isinstance(raw, dict) else raw
    first = next(iter(recs)); print(json.dumps(first, ensure_ascii=False)[:900])
    def pick(r, *keys):
        for k in keys:
            v = r.get(k)
            if isinstance(v, dict): v = v.get('fi') or v.get('sv')
            if v: return str(v)
    muni = {}
    for r in recs:
        code = pick(r, 'municipal_code', 'municipality_code', 'kunta_koodi'); name = pick(r, 'municipal_name_fi', 'municipality_name_fi', 'municipal_name_sv')
        if code and name: muni[code.zfill(3)] = name
    print(len(muni), 'municipalities')
    if len(muni) < 300: raise SystemExit('municipality names not found')
    data = defaultdict(lambda: defaultdict(lambda: [None] * 4))
    total = 0; unknown = defaultdict(int)
    with ThreadPoolExecutor(3) as ex:
        for rows in ex.map(fetch, [f'{i:02d}' for i in range(100)]):
            total += len(rows)
            for r in rows:
                m = r['municipality_number'].zfill(3)
                if m not in muni: unknown[m] += 1; continue
                code = r['postal_code'].strip()
                if len(code) != 5: continue
                try: n = int(float(r['number_part_of_address_number']))
                except ValueError: n = None
                for s in {(r['address_name_fin'] or '').strip(), (r['address_name_swe'] or '').strip()}:
                    if len(s) < 3 or '|' in s or not s[0].isalpha(): continue
                    e = data[(s, m)][code]
                    if n:
                        i = 0 if n % 2 else 2
                        e[i] = n if e[i] is None else min(e[i], n); e[i + 1] = n if e[i + 1] is None else max(e[i + 1], n)
    print(total, 'addresses', len(data), 'streets, unknown', dict(unknown))
    if total < 2_000_000: raise SystemExit('too few addresses')
    names = sorted({muni[m] for _, m in data}); idx = {n: i for i, n in enumerate(names)}
    files = defaultdict(list)
    rng = lambda a, b: '' if a is None else f'{a}-{b}'
    for (s, m), codes in sorted(data.items()):
        key = ''.join(c for c in plain(s) if c.isalnum())[:2]
        if len(key) < 2 or not key.isascii(): continue
        files[key].append(f"{s}|{idx[muni[m]]}|" + ','.join(f'{c}:{rng(*e[:2])}:{rng(*e[2:])}' for c, e in sorted(codes.items())))
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT): os.remove(f'{OUT}/{f}')
    for k, lines in files.items():
        open(f'{OUT}/{k}.txt', 'w', encoding='utf-8').write('\n'.join(lines))
    open(f'{OUT}/index.txt', 'w', encoding='utf-8').write('|'.join(names) + '\n' + ' '.join(sorted(files)))

main()
