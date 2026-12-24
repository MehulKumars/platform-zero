"""The soundtrack, made from nothing but maths. 112 beats a minute, D major."""
import json, os, numpy as np
os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.film'), exist_ok=True); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.film'))
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; B=60/112; rng=np.random.default_rng(7)
SCENES=[('a',56),('b1',10),('b2',16),('b3',14),('b4',8),('b5',10),('c1',10),('c2',8),('c3',12)]
TOTAL=sum(n for _,n in SCENES); N=int((TOTAL*B+.1)*SR); at={}; t=0
for k,n in SCENES: at[k]=t; t+=n
bus={k:np.zeros((N,2)) for k in ['keys','pad','bass','drum','arp','fx','ui']}
f=lambda m:440*2**((m-69)/12)
def lp(x,c,o=2): return sosfilt(butter(o,min(c,SR/2.1),fs=SR,output='sos'),x,axis=0)
def hp(x,c,o=2): return sosfilt(butter(o,c,'high',fs=SR,output='sos'),x,axis=0)
def put(b,s,x,g=1,pan=0):
    i=int(s*SR)
    if i<0 or i>=N: return
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    x=x[:N-i]; bus[b][i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
def key(m,d=1.6,v=1):          # a soft electric piano
    t=T(d); w=2*np.pi*f(m); mod=np.sin(w*t)*(1.5*v)*np.exp(-t*3.5); bell=np.sin(w*7*t)*.30*v*np.exp(-t*14)
    return np.sin(w*t+mod+bell)*np.exp(-t*2.3)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)
def pluck(m,d=.5,v=1):
    t=T(d); w=f(m); x=sum(np.sin(2*np.pi*w*h*t+h)/h**.95*np.exp(-t*(6+h*2.2)) for h in range(1,9)); return x*np.minimum(1,t/.002)*v*np.minimum(1,(d-t)/.03)
def pad(m,d):
    t=T(d); x=np.zeros((len(t),2))
    for c,det in enumerate([(-.09,.05),(-.05,.09)]):
        for q in det:
            w=f(m+q); x[:,c]+=sum(np.sin(2*np.pi*w*h*t+rng.random()*6)/h**1.35 for h in range(1,11))
    e=np.minimum(1,t/(d*.28))*np.minimum(1,(d-t)/(d*.3)); return x*e[:,None]
def bass(m,d): t=T(d); w=2*np.pi*f(m); return np.tanh(1.9*(np.sin(w*t)+.55*np.sin(2*w*t)*np.exp(-t*4)+.25*np.sin(3*w*t)*np.exp(-t*7)))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.05)*np.exp(-t*.7)
def kick(): t=T(.34); return np.sin(2*np.pi*(46*t+(120/34)*(1-np.exp(-t*34))))*np.exp(-t*11)*np.minimum(1,t/.0015)+.12*hp(rng.normal(size=len(t)),2500)*np.exp(-t*380)
def clap():
    t=T(.24); n=hp(lp(rng.normal(size=(len(t),2)),7800),1100); e=sum(np.exp(-np.maximum(0,t-o)*(170 if o<.02 else 24))*(t>=o) for o in(0,.010,.021)); return n*e[:,None]*.5
def hat(o=False): t=T(.22 if o else .06); return hp(rng.normal(size=len(t)),8200,4)*np.exp(-t*(17 if o else 85))
def rise(d,g=1): t=T(d); x=rng.normal(size=(len(t),2)); y=np.zeros_like(x); K=24; L=len(t)//K
def sweep(d,up=True):
    t=T(d); k=t/d if up else 1-t/d; n=rng.normal(size=(len(t),2)); a=lp(n,900); b=hp(lp(n,5200),900); return (a*(1-k)[:,None]+b*k[:,None])*((k**2.4)[:,None])*np.minimum(1,(d-t)/.02)[:,None]
def boom(): t=T(1.8); return np.sin(2*np.pi*(38*t+(60/6)*(1-np.exp(-t*6))))*np.exp(-t*2.4)*np.minimum(1,t/.004)
# chords, one a bar: Dmaj9, Bm9, Gmaj9, A6sus
CH=[(38,[57,61,64,66]),(35,[57,61,62,66]),(31,[59,62,66,69]),(33,[59,62,64,69])]
ARP=[0,2,1,3,2,1,3,2]
bars=TOTAL//4
for b in range(bars+1):
    s=b*4; root,ch=CH[b%4]; ts=s*B
    if s>=TOTAL: break
    last=s>=at['c3']; full=(24<=s<44) or (56<=s<at['b4']) or (at['b4']<=s<at['c2']); mid=12<=s<24 or 44<=s<56 or last
    d=min(4*B*1.25,(TOTAL-s)*B)
    if last and s>=TOTAL-8:   # settle on D
        root,ch=CH[0]
    for m in ch: put('pad',ts,pad(m,d),.030 if s<12 else .026); 
    put('pad',ts,pad(root+12,d),.020)
    # piano
    pat=[(0,1),(1.5,.7),(2.5,.8)] if (full or mid) else [(0,.9)]
    if not(last and s>=TOTAL-4):
        for o,v in pat:
            for i,m in enumerate(ch): put('keys',ts+o*B+i*.009+rng.random()*.004,key(m,1.7,v),.095*v,(i-1.5)*.22)
    if mid or full:
        if not(last and s>=TOTAL-8):
            for o,d2,oct in [(0,1.4,0),(1.5,.45,0),(2.5,.9,0),(3.5,.42,12 if b%2 else 7)]: put('bass',ts+o*B,bass(root+oct,d2*B),.150 if full else .12)
        else: put('bass',ts,bass(root,3.6*B),.13)
    for i in range(8):
        if (full or mid or s>=4) and not(last and s>=TOTAL-6):
            m=ch[ARP[(i+b)%8]]+12; put('arp',ts+i*.5*B,pluck(m,.5,.7+.3*(i%2==0)),.070 if not full else .095,.55*np.sin(i*1.7+b))
        if full and i%2==1: put('arp',ts+(i*.5+.25)*B,pluck(ch[(i+b)%4]+24,.3,.6),.022,-.5*np.sin(i))
    if full or (mid and s<56 and not last):
        for o in range(4): put('drum',ts+o*B,kick(),.44 if full else .32)
        if full:
            for o in (1,3): put('drum',ts+o*B,clap(),.42)
            for i in range(8): put('drum',ts+(i*.5+(.012 if i%2 else 0))*B,hat(i in(3,7)and b%2==1),(.20 if i%2 else .09),.25)
            for i in range(16): put('drum',ts+i*.25*B,hat(),.035*(1.4 if i%4==2 else .7),-.4)
    # a small lift into each new part
