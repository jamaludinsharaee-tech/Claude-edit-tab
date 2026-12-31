// Model 3D prosedural: kereta, taman perumahan, bonggol. Unit meter, kereta menghadap +z.
import * as T from 'three';
export const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export const std=(c,r=.6,m=0,e={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...e});
export const kanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const K={hitam:std(0x0b0c0e,.45,.2),getah:std(0x141416,.9),krom:std(0xc8ccd0,.2,1),kaca:std(0x0a1420,.06,.6,{envMapIntensity:1.6}),putih:std(0xf2f0ea,.7),led:new T.MeshBasicMaterial({color:0xffffff}),merah:new T.MeshBasicMaterial({color:0xff2418}),cakera:std(0x8a8d90,.35,.9),kaliper:std(0xd3260f,.5)};
const box=(w,h,d,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);return q};
const cyl=(a,b,h,m,x,y,z,ax='y',n=20)=>{const q=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);q.position.set(x,y,z);if(ax=='x')q.rotation.z=Math.PI/2;if(ax=='z')q.rotation.x=Math.PI/2;return q};
export {box,cyl,K};
const lerpT=(tb,z)=>{ // jadual [z,nilai] -> lengkung halus
 let i=0;while(i<tb.length-2&&z>tb[i+1][0])i++;const g=j=>tb[Math.max(0,Math.min(tb.length-1,j))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],u=Math.max(0,Math.min(1,(z-b[0])/(c[0]-b[0]))),s=(p,q)=>q[0]==p[0]?0:(q[1]-p[1])/(q[0]-p[0]);
 const h=c[0]-b[0],sec=s(b,c),lim=(v)=>Math.sign(v)==Math.sign(sec)?Math.sign(v)*Math.min(Math.abs(v),3*Math.abs(sec)):0,m0=lim((s(a,b)+sec)/2),m1=lim((sec+s(c,d))/2);
 return b[1]*(2*u**3-3*u*u+1)+m0*h*(u**3-2*u*u+u)+c[1]*(-2*u**3+3*u*u)+m1*h*(u**3-u*u)};
