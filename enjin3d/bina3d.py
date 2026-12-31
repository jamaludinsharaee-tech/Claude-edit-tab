"""Bina video 3D: python3 enjin3d/bina3d.py <folder projek> [--audio] [--lebar 1080]
--audio: tukar bunyi sahaja tanpa render semula gambar."""
import json,os,subprocess,sys,wave,glob,shutil
import numpy as np
E=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(E,'..','enjin'))
from suara import load,active,trim,split_dialog,rapat
if len(sys.argv)<2:sys.exit(__doc__)
R=os.path.abspath(sys.argv[1]);P=lambda *a:os.path.join(R,*a);AUDIO='--audio' in sys.argv
LB=int(sys.argv[sys.argv.index('--lebar')+1]) if '--lebar' in sys.argv else 1080
FPS=30;SR=48000;os.makedirs(P('.cache'),exist_ok=True);os.makedirs(P('output'),exist_ok=True)
cfg=json.load(open(P('config.json'),encoding='utf-8'));G=cfg['baris'];B=[b for b in G if b.get('teks')];n=len(B)
# ---------- suara ----------
def sebut(s): # panjang ikut sebutan: RM200 -> dua ratus ringgit, PIBG -> pi ai bi ji
    import re
    s=s.replace('RM200','dua ratus ringgit');return re.sub(r'\b[A-Z]{2,}\b',lambda m:' '.join('p'+c for c in m[0]),s)
def find(k):
    f=[q for q in glob.glob(P('suara',k+'.*')) if q.lower().endswith(('.mp3','.wav','.m4a'))];return f[0] if f else None
each=[find(f'{i+1:02d}') for i in range(n)];one=find('penuh');V=None
if all(each):V=[trim(load(f)) for f in each]
elif any(each):sys.exit('Suara tak lengkap: perlu 01 hingga %02d'%n)
elif one:
    x0=load(one);Bs=([{**b,'teks':sebut(b['teks'])} for b in B] if cfg.get('gaya')=='info' else B);V=[];p=0;q0=0
    for k,s in [*sorted((int(k)-1,s) for k,s in cfg.get('pisah',{}).items()),(n,len(x0)/SR)]: # pisah: {"9": 47.3} = baris 9 bermula selepas saat 47.3
        seg=x0[q0:int(s*SR)];V+=split_dialog(seg,Bs[p:k]) if k-p>1 else [trim(seg)];p=k;q0=int(s*SR)
if V:
    if cfg.get('jedaMaks'):V=[rapat(v,cfg['jedaMaks']) for v in V]
    rms=[np.sqrt((v[np.repeat(active(v),480)[:len(v)].nonzero()[0]]**2).mean()) for v in V];md=np.median(rms)
    V=[v*float(np.clip((md/q)**.7,.5,2)) for v,q in zip(V,rms)]
    for v in V:v[-2400:]*=np.linspace(1,0,2400);v[:240]*=np.linspace(0,1,240)
# ---------- garis masa: tempoh syot ikut suara ----------
INFO=cfg.get('gaya')=='info';SY=[];vi=0;at=0.;ln=[]
for b in G:
    base=sum(s for _,s in b['syot']);v=None
    if INFO:base=len(b['teks'])/12.5+.6
    if b.get('teks'):v=vi;vi+=1
    d=max(base*.75,len(V[v])/SR+.32) if V and v is not None else base
    ln.append((at,d,b,v))
    tw=sum(q for _,q in b['syot'])
    for s,q in b['syot']:SY.append([s,at,q*d/tw,b,v]);at+=q*d/tw
T=round(at*FPS);print('Tempoh',round(T/FPS,2),'s | suara:',bool(V),'| syot',len(SY))
def bukaan(v,q,d): # mulut 0-2 pada saat q dalam baris
    if V:
        x=V[v];a=int((q-.1)*SR);
        if a<0 or a>=len(x):return 0
        e=np.sqrt((x[max(0,a-800):a+800]**2).mean())/puncak[v];return int(e>.18)+int(e>.62)
    if q<.2 or q>d-.5:return 0
    z=abs(np.sin(np.pi*q*4.3))*(.75+.25*np.sin(q*9+v));return int(z>.3)+int(z>.72)
