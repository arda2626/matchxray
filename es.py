import json,urllib.request as U
S=['318q66h8onzxqo9','dj2ryoh7v86vq1z','dn1m1gh9eppemoe','x7lm7phxo33xm2w','2y8m4zhv079wql0','l7oqdehjyxd7r51']
for d in('2026-12-24','2026-12-25','2026-12-26'):
    for x in json.load(U.urlopen(U.Request('https://sportscore.com/api/v1/fixtures/?sport=football&date=%s&limit=500'%d,headers={'user-agent':'matchxray.app'}),timeout=40))['matches']:
        s=x['url'].strip('/').split('/')[-1]
        if s in S:print('MAC',s,x['time'][5:16],x['home'],'-',x['away'],x['competition'])