const loft=(rings,cap=true)=>{const n=rings[0].length,p=[],ix=[];rings.forEach(r=>r.forEach(q=>p.push(...q)));
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
 if(cap)for(const[k,fl]of[[0,1],[rings.length-1,0]]){const b=p.length/3,c=[0,1,2].map(q=>rings[k].reduce((s,v)=>s+v[q],0)/n);rings[k].forEach(v=>p.push(...v));p.push(...c);for(let j=0;j<n;j++)fl?ix.push(b+n,b+(j+1)%n,b+j):ix.push(b+n,b+j,b+(j+1)%n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
const sup=(t,a,b,e)=>{const c=Math.cos(t),s=Math.sin(t);return[a*Math.sign(c)*Math.abs(c)**(2/e),b*Math.sign(s)*Math.abs(s)**(2/e)]};

// Bezza putih yang diubah suai: sedan pendek, but tinggi, bodykit rendah
export const BEZZAZIQ={nama:'JR 2',warna:0xe9ebed,logam:.04,aksen:0xf0641e,sedan:1,pjg:[-2.0,2.15],rodaZ:[1.3,-1.22],rodaR:.325,tapak:.88,sayap:1,
 y0:[[-2.0,.36],[-1.8,.2],[1.9,.13],[2.15,.2]],y1:[[-2.0,1.0],[-1.93,1.07],[-1.5,1.09],[-.4,1.02],[.9,1.0],[1.5,.92],[1.92,.8],[2.15,.68]],w:[[-2.0,.7],[-1.86,.8],[-1,.84],[1,.84],[1.75,.81],[2.0,.74],[2.15,.62]],
 cab:{y:[.98,1.49],zf:[1.2,.36],zr:[-1.6,-.86],w:[.77,.6]}};
export const KANCIL={nama:'JR 1',warna:0xccd1d6,logam:.5,pjg:[-1.62,1.66],rodaZ:[1.08,-1.06],rodaR:.265,tapak:.7,
 y0:[[-1.62,.36],[-1.5,.26],[1.5,.26],[1.66,.34]],y1:[[-1.62,.86],[-1.5,.93],[-.4,.93],[.7,.92],[1.35,.82],[1.66,.7]],w:[[-1.62,.66],[-1.45,.71],[0,.73],[1.35,.71],[1.66,.62]],
 cab:{y:[.88,1.43],zf:[.86,.32],zr:[-1.56,-1.34],w:[.68,.56]}};
export function plat(t){return new T.MeshBasicMaterial({map:kanvas(512,128,(c,w,h)=>{c.fillStyle='#0a0a0b';c.fillRect(0,0,w,h);c.strokeStyle='#777';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#fff';c.font='800 88px Mont';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2+6)})})}
const MUKA_BEZZA=o=>`{float ax=abs(vL.x),y=vL.y,sf=ax+max(0.,${o.pjg[1].toFixed(2)}-vL.z)*1.1,sr=ax+max(0.,vL.z-(${o.pjg[0].toFixed(2)}))*1.1;
  if(ax>.5&&y>.27&&y<.31)diffuseColor.rgb=vec3(.87,.13,.012);
  if(vL.z>1.3){float lo=.565+.1*(sf-.3),hi=.625+.2*(sf-.3)-.12*max(0.,sf-.85);
   if(sf>.3&&sf<1.32&&y>lo&&y<hi){float d=(y-lo)/(hi-lo);diffuseColor.rgb=vec3(.02,.022,.026);
    if(d<.2){diffuseColor.rgb=vec3(.9);em=vec3(1.1);}
    float c1=distance(vec2(sf,y),vec2(.6,.655)),c2=distance(vec2(sf,y),vec2(.8,.69));if(min(c1,c2)<.047){diffuseColor.rgb=vec3(.55);}if(min(c1,c2)<.034){diffuseColor.rgb=vec3(1.);em=vec3(1.3,1.28,1.2);}
    if(sf>1.0&&d>.2){diffuseColor.rgb=vec3(.9,.3,.03);}}
   if(vL.z>1.98){if(ax<.3&&y>.565&&y<.625){diffuseColor.rgb=vec3(.015);if(y>.588&&y<.602)diffuseColor.rgb=vec3(.7);}
    float bw=.6-.28*(y-.2);if(ax<bw&&y>.2&&y<.5){diffuseColor.rgb=vec3(.012);if(fract(y*22.)<.16)diffuseColor.rgb=vec3(.16);}}
   if(sf>.72&&sf<1.0&&y>.27&&y<.27+.75*(sf-.72)){diffuseColor.rgb=vec3(.015);if(distance(vec2(sf,y),vec2(.93,.35))<.035){diffuseColor.rgb=vec3(1.);em=vec3(.9,.85,.7);}}}
  if(vL.z<-1.35){float lo=.78+.05*(sr-.4),hi=.93+.05*(sr-.4);
   if(sr>.4&&sr<1.18&&y>lo&&y<hi){diffuseColor.rgb=vec3(.5,.012,.01);em=vec3(.16,.0,.0);if(y<lo+.045){em=vec3(1.4,.06,.03);}if(sr<.56&&y>lo+.055){diffuseColor.rgb=vec3(.85);em=vec3(0.);}}
   if(vL.z<-1.85&&ax<.4&&y>.86&&y<.89)diffuseColor.rgb=vec3(.35);
   if(vL.z<-1.8&&ax<.62&&y>.2&&y<.44)diffuseColor.rgb=vec3(.015);}}`;
const badanMat=(o,cat)=>{const m=new T.MeshPhysicalMaterial({color:cat,roughness:.32,metalness:o.logam??.45,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide});
 const R=(o.rodaR+.055).toFixed(3),[a,b]=o.rodaZ,X=(o.tapak-.34).toFixed(3),j=o.jalur!=null;
 m.customProgramCacheKey=()=>o.nama;m.onBeforeCompile=s=>{s.uniforms.jw={value:new T.Color(o.jalur||0)};s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
  s.fragmentShader='varying vec3 vL;uniform vec3 jw;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(abs(vL.x)>${X}&&vL.y<${(o.rodaR*2+.12).toFixed(3)}&&(distance(vL.zy,vec2(${a.toFixed(3)},${o.rodaR.toFixed(3)}))<${R}||distance(vL.zy,vec2(${b.toFixed(3)},${o.rodaR.toFixed(3)}))<${R}))discard;
  ${j?'float ax=abs(vL.x);if(vL.y>.6&&ax>.07&&ax<.24)diffuseColor.rgb=jw;if(ax>.5&&vL.y>.3&&vL.y<.36)diffuseColor.rgb=jw;':''}
  vec3 em=vec3(0.);${o.sedan?MUKA_BEZZA(o):''}
  if(!gl_FrontFacing)diffuseColor.rgb=vec3(.004);`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=em;')};return m};
export function roda(R,L,emas){const g=new T.Group(),pr=[[R*.68,-L/2],[R*.93,-L/2],[R,-L*.36],[R,L*.36],[R*.93,L/2],[R*.68,L/2]].map(q=>new T.Vector2(...q));
 const t=new T.Mesh(new T.LatheGeometry(pr,36),K.getah);t.rotation.z=Math.PI/2;g.add(t);
 const rm=emas?std(0xd79a35,.28,.85):std(0xb9bdc2,.4,.7),rim=new T.Mesh(new T.TorusGeometry(R*.69,R*.055,10,36),rm);for(const x of[-1,1]){const q=rim.clone();q.rotation.y=Math.PI/2;q.position.x=x*L*.46;g.add(q)}
 g.add(cyl(R*.5,R*.5,.02,K.cakera,0,0,0,'x',28),cyl(R*.67,R*.67,L*.8,K.hitam,0,0,0,'x',28));
 const n=emas?10:6;for(const s of[-1,1]){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=box(.03,R*.66,emas?R*.075:R*.17,rm,s*L*.47,Math.cos(a)*R*.36,Math.sin(a)*R*.36,a);g.add(q)}g.add(cyl(R*.13,R*.13,.05,rm,s*L*.48,0,0,'x',14))}
 return g}
export function kereta(o){const g=new T.Group(),bd=new T.Group();g.add(bd);const cat=badanMat(o,o.warna),[zb,zf]=o.pjg,N=70,M=44,rings=[];
 for(let i=0;i<=N;i++){const z=zb+(zf-zb)*i/N,y0=lerpT(o.y0,z),y1=lerpT(o.y1,z),w=lerpT(o.w,z);rings.push([...Array(M)].map((_,j)=>{const[x,y]=sup(j/M*2*Math.PI,1,1,5),yy=(y+1)/2;return[x*w*(1-.07*Math.max(0,yy-.62)/.38+(yy<.3?-.05*(1-yy/.3):0)),y0+(y1-y0)*yy,z]}))}
 bd.add(new T.Mesh(loft(rings),cat));
 for(const z of o.rodaZ){const l=cyl(o.rodaR+.06,o.rodaR+.06,o.tapak*2-.62,K.hitam,0,o.rodaR+.02,z,'x',24);bd.add(l)}
 // kabin
 const c=o.cab,cr=(u,k=1)=>{const y=c.y[0]+(c.y[1]-c.y[0])*u,e=1-(1-u)**1.0,f=c.zf[0]+(c.zf[1]-c.zf[0])*e,b=c.zr[0]+(c.zr[1]-c.zr[0])*e,w=c.w[0]+(c.w[1]-c.w[0])*u;return{y,f,b,w:w*k}},ring=(q,grow=0)=>[...Array(M)].map((_,j)=>{const[x,z]=sup(-j/M*2*Math.PI,q.w+grow,(q.f-q.b)/2+grow,7);return[x,q.y,(q.f+q.b)/2+z]});
 bd.add(new T.Mesh(loft([0,.25,.5,.75,.92].map(u=>ring(cr(u)))),K.kaca));
 const top=[.87,.94,.985,1.02].map((u,i)=>{const q=cr(u);const s=[0,.0,.05,.16][i];return ring({...q,w:q.w-s*.6,f:q.f-s,b:q.b+s},.018)});bd.add(new T.Mesh(loft(top),cat));
 for(const sx of[-1,1]){const tiang=(fz,r=.035)=>{const pt=[0,.3,.6,.93].map(u=>{const q=cr(u);return new T.Vector3(sx*(q.w-.02)*(fz==1||fz==0?.93:1.005),q.y,q.b+(q.f-q.b)*(fz==1?.975:fz==0?.025:fz))});const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pt),10,r,8),cat);bd.add(m)};tiang(1);tiang(0,.055);tiang(.46,.028);
  // cermin sisi
  const cm=new T.Mesh(new T.SphereGeometry(.1,16,12),cat);cm.scale.set(1.1,.75,.7);cm.position.set(sx*(c.w[0]+.17),c.y[0]+.08,c.zf[0]-.32);bd.add(cm,box(.14,.03,.05,K.hitam,sx*(c.w[0]+.05),c.y[0]+.03,c.zf[0]-.32));
  // pemegang & garis pintu
  const wz=lerpT(o.w,0);bd.add(box(.02,.03,.16,K.hitam,sx*(wz+.0),.8,-.25),box(.012,.5,.012,K.hitam,sx*(wz+.002),.6,.72),box(.012,.5,.012,K.hitam,sx*(wz+.002),.6,-.38))}
 const S=o.sayap;
 for(const sx of[-1,1]){ // lampu
  const lz=S?2.02:1.56,ly=S?.63:.66,lx=S?.55:.47,h=new T.Group();h.position.set(sx*lx,ly,lz);h.rotation.set(S?-.28:-.1,sx*(S?.42:.18),sx*(S?-.1:0));
  if(S){h.add(box(.42,.13,.1,K.hitam));for(const x of[-.08,.08])h.add(cyl(.045,.045,.05,K.led,x*1.2,.02,.04,'z'));h.add(box(.4,.018,.03,K.led,0,-.05,.045),box(.018,.09,.03,K.led,sx*.195,-.005,.045))}
  else h.add(box(.3,.2,.06,K.krom),box(.26,.16,.05,std(0xe9f0f2,.1,.2,{emissive:0xfff2cc,emissiveIntensity:.6}),0,0,.012),box(.07,.18,.05,std(0xf08a1c,.3),sx*.18,0,-.01));
  if(!S)bd.add(h);
  const tz=o.pjg[0];if(!S)bd.add(box(S?.4:.15,S?.13:.3,.06,K.hitam,sx*(S?.5:.52),S?.78:.68,tz+.02,0,sx*-.2),box(S?.36:.12,S?.035:.12,.05,K.merah,sx*(S?.5:.52),S?.8:.74,tz-.005,0,sx*-.2));
  }
 if(S){const ps=(t,w,h,W,fg,bg)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,map:kanvas(W,Math.round(W*h/w),(c,q,r)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,q,r)}c.fillStyle=fg;c.font=`900 ${Math.round(r*.8)}px Mont`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,q/2,r*.55)})}));
  const q=cr(.7),th=Math.atan2(c.zf[0]-c.zf[1],c.y[1]-c.y[0]),jb=ps('BEZZAZIQ',1.12,.15,1024,'#ffffff','#e2551c');jb.rotation.x=-th;jb.position.set(0,q.y+.022*Math.sin(th),q.f+.022*Math.cos(th));bd.add(jb);
  const lb=ps('BEZZA',.3,.07,512,'#3a3d42');lb.rotation.y=Math.PI;lb.position.set(-.36,.965,o.pjg[0]-.012);bd.add(lb);
  const em=new T.Mesh(new T.SphereGeometry(.05,18,12),K.krom);em.scale.set(1.25,.85,.25);em.position.set(0,.655,2.15);bd.add(em);
  const sp=new T.Mesh(new T.CylinderGeometry(1.0,1.0,.03,40,1,false,-Math.PI/2.7,Math.PI/1.35),K.hitam);sp.scale.set(.98,1,.62);sp.position.set(0,.1,1.78);bd.add(sp,box(1.6,.03,.5,K.hitam,0,.1,1.9));for(const x of[-.55,.55])bd.add(cyl(.01,.01,.22,K.krom,x,.2,2.24));
  bd.add(box(.14,.06,1.7,K.hitam,.86,.17,0),box(.14,.06,1.7,K.hitam,-.86,.17,0));
  for(const x of[-.5,.5])bd.add(box(.03,.36,.18,K.hitam,x,1.24,-1.78,-.2));bd.add(box(1.7,.035,.36,K.hitam,0,1.43,-1.87,-.13),box(.03,.2,.42,std(o.aksen,.4,.2),.85,1.42,-1.87),box(.03,.2,.42,std(o.aksen,.4,.2),-.85,1.42,-1.87));
  for(const x of[-.5,-.36,.36,.5])bd.add(cyl(.055,.055,.18,K.krom,x,.3,-2.02,'z'));
  for(const z of o.rodaZ)for(const sx of[-1,1]){const f=new T.Mesh(new T.TorusGeometry(o.rodaR+.075,.05,12,36,Math.PI*1.08),cat2(o));f.rotation.y=Math.PI/2;f.rotation.x=0;f.scale.set(1,1,2.0);f.position.set(sx*.84,o.rodaR,z);f.rotation.order='YXZ';f.rotation.z=-.04*Math.PI;bd.add(f);for(let i=0;i<7;i++){const a=Math.PI*(i+.5)/7;const r=new T.Mesh(new T.SphereGeometry(.014,8,6),K.krom);r.position.set(sx*.92,o.rodaR+Math.sin(a)*(o.rodaR+.115),z+Math.cos(a)*(o.rodaR+.115));bd.add(r)}}
 }else{bd.add(box(.62,.09,.05,K.hitam,0,.67,1.62),box(1.28,.15,.1,std(0x2a2b2d,.8),0,.42,1.62),box(1.3,.15,.1,std(0x2a2b2d,.8),0,.42,-1.6),box(.6,.02,.02,K.krom,0,.67,1.655),cyl(.02,.02,.14,K.krom,.35,.26,-1.62,'z'));const an=cyl(.006,.006,.6,K.hitam,.4,1.68,.2);an.rotation.x=-.35;bd.add(an)}
 const pm=plat(o.nama),pf=new T.Mesh(new T.PlaneGeometry(.52,.13),pm);pf.position.set(0,S?.43:.44,S?2.185:1.68);const pb=pf.clone();pb.position.set(0,S?.7:.6,o.pjg[0]-.03);pb.rotation.y=Math.PI;bd.add(pf,pb);
 const rd=[];for(const z of o.rodaZ)for(const sx of[-1,1]){const r=roda(o.rodaR,S?.26:.17,S);r.position.set(sx*(o.tapak-(S?.12:.1)),o.rodaR,z);g.add(r);rd.push(r)}
 g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
 g.userData={bd,rd,R:o.rodaR,gerak(z){rd.forEach(r=>r.rotation.x=z/o.rodaR)}};return g}
const cat2=o=>o._c2||(o._c2=new T.MeshPhysicalMaterial({color:o.warna,roughness:.32,metalness:o.logam??.45,clearcoat:1,clearcoatRoughness:.08}));

// barisan kereta (instanced)
export function barisan(list){const g=new T.Group(),o={...KANCIL,pjg:[-2,2],y0:[[-2,.36],[2,.3]],y1:[[-2,.88],[-1.8,.98],[.8,.96],[1.7,.82],[2,.66]],w:[[-2,.74],[-1.6,.84],[1.6,.84],[2,.7]]},M=20;
 const bg=loft([...Array(17)].map((_,i)=>{const z=-2+4*i/16,y0=lerpT(o.y0,z),y1=lerpT(o.y1,z),w=lerpT(o.w,z);return[...Array(M)].map((_,j)=>{const[x,y]=sup(j/M*2*Math.PI,1,1,5);return[x*w,y0+(y1-y0)*(y+1)/2,z]})}));
 const cg=(a,b,gr)=>loft([a,b].map(u=>[...Array(M)].map((_,j)=>{const[x,z]=sup(-j/M*2*Math.PI,.76-.18*u+gr,(2.55-1.35*u)/2+gr,6);return[x,.93+.5*u,-.25-.08*u+z]})));
 const parts=[[bg,std(0xffffff,.3,.4),1],[cg(0,.9,0),K.kaca],[cg(.88,1,.015),std(0xffffff,.3,.4),1]];
 for(const z of[1.25,-1.25])for(const x of[-.78,.78]){const q=new T.CylinderGeometry(.33,.33,.2,18);q.rotateZ(Math.PI/2);q.translate(x,.33,z);parts.push([q,K.getah]);const h=new T.CylinderGeometry(.2,.2,.21,14);h.rotateZ(Math.PI/2);h.translate(x*1.01,.33,z);parts.push([h,K.cakera])}
 for(const x of[-.55,.55]){const l=new T.BoxGeometry(.34,.13,.1);l.translate(x,.64,1.93);parts.push([l,K.led])}const gr=new T.BoxGeometry(.6,.14,.1);gr.translate(0,.55,1.98);parts.push([gr,K.hitam]);
 const col=[0xe8e8e6,0xb9bdc2,0x26282c,0x6b1f1f,0x20406a,0xe8e8e6,0x8a8d90,0x3a4a3a],mt=new T.Matrix4();
 for(const[ge,ma,cl]of parts){const im=new T.InstancedMesh(ge,ma,list.length);list.forEach(([x,z,ry=0],i)=>{mt.makeRotationY(ry);mt.setPosition(x,0,z);im.setMatrixAt(i,mt);if(cl)im.setColorAt(i,new T.Color(col[(i*5+3)%8]))});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;g.add(im)}
 return g}

// bonggol: x melintang, puncak di z=0
export function bonggolGeo(w=7,h=.22,d=.55){const n=16,p=[],uv=[],ix=[];const seg=14;for(let i=0;i<=seg;i++)for(let j=0;j<=n;j++){const a=Math.PI*j/n;p.push(-w/2+w*i/seg,Math.sin(a)*h,Math.cos(a)*d);uv.push(i/2,j/n)}
 for(let i=0;i<seg;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
export function bonggolMat(){const r=rng(5),mk=(bump)=>kanvas(1024,512,(c)=>{for(let s=0;s<2;s++){const x0=s*512;c.fillStyle=bump?'#777':s?'#26272a':'#f2b010';c.fillRect(x0,0,512,512);c.lineWidth=17;for(let k=-6;k<16;k++){c.strokeStyle=bump?'#eee':s?'#3b3d41':'#ffcf45';c.beginPath();c.moveTo(x0+20,k*52+110);c.lineTo(x0+256,k*52);c.lineTo(x0+492,k*52+110);c.stroke()}
  c.fillStyle=bump?'#000':'#0b0b0c';c.fillRect(x0,0,7,512);c.fillRect(x0+505,0,7,512);for(const[x,y]of[[95,150],[417,150],[95,372],[417,372]]){c.fillStyle=bump?'#222':'#171310';c.beginPath();c.ellipse(x0+x,y,30,30,0,0,7);c.fill();c.fillStyle=bump?'#fff':'#a4988a';c.beginPath();for(let a=0;a<6;a++)c.lineTo(x0+x+16*Math.cos(a*1.047),y+16*Math.sin(a*1.047));c.fill()}}
  if(!bump)for(let i=0;i<900;i++){c.fillStyle=`rgba(30,22,10,${r()*.13})`;c.beginPath();c.ellipse(r()*1024,r()*512,r()*26,r()*7,r()*3,0,7);c.fill()}});
 const a=mk(0),b=mk(1);b.colorSpace=T.NoColorSpace;for(const t of[a,b])t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshStandardMaterial({map:a,bumpMap:b,bumpScale:4,roughness:.55,side:T.DoubleSide})}

const inst=(geo,mat,ms,sh=true)=>{const im=new T.InstancedMesh(geo,mat,ms.length);ms.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=sh;im.frustumCulled=false;return im};
const mat4=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(sx,sy,sz));
export function asfalt(rep){const r=rng(9),t=kanvas(512,512,c=>{c.fillStyle='#4a4c50';c.fillRect(0,0,512,512);for(let i=0;i<14000;i++){const v=r();c.fillStyle=v>.5?`rgba(150,152,158,${r()*.33})`:`rgba(12,13,15,${r()*.4})`;c.fillRect(r()*512,r()*512,1+r()*2.4,1+r()*2.4)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep);return t}
export function pokok(list,seed=3,palma=false){const g=new T.Group(),r=rng(seed),tr=[],lv=[],cl=[],E=new T.Euler(),Q=new T.Quaternion();
 for(const[x,z,k=1]of list){tr.push(mat4(x,1.5*k,z,0,k,k,k));for(let i=0;i<230;i++){const b=Math.floor(i/33),bx=Math.cos(b*2.4)*(b%3)*.42,by=3.5+(b%4)*.52,bz=Math.sin(b*2.4)*(b%3)*.42,a=r()*6.28,p=Math.acos(2*r()-1),q=.95*Math.cbrt(r()*.7+.3);E.set(r()*6,r()*6,r()*6);const s=.3+r()*.28;lv.push(new T.Matrix4().compose(new T.Vector3(x+k*(bx+q*Math.sin(p)*Math.cos(a)),k*(by+q*Math.cos(p)*.8),z+k*(bz+q*Math.sin(p)*Math.sin(a))),Q.setFromEuler(E).clone(),new T.Vector3(s*k,s*k*.6,s*k)));cl.push(new T.Color().setHSL(.27+r()*.05,.42+r()*.15,.2+r()*.17+(by>4.4?.06:0)))}}
 g.add(inst(new T.CylinderGeometry(.09,.15,3.2,8),std(0x5b4632,.9),tr));const l=inst(new T.CircleGeometry(.5,6),std(0xffffff,.8,0,{side:T.DoubleSide}),lv);cl.forEach((c,i)=>l.setColorAt(i,c));g.add(l);return g}
export function langit(){const r=rng(21),t=kanvas(2048,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h*.52);g.addColorStop(0,'#2a72b8');g.addColorStop(.6,'#6ea9d6');g.addColorStop(1,'#c3dbe8');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#8a9a8a';c.fillRect(0,h*.52,w,h);
  for(let k=0;k<46;k++){const x=r()*w,y=h*(.12+r()*.34),s=(.35+r()*.9)*(y/h+.25);for(let i=0;i<46;i++){const a=(r()-.5)*2,X=x+a*190*s,Y=y-(1-a*a)*r()*52*s,R=(16+r()*34)*s,q=c.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,`rgba(240,245,250,${.07+r()*.1})`);q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(X-R,Y-R,2*R,2*R)}}});
 const m=new T.Mesh(new T.SphereGeometry(420,48,24),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,toneMapped:false}));return m}
export function bukit(c,z,w,h,seed){const r=rng(seed),p=[r()*6,r()*6,r()*6],s=new T.Shape();s.moveTo(-w,-5);for(let x=-w;x<=w;x+=w/60)s.lineTo(x,h*(.5+.25*Math.sin(x/w*5+p[0])+.15*Math.sin(x/w*13+p[1])+.05*Math.sin(x/w*37+p[2])));s.lineTo(w,-5);const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:c,fog:false,side:T.DoubleSide}));m.position.z=z;return m}

export function taman(){ // jalan taman perumahan sepanjang z
 const g=new T.Group(),A=-170,B=250,L=B-A,mid=(A+B)/2,r=rng(77);
 const rt=new T.Mesh(new T.PlaneGeometry(8,L),std(0xffffff,.92,0,{map:asfalt([4,L/2])}));rt.rotation.x=-Math.PI/2;rt.position.set(0,0,mid);rt.receiveShadow=true;g.add(rt);
 const tn=new T.Mesh(new T.PlaneGeometry(700,L+300),std(0x7a8f56,1));tn.rotation.x=-Math.PI/2;tn.position.set(0,-.06,mid);tn.receiveShadow=true;g.add(tn);
 const pv=std(0xb7b2a6,.9);for(const s of[-1,1]){const q=box(2.6,.12,L,pv,s*5.45,.02,mid);q.receiveShadow=true;g.add(q);const gr=box(.9,.13,L,std(0x6d8a45,1),s*5.15,.03,mid);gr.receiveShadow=true;g.add(gr);const po=box(5.5,.1,L,std(0xa79f92,.95),s*9.4,.02,mid);po.receiveShadow=true;g.add(po)}
 const kb=[[],[]],ds=[];for(let z=A,i=0;z<B;z+=1,i++)for(const s of[-1,1])kb[i%2].push(mat4(s*4.1,.08,z+.5));for(let z=A;z<B;z+=5)ds.push(mat4(0,.006,z));
 const kg=new T.BoxGeometry(.22,.2,1);g.add(inst(kg,std(0x1c1d20,.8),kb[0]),inst(kg,std(0xeceae2,.8),kb[1]),inst(new T.BoxGeometry(.13,.004,2.1),std(0xe9e7df,.8),ds));
 // rumah teres dua tingkat
 const P=[],W=7,cream=std(0xe6d3b3,.9),pu=std(0xeeebe2,.9),kel=std(0x9a958c,.9),bata=std(0xa8432b,.85),gel=std(0x10151b,.25,.3),bes=std(0x17181a,.6,.4),kay=std(0x6d4326,.8);
 const ad=(m,w,h,d,x,y,z,rx=0)=>P.push([m,w,h,d,x,y,z,rx]);
 ad(cream,W,3,.2,0,1.5,-4.6);ad(gel,3.2,2.2,.1,-.8,1.15,-4.47);ad(kay,1,2.1,.1,2.4,1.05,-4.47);ad(pu,W,.32,5.2,0,3.05,-2.1);ad(cream,.36,3,.36,-3.3,1.5,.2);ad(cream,.36,3,.36,3.3,1.5,.2);
 ad(pu,W,.75,.14,0,3.55,.35);ad(cream,W,3,.2,0,4.6,-2.6);for(const x of[-1.75,1.75]){ad(pu,2.3,1.5,.08,x,4.75,-2.48);ad(gel,2.06,1.28,.08,x,4.75,-2.45);for(let k=-3;k<=3;k++)ad(bes,.03,1.28,.03,x+k*.28,4.75,-2.38);ad(pu,2.5,.09,.55,x,5.62,-2.25)}
 ad(pu,.18,3.6,3,3.5,4.6,-1.2);ad(bata,W,.14,4.3,0,6.75,-3.3,.42);ad(pu,W,.26,.2,0,5.98,-1.42);
 ad(cream,1.5,1.15,.2,-2.7,.6,2.7);ad(cream,.9,1.15,.2,3,.6,2.7);for(let k=0;k<17;k++)ad(bes,.035,1.45,.035,-1.85+k*.27,.78,2.7);ad(bes,4.5,.06,.05,.32,1.5,2.7);ad(bes,4.5,.06,.05,.32,.2,2.7);ad(std(0xc22b1c,.6),.32,.3,.24,-2.7,1.32,2.72);ad(cream,.16,1.2,7,-3.5,.6,-.8);
 const H=[];for(let z=A+4;z<B;z+=W)for(const s of[-1,1])H.push([s,z]);
 const bg=new T.BoxGeometry(1,1,1);for(const[m,w,h,d,x,y,z,rx]of P){const loc=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),new T.Vector3(w,h,d));g.add(inst(bg,m,H.map(([s,hz])=>mat4(s*9.8,0,hz,s>0?-Math.PI/2:Math.PI/2).multiply(loc))))}
 // pasu bunga, tong hijau, kereta di porch
 const ps=[],dn=[],to=[],pk=[];H.forEach(([s,z],i)=>{for(let k=0;k<2;k++){const X=s*6.75,Z=z-2.4+k*.7;ps.push(mat4(X,.3,Z));for(let q=0;q<7;q++)dn.push(new T.Matrix4().compose(new T.Vector3(X+(r()-.5)*.5,.62+r()*.4,Z+(r()-.5)*.5),new T.Quaternion().setFromEuler(new T.Euler(r()*3,r()*3,r()*3)),new T.Vector3(.35,.2,.35)))}if(i%5==2)to.push(mat4(s*6,.5,z+2.2));if(r()>.45)pk.push([s*10.3,z+.4,s*Math.PI/2+Math.PI])});
 g.add(inst(new T.CylinderGeometry(.2,.14,.4,12),std(0x9b4a2a,.9),ps),inst(new T.CircleGeometry(.6,6),std(0x3f6b32,.9,0,{side:T.DoubleSide}),dn),inst(new T.BoxGeometry(.6,.95,.65),std(0x1c7a3c,.6),to),barisan(pk));
 const pl=[];for(let z=A+7;z<B;z+=14)for(const s of[-1,1])pl.push([s*5.2,z+(s>0?5:0)+r()*2,.95+r()*.35]);g.add(pokok(pl));
 // tiang & wayar elektrik
 const tg=[];for(let z=A;z<B;z+=28)tg.push(mat4(-4.75,3.7,z));g.add(inst(new T.CylinderGeometry(.09,.13,7.4,8),std(0x8d8a82,.9),tg));for(const o of[-.45,0,.45]){const pt=[];for(let z=A;z<B;z+=28)for(let k=0;k<8;k++)pt.push(new T.Vector3(-4.75+o,7.2-Math.sin(k/8*Math.PI)*.55,z+k*3.5));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pt),new T.LineBasicMaterial({color:0x222222})))}g.add(inst(new T.BoxGeometry(1.2,.08,.08),std(0x6b5a45,.9),tg.map((_,i)=>mat4(-4.75,7.15,A+i*28))));
 return g}

export function lebuhraya(){const g=new T.Group(),A=-260,B=260,L=B-A;const rt=new T.Mesh(new T.PlaneGeometry(15,L),std(0xffffff,.92,0,{map:asfalt([7,L/2])}));rt.rotation.x=-Math.PI/2;rt.receiveShadow=true;g.add(rt);
 const tn=new T.Mesh(new T.PlaneGeometry(800,L+300),std(0x5f8440,1));tn.rotation.x=-Math.PI/2;tn.position.y=-.06;tn.receiveShadow=true;g.add(tn);
 const ds=[],ps=[];for(let z=A;z<B;z+=6)for(const x of[-2.2,2.2])ds.push(mat4(x,.006,z));for(let z=A;z<B;z+=3)for(const s of[-1,1])ps.push(mat4(s*8.2,.4,z));g.add(inst(new T.BoxGeometry(.14,.004,2.8),std(0xf0eee6,.8),ds),inst(new T.BoxGeometry(.1,.8,.1),std(0x9aa0a5,.5,.6),ps));for(const s of[-1,1]){g.add(box(.06,.3,L,std(0xaab0b5,.4,.7),s*8.1,.68,0),box(.14,.005,L,std(0xf0eee6,.8),s*6.6,.006,0))}
 // pokok kelapa sawit
 const tr=[],pf=[],r=rng(31);for(let z=A;z<B;z+=7)for(const s of[-1,1])for(let q=0;q<2;q++){const x=s*(12+q*6+r()*3),h=3.4+r()*1.6,Z=z+r()*4;tr.push(mat4(x,h/2,Z,0,1,h,1));for(let k=0;k<13;k++){const a=k/13*6.28+r()*.3;for(let j=0;j<2;j++){const e=j?-.55:.35;pf.push(new T.Matrix4().compose(new T.Vector3(x+Math.cos(a)*(j?1.75:.75),h+(j?.2:.22),Z+Math.sin(a)*(j?1.75:.75)),new T.Quaternion().setFromEuler(new T.Euler(0,-a,e,'YXZ')),new T.Vector3(1.25,.05,.4)))}}}
 g.add(inst(new T.CylinderGeometry(.2,.28,1,8),std(0x5a4a38,1),tr),inst(new T.BoxGeometry(1,1,1),std(0x3f6d2c,.8),pf));return g}

export function jet(){const g=new T.Group(),b=std(0xdfe4e8,.35,.4),pr=[[0,4.6],[.12,4.2],[.42,3],[.62,1.6],[.68,0],[.66,-2],[.5,-3.6],[0,-3.6]].map(q=>new T.Vector2(...q));const f=new T.Mesh(new T.LatheGeometry(pr,28),b);f.rotation.x=Math.PI/2;g.add(f);
 const n=new T.Mesh(new T.ConeGeometry(.2,.95,20),std(0x20406a,.4));n.rotation.x=Math.PI/2;n.position.z=4.25;g.add(n);const k=new T.Mesh(new T.SphereGeometry(.42,20,14),K.kaca);k.scale.set(.85,.9,2.3);k.position.set(0,.5,1.6);g.add(k);
 const wg=(pts,y,m=b)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));const q=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false}),m);q.rotation.x=Math.PI/2;q.position.y=y;return q};
 for(const s of[-1,1])g.add(wg([[s*.5,1.4],[s*3.5,-1.7],[s*3.5,-2.4],[s*.5,-2.1]],0),wg([[s*.4,-2.5],[s*1.8,-3.7],[s*1.8,-4.1],[s*.4,-3.8]],.05),box(.42,.5,2,b,s*.72,-.1,.6),box(.36,.42,.05,K.hitam,s*.72,-.1,1.62));
 const v=wg([[0,-1.6],[1.7,-3.3],[1.7,-3.9],[0,-3.6]],0,std(0xe2701c,.5));v.rotation.set(Math.PI/2,-Math.PI/2,0,'ZYX');v.geometry.rotateY(0);v.rotation.set(0,0,0);const vs=new T.Shape([[0,-1.6],[1.7,-3.3],[1.7,-3.9],[0,-3.6]].map(p=>new T.Vector2(-p[1],p[0])));v.geometry=new T.ExtrudeGeometry(vs,{depth:.09,bevelEnabled:false});v.rotation.y=Math.PI/2;v.position.y=.45;g.add(v);
 for(const s of[-.24,.24])g.add(cyl(.24,.2,.5,K.hitam,s,0,-3.7,'z'),cyl(.17,.17,.52,new T.MeshBasicMaterial({color:0xff8a2a}),s,0,-3.72,'z'));g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g}
export function f1(){const g=new T.Group(),m=std(0xd8dadd,.25,.3),a=std(0xe2551c,.4,.2),rg=[];for(let i=0;i<=30;i++){const z=-1.9+4.3*i/30,w=lerpT([[-1.9,.18],[-1,.5],[.1,.5],[.6,.24],[2.4,.07]],z),h=lerpT([[-1.9,.5],[-.6,.82],[.1,.6],[.7,.5],[2.4,.26]],z);rg.push([...Array(24)].map((_,j)=>{const[x,y]=sup(j/24*2*Math.PI,w,(h-.12)/2,3);return[x,.12+(h-.12)/2+y,z]}))}g.add(new T.Mesh(loft(rg),m),box(1.8,.03,.45,a,0,.14,2.35),box(1.5,.03,.35,a,0,.95,-2.1),box(.03,.45,.45,m,.76,.8,-2.1),box(.03,.45,.45,m,-.76,.8,-2.1),box(1.3,.04,2.4,K.hitam,0,.1,-.3));
 const hl=new T.Mesh(new T.SphereGeometry(.16,18,14),a);hl.position.set(0,.76,.12);g.add(hl);const ha=new T.Mesh(new T.TorusGeometry(.28,.03,8,24,Math.PI),K.hitam);ha.position.set(0,.68,.22);ha.rotation.x=-1.2;g.add(ha);
 const rd=[];for(const z of[1.55,-1.45])for(const s of[-1,1]){const w=roda(.33,.34,false);w.position.set(s*.82,.33,z);g.add(w);rd.push(w);g.add(box(.6,.025,.05,K.hitam,s*.45,.34,z))}g.traverse(q=>{if(q.isMesh)q.castShadow=true});g.userData.gerak=z=>rd.forEach(w=>w.rotation.x=z/.33);return g}
export function siput(){const g=new T.Group(),b=std(0xc7a06a,.45),c=std(0x8a4f22,.35),pt=[];for(let i=0;i<=140;i++){const a=i/140*Math.PI*6.2,r=.3*Math.exp(-a*.115);pt.push([a,r])}
 const sh=new T.Group();for(let k=0;k<pt.length;k+=2){const[a,r]=pt[k];const m=new T.Mesh(new T.SphereGeometry(r*.62,14,10),k%8<4?c:std(0xd9a55c,.35));m.position.set((a/20)*.07*(1),Math.sin(a)*r,Math.cos(a)*r);sh.add(m);const n=m.clone();n.position.x*=-1;sh.add(n)}sh.position.set(0,.52,-.08);sh.rotation.x=.3;g.add(sh);
 const cv=new T.CatmullRomCurve3([[0,.05,-.62],[0,.08,-.2],[0,.09,.25],[0,.2,.52],[0,.36,.62]].map(q=>new T.Vector3(...q)));for(let i=0;i<=40;i++){const p=cv.getPoint(i/40),q=new T.Mesh(new T.SphereGeometry(.13*Math.min(1,.25+i/16)*(i>30?.95:1),14,10),b);q.position.copy(p);q.scale.set(1.2,.85,1);g.add(q)}
 for(const s of[-1,1]){const e=cyl(.016,.022,.3,b,s*.08,.58,.68);e.rotation.set(.35,0,-s*.3);g.add(e);const q=new T.Mesh(new T.SphereGeometry(.055,12,10),K.putih);q.position.set(s*.125,.74,.74);const w=new T.Mesh(new T.SphereGeometry(.03,10,8),K.hitam);w.position.set(s*.125,.745,.785);g.add(q,w)}
 g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return g}
