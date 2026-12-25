from playwright.sync_api import sync_playwright as P
import urllib.request as q,json,base64
print('MAC servis',q.urlopen(q.Request('https://matchxray-api.ardarn26.workers.dev/',headers={'user-agent':'Mozilla/5.0'}),timeout=20).read().decode()[:80])
with P() as p:
    b=p.webkit.launch();c=b.new_context(**p.devices['iPhone 11']);g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('https://matchxray.app/');g.wait_for_timeout(9000)
    J="JSON.stringify([...document.querySelectorAll('.gsw button')].map(x=>[x.firstChild.textContent,Math.round(x.getBoundingClientRect().left)]).slice(0,7))"
    print('MAC gun',g.evaluate(J));g.evaluate("document.querySelector('.gsl').scrollLeft=0");g.wait_for_timeout(500);print('MAC gecmis',g.evaluate(J));g.reload();g.wait_for_timeout(8000);print('MAC yenile',g.evaluate(J))
    print('MAC karne',g.evaluate("document.querySelector('.khr')?.innerText").replace('\n',' | '));print('MAC hata',e)
    g.screenshot(path='s.png');s=base64.b64encode(open('s.png','rb').read()).decode();n=0
    for i in range(0,len(s),6000):print('MAC RES',0,s[i:i+6000])
