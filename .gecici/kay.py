import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1]
with sync_playwright() as p:
    for mt in ('webkit',):
        try:b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']) if mt=='chromium' else p.webkit.launch()
        except Exception as x:print(mt,'yok');continue
        c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,locale='tr-TR',timezone_id='Europe/Istanbul',user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1')
        c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort());g=c.new_page();g.goto(U);g.wait_for_function('window.MX&&MX.MZ.length>50');g.wait_for_timeout(4000)
        for dene in range(3):
            g.evaluate("document.querySelector('#nav [data-v=karne]').click()");g.wait_for_timeout(1500);g.evaluate("document.querySelector('.ksk [data-kf=si]')?.click()");g.wait_for_timeout(2500)
            g.evaluate("()=>{scrollTo(0,500);document.querySelector('.ksk').scrollLeft=70}");g.wait_for_timeout(2200)
            k=g.evaluate("()=>{const e=document.querySelector('#klist .sys-legs li');const t=e?.getBoundingClientRect().top;document.getElementById('klist').insertAdjacentHTML('afterbegin','<p class=\"dn_\" style=\"height:120px\">.</p>');return [t,YERINDE.y??YERINDE.ilk,YERINDE.A.length,scrollY,document.scrollingElement.scrollTop,document.body.scrollTop,document.documentElement.className]}");g.wait_for_timeout(400)
            print(mt,k,g.evaluate("document.querySelector('#klist .sys-legs li')?.getBoundingClientRect().top"));g.evaluate("document.querySelector('.dn_')?.remove()");g.evaluate("document.querySelector('#nav [data-v=ana]').click()");g.wait_for_timeout(900)
        b.close()
