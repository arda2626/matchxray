import json,urllib.request as U
j=json.load(U.urlopen(U.Request('https://sportscore.com/api/v1/fixtures/?sport=football&date=2026-12-25&limit=500',headers={'user-agent':'matchxray.app'}),timeout=40))
print('MAC n',len(j['matches']),{k:v for k,v in j.items() if k!='matches'})
for x in j['matches']:
    if '11:30'<=x['time'][11:16]<='13:00':print('MAC',x['time'][11:16],x['home'],'-',x['away'],x['home_score'],x['away_score'],x['status'],x['status_text'],x['live_minute'],x['competition'],x['url'])
