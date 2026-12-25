import json,urllib.request as U,datetime as d,collections as C,time
g=d.datetime.utcnow().date()
def al(u):
    for i in range(2):
        try:return json.loads(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app'}),timeout=40).read())
        except Exception as e:h=str(e)[:80];time.sleep(2)
    return {'HATA':h}
for s in 'volleyball ice-hockey hockey handball baseball rugby american-football cricket table-tennis badminton snooker esports water-polo mma futsal darts'.split():
    j=al(f'https://sportscore.com/api/v1/fixtures/?sport={s}&date={g}&limit=500');L=j.get('matches',[]);c=C.Counter((x['competition'],x.get('country')) for x in L);print('MAC',s,len(L),j.get('HATA') or str(j)[:80] if not L else '',[(*a,b) for a,b in c.items()][:70]);time.sleep(1.5)
j=al(f'https://sportscore.com/api/v1/fixtures/?sport=tennis&date={g}&limit=500')
for x in [x for x in j['matches'] if x['status']=='live'][:3]:
    sl=x['url'].strip('/').split('/')[-1];m=al('https://sportscore.com/api/widget/match/?sport=tennis&slug='+sl)['match'];print('MAC T',json.dumps({k:v for k,v in m.items() if k not in('odds',)})[300:3000])
