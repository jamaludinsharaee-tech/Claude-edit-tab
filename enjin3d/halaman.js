// Dalam pelayar: render satu bingkai 3D, kemudian pasca (kabur gerak, cahaya, sari kata).
import * as T from 'three';
import {bina} from 'projek/syot.js';
window.mula=async({w,h,font})=>{const f=new FontFace('Mont',`url(data:font/woff2;base64,${font})`,{weight:'900'});await f.load();document.fonts.add(f);
 const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(w,h);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.92;
 const a=await bina(ren,`<style>@font-face{font-family:Mont;font-weight:900;src:url(data:font/woff2;base64,${font})}</style>`),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),b=document.createElement('canvas');b.width=w/5|0;b.height=h/5|0;const y=b.getContext('2d'),k=w/1080;
 const tulis=(s,Y,z,warna='#fff',lebar=960)=>{let ls=[];const F=()=>{x.font=`900 ${z*k}px Mont`;ls=[];for(const p of s.split('\n')){let q='';for(const w1 of p.split(' ')){if(x.measureText(q+' '+w1).width>lebar*k&&q){ls.push(q);q=w1}else q=q?q+' '+w1:w1}ls.push(q)}};F();x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';ls.forEach((l,i)=>{const yy=(Y+(i-(ls.length-1)/2)*z*1.12)*k;x.lineWidth=z*.2*k;x.strokeStyle='#0b0b0d';x.strokeText(l,w/2,yy);x.fillStyle=warna;x.fillText(l,w/2,yy)})};
 const meter=(u,t)=>{const Y=h*.52;x.fillStyle='#0c0b0c';x.beginPath();x.moveTo(0,h);x.lineTo(0,Y+90*k);x.quadraticCurveTo(w/2,Y-60*k,w,Y+90*k);x.lineTo(w,h);x.fill();x.fillStyle='#1a191b';x.fillRect(0,Y+120*k,w,14*k);
  const dial=(X,Z,R,a0,v,big)=>{x.save();x.translate(X,Z);const g=x.createRadialGradient(0,0,R*.2,0,0,R*1.25);g.addColorStop(0,'#1c100a');g.addColorStop(.8,'#0b0808');g.addColorStop(1,'rgba(240,110,30,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,R*1.25,0,7);x.fill();x.lineWidth=9*k;x.strokeStyle='#f0842a';x.beginPath();x.arc(0,0,R,0,7);x.stroke();const n=big?10:6;for(let i=0;i<=n;i++){const q=2.35+i/n*4.7;x.strokeStyle=i>n*.75?'#ff4326':'#ffd9a0';x.lineWidth=6*k;x.beginPath();x.moveTo(Math.cos(q)*R*.8,Math.sin(q)*R*.8);x.lineTo(Math.cos(q)*R*.93,Math.sin(q)*R*.93);x.stroke();if(big){x.fillStyle=i>7?'#ff4326':'#ffd9a0';x.font=`900 ${34*k}px Mont`;x.textAlign='center';x.textBaseline='middle';x.fillText(i*20,Math.cos(q)*R*.64,Math.sin(q)*R*.64)}}const q=2.35+v*4.7;x.strokeStyle='#ff3b1c';x.lineWidth=13*k;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(q)*R*.78,Math.sin(q)*R*.78);x.stroke();x.fillStyle='#222';x.beginPath();x.arc(0,0,R*.12,0,7);x.fill();x.restore()};
  const j=Math.sin(t*60)*.012;dial(w*.5,h*.74,300*k,0,Math.min(1.04,.5+u*.9)+j,1);dial(w*.06,h*.76,190*k,0,.85+j*2);dial(w*.94,h*.76,190*k,0,.12);x.fillStyle='#200c06';x.fillRect(w*.5-110*k,h*.74+150*k,220*k,84*k);x.fillStyle='#ff5a2a';x.font=`900 ${70*k}px Mont`;x.textAlign='center';x.textBaseline='middle';x.fillText(Math.min(380,Math.round(120+u*340)),w*.5,h*.74+195*k)};
 window.bingkai=(q)=>{const o=a.render(q.syot,q.t,q.D,q.m);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.filter='none';x.drawImage(ren.domElement,0,0);
  if(o.kabur>.004){const[cx,cy]=o.pusat||[.5,.45];for(let i=1;i<=6;i++){const s=1+o.kabur*i/6;x.globalAlpha=1/(i+1);x.drawImage(ren.domElement,-(s-1)*w*cx,-(s-1)*h*cy,w*s,h*s)}x.globalAlpha=1;
   // kekalkan subjek tajam
   }
  if(o.meter!=null)meter(o.meter,o.t);
  y.globalCompositeOperation='source-over';y.filter='brightness(.52) contrast(3.4)';y.drawImage(c,0,0,b.width,b.height);x.globalCompositeOperation='lighter';x.globalAlpha=.24;x.filter=`blur(${14*k}px)`;x.drawImage(b,0,0,w,h);x.filter='none';x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(q.tajuk){x.globalAlpha=q.tajukA;tulis(q.tajuk,360,84,"#fff",1000);x.globalAlpha=1}
  if(q.teks)tulis(q.teks,1420,58,q.warna||'#fff',900);
  if(q.tanda&&o.meter==null){x.font=`900 ${30*k}px Mont`;x.textAlign='center';x.fillStyle='rgba(255,255,255,.75)';x.shadowColor='#000';x.shadowBlur=6*k;x.fillText(q.tanda,w/2,1610*k);x.shadowBlur=0}
  if(q.gelap){x.fillStyle=`rgba(0,0,0,${q.gelap})`;x.fillRect(0,0,w,h)}
  return c.toDataURL('image/jpeg',.95).slice(23)};return Object.keys(a.Y)};
