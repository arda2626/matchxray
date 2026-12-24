import urllib.request as U,csv,io,time
def g(u):
    try:return U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0 (matchxray.app)'}),timeout=40).read()
    except Exception as e:return str(e)
for s in('0506','1213','1819','2526','2627'):
  for l in('E0','T1','SP1','E3'):
    b=g(f'https://www.football-data.co.uk/mmz4281/{s}/{l}.csv')
    if isinstance(b,str):print(s,l,b);continue
    r=list(csv.DictReader(io.StringIO(b.decode('latin-1'))));print(s,l,len(r),[k for k in (r[0] if r else {}) if k in('B365H','PSH','AvgH','BbAvH','AvgCH','BbAv>2.5','Avg>2.5','B365>2.5')]);time.sleep(.5)
for l in('ARG','BRA','USA','JPN','RUS','POL','MEX','CHN'):
    b=g(f'https://www.football-data.co.uk/new/{l}.csv');print(l,b if isinstance(b,str) else (len(b),b[:220]))
b=g('https://www.football-data.co.uk/notes.txt');print(b if isinstance(b,str) else b[:1500].decode('latin-1'))
b=g('https://www.football-data.co.uk/robots.txt');print(b if isinstance(b,str) else b[:500])
