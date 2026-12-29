from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Istanbul',locale='tr-TR').new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));f={}
    g.on('response',lambda r:f.__setitem__(r.url.split('?')[0][:90]+' '+str(r.status),1) if r.status>=400 else None)
    g.goto('https://matchxray.app/',timeout=60000);g.wait_for_function('window.MX&&MX.MZ.length>50',timeout=40000);g.wait_for_timeout(45000)
    print(json.dumps(g.evaluate("({mx:Object.keys(MX),l:MX.MZ.filter(m=>MX.lv(m)).map(m=>[m.id,m.s,MX.CN?.[m.id]?.d,MX.CN?.[m.id]?.s,MX.CN?.[m.id]?.min,window.CNTAH?.(m)])})"),ensure_ascii=False)[:9000]);print('hata',e,list(f))