if V:puncak=[np.percentile([np.sqrt((x[i:i+1600]**2).mean()) for i in range(0,max(1,len(x)-1600),800)],90) for x in V]
_fr={}
def frasa(b,v): # [(perkataan pertama, terakhir+1, mula, tamat)] mengikut jeda sebenar dalam suara
    if v in _fr:return _fr[v]
    w=b['teks'].split();c=[0]+[i+1 for i,z in enumerate(w) if z[-1] in '.,?!' and i<len(w)-1]+[len(w)];x=V[v]
    try:m=split_dialog(x,[{'teks':sebut(' '.join(w[a:z]))} for a,z in zip(c,c[1:])],True) if len(c)>2 else [0,len(x)]
    except SystemExit:c=[0,len(w)];m=[0,len(x)]
    _fr[v]=[(a,z,s/SR,e/SR) for a,z,s,e in zip(c,c[1:],m,m[1:])];return _fr[v]
def kata(b,v,q,d): # indeks perkataan yang sedang disebut
    if V:
        w=b['teks'].split();a0=active(V[v]);y=q-.1
        for a,z,s,e in frasa(b,v):
            if y<e or z==len(w):
                c=np.cumsum(a0[int(s*100):max(int(s*100)+1,int(e*100))]);g=np.cumsum([len(sebut(k))+1.5 for k in w[a:z]])
                return min(z-1,a+int(np.searchsorted(g/g[-1],c[int(np.clip((y-s)*100,0,len(c)-1))]/max(1,c[-1]))))
    w=b['teks'].split();g=np.cumsum([len(sebut(z))+2+(0 if V else 5*(z[-1] in '.?!')+3*(z[-1]==',')) for z in w])
    if V:a=active(V[v]);c=np.cumsum(a);u=c[int(np.clip((q-.05)*100,0,len(c)-1))]/c[-1]
    else:u=np.clip((q-.1)/(d-.5),0,1)
    return min(len(w)-1,int(np.searchsorted(g/g[-1],u)))
def potong(w): # kumpulan sari kata pendek
    o=[[]]
    for z in w:
        if o[-1] and (len(' '.join(o[-1]+[z]))>23 or o[-1][-1][-1] in '.?!'):o.append([])
        o[-1].append(z)
    for i in range(1,len(o)): # elak baris tinggal satu perkataan
        if len(o[i])==1 and len(o[i-1])>2 and o[i-1][-1][-1] not in '.?!':o[i].insert(0,o[i-1].pop())
    return o
WR={'Pemandu':'#ffd23c','Kawan':'#7fe3f0','Orang ramai':'#ffd23c'}
if V:print('Baris:',[round(len(v)/SR,2) for v in V])
jobs=[];si=0
for f in range(T):
    t=(f+.5)/FPS
    while si<len(SY)-1 and t>=SY[si+1][1]:si+=1
    s,a,d,b,v=SY[si];L=next(q for q in reversed(ln) if t>=q[0]);j=dict(n=f,syot=s,t=t-a,D=d,m=0,tanda=cfg.get('watermark',''))
    if v is not None:j['m']=bukaan(v,t-L[0],L[1])
    if INFO:
        q=t-L[0];i=kata(b,v,q,L[1]);j['kata']=i;z=0
        for g in potong(b['teks'].split()):
            if i<z+len(g):j['kar']=[g,i-z];break
            z+=len(g)
        j['pil']=[[s,[235,365][y],[58,44][y],w,float(min(1,max(0,(q-[0,L[1]*.3][y]+(9 if L[2].get('sama') and y==0 else 0))/.35)))] for y,(s,w) in enumerate(b['pil'])]
        if b.get('undi') and q>L[1]*b['undi']:j['undi']=float(min(1,(q-L[1]*b['undi'])/.7))
    elif b.get('teks'):j['teks']=b['teks'];j['warna']=WR.get(b['siapa'],'#fff')
    if t<2.2 and cfg.get('tajuk'):j['tajuk']=cfg['tajuk'];j['tajukA']=float(min(1,(2.2-t)/.3))
    if T-f<9:j['gelap']=1-(T-f)/9
    jobs.append(j)
