import subprocess,sys,json,urllib.request
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0',**h}),timeout=30);return r.read().decode()
    except Exception as x:return 'HATA '+str(x)[:150]
j=json.loads(al('https://matchxray-api.ardarn26.workers.dev/sayi',{'origin':'https://matchxray.app'}) or '{}')
G={}
for x in j.get('gun',[]):G.setdefault(x['g'],{})[x['k']]=x['n']
for g in sorted(G)[-7:]:print('MAC',g,G[g])
print('MAC',{k:v for k,v in j.items() if k!='gun'})

j=json.loads(al('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261225'));e=[x for x in j['events'] if 'NY' in x['shortName']][0]['id']
d=json.loads(al('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event='+e))
print('MAC durum',d['header']['competitions'][0]['status'])
for t in d['boxscore']['players']:
    A=t['statistics'][0]['athletes'];print('MAC tk',t['team']['abbreviation'],[(a['athlete']['shortName'],a.get('active'),a.get('starter')) for a in A]);print('MAC al',[k for k in A[0]],list(A[0]['athlete']))
print('MAC son',json.dumps(d['plays'][-2:])[:1500])
import collections
print('MAC onc',json.dumps(d.get('onCourt') or d.get('situation') or list(d))[:600])
J=json.loads(al('https://live.euroleague.net/api/Boxscore?gamecode=1&seasoncode=E2026'));print('MAC eu',json.dumps(J['Stats'][0]['PlayersStats'][0]))
