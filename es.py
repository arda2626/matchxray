import urllib.request as q,urllib.parse as p,re
r='<Request Type="GetVolleyMatchList" Fields="No DateTimeUtc TeamCodeA TeamCodeB MatchPointsA MatchPointsB Status ResultType NoTournament LiveStatus PointsTeamASet1 PointsTeamBSet1"><Filter FirstDate="2026-12-26" LastDate="2026-12-26"/></Request>'
s=q.urlopen(q.Request('https://www.fivb.org/vis2009/XmlRequest.asmx?Request='+p.quote(r),headers={'user-agent':'Mozilla/5.0'}),timeout=40).read().decode()
l=re.findall('<VolleyballMatch [^>]*>',s);print('MAC',len(l),len(s))
for x in l:
    if re.search('SUN|TGB|TRS|WDN|SAK|VCN|GUN',x):print('MAC',x[:330])
