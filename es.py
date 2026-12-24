import urllib.request as U
for u in('https://sportscore.com/api/widget/tracker/?sport=football&id=l5ergphk35wkr8k&src=matchxray.app','https://sportscore.com/api/widget/tracker/?sport=football&id=pxwrxlhy496xryk&src=matchxray.app','https://sportscore.com/api/widget/tracker/?sport=football&id=jw2r09hke331rz8&src=matchxray.app','https://sportscore.com/embed/','https://sportscore.com/developers/openapi.yaml'):
    try:
        r=U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0','Referer':'https://matchxray.app/'}),timeout=40);b=r.read().decode('utf8','replace');print('MAC',u,r.status,{k:v for k,v in r.headers.items() if k.lower() in('x-frame-options','content-security-policy','content-type','cache-control')});
        if 'tracker' in u:print('MAC',' '.join(b.split())[:1800])
        elif 'yaml' in u:
            L=b.split('\n')
            for i,l in enumerate(L):
                if 'tracker' in l.lower() or 'corner' in l.lower() or 'attribution' in l.lower() or 'terms' in l.lower():print('MAC yaml',' / '.join(x.strip() for x in L[max(0,i-1):i+4])[:500])
    except Exception as e:print('MAC',u,e)