if INFO: # masa (dalam syot) setiap perkataan mula disebut, untuk munculkan prop tepat pada katanya
    from itertools import groupby
    for (at0,s),gr in groupby(jobs,key=lambda j:(round(j['n']/FPS+.5/FPS-j['t'],3),j['syot'])):
        gr=list(gr);mu={}
        for j in gr:mu.setdefault(j['kata'],j['t'])
        for w in range(max(mu)):mu.setdefault(w,min(v for k,v in mu.items() if k>w))
        for j in gr:j['mula']=mu
# ---------- bunyi (semua disintesis) ----------
L=int(T/FPS*SR);rg=np.random.default_rng(4);fx=np.zeros(L+SR*4);mus=np.zeros(L+SR*4)
hz=lambda m:440*2**((m-69)/12)
def put(buf,at,x,amp=1.):
    a=max(0,int(at*SR));x=x[:max(0,len(buf)-a)];buf[a:a+len(x)]+=x*amp
tt=lambda d:np.arange(int(d*SR))/SR
env=lambda q,d,a=.02,r=.08:np.minimum(1,q/a)*np.clip((d-q)/r,0,1)
def lp(x,f):  # penapis FFT licin
    X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(w/f)**4),len(x))
def bp(x,lo,hi):return lp(x,hi)-lp(x,lo)
def norm(x):return x/(np.abs(x).max()+1e-9)
def enjin(d,f0,f1,kasar=.5):
    q=tt(d);f=f0*(f1/f0)**(q/d)*(1+.012*np.sin(q*43));p=np.cumsum(f)/SR;x=sum(((p*k)%1-.5)/k**.6 for k in(1,2,3,.5))+kasar*bp(rg.normal(size=len(q)),80,900)*3;return norm(np.tanh(lp(x,1500)*1.4))*env(q,d,.04,.12)
def desir(d,lo,hi):q=tt(d);return norm(bp(rg.normal(size=len(q)),lo,hi))*np.sin(np.pi*q/d)**1.5
def brek(d):q=tt(d);f=1250+140*np.sin(q*31)+60*np.sin(q*97)-250*q/d;p=2*np.pi*np.cumsum(f)/SR;return norm((np.sin(p)+.5*np.sin(2.02*p)+.3*np.sin(3.1*p))*(.6+.4*lp(rg.normal(size=len(q)),60)*20)+bp(rg.normal(size=len(q)),900,3500)*2)*env(q,d,.05,.25)
def geser(d):q=tt(d);n0=rg.normal(size=len(q));x=sum(bp(n0,f*.97,f*1.03)*g for f,g in((640,5),(1130,6),(1870,6),(2950,5),(4300,3)))+bp(n0,300,5000)*.5;return norm(x*(.45+np.clip(lp(rg.normal(size=len(q)),14)*60,-.4,.6)))*env(q,d,.03,.1)
def api(d):q=tt(d);x=lp(rg.normal(size=len(q)),420)*4;c=(rg.random(len(q))<.0006)*rg.normal(size=len(q))*6;return norm(x+lp(c,5000))*env(q,d,.1,.2)
def dentum(f=60,d=.5,k=1):q=tt(d);return np.sin(2*np.pi*(f*q+6*(1-np.exp(-q*30))))*np.exp(-q*9)+k*.5*lp(rg.normal(size=len(q)),1800)*np.exp(-q*25)
def hon(f,d):q=tt(d);return norm(sum(np.sign(np.sin(2*np.pi*f*r*q))*.5+np.sin(2*np.pi*f*r*q) for r in(1,1.26)))*env(q,d,.01,.03)
def loceng(d=.5):q=tt(d);return(np.sin(2*np.pi*2350*q)+.6*np.sin(2*np.pi*3710*q))*np.exp(-q*9)*(1+.5*np.sin(2*np.pi*22*q))
def sorak(d):
    q=tt(d);x=np.zeros(len(q))
    for i in range(16):
        f=rg.uniform(190,420)*(1+.05*np.sin(q*rg.uniform(4,9)+i));p=np.cumsum(f)/SR;s=(p%1)-.5;x+=bp(s,600,1500)+.4*bp(s,2200,3200)
    return norm(x+bp(rg.normal(size=len(q)),700,2600)*2)*env(q,d,.25,.5)
