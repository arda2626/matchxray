import urllib.request as U,time
def g(u,d=None):
    try:r=U.urlopen(U.Request(u,data=d,headers={'user-agent':'Mozilla/5.0'}));return r.status,r.read()
    except Exception as e:return 0,str(e).encode()
S='https://matchxray.app/';print('MAC yaris',g(S+'yaris/')[0],b'meydan' in g(S+'yaris/')[1],'json',g(S+'yarisma.json')[1][:90],'resim',g(S+'yaris/kart.jpg')[0],len(g(S+'yaris/kart.jpg')[1]),'ana',b'YRS' in g(S+'?z=1%d'%time.time())[1])
print('MAC sayac',g('https://matchxray-api.ardarn26.workers.dev/sayi')[1].decode()[:500])
