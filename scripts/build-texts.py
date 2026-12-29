"""Build chapter-sized assets from the attributed editions in data/raw. No machine translations."""
import json,re,pathlib,hashlib
ROOT=pathlib.Path(__file__).resolve().parents[1]; RAW=ROOT/'data/raw'; OUT=ROOT/'public/texts';OUT.mkdir(exist_ok=True,parents=True)
def load(n):return json.loads((RAW/(n+'.json')).read_text())
def write(p,x):p.parent.mkdir(exist_ok=True,parents=True);p.write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')))
def verses(b):return [{'n':str(v['verse']),'text':v['text']} for v in b['verses'] if v['text'].strip()]
def emit(id,ed,books):
 meta=[]
 for bi,(name,chapters) in enumerate(books):
  cs=[]
  for ci,(title,rows) in enumerate(chapters):
   assert rows,(id,ed,bi,ci)
   write(OUT/id/ed/f'{bi+1}-{ci+1}.json',{'title':title,'verses':rows,**({'notice':TANZIL} if ed=='ar' and id=='quran' else {})});cs.append(title)
  meta.append({'name':name,'chapters':cs})
 write(OUT/id/(ed+'.json'),meta)
TANZIL='Tanzil Quran Text. Copyright (C) 2007-2021 Tanzil Project. License: Creative Commons Attribution 3.0. This copy of the Quran text is carefully produced, highly verified and continuously monitored by a group of specialists in Tanzil Project. Permission is granted to copy and distribute verbatim copies of this text, but CHANGING IT IS NOT ALLOWED. This Quran text can be used in any website or application, provided that its source (Tanzil Project) is clearly indicated, and a link is made to tanzil.net to enable users to keep track of changes. This copyright notice shall be included in all verbatim copies of the text, and shall be reproduced appropriately in all files derived from or containing substantial portion of this text. Please check updates at: https://tanzil.net/updates/'
for id,eds in [('bible',{'en':'ASV','es':'SpaRV','original':'WLC','grc':'TR','catholic':'DRC'}),('torah',{'en':'JPS','original':'WLC'})]:
 for ed,source in eds.items():
  books=load(source)['books'];books=books[:5] if id=='torah' else books
  if id=='bible' and ed=='original':books=books[:39]
  if ed=='grc':books=books[39:]
  emit(id,ed,[(b['name'],[(f"Chapter {c['chapter']}",verses(c)) for c in b['chapters'] if verses(c)]) for b in books if any(verses(c) for c in b['chapters'])])
g=load('gita');
for ed in ['en','sa']:
 emit('gita',ed,[('Bhagavad Gita',[(f'Chapter {i}',[{'n':str(v['n']),'text':'\n'.join(s.removeprefix('@') for s in v[ed])} for v in g['verses'] if v['c']==i]) for i in range(1,19)])])
for ed in ['ar','en']:
 q=load('quran-'+ed)['data']['surahs'];emit('quran',ed,[('Qur’an',[(f"{s['number']}. {s['englishName']} · {s['englishNameTranslation']}",[{'n':str(v['numberInSurah']),'text':v['text']} for v in s['ayahs']]) for s in q])])
for ed in ['pli','en']:
 chapters=[]
 for p in sorted(RAW.glob('dhp*-'+ed+'.json'),key=lambda p:int(re.search(r'dhp(\d+)',p.name)[1])):
  x=json.loads(p.read_text());rows={}
  for k,v in x.items():
   n,seg=k.split(':')
   if seg.startswith('0') or not v.strip():continue
   rows.setdefault(n[3:],[]).append(v.strip())
  title=next(v.strip() for k,v in x.items() if k.endswith(':0.3'))
  chapters.append((title,[{'n':k,'text':'\n'.join(v)} for k,v in rows.items()]))
 emit('dhammapada',ed,[('Dhammapada',chapters)])
for ed in ['zh','en']:
 s=(RAW/('tao-'+ed+'.md')).read_text();parts=re.split(r'### Chapter \d+\s*' if ed=='en' else r'\*\*第[^*]+章\*\*\s*',s)[1:]
 assert len(parts)==81,len(parts)
 emit('tao',ed,[('Tao Te Ching',[(f'Chapter {i+1}',[{'n':str(i+1),'text':re.split(r'\n(?:## |---)',p)[0].strip()}]) for i,p in enumerate(parts)])])
write(ROOT/'data/source-checksums.json',{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in RAW.iterdir()})
print('Built',len(list(OUT.rglob('*-*.json'))),'chapter files')
