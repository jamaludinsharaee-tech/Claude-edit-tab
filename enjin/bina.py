"""Bina video: python3 enjin/bina.py <folder projek>  (rujuk README.md)
Tambah --audio untuk tukar bunyi sahaja tanpa render semula gambar."""
import json,multiprocessing as mp,os,subprocess,sys,wave,glob
import numpy as np, cv2
E=os.path.dirname(os.path.abspath(__file__))
if len(sys.argv)<2:sys.exit(__doc__)
R=os.path.abspath(sys.argv[1]);P=lambda *a:os.path.join(R,*a)
C=P('.cache');FPS=30;SR=48000;W,H=1080,1920
os.makedirs(C,exist_ok=True);os.makedirs(P('output'),exist_ok=True)
cfg=json.load(open(P('config.json'),encoding='utf-8'));B=cfg['babak'];N=len(B)
root=subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()
AUDIO='--audio' in sys.argv
if not AUDIO:subprocess.run(['node',os.path.join(E,'lapisan.js'),R],check=True,env={**os.environ,'NODE_PATH':root})

# ---------- suara ----------
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True)
    return np.frombuffer(r.stdout,np.float32).copy()
def active(x,win=480):
    n=len(x)//win;e=np.sqrt((x[:n*win].reshape(n,win)**2).mean(1)+1e-12);return e>max(e.max()*.03,1e-4)
def trim(x):
    """Buang senyap dan nafas halus: mula 0.12 s sebelum perkataan pertama, tamat 0.2 s selepas yang terakhir."""
    n=len(x)//480;e=np.sqrt(np.convolve((x[:n*480].reshape(n,480)**2).mean(1),np.ones(5)/5,'same'));m=e.max()
    s=np.flatnonzero(e>m*.12)[0];z=np.flatnonzero(e>m*.04)[-1];return x[max(0,s*480-5760):(z+1)*480+9600]
