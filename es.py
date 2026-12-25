import json,urllib.request as U
m=json.load(U.urlopen(U.Request('https://sportscore.com/api/widget/match/?sport=football&id=318q66hx9j8zqo9',headers={'user-agent':'matchxray.app'}),timeout=40))['match']
print('MAC',m['home'],m['home_score'],m['away_score'],m['live_minute'],[(i['time'],i['type'],i['side']) for i in m['incidents']])
print('MAC',U.urlopen(U.Request('https://matchxray-api.ardarn26.workers.dev/sonuc',headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30).read().decode()[:700])
