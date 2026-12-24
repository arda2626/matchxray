import json,urllib.request as U
def g(u):
    try:return json.load(U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30))
    except Exception as e:return {}
B='https://site.api.espn.com/apis/site/v2/sports/soccer/'
for y in 'tur.1 uefa.champions uefa.europa eng.1 esp.1 ita.1 ger.1 fra.1 esp.copa_del_rey eng.league_cup ita.coppa_italia eng.2 ned.1 por.1 bel.1 sco.1 gre.1 ksa.1 ger.2 esp.2 ita.2 usa.1 bra.1 arg.1 mex.1'.split():
    ev=[]
    for d in ['202612%02d'%k for k in range(23,0,-1)]:
        ev+=[e for e in g(B+y+'/scoreboard?dates='+d).get('events',[]) if e['status']['type'].get('state')=='post']
        if len(ev)>=4:break
    r=[sum('of added time' in x.get('text','') for x in g(B+y+'/summary?event='+e['id']).get('commentary') or []) for e in ev[:4]]
    print('LIG',y,r)
