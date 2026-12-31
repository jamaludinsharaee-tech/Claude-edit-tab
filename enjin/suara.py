"""Fungsi suara yang dikongsi oleh bina.py dan enjin3d/bina3d.py."""
import subprocess,sys
import numpy as np
SR=48000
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
def split_dialog(x,B,masa=False):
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
    c=c[::-1]
    if masa:return c
    return [trim(x[c[i]:c[i+1]]) for i in range(n)]
def rapat(x,had):
    """Pendekkan senyap di tengah baris kepada paling lama `had` saat, dengan sambungan lembut."""
    a=active(x);h=int(had*100);o=[];p=0;s=0
    for i in range(1,len(a)):
        if not a[i] and a[i-1]:s=i
        if a[i] and not a[i-1] and s and i-s>h:
            l,r=x[p:(s+h//2)*480].copy(),(i-(h-h//2))*480;l[-480:]*=np.linspace(1,0,480);o.append(l);p=r
            x=x.copy();x[r:r+480]*=np.linspace(0,1,480)
    return np.concatenate(o+[x[p:]])
