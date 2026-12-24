import json,urllib.request as U,time
def g(u):
    for i in range(3):
        try:return json.load(U.urlopen(U.Request(u,headers={'User-Agent':'matchxray.app'}),timeout=40))
        except Exception as e:time.sleep(3)
    return {}
for d in('2026-12-24','2026-12-25'):
    for x in g(f'https://sportscore.com/api/v1/fixtures/?sport=football&date={d}&limit=500').get('matches',[]):
        if x['country'] in('Iran','Libya','Congo DR','DR Congo','Democratic Republic of the Congo','Congo','Egypt','Kuwait','Mali','Syria','Tanzania','Israel','Saudi Arabia','Zambia') :print('MAC',d,x['country'],'|',x['competition'],'|',x['home'],'-',x['away'],x['time'][11:16],x['status_text'])
