import json,urllib.request,os,collections
def al(u,h={}):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app',**h}),timeout=30);return json.loads(r.read())
    except Exception as x:return {'hata':str(x)[:150]}
A='https://matchxray-api.ardarn26.workers.dev';T='https://prod.api.market/api/v1/recodex/allsportsapi/api/';K={'x-api-market-key':os.environ['ALLSPORTS_KEY']}
B=al('https://matchxray.app/bildir.json');c=al(A+'/canli')
import urllib.request as U
SS={}
for f in('spor-lig.json','ssid.json','ss.json'):
    j=al('https://matchxray.app/'+f)
    if 'hata' not in j:print('MAC dosya',f,str(j)[:100])
ad=collections.defaultdict(set)
for y,s in(('matches/live','fut'),('basketball/matches/live','bas'),('volleyball/matches/live','vol'),('tennis/events/live','ten'),('ice-hockey/matches/live','hok'),('handball/matches/live','hen')):
    E=al(T+y,K).get('events',[])
    E=sorted(E,key=lambda e:-(e.get('tournament',{}).get('uniqueTournament',{}) or {}).get('userCount',0))[:9 if s=='fut' else 3]
    for e in E:
        p=('tennis/event/' if s=='ten' else y.split('matches')[0]+'match/')+str(e['id'])+'/statistics'
        for q in al(T+p,K).get('statistics',[]):
            for g in q.get('groups',[]):
                for i in g.get('statisticsItems',[]):ad[s].add(i['name'])
for s in ad:print('MAC AD',s,sorted(ad[s]))
