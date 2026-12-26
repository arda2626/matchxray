import urllib.request as q,json,time,urllib.parse as p,re
time.sleep(270)
j=json.loads(q.urlopen(q.Request('https://matchxray-api.ardarn26.workers.dev/sonuc',headers={'user-agent':'Mozilla/5.0','origin':'https://matchxray.app'}),timeout=30).read());print('MAC sonuc',len(j['l']),j['h'])
r='<Request Type="GetVolleyMatchList" Fields="TeamCodeA TeamCodeB MatchPointsA MatchPointsB NoTournament"><Filter FirstDate="2026-12-26" LastDate="2026-12-26"/></Request>'
s=q.urlopen(q.Request('https://www.fivb.org/vis2009/XmlRequest.asmx?Request='+p.quote(r),headers={'user-agent':'Mozilla/5.0'}),timeout=40).read().decode()
print('MAC kaynak',[x[:4] for x in re.findall('TeamCodeA="(\w*)" TeamCodeB="(\w*)" MatchPointsA="(\d*)" MatchPointsB="(\d*)" NoTournament="1799"',s)])
