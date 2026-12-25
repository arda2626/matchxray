import json,os,urllib.request as U
def g(u):
    try:return json.load(U.urlopen(U.Request(u,headers={'x-apisports-key':os.environ['FUTBOL_KEY']}),timeout=40))
    except Exception as e:return repr(e)
for h in('v3.football','v1.basketball','v1.hockey','v1.volleyball'):
    j=g('https://%s.api-sports.io/status'%h);print('MAC',h,{k:j.get(k) if k!='response' else {q:v for q,v in j[k].items() if q!='account'} if isinstance(j.get(k),dict) else j.get(k) for k in('errors','response')} if isinstance(j,dict) else j)
