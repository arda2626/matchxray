import urllib.request as U
r=U.urlopen(U.Request("https://matchxray.app/veri.js",headers={"user-agent":"Mozilla/5.0","Range":"bytes=0-199"}));print("MAC",r.status,r.read()[:60]);print("MAC",b"yni" in U.urlopen("https://matchxray.app/?z=9").read())