def split(x,n):
    """Pecah satu fail suara ikut n-1 senyap terpanjang."""
    x=trim(x);a=active(x);g=[];s=None
    for i,v in enumerate(a):
        if not v and s is None:s=i
        if v and s is not None:g.append((i-s,s,i));s=None
    g=sorted(sorted(g,reverse=True)[:n-1],key=lambda q:q[1])
    if len(g)<n-1 or min(q[0] for q in g)<12: sys.exit('Tak jumpa %d jeda jelas dalam suara. Guna fail berasingan suara/01.mp3 ... %02d.mp3'%(n-1,n))
    c=[0]+[(s+e)//2*480 for _,s,e in g]+[len(x)];return [trim(x[c[i]:c[i+1]]) for i in range(n)]
def split_dialog(x,B):
    """Dialog ada jeda di tengah ayat, jadi pilih jeda ikut anggaran panjang setiap baris, bukan jeda terpanjang."""
    x=trim(x);a=active(x);g=[];s=None
    for i,v in enumerate(a):
        if not v and s is None:s=i
        if v and s is not None:
            if i-s>=12:g.append((s,i))
            s=None
    n=len(B);K=len(g)
    if K<n-1:sys.exit('Hanya %d jeda dalam suara, perlu %d. Guna fail berasingan suara/01.mp3 ... %02d.mp3'%(K,n-1,n))
    w=np.array([len(b['teks'])+6+5*b['teks'].count('...') for b in B],float);e=w*(a.sum()/w.sum())
    voiced=np.concatenate([[0],np.cumsum(a)]);P0=[(0,0)]+g+[(len(a),len(a))]
    best=np.full((n+1,K+2),np.inf);best[0,0]=0;prev=np.zeros((n+1,K+2),int)
    for i in range(1,n+1):
        for j in range(i,K+2):
            if (i==n)!=(j==K+1):continue
            gap=0 if i==n else min(P0[j][1]-P0[j][0],100)/50
            for k in range(i-1,j):
                d=voiced[P0[j][0]]-voiced[P0[k][1]];q=best[i-1,k]+np.log(max(d,1)/e[i-1])**2-gap*2
                if q<best[i,j]:best[i,j]=q;prev[i,j]=k
    j=K+1;c=[len(x)]
    for i in range(n,0,-1):j=prev[i,j];c.append(0 if i==1 else sum(P0[j])//2*480)
    c=c[::-1];return [trim(x[c[i]:c[i+1]]) for i in range(n)]
def rapat(x,had):
    """Pendekkan senyap di tengah baris kepada paling lama `had` saat, dengan sambungan lembut."""
    a=active(x);h=int(had*100);o=[];p=0;s=0
    for i in range(1,len(a)):
        if not a[i] and a[i-1]:s=i
        if a[i] and not a[i-1] and s and i-s>h:
            l,r=x[p:(s+h//2)*480].copy(),(i-(h-h//2))*480;l[-480:]*=np.linspace(1,0,480);o.append(l);p=r
            x=x.copy();x[r:r+480]*=np.linspace(0,1,480)
    return np.concatenate(o+[x[p:]])
def find(n):
    f=[q for q in glob.glob(P('suara',n+'.*')) if q.lower().endswith(('.mp3','.wav','.m4a'))];return f[0] if f else None
each=[find(f'{i+1:02d}') for i in range(N)];one=find('penuh');V=None
if all(each):V=[trim(load(f)) for f in each]
elif any(each):sys.exit('Suara tak lengkap: perlu 01 hingga %02d'%N)
elif one:V=split_dialog(load(one),B) if cfg.get('dialog') else split(load(one),N)
if V:V=[rapat(v,b['jedaMaks']) if b.get('jedaMaks') else v for v,b in zip(V,B)]
if V:  # imbangkan bisikan dengan baris biasa (had +-6 dB), pudar pendek di hujung
    rms=[np.sqrt((v[np.repeat(active(v),480)[:len(v)].nonzero()[0]]**2).mean()) for v in V];md=np.median(rms)
    g=[float(np.clip((md/q)**.7,.5,2)) for q in rms];print('gain dB',[round(float(20*np.log10(q)),1) for q in g])
    V=[v*q for v,q in zip(V,g)]
    for v in V:v[-2400:]*=np.linspace(1,0,2400);v[:240]*=np.linspace(0,1,240)
if V:dur=[max(1.3,len(v)/SR+(.30 if i<N-1 else 1.3)) for i,v in enumerate(V)]
else:dur=[b['saat'] for b in B]
F=[round(d*FPS) for d in dur];start=np.cumsum([0]+F);T=int(start[-1]);print('Tempoh',round(T/FPS,2),'s | suara:',bool(V))

# babak yang berkongsi "latar" sebaris dikira satu syot: kamera bersambung, tiada dentum di tengah
gp=[0]
for i in range(1,N):gp.append(gp[-1]+(not B[i].get('latar') or B[i].get('latar')!=B[i-1].get('latar')))
g0=[min(start[j] for j in range(N) if gp[j]==gp[i]) for i in range(N)];gF=[sum(F[j] for j in range(N) if gp[j]==gp[i]) for i in range(N)]
def tiga(v):  # permulaan "tiga, dua, satu" dalam satu baris suara
    a=active(v);q=[];s=0
    for i in range(1,len(a)):
        if not a[i] and a[i-1]:s=i
        if a[i] and not a[i-1] and s:q.append((i-s,i))
    q=sorted(z for _,z in sorted(q,reverse=True)[:2]);return [0]+[z*480/SR+.04 for z in q] if len(q)==2 else None
kira={}
for i,b in enumerate(B):
    if b.get('gerak')=='kira':kira[i]=[round(z*FPS) for z in ((tiga(V[i]) if V else None) or [0,dur[i]/3,dur[i]*2/3])]
def mulut(i):
    """Bukaan mulut 0-2 bagi setiap bingkai, ikut kekuatan suara (atau rentak suku kata jika tiada suara)."""
    t=(np.arange(F[i])+.5)/FPS
    if V:
        e=np.array([np.sqrt((V[i][max(0,int((q-.10)*SR)-800):max(0,int((q-.10)*SR)+800)]**2).mean()) if .10<q<.1+len(V[i])/SR else 0 for q in t]);e/=np.percentile(e[e>0],90)
        return (e>.18).astype(int)+(e>.62)
    z=np.abs(np.sin(np.pi*t*4.3))*(.75+.25*np.sin(t*9+i));z[(t<.2)|(t>dur[i]-.55)]=0;return (z>.3).astype(int)+(z>.72)
gerak=[]
for i,b in enumerate(B):
    k=b.get('gerak');n=np.arange(F[i])
    gerak.append(np.searchsorted(kira[i],n,side='right')-1 if k=='kira' else np.array([0,1,2,1])[((n+start[i]-g0[i])//5)%4] if k=='lambai' else mulut(i) if k=='mulut' else n*0)

# ---------- audio (muzik disintesis, tiada sampel luar) ----------
L=int(T/FPS*SR);t=np.arange(L)/SR;rng=np.random.default_rng(7);mus=np.zeros((L,2))
hz=lambda m:440*2**((m-69)/12)
mz=cfg.get('muzik',{});ch=mz.get('kord',[[45,57,60,64,71],[41,57,60,65,72],[48,55,60,64,74],[43,55,59,62,69]])
bar=60/mz.get('tempo',72)*4
def add(m,at,ln,amp,kind,pan):
    a=int(at*SR);n=min(int(ln*SR),L-a)
    if n<=0:return
    q=np.arange(n)/SR;f=hz(m)
    if kind=='pad':
        s=sum(np.sin(2*np.pi*f*(1+d)*q+d*900)+.25*np.sin(4*np.pi*f*(1+d)*q) for d in(-.003,0,.003))/3
        env=np.minimum(1,q/1.1)*np.clip((ln-q)/1.4,0,1)
    elif kind=='petik':  # petikan tali ala sape
        s=sum(np.sin(2*np.pi*f*k*q*(1+.0002*k*k)+.5*np.sin(38*q)*np.exp(-q*5))*(np.sin(k*.62)/k)*np.exp(-q*(2.2+k*1.3)) for k in range(1,9))*1.5;env=np.minimum(1,q/.002)*np.clip((ln-q)/.08,0,1)
    else:
        s=sum(np.sin(2*np.pi*f*k*q*(1+.0004*k*k))*w*np.exp(-q*(1.3+k*.8)) for k,w in((1,1),(2,.42),(3,.16),(4,.07)));env=np.minimum(1,q/.006)*np.clip((ln-q)/.1,0,1)
    mus[a:a+n,0]+=s*env*amp*(1-pan);mus[a:a+n,1]+=s*env*amp*(1+pan)
def ketuk(at,amp,f0,dec,noise):
    a=int(at*SR);n=min(int(.25*SR),L-a)
    if n>0:
        q=np.arange(n)/SR;x=rng.normal(size=n);x=x-np.convolve(x,np.ones(5)/5,'same');mus[a:a+n]+=((np.sin(2*np.pi*(f0*q+3*(1-np.exp(-q*40))))*(1-noise)+x*noise)*np.exp(-q*dec)*amp)[:,None]
ceria=mz.get('gaya')=='ceria';i=0
while ceria and i*bar<T/FPS:
    c=ch[i%4];e=bar/8;o=i*bar
    for j,m in((0,c[0]-12),(3,c[0]-12),(4,c[2]-12),(6,c[0]-12)):add(m,o+j*e,e*1.8,.15,'piano',0)
    lead=[(0,4),(1,3),(1.5,4),(2,2),(3,3),(4,4),(5,2),(5.5,3),(6,1),(7,2)] if i%2==0 else [(0,2),(1,3),(2,4),(2.5,3),(3,2),(4,3),(5.5,4),(6,3)]
    for j,k in lead:add(c[k]+12,o+j*e+rng.uniform(0,.008),1.1,.13*rng.uniform(.8,1.1),'petik',.2)
    for j in(2,6):[add(m+12,o+j*e,.5,.045,'petik',-.35) for m in c[1:4]]
    for j in range(8):ketuk(o+j*e,.045 if j%2 else .025,900,60,.95)
    for j in(0,4):ketuk(o+j*e,.16,62,14,.03)
    for j in(3,6):ketuk(o+j*e,.07,210,26,.12)
    i+=1
while not ceria and i*bar<T/FPS:
    c=ch[i%4]
    for k,m in enumerate(c):add(m,i*bar,bar+1.4,.05 if k else .1,'pad',(k-2)*.15)
    for j,k in enumerate((1,3,4,2,3,1,4,3)):add(c[k]+12,i*bar+j*bar/8+rng.uniform(0,.012),2.4,.075*rng.uniform(.75,1.1),'piano',(-.3,.3)[j%2])
    i+=1
for s in [start[i] for i in range(1,N) if gp[i]!=gp[i-1]]:  # dentum lembut pada setiap potongan
    a=int(s/FPS*SR);n=min(int(.6*SR),L-a);q=np.arange(n)/SR;mus[a:a+n]+=(np.sin(2*np.pi*(48*q+7*(1-np.exp(-q*22))))*np.exp(-q*9)*.10)[:,None]
for i,k in kira.items():  # muzik senyap semasa kiraan, satu "tik" setiap nombor
    a,z=int(start[i]/FPS*SR),int(start[i+1]/FPS*SR);mus[a:z]*=np.clip(1-np.arange(z-a)/(.15*SR),.06,1)[:,None]
    for j,f in enumerate(k):ketuk((start[i]+f)/FPS,.34,(660,660,990)[j],13,.0)
d=int(.29*SR);echo=mus.copy()
for g in((.10,.04) if ceria else(.3,.16,.08)):
    echo=np.vstack([np.zeros((d,2)),echo[:-d]])[:,::-1];mus+=echo*g
ck=rng.normal(size=L)*(rng.random(L)<.00022)*.05;ck=np.convolve(ck,np.exp(-np.arange(60)/9),'same');mus+=(ck+np.convolve(rng.normal(size=L),np.ones(6)/6,'same')*.0022)[:,None]
mus*=(np.minimum(1,t/.5)*np.clip((T/FPS-t)/1.0,0,1))[:,None]
mix=mus/np.abs(mus).max()*.5
if V:
    vo=np.zeros(L)
    for i,v in enumerate(V):
        a=int(start[i]/FPS*SR+.10*SR);v=v[:L-a];vo[a:a+len(v)]+=v
    vo*=.13/np.sqrt((vo[np.abs(vo)>.01]**2).mean())
    k=int(.12*SR);env=np.cumsum(np.concatenate([np.zeros(k),np.abs(vo),np.zeros(k)]));env=(env[2*k:]-env[:-2*k])/(2*k)
    mix=mix/np.sqrt((mix**2).mean())*.045*10**(mz.get('paras',0)/20);mix*=(1-.45*np.clip(env/.03,0,1))[:len(mix),None];mix+=vo[:,None]
mix=np.clip(mix/max(1,np.abs(mix).max()/.95),-1,1)
with wave.open(P('.cache','mix.wav'),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
AF='loudnorm=I=-14:TP=-1.5:LRA=11' if V else 'loudnorm=I=-18:TP=-1.5:LRA=11'
j=subprocess.run(['ffmpeg','-hide_banner','-i',P('.cache','mix.wav'),'-af',AF+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(j[j.rindex('{'):]);AF+=f":measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"

out=P('output','video-dengan-suara.mp4' if V else 'video-tanpa-suara.mp4')
if AUDIO:
    d=float(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=duration','-of','csv=p=0',out],capture_output=True,text=True,check=True).stdout)
    if abs(d-T/FPS)>.02:sys.exit('Tempoh berubah, perlu render penuh (tanpa --audio)')
    tmp=out[:-4]+'.baru.mp4'
    subprocess.run(['ffmpeg','-y','-v','error','-i',out,'-i',P('.cache','mix.wav'),'-map','0:v','-map','1:a','-c:v','copy','-af',AF,'-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',tmp],check=True)
    os.replace(tmp,out);sys.exit(print('Siap (audio sahaja):',os.path.normpath(out)))

# ---------- gambar ----------
def pre(a):a=a.astype(np.float32);a[...,:3]*=a[...,3:]/255;return a
rd=lambda f:cv2.imread(P('.cache',f),cv2.IMREAD_UNCHANGED)
def layer(im,z,dx,dy):
    h,w=im.shape[:2];s=z;M=np.float32([[s,0,W/2-w/2*s+dx],[0,s,H/2-h/2*s+dy]])
    return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE if im.shape[2]==3 else cv2.BORDER_CONSTANT)
over=lambda b,a:b*(1-a[...,3:]/255)+a[...,:3]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);vig=1-.42*np.clip(((xx/W-.5)**2*1.5+(yy/H-.5)**2*1.7),0,1)[...,None]*1.9;vig=(np.clip(vig,.35,1)**(1/cfg.get('cerah',1))*cfg.get('cerah',1)).astype(np.float32)
gr=[]
for _ in range(9):
    a=cv2.GaussianBlur(rng.normal(size=(H+64,W+64)).astype(np.float32),(0,0),.9);b=cv2.resize(rng.normal(size=((H+64)//2,(W+64)//2)).astype(np.float32),(W+64,H+64));gr.append((a*20+b*6).astype(np.float32))
wm=pre(rd('watermark.png'))
def debu(f,rng):  # habuk & serat filem
    for _ in range(rng.poisson(1.5)):
        x,y=int(rng.integers(0,W)),int(rng.integers(0,H));m=np.zeros((90,90),np.float32)
        if rng.random()<.6:cv2.ellipse(m,(45,45),(int(rng.integers(4,13)),int(rng.integers(3,8))),int(rng.integers(0,180)),0,360,1,-1)
        else:cv2.ellipse(m,(45,45),(int(rng.integers(14,34)),int(rng.integers(6,16))),int(rng.integers(0,180)),0,int(rng.integers(90,210)),1,3)
        m=cv2.GaussianBlur(m,(0,0),1.6)*.75;y2,x2=min(H,y+90),min(W,x+90);f[y:y2,x:x2]*=1-m[:y2-y,:x2-x,None]
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',P('.cache','mix.wav'),'-af',AF,
 '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-profile:v','high','-preset','fast','-crf','20','-maxrate','14M','-bufsize','28M','-g','60','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',
 '-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',out],stdin=subprocess.PIPE)
cache={}
def scene(i):
    if i not in cache:
        cache.clear()
        own=[q for e in('png','jpg','jpeg','webp') for q in glob.glob(P('gambar',f'{i+1:02d}.{e}'))]
        if own:
            im=cv2.imread(own[0]).astype(np.float32);k=max(1188/im.shape[1],2112/im.shape[0]);bg=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);fg=None
        else:bg=rd(f'{i+1}_bg.png')[...,:3].astype(np.float32);fg=[pre(q) for q in (rd(f'{i+1}_fg{m}.png') for m in(('','1','2') if B[i].get('gerak') else ('',)))]
        cache[i]=(bg,fg,pre(rd(f'{i+1}_teks.png')))
    return cache[i]
def frame(job):
    i,n=job;bg,fg,tx=scene(i);sg=(-1)**gp[i];m=int(start[i])+n;rng=np.random.default_rng(m)
    u=(m-g0[i])/gF[i];g=m//2;jx,jy=np.sin(g*2.1)*1.3+np.sin(g*.73),np.cos(g*1.7)*1.5
    f=layer(bg,1+.018*u,jx-sg*7*u,jy)
    if fg is not None:
        v=int(gerak[i][n]);pop=.10*np.exp(-(n-kira[i][v])/3) if i in kira else 0
        f=over(f,layer(fg[v],1+.04*u+pop,jx+sg*9*u,jy+4*u))
    lum=f.mean(2,keepdims=True);f=(lum+(f-lum)*.88)*.90+np.float32([5,5,3])
    a,b=rng.integers(0,64,2);nz=gr[rng.integers(0,9)][a:a+H,b:b+W,None]
    f=f*vig*float(1+.02*np.sin(g*3.3));f+=nz*(.35+.65*np.clip(f.mean(2,keepdims=True)/110,0,1))
    debu(f,rng);k=min(1,(n+1)/(3 if B[i].get('siapa') else 4));k=float(k);f=f*(1-tx[...,3:]/255*k)+tx[...,:3]*k;f=over(f,wm)
    if T-m<15:f*=float((T-m)/15)
    return np.clip(f,0,255).astype(np.uint8).tobytes()
cv2.setNumThreads(1)
with mp.get_context('fork').Pool(max(1,(os.cpu_count() or 2)-1)) as pool:
    for fr in pool.imap(frame,[(i,n) for i in range(N) for n in range(F[i])],chunksize=3):ff.stdin.write(fr)
ff.stdin.close()
if ff.wait():sys.exit('ffmpeg gagal')
# sari kata
ts=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s//60%60,s%60,round(s%1*1000)%1000)
open(P('output','sarikata.srt'),'w',encoding='utf-8').write('\n'.join(f"{i+1}\n{ts(start[i]/FPS)} --> {ts(start[i+1]/FPS)}\n{b.get('siapa','')+': ' if b.get('siapa') else ''}{b['teks']}\n" for i,b in enumerate(B)))
print('Siap:',os.path.normpath(out))
