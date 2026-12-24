import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
R=48000;D=15.0;N=int(R*D);t=np.arange(N)/R;L=np.zeros(N);Rr=np.zeros(N);rng=np.random.default_rng(3)
def ek(x,a,g=1,p=0):
    i=int(a*R);n=min(len(x),N-i)
    if n>0:L[i:i+n]+=x[:n]*g*(1-max(0,p));Rr[i:i+n]+=x[:n]*g*(1+min(0,p))
f=lambda x,k,w:sosfilt(butter(2,w,k,fs=R,output='sos'),x)
def kick():
    u=np.arange(int(.42*R))/R;return np.sin(2*np.pi*(46*u+22*(1-np.exp(-u*28))/4))*np.exp(-u*9)
def hat(d=.05):
    u=np.arange(int(d*R))/R;return f(rng.normal(0,1,len(u)),'high',7500)*np.exp(-u/d*5)
def clap():
    u=np.arange(int(.25*R))/R;e=sum(np.where(u>=k,np.exp(-(u-k)*(70 if k<.02 else 18)),0) for k in(0,.011,.022));return f(rng.normal(0,1,len(u)),'band',[900,4200])*e
def nota(fr,d,det=.004):
    u=np.arange(int(d*R))/R;x=sum(2*((fr*(1+k*det)*u)%1)-1 for k in(-1,0,1))/3;return f(x,'low',1500)*np.minimum(1,u*200)*np.exp(-u*3.2/d)
def vuh(d,yon=1):
    u=np.arange(int(d*R))/R;x=rng.normal(0,1,len(u));e=(u/d)**2 if yon>0 else (1-u/d)**2;return f(x,'band',[400,5000])*e
def gum():
    u=np.arange(int(1.3*R))/R;return np.sin(2*np.pi*(38*u+30*(1-np.exp(-u*14))/14))*np.exp(-u*3.4)+f(rng.normal(0,1,len(u)),'low',900)*np.exp(-u*12)*.5
B=60/124
# 0-1.2 çarpışma; 1.3'ten sonra ritim; 4.4-6.4 tarama; 6.45 düşüş
ek(vuh(.6),.02,.35);ek(gum(),.62,.9)
bas=[55,55,65.41,49]
b0=1.55
for i in range(int((D-b0-.6)/B)):
    a=b0+i*B
    if 4.45<a<6.4:
        ek(hat(),a,.16);continue
    ek(kick(),a,.75);ek(hat(),a+B/2,.2,.2)
    if i%2:ek(clap(),a,.32)
    if a>6.4:ek(hat(.03),a+B/4,.1,-.3);ek(hat(.03),a+3*B/4,.1,.3)
    k=bas[(i//4)%4]
    for h in(0,.5,.75):ek(nota(k*2,B*.42),a+h*B,.24)
    if a>6.4:
        for h,m in((0,8),(.5,12),(1-.25,9.6)):ek(nota(k*m/2*1.0,B*.5),a+h*B,.07,.35*(1 if h else -1))
u=np.arange(int(1.95*R))/R;ek((np.sin(2*np.pi*(300*u+260*u**2))*.4+f(rng.normal(0,1,len(u)),'band',[1500,6000])*.25)*(.25+.75*u/1.95),4.45,.22)
for i in range(16):ek(np.sin(2*np.pi*1900*np.arange(int(.03*R))/R)*np.exp(-np.arange(int(.03*R))/R*120),4.5+i*.115,.12)
ek(vuh(.7),5.75,.4);ek(gum(),6.45,.8)
for i in range(14):ek(np.sin(2*np.pi*(700+60*i)*np.arange(int(.05*R))/R)*np.exp(-np.arange(int(.05*R))/R*70),6.5+1.35*(1-(1-i/14)**.45),.1)
ek(gum(),7.88,.55);ek(vuh(.25,-1),8.7,.25,-.4);ek(vuh(.25,-1),9.05,.25,.4);ek(vuh(.45),10.9,.35);ek(gum(),11.3,.7)
x=np.stack([L,Rr],1);x=np.tanh(x*1.25);x*=np.minimum(1,(D-t)/.7)[:,None];x*=.89/np.abs(x).max();import sys;wavfile.write(sys.argv[1],R,(x*32767).astype(np.int16))
