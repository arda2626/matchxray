import urllib.request as U,time
s=U.urlopen("https://matchxray.app/?z=%d"%time.time()).read().decode();print("MAC v47" if "duzen.css?v=47" in s else "MAC eski", "xRay ne biliyor?" in s)