def petik(m,d=.5,b=1.):q=tt(d);return sum(np.sin(2*np.pi*hz(m)*k*q)*b/k**1.3*np.exp(-q*(5+k*2.5)) for k in range(1,7))*np.minimum(1,q/.003)
def tromba(m,d,jatuh=0):q=tt(d);f=hz(m)*2**(-jatuh*q/d/12)*(1+.012*np.sin(2*np.pi*5.5*q)*np.minimum(1,q*3));p=np.cumsum(f)/SR;return norm(lp((p%1)-.5,1100))*env(q,d,.04,.12)
for i,(s,a,d,b,v) in enumerate(SY):
    if s in('depan','belakang','jet','f1'):put(fx,a,enjin(d,95+i*22,150+i*30),.16)
    if s=='belakang':put(fx,a,api(d),.16);put(fx,a,dentum(50),.35)
    if s=='jet':put(fx,a-.1,desir(d+.3,250,3500),.42)
    if s=='f1':put(fx,a,norm(lp(enjin(d,520,330,.1),4000)),.14)
    if s=='datang':put(fx,a,enjin(d,70,210)*np.linspace(.1,1,int(d*SR)),.28)
    if s=='brek':put(fx,a,brek(d),.2)
    if s=='bonggol':put(fx,a,dentum(42,1.1),.7);[put(mus,a+.02,tromba(m,1.0),.16) for m in(38,44,50)]
    if s in('pelan','api','sakit','jem','kawan','pandu','makcik','basikal','siput','akhir'):
        k={'pelan':.16,'api':.24,'sakit':.09,'jem':.1,'akhir':.24}.get(s,.035);o=d*.62 if s=='pelan' else d*.35 if s=='akhir' else 0;put(fx,a+o,geser(d-o),k);put(fx,a+o,api(d-o),k*.8)
    if s=='jem':[put(fx,a+x*d,hon(f,q),g) for x,f,q,g in((.08,392,.22,.1),(.22,392,.35,.1),(.42,494,.18,.07),(.55,330,.5,.09),(.8,440,.25,.06))]
    if s=='basikal':put(fx,a+.25,loceng(),.13);put(fx,a+.48,loceng(),.13)
    if s=='siput':[put(fx,a+x,petik(m,.25),.13) for x,m in((.25,84),(.45,88),(.65,91))]
    if s=='marah':put(fx,a,enjin(d,55,120),.1)
    if s=='undur':put(fx,a,enjin(d,190,90),.18);[put(fx,a+x*.28,hon(1100,.13),.045) for x in range(4)]
    if s=='pecut':put(fx,a,enjin(d,80,330),.3);put(fx,a,brek(.45),.09)
    if s=='lompat':put(fx,a+d*.12,dentum(55,.8),.8);put(fx,a+d*.1,desir(d*.8,200,2200),.25);put(fx,a+.1,sorak(d-.1),.2)
    if s=='gelak':put(fx,a,dentum(50,.6),.6)
    if s=='beratus':[put(mus,a+.75+k*.42,tromba(m,.4 if k<3 else 1.1,0 if k<3 else 2),.24) for k,m in enumerate((58,57,56,55))]
    if s=='meter':put(fx,a,enjin(d,140,520),.24)
    if s=='kancil':put(fx,a,enjin(d,480,560),.24);[put(fx,a+x*.106,dentum(75,.12),.16) for x in range(int(d/.106))]
    if s=='hilang':put(fx,a,desir(min(d,1.2),300,3000),.5);put(fx,a,enjin(d,520,240)*np.exp(-tt(d)*2.2),.3);[put(fx,a+x*.12,dentum(75,.12),.14*np.exp(-x*.25)) for x in range(10)]
    if s=='terkejut':put(fx,a+.02,dentum(48,.7),.4)
    if s=='raja':[put(mus,a+.05+k*.13,petik(m,.9),.22) for k,m in enumerate((60,64,67,72))]