for s,l in [(24,2),(56,3),(at['b2'],1),(at['b4'],2),(at['c1'],2),(at['c3'],3)]: put('fx',(s-l)*B,sweep(l*B),.055 if l<3 else .08); put('fx',s*B,boom(),.20 if l>1 else .1)
put('fx',at['c2']*B,sweep(.9,False),.03)
# interface sounds: quiet and dry
def tick(p=1): t=T(.05); return np.sin(2*np.pi*1700*p*t)*np.exp(-t*170)+.35*hp(rng.normal(size=len(t)),3000)*np.exp(-t*420)
def tap(p=1): t=T(.12); return (np.sin(2*np.pi*(620*p*t+3.2*(1-np.exp(-t*60))))*np.exp(-t*52))+.25*hp(rng.normal(size=len(t)),2200)*np.exp(-t*300)
for k,n in SCENES:
    p=f'{k}.json'
    if not os.path.exists(p): continue
    for tt,what in json.load(open(p))['events']:
        x=at[k]*B+tt
        if what=='key': put('ui',x,tick(.85+.3*rng.random()),.045,.1)
        elif what=='down': put('ui',x,tap(),.10)
if os.path.exists('b2.json'):
    ok=[e for e in json.load(open('b2.json'))['events'] if e[1]=='click'][-1][0]+.22
    for i,m in enumerate([78,81,86,90]): put('ui',at['b2']*B+ok+i*.07,key(m,1.2,.5),.075,(i-1.5)*.3)
ok5=None
if os.path.exists('b5.json'):
    ok5=[e for e in json.load(open('b5.json'))['events'] if e[1]=='click'][-1][0]+.08
    for i,m in enumerate([76,81,85]): put('ui',at['b5']*B+ok5+i*.07,key(m,1.1,.5),.07,(i-1)*.3)
# the room, and the pump: everything but the drums ducks a little on each kick
L=int(2.2*SR); tt=np.arange(L)/SR; ir=np.stack([lp(rng.normal(size=L),5200)*np.exp(-tt*3.1) for _ in range(2)],1); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
wet=lambda x,g:np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)*g
duck=np.ones(N)
for b in range(bars+1):
    s=b*4
    if (24<=s<44) or (56<=s<at['c2']):
        for o in range(4):
            i=int((s+o)*B*SR); n=int(.30*SR); 
            if i<N: q=1-.38*(1-np.linspace(0,1,n))**1.6; duck[i:i+n]=np.minimum(duck[i:i+n],q[:max(0,N-i)][:n])
bus['pad']=lp(bus['pad'],4200); bus['bass']=lp(bus['bass'],1500); bus['arp']=lp(bus['arp'],11000)
# the opening is muffled, and opens as the camera pulls back
n=int(12*B*SR); k=np.linspace(0,1,n)[:,None]**1.5
for q in ('keys','arp'): bus[q][:n]=lp(bus[q],700)[:n]*(1-k)+bus[q][:n]*k
mix=(bus['pad']+bus['bass'])*duck[:,None]+(bus['keys']+bus['arp'])*(.35+.65*duck)[:,None]+bus['drum']+bus['fx']+bus['ui']
mix+=wet(bus['keys'],.30)+wet(bus['arp'],.45)+wet(bus['pad'],.25)+wet(bus['drum'],.035)+wet(bus['ui'],.16)+wet(bus['fx'],.2)
mix=hp(mix,28); e=np.ones(N); a=int(.05*SR); e[:a]=np.linspace(0,1,a); z=int(2.4*SR); e[-z:]=np.linspace(1,0,z)**1.4; mix*=e[:,None]
mix/=np.percentile(np.abs(mix),99.7); mix=np.tanh(mix*.80)*.86
wavfile.write('music.wav',SR,(np.clip(mix,-1,1)*32767).astype(np.int16)); print('len',N/SR,'beats',TOTAL,{k:round(float(np.sqrt((v**2).mean())),4) for k,v in bus.items()})
