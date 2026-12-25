import json,urllib.request as U,time,re
def g(u,raw=0):
    time.sleep(1.1)
    try:
        r=U.urlopen(U.Request('https://sportscore.com'+u,headers={'user-agent':'matchxray.app'}),timeout=40).read().decode();return r if raw else json.loads(r)
    except Exception as e:return {'hata':repr(e)[:90]}
def sh(o,d=0):
    if isinstance(o,dict):return '{'+', '.join(f'{k}: {sh(v,d+1)}' for k,v in list(o.items())[:40])+'}'
    if isinstance(o,list):return f'[{len(o)}x '+(sh(o[0],d+1) if o else '')+']'
    return json.dumps(o,ensure_ascii=False)[:46]
for sp in('basketball','football','tennis','cricket'):
    j=g(f'/api/v1/fixtures/?sport={sp}&date=2026-12-25&limit=500');M=j.get('matches',[]);L=[x for x in M if x['status']=='live']
    print('MAC ==',sp,len(M),'canlı',len(L),{x['status_text'] for x in L},'dakika',[x['live_minute'] for x in L][:12])
    q=[x for x in L if x.get('coverage_mlive')][:3] or L[:3];q+=[x for x in M if x['status']=='finished'][:1]
    for x in q:
        s=x['url'].strip('/').split('/')[-1];k='id' if sp=='football' else 'slug'
        r=g(f'/api/widget/match/?sport={sp}&{k}={s}');print('MAC',sp,x['competition'],x['status_text'],sh(r)[:3800])
    if L:
        x=L[0];print('MAC TAKIM',sp,sh(g(f"/api/widget/team/?sport={sp}&slug={x['home_slug']}&limit=3"))[:900]);print('MAC PUAN',sp,sh(g(f"/api/widget/standings/?sport={sp}&slug={x['competition_slug']}"))[:900])
for p in('/api/','/api/v1/','/developers/','/api/docs/','/widgets/','/llms.txt','/openapi.json','/api/v1/openapi.json'):
    r=g(p,1);print('MAC SAYFA',p,r if isinstance(r,dict) else len(r),'' if isinstance(r,dict) else sorted(set(re.findall(r'/api/[a-z0-9_/{}?=&.-]+',r)))[:60])
