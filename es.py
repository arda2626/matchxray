import urllib.request
def al(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0','Origin':'https://matchxray.app'}),timeout=25);return r.status,r.read().decode('utf8','replace')[:130]
    except urllib.error.HTTPError as e:return e.code,e.read().decode('utf8','replace')[:130]
    except Exception as e:return 'HATA',str(e)[:80]
A='https://matchxray-api.ardarn26.workers.dev/'
for y in('canli','canli?t=1','detay?m=x-1','grafik?m=abcdefgh1','sonuc','push/anahtar','skor?y=soccer/eng.1&d=20261229','skor?y=basketball/nba&d=20261229','skor?y=soccer/eng.2&d=20261229'):print('MAC',y,*al(A+y))
print('MAC espn',*al('https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard?dates=20261229'))
