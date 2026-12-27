import urllib.request,csv,io,gzip,base64
L=dict(E0='en',E1='ch',SC0='sc',D1='de',I1='it',SP1='es',F1='fr',N1='nl',B1='be',P1='pt',T1='tr',G1='gr');O=[]
C=['AvgH','AvgD','AvgA','Avg>2.5','Avg<2.5','MaxH','MaxD','MaxA','Max>2.5','Max<2.5','AvgCH','AvgCD','AvgCA','AvgC>2.5','AvgC<2.5']
for s in('2526','2627'):
    for f,l in L.items():
        try:
            t=urllib.request.urlopen(urllib.request.Request(f'https://www.football-data.co.uk/mmz4281/{s}/{f}.csv',headers={'user-agent':'Mozilla/5.0'}),timeout=30).read().decode('latin1').lstrip('ï»¿')
            n=0
            for r in csv.DictReader(io.StringIO(t)):
                if r.get('FTHG') and r.get('AvgH'):n+=1;O.append(','.join([l,r['Date'],r['FTHG'],r['FTAG']]+[r.get(c) or '' for c in C]))
            print('MAC',s,f,n)
        except Exception as e:print('MAC',s,f,'HATA',e)
b=base64.b64encode(gzip.compress('\n'.join(O).encode())).decode()
for i in range(0,len(b),4000):print('MAC VERI',b[i:i+4000])
