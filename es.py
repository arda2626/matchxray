import urllib.request,csv,io,base64,zlib
D={'en':'E0','ch':'E1','sc':'SC0','de':'D1','it':'I1','es':'SP1','fr':'F1','nl':'N1','be':'B1','pt':'P1','tr':'T1','gr':'G1'}
C='Date HomeTeam AwayTeam FTHG FTAG HTHG HTAG HC AC HY AY HR AR'.split()
o=[]
for l,d in D.items():
  for s in('2526','2627'):
    try:
      t=urllib.request.urlopen(urllib.request.Request(f'https://www.football-data.co.uk/mmz4281/{s}/{d}.csv',headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read().decode('utf-8-sig','replace')
      for r in csv.DictReader(io.StringIO(t)):
        if r.get('FTHG'):o.append(','.join([l]+[(r.get(c)or'').replace(',',' ') for c in C]))
    except Exception as e:print('MAC HATA',l,s,e)
b=base64.b64encode(zlib.compress('\n'.join(o).encode(),9)).decode()
print('MAC N',len(o))
for i in range(0,len(b),3000):print('MAC Z',b[i:i+3000])
