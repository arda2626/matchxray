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

import collections,re
for lg in('eng.1','esp.1','ita.1','ger.1','fra.1','tur.1','por.1','ned.1','eng.2','uefa.champions','sco.1','bel.1','ksa.1','usa.1','bra.1','arg.1','mex.1','gre.1','eng.3'):
    try:
        E=[]
        for d in('20261220','20261219','20261213','20261206','20261209','20261129','20261108','20261018'):
            r=al(f'https://site.api.espn.com/apis/site/v2/sports/soccer/{lg}/scoreboard?dates={d}')
            if r[:1]!='{':print('MAC lig',lg,d,r[:80]);continue
            E=[x for x in json.loads(r).get('events',[]) if x['status']['type']['state']=='post']
            if E:break
        if not E:print('MAC lig',lg,'maç yok');continue
        n=[]
        for x in E[:3]:
            e=x['id'];U=f'https://sports.core.api.espn.com/v2/sports/soccer/leagues/{lg}/events/{e}/competitions/{e}/plays?limit=300&page='
            P=json.loads(al(U+'1'));I=P['items']
            if x is E[0]:
                for q in range(2,min(8,P['pageCount'])+1):I+=json.loads(al(U+str(q)))['items'];
                J=I
            n.append((x['shortName'],P['count'],sum(1 for p in I if p.get('fieldPositionX'))))
        print('MAC lig',lg,d,n)
        if lg in('eng.1','tur.1'):
            C=collections.Counter((p['type']['text'],bool(p.get('fieldPositionX')),bool(p.get('fieldPosition2X')),bool(p.get('team'))) for p in J);print('MAC tip',lg,C.most_common(70))
            g={}
            for p in J:g.setdefault(p['type']['text'],p)
            for t,p in list(g.items())[:60]:
                if re.search('corner|penal|free|goal|off|yellow|shot|foul|sub|throw|half|start|var|delay',t,re.I):print('MAC or',t,json.dumps({a:p.get(a) for a in('text','shortText','fieldPositionX','fieldPositionY','fieldPosition2X','fieldPosition2Y','goalPositionY','goalPositionZ','wallclock','clock')})[:420])
    except Exception as x:print('MAC lig',lg,'hata',str(x)[:90])
