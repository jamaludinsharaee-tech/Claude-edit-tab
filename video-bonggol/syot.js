// Setiap syot: (t saat dalam syot, u 0-1, m bukaan mulut 0-2, D tempoh) => pilihan kesan pasca {kabur, pusat, goncang}
import * as T from 'three';
import * as M from '../enjin3d/model.js';
import {Percik,Asap,Api,rawak} from '../enjin3d/kesan.js';
import * as W from '../enjin3d/watak.js';
const ez=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u,laju=(u,k=3)=>1-(1-cl(u))**k;
export async function bina(ren,font){
 const S=new T.Scene(),cam=new T.PerspectiveCamera(45,9/16,.05,900);S.fog=new T.Fog(0xcfe0ea,60,330);
 const sky=M.langit();S.add(sky);
 { // cahaya persekitaran untuk pantulan
  const E=new T.Scene();E.add(sky.clone());const b=new T.Mesh(new T.BoxGeometry(60,.1,60),new T.MeshBasicMaterial({color:0x55585c}));b.position.y=-3;E.add(b);for(const[x,c]of[[-16,0xcdbb9c],[16,0x8d7f6a]]){const w=new T.Mesh(new T.BoxGeometry(1,9,60),new T.MeshBasicMaterial({color:c}));w.position.set(x,1,0);E.add(w)}const pm=new T.PMREMGenerator(ren);S.environment=pm.fromScene(E,.01,.1,900).texture;S.environmentIntensity=.75}
 const sun=new T.DirectionalLight(0xfff0d6,3.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);S.add(new T.HemisphereLight(0xcfe4ff,0x7d7a6a,.55));
 const tm=M.taman(),lr=M.lebuhraya(),bk=new T.Group();bk.add(M.bukit(0x8fb0a6,-330,420,46,3),M.bukit(0x6f9a7c,-300,420,24,8));const bk2=bk.clone();bk2.rotation.y=Math.PI;S.add(tm,lr,bk,bk2);
 const bm=M.bonggolMat(),bg=M.bonggolGeo(),bon=new T.Mesh(bg,bm);bon.castShadow=bon.receiveShadow=true;S.add(bon);
 const byk=new T.InstancedMesh(bg,bm,60);{const q=new T.Matrix4();for(let i=0;i<60;i++){q.makeTranslation(0,0,9+i*3.6);byk.setMatrixAt(i,q)}byk.castShadow=byk.receiveShadow=true;byk.frustumCulled=false}S.add(byk);
 const bez=M.kereta(M.BEZZAZIQ),kan=M.kereta(M.KANCIL),jet=M.jet(),f1=M.f1(),sip=M.siput();S.add(bez,kan,jet,f1,sip);
 const bar=[];for(let i=0;i<26;i++)for(const x of[-2.05,1.9])if(!(i==0&&x>0))bar.push([x+(rawak(i,x)-.5)*.3,-8.2-i*5.3-(x>0?1.8:0),(rawak(x,i)-.5)*.05]);const brs=M.barisan(bar);S.add(brs);
 const pr=new Percik(),pr2=new Percik(120),as=new Asap(),ap=new Api(),ap2=new Api();S.add(pr.m,pr2.m,as.g,ap.g,ap2.g);
 // kokpit: tingkap sisi kanan pemandu (kamera di -x, kereta menghadap kanan)
 const kok=new T.Group();{const ct=new T.MeshPhysicalMaterial({color:0xe9ebed,roughness:.3,metalness:.04,clearcoat:1}),hi=M.K.hitam,mr=M.std(0xc23a16,.55);
  const tube=(pts,r,m)=>{const q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),40,r,14),m);q.castShadow=true;return q};
  kok.add(M.box(.16,.9,3.4,ct,-.84,.44,0),M.box(.05,.05,3.4,hi,-.86,.905,0),M.box(.165,.05,3.4,M.std(0xf0641e,.4),-.842,.62,0),tube([[-.8,.92,1.5],[-.74,1.32,.75],[-.68,1.52,.1],[-.7,1.54,-.6],[-.78,1.3,-1.5]],.075,ct),tube([[-.8,.92,1.42],[-.74,1.27,.73],[-.68,1.45,.1],[-.7,1.46,-.6]],.03,hi),M.box(.1,.75,.1,hi,-.78,1.2,-.72,.12));
  const st=(x)=>{const g=new T.Group();const b=new T.Mesh(new T.CapsuleGeometry(.23,.5,8,20),mr);b.scale.set(1,1,.55);b.position.set(x,.98,-.42);b.rotation.x=-.16;const h=new T.Mesh(new T.CapsuleGeometry(.13,.12,8,16),mr);h.scale.set(1.1,1,.6);h.position.set(x,1.4,-.5);g.add(b,h);for(const s of[-1,1]){const w=new T.Mesh(new T.CapsuleGeometry(.08,.45,6,12),M.std(0x1b1c1f,.6));w.position.set(x+s*.22,1,-.34);w.rotation.x=-.16;g.add(w)}return g};kok.add(st(-.36),st(.38));
  const sw=new T.Mesh(new T.TorusGeometry(.17,.02,10,30),hi);sw.position.set(-.36,.98,.42);sw.rotation.x=.35;kok.add(sw);for(const z of[-.72,.86])kok.add(M.box(.07,.62,.07,hi,.74,1.2,z));kok.add(M.box(.1,.9,3.4,hi,.8,.44,0),M.box(1.5,.05,1.7,M.std(0x1c1a18,1),0,1.55,-.2))}S.add(kok);
 // tekstur watak
 Percik.cam=cam.position;const cache={};const tex=async(k,s,w,h)=>{const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(W.svg(s,w,h,font));await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;cache[k]=t};
 const EK={cemas:{mata:'bulat',mulut:'gigi',peluh:1},sakit:{mata:'sakit',mulut:'gigi',peluh:1},marah:{mata:'marah',mulut:'jerit',merah:.3},gelak:{mata:'gelak',mulut:'gelak',senget:-7},nangis:{mata:'sedih',mulut:'sedih',air:1,telefon:1},terkejut:{mata:'bulat',mulut:'o'}};
 const job=[];for(const k in EK)for(const m of[0,1,2])job.push(tex(k+m,W.pemandu({...EK[k],m}),700,700));
 for(const m of[0,1,2])job.push(tex('kg'+m,W.kawan({pose:'gelak',m}),700,1200),tex('kp'+m,W.kawan({pose:'pandu',m,mata:'biasa',mulut:'senyum'}),700,1200),tex('ks'+m,W.kawan({pose:'sorak',m}),700,1200),tex('ms'+m,W.makcik({sorak:1,m}),700,1200),tex('pk'+m,W.pakcik({m}),700,1200));
 for(const j of[0,1])job.push(tex('mj'+j,W.makcik({jalan:j*2-1}),700,1200));for(let k=0;k<8;k++)job.push(tex('bs'+k,W.basikal({k:k/8}),1000,1000));await Promise.all(job);
 const papan=(w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,alphaTest:.35,toneMapped:false}));m.geometry.translate(0,h/2,0);const by=new T.Mesh(new T.CircleGeometry(.42,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.38,depthWrite:false}));by.rotation.x=-Math.PI/2;by.position.y=.015;by.scale.y=.45;const g=new T.Group();g.add(m,by);g.userData={m,by};S.add(g);return g};
 const drv=papan(.9,.9);drv.userData.by.visible=false;const kwn=papan(1.05,1.8),mak=papan(.98,1.68),pak=papan(1.02,1.75),bsk=papan(1.55,1.55);
 const pakai=(g,k,x,y,z,ry)=>{g.visible=true;const q=g.userData.m;if(q.material.map!==cache[k]){q.material.map=cache[k];q.material.needsUpdate=true}g.position.set(x,y,z);g.rotation.y=ry==null?Math.atan2(cam.position.x-x,cam.position.z-z):ry};
 const lihat=(p,q,f=45)=>{cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...q);cam.fov=f;cam.updateProjectionMatrix()};
 const Z0=-2.66; // kereta terhenti: bibir depan menyentuh bonggol
 const semula=()=>{for(const o of[bez,kan,jet,f1,sip,brs,kok,byk,lr,drv,kwn,mak,pak,bsk])o.visible=false;tm.visible=bon.visible=true;for(const c of[bez,kan]){c.position.set(0,0,0);c.rotation.set(0,0,0);c.userData.bd.position.set(0,0,0);c.userData.bd.rotation.set(0,0,0)}bon.position.set(0,0,0);for(const f of[pr,pr2,as,ap,ap2])f.set(false)};
 const letak=(c,z,x=0)=>{c.visible=true;c.position.z=z;c.position.x=x;c.userData.gerak&&c.userData.gerak(z)};
 const getar=(t,k)=>[Math.sin(t*47)*k,Math.sin(t*61+1)*k];
 const lebuh=()=>{tm.visible=bon.visible=false;lr.visible=true};
 const geser=(t,k=1,api=.0)=>{bez.userData.bd.position.y=Math.sin(t*70)*.006*k;pr.set(k>0,t,{at:[0,.2,-.36],lebar:.85,arah:[0,3.2,.6],sebar:2.4,kadar:k});ap.set(api>0,t,{at:[0,.1,-.4],lebar:2.3,tinggi:1.5*api,a:cl(api*2)})};
 const pmd=(ek,m,t,z=Z0,dx=0)=>{kok.visible=true;kok.position.set(0,0,z);pakai(drv,ek+m,-.4,.72+Math.sin(t*3)*.006,z+.02+dx,-Math.PI/2)};
 const sisi=(z,d,h=1.18,dz=.05,f=38)=>lihat([-d,h,z+dz],[0,h+.0,z+dz],f);
 const orang=(t,m)=>{const j=k=>Math.abs(Math.sin(t*7+k))*.16;pakai(kwn,'ks'+(Math.floor(t*8)%3),-2.15,j(0),-.1);pakai(mak,'ms'+(Math.floor(t*8+1)%3),1.75,j(1),0);pakai(pak,'pk'+(Math.floor(t*8+2)%3),2.5,j(2),-.7)};
 const Y={
  depan:(t,u)=>{lebuh();const z=t*46;letak(bez,z);const[a,b]=getar(t,.02);lihat([-1.5+u*.7+a,.75+b,z+6.2-u*1.3],[.42,.75,z],48);return{kabur:.035,pusat:[.5,.45]}},
  belakang:(t,u)=>{lebuh();const z=t*50;letak(bez,z);const[a,b]=getar(t,.025);lihat([1.6-u*.5+a,1.15+b,z-6],[-.45,.8,z+1],50);ap.set(true,t,{at:[-.43,.16,z-2.35],lebar:.5,tinggi:.5});ap2.set(true,t+9,{at:[.43,.16,z-2.35],lebar:.5,tinggi:.5});pr.set(true,t,{at:[0,.12,z-2.2],lebar:.7,arah:[0,1.8,-7],sebar:1.6,kadar:.8});return{kabur:.04,pusat:[.45,.4]}},
  jet:(t,u)=>{lebuh();const z=t*52;letak(bez,z+mix(-7,5,ez(u)),1.6);jet.visible=true;jet.position.set(-1.7,2.9+Math.sin(t*5)*.12,z-mix(-1,1.5,u));jet.rotation.z=.12+Math.sin(t*4)*.05;const[a,b]=getar(t,.03);lihat([2.6+a,1.2+b,z+13],[-.35,1.9,z],48);return{kabur:.032,pusat:[.5,.42]}},
  f1:(t,u)=>{lebuh();const z=t*50;letak(bez,z+mix(-5.5,3.6,ez(u*1.05)),1.15);f1.visible=true;f1.position.set(-1.5,0,z-mix(-1.6,2,u));f1.userData.gerak(z);pr.set(true,t,{at:[-1.5,.1,z-3],lebar:.6,arah:[0,1.5,-6],sebar:1.2,kadar:.4});const[a,b]=getar(t,.02);lihat([-.6+a,.95+b,z+8.8],[.25,.75,z],50);return{kabur:.032,pusat:[.5,.45]}},
  datang:(t,u)=>{const z=mix(-120,-6.5,u);letak(bez,z);lihat([0.5,.62,6.5],[0,1.35,-12],52);as.set(u>.4,t,{at:[[-.8,.15,z-2],[.8,.15,z-2]],besar:1.5});return{kabur:.012+u*.02,pusat:[.5,.55]}},
  brek:(t,u)=>{const z=mix(-9.5,Z0-.55,laju(u,2.6)),b=Math.exp(-((u-.75)**2)*18);letak(bez,z);bez.userData.bd.rotation.x=.045*b;as.set(true,t,{at:[[-.85,.1,z-1.3],[.85,.1,z-1.3],[-.85,.1,z+1.3]],besar:2.1,henti:.85,alfa:.75});lihat([-4.6,.85,1.2],[-.2,.6,z+1],46);return{kabur:.03*(1-u)}},
  bonggol:(t,u)=>{letak(bez,Z0-.4);lihat([mix(.2,0,u),mix(.55,.38,ez(u)),mix(4.6,2.1,laju(u,4))],[0,mix(.55,.52,u),-1],46);return{goncang:u<.15?.02:0}},
  pelan:(t,u,m)=>{const z=mix(Z0-.42,Z0+.02,ez(u*1.15));letak(bez,z);const s=u>.62?1:0;geser(t,s,0);u<.5?lihat([mix(-3.4,-2.7,u),.42,.95],[-.1,.38,-.9],36):lihat([-1.75,.5,1.15],[-.15,.25,-.55],34);return{}},
  cemas:(t,u,m)=>{pmd('cemas',m,t);sisi(Z0,mix(2.75,2.45,u));return{}},
  api:(t,u)=>{letak(bez,Z0+.03);geser(t,1,.35+u*.75);lihat([mix(.5,.15,u),.75,3.2-u*.5],[0,.52,-.8],44);return{goncang:.012}},
  sakit:(t,u,m)=>{pmd('sakit',m,t);ap.set(true,t,{at:[-1.0,.0,Z0+1.05],lebar:.7,tinggi:.95,a:.9,putar:-Math.PI/2});pr.set(true,t,{at:[-1.1,.75,Z0+.9],lebar:.2,arah:[0,2.4,-3],sebar:1,tebal:.004});sisi(Z0,mix(2.7,2.2,u));return{goncang:.006}},
  jem:(t,u)=>{letak(bez,Z0+.03);brs.visible=true;geser(t,1,.7);const e=ez(u*1.1);lihat([mix(1.2,0,e),mix(1.6,13,e),mix(4.5,11,e)],[0,mix(.8,-1,e),mix(-3,-22,e)],48);return{}},
  kawan:(t,u,m)=>{letak(bez,Z0+.03,.85);geser(t,.6,.35);lihat([-.35,1.25,mix(4.7,4.1,u)],[-.12,1.02,-1.5],48);pakai(kwn,'kg'+m,-.82,.02,.55+Math.sin(t*9)*.0);return{}},
  pandu:(t,u,m)=>{letak(bez,Z0+.03+Math.sin(t*5)*.03,.95);geser(t,.8,.3);lihat([-.4,1.4,mix(3.9,3.5,u)],[-.35,1.16,-1.5],46);const x=u>.7;pakai(kwn,(x?'kg':'kp')+m,-.72,0,.55);return{}},
  makcik:(t,u)=>{letak(bez,Z0+.03);geser(t,.5,.4);lihat([-4.6,1.1,.6],[0,.95,-.15],44);pakai(mak,'mj'+(Math.floor(t*4)%2),mix(-1.25,-1.15,u),.2+Math.abs(Math.sin(t*6.3))*.05,mix(-1.35,1.9,u),-Math.PI/2);return{}},
  basikal:(t,u)=>{letak(bez,Z0+.03);geser(t,.5,.4);const z=mix(-2.6,2.9,u);lihat([-4.6,1.1,.6],[0,.95,-.15],44);const y=.22*Math.exp(-((z)**2)*3);const g=bsk;pakai(g,'bs'+(Math.floor(t*16)%8),-1.25,y,z,-Math.PI/2);return{}},
  siput:(t,u)=>{letak(bez,Z0+.03);geser(t,.5,.5);sip.visible=true;sip.scale.setScalar(.42*(1+.0*u));sip.position.set(-1.15,.215,mix(-.18,.1,u));sip.rotation.y=.25;sip.scale.z=.42*(1+.08*Math.sin(t*7));lihat([-2.3,.6,1.35],[-1.02,.36,.0],37);return{}},
  marah:(t,u,m)=>{pmd('marah',m,t*2);sisi(Z0,mix(2.6,1.95,ez(u)));return{goncang:.004+.012*u}},
  undur:(t,u)=>{const z=mix(Z0,-46,ez(u));letak(bez,z);as.set(true,t,{at:[[-.8,.1,z+1.4],[.8,.1,z+1.4]],besar:1.8,alfa:.5});lihat([.7,.8,4.6],[0,.9,-10],48);return{kabur:.02}},
  pecut:(t,u)=>{const z=mix(-46,-7,u*u);letak(bez,z);bez.userData.bd.rotation.x=-.05;as.set(true,t,{at:[[-.8,.1,z-1.6],[.8,.1,z-1.6]],besar:2.2});pr.set(true,t,{at:[0,.1,z-2],lebar:.8,arah:[0,1.5,-6],kadar:.6});lihat([-2.3,.6,z+5.6],[0,.7,z],46);return{kabur:.05*cl(u*2),goncang:.01}},
  lompat:(t,u,m)=>{const z=mix(-6,4.2,u<.18?u*1.6:.288+(u-.18)*.76),v=cl((u-.13)/.8),y=u<.13?0:Math.sin(v*Math.PI*.8)*2.5;letak(bez,z);bez.position.y=y;bez.rotation.x=-.3*Math.cos(v*Math.PI*.9)*(u<.13?0:1);bez.rotation.z=.05*Math.sin(t*2);pr.set(u>.1&&u<.5,t,{at:[0,.25,0],lebar:1,arah:[0,4,1.5],sebar:3,tebal:.012});as.set(u>.1,t,{at:[[-.8,.1,-.5],[.8,.1,-.5]],besar:1.6,henti:.8,alfa:.5});orang(t,m);lihat([-.2,.8,9.6-u*.6],[.05,1.85,-1],54);return{}},
  gelak:(t,u,m)=>{const z=20;pmd('gelak',m,t*3,z);sisi(z,mix(2.3,2.6,u));return{}},
  beratus:(t,u)=>{byk.visible=true;const z=6.2-2.6;letak(bez,z);const e=ez(u*1.15-.08);lihat([0,mix(1.55,9.5,e),mix(z-5.6,z-6.5,e)],[0,mix(1.0,-1.5,e),mix(z+6,z+17,e)],mix(46,54,e));return{}},
  mak:(t,u,m)=>{byk.visible=true;pmd('nangis',m,t*1.5,3.6);sisi(3.6,mix(2.7,2.4,u));return{}},
  meter:(t,u)=>{byk.visible=true;const z=mix(-40,60,u);const h=Math.abs(Math.sin(z*.87))*.05;lihat([-.32,1.2+h,z],[-.2,1.02+h*1.5,z+12],62);return{kabur:.032,pusat:[.5,.32],meter:u,t}},
  kancil:(t,u)=>{byk.visible=true;const z=10+t*34;letak(kan,z);const f=Math.sin(z*1.75);kan.userData.bd.position.y=.05+Math.abs(f)*.07;kan.userData.bd.rotation.x=f*.035;kan.userData.rd.forEach((r,i)=>r.position.y=.265+Math.abs(Math.sin(z*.87+(i>1?1.9:0)))*.17);pr.set(true,t,{at:[0,.15,z-1.5],lebar:.6,arah:[0,1.6,-6],kadar:.5});const[a,b]=getar(t,.03);lihat([-2.5+u*.5+a,.75+b,z+4.7],[.35,.75,z],50);return{kabur:.032,pusat:[.5,.48]}},
  hilang:(t,u)=>{byk.visible=true;letak(bez,3.6);const z=mix(1.5,190,u**1.25);letak(kan,z,-1.55);if(z>5)kan.position.y=Math.abs(Math.sin(z*.87))*.12;bez.position.x=1.15;as.set(true,t,{at:[[-1.5,.2,Math.min(z-2,60)]],besar:2.2,alfa:.65,umur:.9});lihat([-.2,2.1,-4.4],[0,1.0,12],50);return{kabur:.02*(1-u)}},
  terkejut:(t,u,m)=>{byk.visible=true;pmd('terkejut',u>.75?0:m,t*.5,3.6);sisi(3.6,mix(2.7,1.8,u<.3?0:ez((u-.3)/.7)));return{}},
  raja:(t,u,m)=>{letak(kan,-1.2,.72);kan.rotation.y=-.28;pakai(kwn,'kg'+m,-.8,0,.5);lihat([-.15,1.2,mix(4.8,4.3,u)],[-.1,1.0,-1.5],47);return{}},
  akhir:(t,u)=>{byk.visible=true;bon.visible=false;const z=9+Z0+mix(-.35,.03,ez(u*2.2));letak(bez,z);const s=u>.35;bez.userData.bd.position.y=s?Math.sin(t*70)*.006:0;pr.set(s,t,{at:[0,.2,8.62],lebar:.85,arah:[0,3.2,.6],sebar:2.4});ap.set(s,t,{at:[0,.1,8.6],lebar:2.2,tinggi:1.1*cl(u*2-.6),a:1});lihat([-2.3,.55,10.3],[-.2,.32,8.2],38);return{}}
 };
 return{Y,render(nama,t,D,m){const u=D?t/D:0;semula();Y[nama](t,u,m,D);semula();const o=Y[nama](t,u,m,D)||{}; /* dua kali: kesan bergantung pada kedudukan kamera */ if(o.goncang){cam.position.x+=Math.sin(t*53)*o.goncang;cam.position.y+=Math.sin(t*71)*o.goncang}
  const c=cam.position;sky.position.copy(c);bk.position.set(0,0,c.z);bk2.position.set(0,0,c.z);const d=new T.Vector3();cam.getWorldDirection(d);const fx=c.x+d.x*6,fz=c.z+d.z*6;sun.target.position.set(fx,0,fz);sun.position.set(fx-11,19,fz+13);ren.render(S,cam);return o}}}
