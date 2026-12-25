import json,urllib.request as U,time,collections
def g(u):
    time.sleep(2.2)
    try:return json.loads(U.urlopen(U.Request(u,headers={'user-agent':'matchxray.app'}),timeout=40).read() or b'{}')
    except Exception as e:return {'hata':repr(e)[:100]}
for s in('Volleyball','Handball','Ice_Hockey','Basketball','Rugby'):
    for d in('2026-12-25','2026-12-27'):
        j=g(f'https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d={d}&s={s}');e=j.get('events') or [];c=collections.Counter(x['strLeague'] for x in e)
        print('MAC',s,d,len(e),dict(c.most_common(12)),j.get('hata',''),[(x['strEvent'],x['strTime'],x['intHomeScore'],x['strStatus']) for x in e[:2]])
