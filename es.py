import urllib.request as U,json
for i in('pxwrxlhl11pzryk','k82rekhg7p48rep','y39mp1h62gn9moj','vjxm8ghey481r6o'):
    m=json.loads(U.urlopen(U.Request(f'https://sportscore.com/api/widget/match/?sport=football&id={i}&src=matchxray.app',headers={'user-agent':'Mozilla/5.0'})).read())['match'];print('MAC',{k:v for k,v in m.items() if k not in('stats','lineups') and not 'logo' in k and not isinstance(v,(list,dict))});print('MAC',[(x.get('time'),x.get('type'),x.get('home_score'),x.get('away_score')) for x in m.get('incidents') or []])
