"""Fetch source snapshots. Fail on upstream changes; review before updating checksums."""
import pathlib,json,urllib.request,urllib.parse,hashlib,concurrent.futures
ROOT=pathlib.Path(__file__).resolve().parents[1]
sources=json.loads((ROOT/'data/sources.json').read_text())
checksums=json.loads((ROOT/'data/source-checksums.json').read_text())
raw=ROOT/'data/raw';raw.mkdir(exist_ok=True)
def fetch(item):
 name,url=item
 existing=raw/name
 content=existing.read_bytes() if existing.exists() else urllib.request.urlopen(urllib.parse.quote(url,safe=':/?=&'),timeout=60).read()
 if hashlib.sha256(content).hexdigest()!=checksums[name]:raise ValueError(f'{name}: upstream content changed; review the edition before importing')
 existing.write_bytes(content)
 return name
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 for name in pool.map(fetch,sources.items()):print('Verified',name)
