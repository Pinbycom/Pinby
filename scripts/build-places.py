#!/usr/bin/env python3
"""Builds the place search data in lugares/ from Overture Maps (open data, free, any map).

    pip install pyarrow
    python3 scripts/build-places.py            # latest Overture release, Argentina
    python3 scripts/build-places.py AR

Writes lugares/index.json plus one small file per zone (a quadtree: dense zones get smaller squares),
so the app only downloads the zones near the person. Run it every few months to refresh the data.
"""
import io, json, os, re, shutil, sys, unicodedata, urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
import pyarrow.compute as pc
import pyarrow.parquet as pq

COUNTRY = (sys.argv[1:] or ['AR'])[0]
BOXES = {'AR': (-73.7, -55.2, -53.5, -21.7)}  # west, south, east, north
W, S, E, N = BOXES[COUNTRY]
MIN_CONF = 0.3      # Overture's own confidence that the place exists
MAX_PER_ZONE = 3000
MIN_SIZE = 0.02     # degrees
ROOT = (-60.0, -80.0, 51.2)  # south, west, size
BUCKET = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
OUT = os.path.join(os.path.dirname(__file__), '..', 'lugares')


def get(url, headers={}):
    return urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=90).read()


class Remote(io.RawIOBase):
    """Reads only the parts of a remote file that are asked for."""
    def __init__(self, url, size): self.url, self.size, self.pos = url, size, 0
    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.pos
    def seek(self, o, w=0):
        self.pos = o + (0, self.pos, self.size)[w]
        return self.pos
    def read(self, n=-1):
        if n < 0: n = self.size - self.pos
        if n == 0: return b''
        d = get(self.url, {'Range': f'bytes={self.pos}-{self.pos + n - 1}'})
        self.pos += len(d)
        return d


def groups(f):
    key, size = f
    meta = pq.ParquetFile(Remote(BUCKET + key, size)).metadata
    col = {meta.schema.column(i).path: i for i in range(meta.num_columns)}
    for g in range(meta.num_row_groups):
        x, y = (meta.row_group(g).column(col[c]).statistics for c in ('bbox.xmin', 'bbox.ymin'))
        if not (x.max < W or x.min > E or y.max < S or y.min > N):
            yield key, size, g, meta


def read(job):
    key, size, g, meta = job
    t = pq.ParquetFile(Remote(BUCKET + key, size), metadata=meta).read_row_group(
        g, columns=['names', 'basic_category', 'addresses', 'confidence', 'bbox', 'operating_status'])
    x, y = pc.struct_field(t['bbox'], 'xmin'), pc.struct_field(t['bbox'], 'ymin')
    t = t.filter(pc.and_(pc.and_(pc.greater(x, W), pc.less(x, E)), pc.and_(pc.greater(y, S), pc.less(y, N))))
    rows = []
    for d in t.to_pylist():
        a = (d['addresses'] or [{}])[0]
        name = ((d['names'] or {}).get('primary') or '').strip()
        if a.get('country') != COUNTRY or not name or (d['confidence'] or 0) < MIN_CONF: continue
        if d['operating_status'] not in (None, 'open'): continue
        rows.append((name[:80], d['basic_category'] or '', (a.get('freeform') or '').strip()[:80], (a.get('locality') or '').strip()[:50],
                     round(d['bbox']['ymin'], 5), round(d['bbox']['xmin'], 5), round(d['confidence'] * 10)))
    return rows


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ' '.join(re.findall(r'[a-z0-9]+', ''.join(c for c in s if not unicodedata.combining(c))))


def split(key, rows, south, west, size, out):
    if len(rows) <= MAX_PER_ZONE or size / 2 < MIN_SIZE:
        out[key] = rows
        return
    h, q = size / 2, defaultdict(list)
    for r in rows: q[(2 if r[4] >= south + h else 0) + (1 if r[5] >= west + h else 0)].append(r)
    for i, part in q.items():
        split(key + str(i), part, south + (h if i & 2 else 0), west + (h if i & 1 else 0), h, out)


def main():
    listing = get(BUCKET + '?list-type=2&prefix=release/&delimiter=/').decode()
    release = max(re.findall(r'<Prefix>release/([^/<]+)/</Prefix>', listing))
    listing = get(f'{BUCKET}?list-type=2&prefix=release/{release}/theme=places/type=place/').decode()
    files = [(k, int(s)) for k, s in re.findall(r'<Key>([^<]+\.parquet)</Key>.*?<Size>(\d+)', listing)]
    with ThreadPoolExecutor(8) as ex: jobs = [j for js in ex.map(lambda f: list(groups(f)), files) for j in js]
    with ThreadPoolExecutor(4) as ex: rows = sorted({r for rs in ex.map(read, jobs) for r in rs})

    zones = {}
    split('', rows, *ROOT, zones)
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    for key, rs in zones.items():
        cats, locs = sorted({r[1] for r in rs}), sorted({r[3] for r in rs})
        ci, li = {c: i for i, c in enumerate(cats)}, {l: i for i, l in enumerate(locs)}
        with open(os.path.join(OUT, f'{key}.json'), 'w', encoding='utf-8') as f:
            json.dump({'c': cats, 'l': locs, 'p': [[r[0], ci[r[1]], r[2], li[r[3]], r[4], r[5], r[6]] for r in rs]},
                      f, ensure_ascii=False, separators=(',', ':'))

    # Towns by name, so "shopping villa allende" works from another city. A name can exist in several provinces.
    towns = defaultdict(list)
    for r in rows:
        k = norm(r[3])
        if len(k) > 2 and not k.isdigit(): towns[k].append((r[4], r[5]))
    places = {}
    for k, pts in towns.items():
        grid = Counter((round(a / .5), round(b / .5)) for a, b in pts)
        found = []
        for (a, b), n in grid.most_common(6):
            if n < 15: break
            near = sorted(p for p in pts if (round(p[0] / .5), round(p[1] / .5)) == (a, b))
            lat, lng = near[len(near) // 2][0], sorted(p[1] for p in near)[len(near) // 2]
            if all(abs(lat - x) + abs(lng - y) > .4 for x, y in found): found.append((round(lat, 2), round(lng, 2)))
        if found: places[k] = found
    with open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8') as f:
        json.dump({'release': release, 'root': ROOT, 'zones': {k: len(v) for k, v in zones.items()}, 'towns': places},
                  f, ensure_ascii=False, separators=(',', ':'))
    print(f'{release}: {len(rows)} places, {len(zones)} zones, {len(places)} towns')


main()
