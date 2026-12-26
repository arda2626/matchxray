import urllib.request as q,json
from collections import Counter
for sp in('volleyball','basketball','hockey','ice-hockey','handball'):
    try:
        j=json.loads(q.urlopen(q.Request(f'https://sportscore.com/api/v1/fixtures/?sport={sp}&date=2026-12-26&limit=500&src=matchxray.app',headers={'user-agent':'matchxray.app'}),timeout=40).read());M=j.get('matches') or []
        print('MAC',sp,len(M),dict(Counter(m.get('status') for m in M)))
        for m in M:
            s=json.dumps(m,ensure_ascii=False)
            if any(k in s for k in('Suntory','Sakai','Wolfdogs','Kobe Stars','Shiga','Akita')) :print('MAC',s[:600])
        if M:print('MAC ligler',[k for k,_ in Counter(str(m.get('competition') or m.get('league')) for m in M).most_common(14)])
    except Exception as e:print('MAC',sp,repr(e)[:200])
