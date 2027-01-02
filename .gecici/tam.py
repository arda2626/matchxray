import sys,os,mimetypes,re
D=sys.argv[1];s=open('saglik.py',encoding='utf8').read()
# matchxray.app dosyaları yerel klasörden verilir, canlı skor gerçek kaynaktan gelir
s=s.replace("timezone_id='Europe/Istanbul',locale='tr-TR',**vw).new_page()","timezone_id='Europe/Istanbul',locale='tr-TR',service_workers='block',**vw).new_page();g.route(re.compile(r'^https://matchxray\\.app/'),yerel)")
s=s.replace("def tur():","""def yerel(r):
    import urllib.parse as q
    y=q.unquote(q.urlparse(r.request.url).path).lstrip('/');f=os.path.join(D,y)
    if y=='' or y.endswith('/') or os.path.isdir(f):f=os.path.join(f,'index.html')
    if not os.path.isfile(f):return r.fulfill(status=404,body='yok')
    r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
def tur():""",1)
s=re.sub(r",\('bilgisayar',p\.chromium,\{[^}]*\{[^}]*\}\}\)\)","  ,)",s,1)
s=s[:s.index("H=tur()\nif H:")]
s=s.replace("H.append('telefon: ekran yenilenince sayfa kayıyor')","H.append('KAYMA '+str(g.evaluate(\"[YERINDE.y,YERINDE.ilk,YERINDE.dn,YERINDE.A.length,YERINDE.k,Date.now()-YERINDE.bas,scrollY,document.body.scrollTop,window.__ky.getBoundingClientRect().top]\"))+' once '+str(k))")
s=s.replace("g.evaluate(\"document.querySelector('.dn_')?.remove()\")","print('olcu',k,g.evaluate(\"[YERINDE.y,YERINDE.ilk,YERINDE.A.length,scrollY]\"));g.evaluate(\"document.querySelector('.dn_')?.remove()\")",1)
if os.environ.get('KAPA'):s=s.replace("g.goto(U,timeout=60000)","(g.route(re.compile('yerinde.js'),lambda r:r.abort()),g.goto(U,timeout=60000))",1).replace('YERINDE.','(window.YERINDE||{}).')
exec(compile(s,'s','exec'))
for i in range(1):print('TUR',i,[x for x in tur() if 'sonucu gelmeyen' not in x],flush=True)
