import json,urllib.request as U,re
def g(u):
    try:return json.load(U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30))
    except Exception as e:return {'err':str(e)}
B='https://site.api.espn.com/apis/site/v2/sports/soccer/'
for y,d in(('eng.1','20261220'),('eng.1','20261219'),('tur.1','20261220'),('esp.1','20261220')):
    for e in g(B+y+'/scoreboard?dates='+d).get('events',[])[:2]:
        s=g(B+y+'/summary?event='+e['id']);c=s.get('commentary') or [];print(y,e['name'],len(c),[ (x.get('time',{}).get('displayValue'),x['text'][:90]) for x in c if re.search('added|injury time|stoppage',x.get('text',''),re.I)][:4],[k for k in s if 'added' in k.lower()], [ (x.get('clock'),x.get('type',{}).get('text')) for x in s.get('keyEvents',[]) if re.search('half|end|start',x.get('type',{}).get('text',''),re.I)][:4])
