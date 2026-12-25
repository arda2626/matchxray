import json,urllib.request as U,time
def g(u,raw=0):
    time.sleep(1.3)
    try:
        r=U.urlopen(U.Request('https://sportscore.com'+u,headers={'user-agent':'matchxray.app','origin':'https://matchxray.app'}),timeout=40);b=r.read().decode();print('MAC CORS',u[:60],r.headers.get('access-control-allow-origin'));return b if raw else json.loads(b)
    except Exception as e:return {'hata':repr(e)[:90]}
print('MAC',g('/llms.txt',1).replace('\n',' ~ '))
for u in('/api/v1/h2h/?sport=basketball&team1=taiwan-beer-leopards&team2=new-taipei-ctbc-dea','/api/v1/h2h/?sport=football&team1=persepolis&team2=chadormalu-sc','/api/widget/standings/?sport=basketball&slug=chinese-basketball-association','/api/widget/leaders/?sport=basketball&slug=chinese-basketball-association','/api/widget/topscorers/?sport=football&slug=iran-pro-league'):print('MAC',u,json.dumps(g(u),ensure_ascii=False)[:1100])
r=g('/api/widget/match/?sport=football&id=4wyrn4hy85xwq86')['match'];print('MAC olay',{(i['type'],i['type_id']) for i in r['incidents']},r['stats'][:9])
for x in g('/api/v1/fixtures/?sport=football&date=2026-12-24&limit=500')['matches'][:200]:
    if x['coverage_mlive'] and x['competition'] in('Egyptian Division 2','Iraq Stars League','United Arab Emirates Adnoc Pro-League','Tunisian Professional League 1'):
        m=g('/api/widget/match/?sport=football&id='+x['url'].strip('/').split('/')[-1])['match'];print('MAC st',x['competition'],[s['label'] for s in m['stats']],{i['type'] for i in m['incidents']},bool(m['lineups']))