# muzik: rancak semasa aksi, petikan lucu semasa tersangkut
AK={'depan','belakang','jet','f1','undur','pecut','lompat','meter','kancil','hilang'};SEPI={'bonggol','cemas','beratus','mak','terkejut','brek'}
def drum(k):q=tt(.18);return dentum(58,.3,0) if k==0 else bp(rg.normal(size=len(q)),900,6000)*np.exp(-q*22)*2.5 if k==1 else (rg.normal(size=len(q))-lp(rg.normal(size=len(q)),5000))*np.exp(-q*70)*.6
if INFO: # muzik ringan ceria (F-Bb-C) + bunyi kecil
    e=60/104/2;ak=[(53,57,60),(58,62,65),(55,58,62),(48,52,55)];n8=int(T/FPS/e)
    for i in range(n8):
        c=ak[(i//8)%4];h=i*e
        if i%8 in(0,3,6):put(mus,h,petik(c[0]-12,.6),.5)
        if i%2 or i%8==4:[put(mus,h,petik(m+12,.35),.13) for m in c]
        if i%8 in(0,4):put(mus,h,drum(0),.35)
        if i%8 in(2,6):put(mus,h,drum(1),.09)
        r=[0,None,2,1,None,2,None,1][i%8]
        if r is not None and (i//32)%2:put(mus,h,petik(c[r]+24,.4),.2)
    pop=lambda f=520:(lambda q:np.sin(2*np.pi*(f*q+900*q*q))*np.exp(-q*28))(tt(.14))
    deng=lambda:(lambda q:sum(np.sin(2*np.pi*f*q)*g for f,g in((880,1),(1320,.6),(1760,.3)))*np.exp(-q*7))(tt(.6))
    for a,d,b,v in ln:
        put(fx,a,pop(),.18);put(fx,a+d*.3,pop(660),.14)
        if b.get('undi'):put(fx,a+d*b['undi'],pop(),.2);put(fx,a+d*b['undi']+.3,pop(700),.2)
        for w,s in b.get('bunyi',[]):
            h=next((f/FPS for f in range(int(a*FPS),T) if jobs[f].get('kata',0)>=w and jobs[f]['syot'] in dict(b['syot'])),a)
            put(fx,h,{'dentum':lambda:dentum(60,.5),'deng':deng,'desir':lambda:desir(.45,400,4000),'syiling':lambda:loceng(.5),'sorak':lambda:sorak(1.6)}[s](),{'dentum':.6,'deng':.12,'desir':.22,'syiling':.12,'sorak':.13}[s])
for s,a,d,b,v in SY:
    if INFO or s in SEPI:continue
    if s in AK:
        e=60/150/2;z=0;j0=int(np.ceil(a/e))
        while (j0+z)*e<a+d-.03:
            j=j0+z;h=j*e;rt=[40,40,43,45][(j//8)%4];put(mus,h,norm(lp(((tt(e*.9)*hz(rt))%1)-.5,900))*env(tt(e*.9),e*.9,.004,.03),.3)
            if j%4==0:put(mus,h,drum(0),.8)
            if j%4==2:put(mus,h,drum(1),.4)
            put(mus,h,drum(2),.13)
            if j%2==0:[put(mus,h,petik(rt+24+x,.22),.12) for x in(0,7)]
            z+=1
    else:
        e=60/116/2;j0=int(np.ceil(a/e));z=0;mel=[60,None,67,63,None,66,67,None,58,None,65,62,None,64,65,None]
        while (j0+z)*e<a+d-.05:
            j=j0+z;h=j*e
            if j%2==0:put(mus,h,petik([36,43,34,41][(j//2)%4]+12,.4),.36)
            if mel[j%16]:put(mus,h,petik(mel[j%16]+12,.3),.22)
            z+=1
fx=fx[:L];mus=mus[:L];ps=10**(cfg.get('muzik',{}).get('paras',0)/20);mus=mus/np.sqrt((mus**2).mean())*.07*ps
if V:
    vo=np.zeros(L)
    for a,d,b,v in ln:
        if v is not None:k=int((a+.1)*SR);x=V[v][:L-k];vo[k:k+len(x)]+=x
    vo*=.13/np.sqrt((vo[np.abs(vo)>.01]**2).mean());k=int(.1*SR);c=np.cumsum(np.concatenate([np.zeros(k),np.abs(vo),np.zeros(k)]));dk=1-.55*np.clip((c[2*k:]-c[:-2*k])/(2*k)/.03,0,1);dk=dk[:L]
    mix=(fx*.8+mus)*dk+vo
else:mix=fx+mus*1.4
w=np.tanh(mix*1.1);w*=np.clip((L-np.arange(L))/(.25*SR),0,1);r=np.roll(w,int(.0004*SR))
st=np.clip(np.stack([w,r],1)/max(1,np.abs(w).max()/.95),-1,1)
with wave.open(P('.cache','mix.wav'),'wb') as q:q.setnchannels(2);q.setsampwidth(2);q.setframerate(SR);q.writeframes((st*32767).astype('<i2').tobytes())
AF='loudnorm=I=%d:TP=-1.5:LRA=11'%(-14 if V else -17)
j=subprocess.run(['ffmpeg','-hide_banner','-i',P('.cache','mix.wav'),'-af',AF+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(j[j.rindex('{'):])
AF+=f":measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
out=P('output','video-dengan-suara.mp4' if V else 'video-tanpa-suara.mp4');fr=P('.cache','bingkai');jf=P('.cache','kerja.json');AA=['-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart']
if AUDIO:
    if not os.path.exists(jf) or json.load(open(jf))!=jobs:sys.exit('Garis masa berubah, perlu render penuh (tanpa --audio)')
    subprocess.run(['ffmpeg','-y','-v','error','-i',out,'-i',P('.cache','mix.wav'),'-map','0:v','-map','1:a','-c:v','copy','-af',AF,*AA,out+'.baru.mp4'],check=True);os.replace(out+'.baru.mp4',out);sys.exit(print('Siap (audio sahaja)'))
if '--garis' in sys.argv:json.dump(jobs,open(jf,'w'));sys.exit('Garis masa sahaja')
# ---------- gambar ----------
if not os.path.isdir(os.path.join(E,'node_modules')):subprocess.run(['npm','i','--silent'],cwd=E,check=True)
shutil.rmtree(fr,ignore_errors=True);json.dump(jobs,open(jf,'w'))
g=subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()
subprocess.run(['node',os.path.join(E,'render.js'),R,jf,fr,str(LB),str(max(1,(os.cpu_count() or 2)-1))],check=True,env={**os.environ,'NODE_PATH':g})
if len(os.listdir(fr))!=T:sys.exit('Bingkai tak lengkap')
subprocess.run(['ffmpeg','-y','-v','error','-framerate',str(FPS),'-i',os.path.join(fr,'%05d.jpg'),'-i',P('.cache','mix.wav'),'-af',AF,'-vf','scale=1080:1920:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-profile:v','high','-preset','medium','-crf','18','-maxrate','14M','-bufsize','28M','-g','60','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',*AA,out],check=True)
shutil.rmtree(fr);ts=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s//60%60,s%60,round(s%1*1000)%1000)
open(P('output','sarikata.srt'),'w',encoding='utf-8').write('\n'.join(f"{i+1}\n{ts(a)} --> {ts(a+d)}\n{b['siapa']}: {b['teks']}\n" for i,(a,d,b,v) in enumerate(q for q in ln if q[3] is not None)))
print('Siap:',os.path.normpath(out))
