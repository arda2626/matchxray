import urllib.request as U
print("MAC",U.urlopen(U.Request("https://matchxray-api.ardarn26.workers.dev/sonuc",headers={"user-agent":"Mozilla/5.0"})).read().decode())
