import urllib.request,re,html
t=urllib.request.urlopen(urllib.request.Request('https://t.me/s/matchxray',headers={'user-agent':'Mozilla/5.0'}),timeout=30).read().decode()
for b in t.split('tgme_widget_message_wrap')[-14:]:
    x=re.search(r'message_text[^>]*>(.*?)</div>',b,re.S);v=re.search(r'message_views">([^<]+)',b);d=re.search(r'datetime="([^"]+)',b);print('MAC',d and d[1][5:16],'gorulme',v and v[1],'link:'+str(len(re.findall('matchxray.app',b))),'dugme:'+str(re.findall(r'button_text[^>]*>(?:<[^>]+>)*([^<]+)',b)[:2]),re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',x[1])))[:110] if x else '')
