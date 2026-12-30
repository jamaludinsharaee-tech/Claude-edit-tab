// Ilustrasi asal, dilukis dengan kod. Setiap babak: {bg, fg} (SVG) pada kanvas 1080x1920.
const C={ink:'#080c0c',deep:'#0c272d',teal:'#1d4a4e',mid:'#2f6a6c',light:'#5f9c98',org:'#d8431a',hot:'#f2692c',amb:'#e39a48',mar:'#6b1a14',cream:'#dcae7e',olive:'#38301c'};
let s=1;const seed=n=>{s=n},R=()=>{s=(s*16807)%2147483647;return s/2147483647},r=(a,b)=>a+R()*(b-a);
const rect=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
const path=(d,f='none',e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const ink=(d,w=5,c=C.ink,e='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}`);
const O=`stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`;
const full=f=>rect(-100,-140,1280,2200,f);
let gid=0;
const grad=(stops,x2=0,y2=1)=>{const id='g'+(++gid);return[`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`,`url(#${id})`]};
const glow=(x,y,rad,c,a=.6)=>{const id='r'+(++gid);return`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${rad}" fill="url(#${id})"/>`};
const clip=(d,inner)=>{const id='c'+(++gid);return`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`};
const hatch=(x,y,w,h,n,len,ang,c=C.ink,o=.6)=>{let t='';for(let i=0;i<n;i++){const a=x+R()*w,b=y+R()*h,l=len*r(.4,1),q=ang+r(-.08,.08);t+=`M${a} ${b}l${Math.cos(q)*l} ${Math.sin(q)*l}`}return ink(t,3,c,`opacity="${o}"`)};
const bird=(x,y,k,rot=0,c=C.ink)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${path('M-46 6Q-20 -4 -6 -6Q-26 -44 -62 -62Q-10 -58 14 -10Q30 -40 74 -52Q48 -20 26 2Q40 4 52 12Q34 14 22 14Q0 24 -20 16L-52 22Z',c)}</g>`;
const cloud=(x,y,k,c1,c2,n=16)=>{let a='',b='';for(let i=0;i<n;i++){const t=i/(n-1),h=Math.sin(t*Math.PI),cx=x+(t-.5)*420*k,cy=y-h*r(40,150)*k,q=r(44,82)*k*(.55+h*.6);a+=`<circle cx="${cx}" cy="${cy}" r="${q}" fill="${c1}"/>`;b+=`<circle cx="${cx+q*.22}" cy="${cy+q*.42}" r="${q*.86}" fill="${c2}"/>`}return a+b+`<ellipse cx="${x}" cy="${y+30*k}" rx="${270*k}" ry="${46*k}" fill="${c2}"/>`};
const grass=(y,h,n,cols,f=()=>0)=>{let t={};for(let i=0;i<n;i++){const x=r(-100,1180),d=R(),b=y+f(x)+d*h,l=r(34,80)*(.6+d),k=r(8,46),c=cols[Math.floor(R()*cols.length)];t[c]=(t[c]||'')+`M${x} ${b}q${k*.2} ${-l*.6} ${k} ${-l}`}return Object.entries(t).map(([c,d])=>ink(d,4,c)).join('')};
const branch=(x,y,a,l,w,d,out,spread=.5)=>{if(d<0||w<1)return;const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l,b=a+r(-.15,.15);const n=[-Math.sin(a),Math.cos(a)],w2=w*.68;out.p+=`M${x+n[0]*w} ${y+n[1]*w}Q${(x+x2)/2+n[0]*w*.8} ${(y+y2)/2+n[1]*w*.8} ${x2+n[0]*w2} ${y2+n[1]*w2}L${x2-n[0]*w2} ${y2-n[1]*w2}Q${(x+x2)/2-n[0]*w*.8} ${(y+y2)/2-n[1]*w*.8} ${x-n[0]*w} ${y-n[1]*w}Z`;out.t.push([x2,y2,d]);branch(x2,y2,b+r(.15,spread),l*r(.68,.86),w2,d-1,out,spread);branch(x2,y2,b-r(.15,spread),l*r(.68,.86),w2,d-1,out,spread);if(d>2&&R()>.5)branch(x2,y2,b+r(-.8,.8),l*.6,w2*.5,d-2,out,spread)};
const tree=(x,y,l,w,d,c,a=-Math.PI/2,sp=.5)=>{const o={p:'',t:[]};branch(x,y,a,l,w,d,o,sp);return{svg:path(o.p,c),tips:o.t}};
const bush=(y0,amp,n,c,f)=>{let t='';for(let i=0;i<n;i++){const x=r(-100,1180),y=y0+f(x)+r(-amp,amp*1.4);t+=`<ellipse cx="${x}" cy="${y}" rx="${r(5,15)}" ry="${r(4,10)}" transform="rotate(${r(-60,60)} ${x} ${y})" fill="${c}"/>`}return t};
const stars=(n,ymax)=>{let t='';for(let i=0;i<n;i++)t+=`<circle cx="${r(-60,1140)}" cy="${r(-100,ymax)}" r="${r(1,3.4)}" fill="${C.light}" opacity="${r(.3,.9)}"/>`;return t};

const S=[
()=>{ // 1 — buku terbuka, kata-kata jadi burung di bawah bulan
 seed(11);const [d,g]=grad([[0,'#050908'],[.7,'#0d2a2f'],[1,'#071214']]);
 const moon='M640 170A290 290 0 1 0 640 750A290 290 0 1 0 640 170Z';
 let bg=d+full(g)+stars(120,1250)+glow(640,460,640,C.org,.45)+path(moon,C.hot)+clip(moon,path('M640 170A290 290 0 0 1 640 750A420 420 0 0 0 760 470A420 420 0 0 0 640 170Z',C.org)+[[520,360,46],[600,600,60],[720,300,30],[460,520,24],[690,450,22]].map(([x,y,q])=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${C.org}"/>`).join('')+hatch(640,200,280,540,120,60,2.3,C.mar,.35))+ink(moon,6)+cloud(170,800,.9,C.teal,'#0f3035')+cloud(960,730,.8,C.teal,'#0f3035');
 const L='M540 1420C430 1330 250 1300 60 1340L20 1640C230 1590 420 1620 540 1710Z',Rr='M540 1420C650 1330 830 1300 1020 1340L1060 1640C850 1590 660 1620 540 1710Z';
 const line=(x0,x1,y0,sl)=>{let q='';for(let i=0;i<8;i++){let x=x0+r(0,10);const y=y0+i*30;while(x<x1-30){const w=r(18,60);q+=`M${x} ${y+(x-x0)*sl+Math.sin(x/90)*3}l${Math.min(w,x1-x)} ${Math.min(w,x1-x)*sl}`;x+=w+14}}return ink(q,6,'#5c3520')};
 let fg=glow(540,1450,620,C.hot,.5)+rect(-100,1690,1280,400,'#1c0c09')+ink('M-100 1690H1180',7,C.mar)+hatch(-100,1700,1280,300,110,170,0,'#4d1a12',.8)+
  path('M10 1370L-20 1690C200 1640 420 1670 540 1756C660 1670 880 1640 1100 1690L1070 1370Z',C.mar,O)+path('M26 1360L0 1664C220 1616 420 1640 540 1732C660 1640 860 1616 1080 1664L1054 1360Z','#a97248',O)+
  path(L,C.cream,O)+path(Rr,'#c98a56',O)+clip(L,path('M540 1420C470 1360 400 1330 340 1318L380 1620C450 1640 500 1670 540 1710Z','#a9683c','opacity=".55"'))+line(100,440,1384,.10)+line(620,970,1420,-.10)+
  path('M540 1420C600 1300 720 1230 850 1220C800 1300 700 1340 640 1370C600 1390 560 1400 540 1420Z',C.cream,O)+ink('M540 1420V1710',7);
 const b=[[500,1270,.62,-20],[640,1150,.75,8],[430,1120,.7,-12],[590,1010,.6,14],[330,960,.85,-8],[720,900,.8,10],[480,850,.7,-14],[610,700,.75,6],[400,660,.6,-10],[760,560,.65,12],[560,470,.5,0],[850,1010,.55,18]];
 fg+=b.map(([x,y,k,q],i)=>bird(x,y,k*1.25,q,y>780?(i%2?C.hot:C.cream):C.ink)).join('')+[...Array(40)].map(()=>`<circle cx="${r(250,850)}" cy="${r(800,1400)}" r="${r(2,6)}" fill="${C.amb}"/>`).join('');
 return{bg,fg}},
()=>{ // 2 — meja penyair di jendela lengkung
 seed(22);const [d,g]=grad([[0,'#16393f'],[.6,'#2f6a6c'],[1,'#c98a4c']]);
 const arch='M250 1330L250 620C250 400 400 260 560 180C720 260 870 400 870 620L870 1330Z';
 const dome=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})">${path('M-90 200L-90 60C-130 10 -80 -70 0 -120C80 -70 130 10 90 60L90 200Z',c)}${ink('M0 -120L0 -170',7,c)}<circle cx="0" cy="-150" r="9" fill="${c}"/></g>`;
 let sky=d+full(g)+glow(690,1010,420,C.hot,.75)+`<circle cx="690" cy="960" r="92" fill="${C.hot}"/>`+cloud(360,560,.7,'#3f7c7b','#285a5e')+cloud(800,720,.6,'#3f7c7b','#285a5e')+dome(380,1080,1,'#17383d')+dome(600,1160,.7,'#17383d')+dome(820,1130,.8,'#17383d')+[280,490,740].map((x,i)=>rect(x-15,860+i*40,30,500,'#102b30')+path(`M${x-28} ${862+i*40}L${x} ${790+i*40}L${x+28} ${862+i*40}Z`,'#102b30')+rect(x-24,940+i*40,48,14,'#102b30')).join('')+rect(-100,1230,1280,200,'#0f282c')+bird(410,480,.9,-8)+bird(600,400,.6,10)+bird(520,650,.5)+bird(760,540,.75,-14);
 let bricks='';for(let y=-120,i=0;y<1420;y+=92,i++)for(let x=-160-(i%2)*90;x<1200;x+=182){bricks+=rect(x+r(-3,3),y+r(-3,3),180,90,R()>.75?'#b83415':R()>.5?'#cf4419':C.org,`stroke="${C.mar}" stroke-width="5"`);if(R()>.6)bricks+=ink(`M${x+r(20,90)} ${y+r(20,60)}l${r(14,50)} ${r(-6,10)}l${r(8,30)} ${r(6,20)}`,3,C.mar)}
 const wall='M-100 -140H1180V1430H-100Z '+arch;
 const id='w2';
 let fg=`<clipPath id="${id}"><path clip-rule="evenodd" d="${wall}"/></clipPath><g clip-path="url(#${id})">${bricks}${path('M870 -140H1180V1430H700Z',C.mar,'opacity=".72"')}${path('M-100 -140H1180V120L-100 420Z',C.mar,'opacity=".55"')}${hatch(860,100,300,1200,260,70,2.2,C.ink,.45)}</g>`+
  path('M250 1330L250 620C250 400 400 260 560 180C720 260 870 400 870 620L870 1330L815 1330L815 630C815 450 690 330 560 250C430 330 305 450 305 630L305 1330Z','#8c2413',O)+path('M250 1330L250 620C250 400 400 260 560 180L560 250C430 330 305 450 305 630L305 1330Z',C.hot,O)+
  // meja
  path('M-100 1310H1180V1400H-100Z','#a5481f',O)+path('M-100 1400H1180V2060H-100Z','#34120d',O)+hatch(-100,1420,1280,600,220,170,0,C.ink,.6)+
  // gulungan kertas
  path('M210 1290C360 1240 600 1252 770 1300L840 1440C660 1400 380 1396 160 1446Z',C.cream,O)+path('M160 1446C380 1396 660 1400 840 1440L838 1470C650 1430 380 1428 168 1476Z','#a97248',O)+ink('M280 1312C400 1286 540 1288 690 1314M266 1340C400 1314 560 1314 712 1342M250 1368C400 1342 500 1342 610 1354',5,'#5c3520')+
  // buku
  path('M770 1240L1010 1220L1020 1270L778 1294Z',C.teal,O)+path('M756 1190L980 1186L984 1226L760 1240Z','#7d1d14',O)+ink('M776 1226L974 1212',4,C.cream)+
  // bekas dakwat + pena bulu
  path('M330 1180H430L436 1216C478 1236 482 1320 450 1340H310C280 1320 284 1236 324 1216Z','#0f2b30',O)+path('M306 1250C300 1280 304 1310 318 1324',"none",`stroke="${C.light}" stroke-width="8" stroke-linecap="round"`)+rect(322,1166,116,22,'#174046',O)+
  path('M386 1180C410 1020 470 860 640 740C660 860 600 1010 470 1100C440 1130 410 1160 398 1184Z',C.cream,O)+path('M640 740C660 860 600 1010 470 1100C540 980 590 880 640 740Z','#c06a34')+ink('M390 1176C430 1040 520 880 636 746M470 1030L440 1010M510 980L590 960M500 960L476 930M540 920L616 890M548 890L526 860M450 1070L530 1056',4);
 return{bg:sky,fg}},
()=>{ // 3 — pokok oren rendang di bukit
 seed(35);const [d,g]=grad([[0,'#1d4a4e'],[.7,'#4b8582'],[1,'#d08a4a']]);
 let bg=d+full(g)+glow(560,1080,700,C.hot,.5)+cloud(160,1130,1.1,C.hot,'#b9563a')+cloud(960,1010,1.2,C.hot,'#b9563a')+cloud(860,330,.8,'#5f9c98','#3d7775')+bird(200,560,.7)+bird(300,470,.5,12)+bird(900,640,.55,-12);
 const hf=x=>-Math.cos((x-540)/430)*110;let hill='M-100 2060';for(let x=-100;x<=1190;x+=30)hill+=`L${x} ${1560+hf(x)}`;hill+='L1190 2060Z';
 const t=tree(540,1480,250,46,6,'#1a0f0b',-1.52,.62);let l1='',l2='',l3='';
 const tips=t.tips.filter(q=>q[2]<4);
 for(const[x,y]of tips)for(let i=0;i<9;i++){const a=x+r(-74,74),b=y+r(-64,56),q=r(8,20),e=`<ellipse cx="${a}" cy="${b}" rx="${q}" ry="${q*.62}" transform="rotate(${r(-70,70)} ${a} ${b})" fill="`;l1+=e+C.mar+'"/>';if(R()>.35)l2+=`<ellipse cx="${a-9}" cy="${b-10}" rx="${q*.9}" ry="${q*.55}" transform="rotate(${r(-70,70)} ${a} ${b})" fill="${C.org}"/>`;if(R()>.66)l3+=`<ellipse cx="${a-18}" cy="${b-20}" rx="${q*.7}" ry="${q*.45}" fill="${R()>.5?C.hot:C.amb}"/>`}
 let fall='';for(let i=0;i<36;i++){const x=r(0,1080),y=r(1000,1650);fall+=`<ellipse cx="${x}" cy="${y}" rx="${r(7,13)}" ry="6" transform="rotate(${r(0,180)} ${x} ${y})" fill="${R()>.4?C.hot:C.amb}" stroke="${C.ink}" stroke-width="2"/>`}
 let fg=path(hill,'#2c2a17')+grass(1500,560,1700,['#4c4522','#171a10','#6d4a22','#2f3a26'],hf)+t.svg+ink('M520 1470C516 1380 520 1320 530 1250M560 1460C566 1390 560 1330 556 1260',5,C.org,'opacity=".7"')+l1+l2+l3+grass(1500,30,90,['#4c4522','#171a10','#8a5a28'],hf)+fall;
 return{bg,fg}},
()=>{ // 4 — hutan berkabus, nisan, tanglung, gagak
 seed(47);const [d,g]=grad([[0,'#123237'],[.6,'#5a9692'],[1,'#8abab0']]);
 let bg=d+full(g);for(const[c,n,w]of[['#437a79',9,18],['#2e5f61',7,26]])for(let i=0;i<n;i++)bg+=tree(r(-60,1140),1720,r(300,420),w*r(.7,1.2),5,c,-1.57+r(-.1,.1),.42).svg;
 bg+=glow(560,1220,560,'#9ccabf',.5);
 const f=x=>Math.pow((x-560)/640,2)*-260;
 let fg=tree(40,1800,520,62,6,'#0a1a1c',-1.42,.5).svg+tree(1070,1860,560,66,6,'#0a1a1c',-1.72,.5).svg;
 let gr='M-100 2060';for(let x=-100;x<=1190;x+=30)gr+=`L${x} ${1590+f(x)}`;gr+='L1190 2060Z';
 fg+=path(gr,'#081517')+bush(1590,26,900,'#0c2023',f)+
  path('M430 1600V1300C430 1200 490 1150 560 1150C630 1150 690 1200 690 1300V1600Z','#16363a',O)+path('M640 1172C672 1200 690 1240 690 1300V1600H650V1300C650 1240 650 1200 640 1172Z','#0a1c1f')+ink('M500 1290H620M514 1330H606M500 1370H612',6)+ink('M690 1420L640 1450L654 1490L620 1520',4)+hatch(460,1420,180,150,40,50,2.3)+
  bird(548,1106,0)+path('M500 1150C496 1110 520 1076 560 1070C566 1044 600 1036 620 1054L652 1066L622 1078C620 1112 596 1144 560 1150L470 1186Z',C.ink)+`<circle cx="606" cy="1062" r="5" fill="${C.hot}"/>`+
  glow(800,1510,250,C.hot,.75)+path('M764 1470H836L848 1580H752Z',C.hot,O)+path('M800 1484C826 1520 824 1550 800 1566C776 1550 776 1520 800 1484Z','#ffd08a')+path('M752 1470L776 1440H824L848 1470Z',C.ink)+rect(744,1578,112,20,C.ink)+ink('M776 1440C776 1390 824 1390 824 1440',6)+ink('M800 1470V1580',4)+
  bush(1640,60,900,'#050c0d',f)+[...Array(12)].map(()=>{const x=r(360,760),y=r(1600,1660);return`<ellipse cx="${x}" cy="${y}" rx="14" ry="7" fill="${C.org}" stroke="${C.ink}" stroke-width="3" transform="rotate(${r(-40,40)} ${x} ${y})"/>`}).join('');
 return{bg,fg}},
()=>{ // 5 — perahu di tasik tenang
 seed(53);const [d,g]=grad([[0,'#071315'],[.55,'#1d4a4e'],[1,'#3e7674']]);const [d2,g2]=grad([[0,'#3a6d6b'],[1,'#071719']]);
 const mt=(y,a,c,k)=>{let p=`M-100 1240`;for(let x=-100;x<=1200;x+=40)p+=`L${x} ${y-Math.abs(Math.sin(x/k+a))*150-r(0,34)}`;return path(p+'L1200 1240Z',c)};
 let bg=d+full(g)+stars(110,900)+glow(720,620,460,C.amb,.45)+`<circle cx="720" cy="620" r="150" fill="${C.amb}"/><circle cx="660" cy="640" r="26" fill="#c98a4c"/><circle cx="760" cy="560" r="36" fill="#c98a4c"/><circle cx="740" cy="700" r="20" fill="#c98a4c"/>`+mt(1130,.4,'#2a5a5c',330)+mt(1190,2,'#153a3e',240);
 bg+=d2+rect(-100,1236,1300,900,g2);let ref='',w='';for(let y=1246;y<1960;y+=17){const k=(y-1236)/720,h=r(30,150)*(1-k*.45);ref+=`M${720-h+r(-24,24)} ${y}H${720+h+r(-24,24)}`}for(let i=0;i<230;i++){const y=1246+Math.pow(R(),1.5)*800,x=r(-100,1180);w+=`M${x} ${y}h${r(30,190)}`}
 bg+=ink(w,4,'#0b2326','opacity=".7"')+ink(ref,8,C.amb,'opacity=".88"');
 let boat=path('M250 1480C420 1530 640 1530 800 1466C780 1550 720 1600 640 1606H400C320 1600 270 1550 250 1480Z','#5a1c12',O)+path('M250 1480C420 1530 640 1530 800 1466C790 1500 776 1524 764 1540C600 1570 420 1570 276 1536C264 1520 256 1500 250 1480Z',C.org,O)+
  // penumpang berbaring santai (sisi)
  path('M392 1512C380 1440 392 1370 440 1340C478 1322 520 1340 536 1382L560 1456L640 1424C664 1416 690 1440 700 1500L664 1506L640 1466L560 1522Z','#14373c',O)+path('M440 1340C478 1322 520 1340 536 1382L550 1430C520 1390 490 1364 440 1340Z',C.amb)+`<circle cx="470" cy="1288" r="50" fill="${C.cream}" ${O}/>`+path('M420 1300C404 1236 440 1214 480 1218C524 1222 536 1256 522 1284C500 1262 484 1262 470 1290C456 1330 440 1340 424 1336C416 1326 418 1312 420 1300Z',C.ink)+ink('M494 1290Q502 1296 510 1290',4)+ink('M470 1380C478 1430 500 1460 548 1470',6)+
  ink('M640 1470L900 1610',12,'#2a130c')+path('M880 1590L960 1640L940 1662L866 1612Z','#2a130c')+hatch(400,1550,260,40,40,40,.1);
 let rf='';for(let i=0;i<44;i++){const y=1612+i*7;rf+=`M${270+i*6+r(-20,20)} ${y}H${780-i*7+r(-20,20)}`}
 return{bg,fg:ink(rf,6,'#0a1c1e','opacity=".8"')+boat+ink('M210 1612H380M660 1618H880M300 1640H520',5,C.light)}},
()=>{ // 6 — seorang diri di jalan malam
 seed(61);const [d,g]=grad([[0,'#081619'],[1,'#1f4b50']]);
 let bg=d+full(g);const vp=[600,1080];
 const bl=(x,w,h,c)=>{let t=rect(x,1120-h,w,h+40,c);for(let a=x+18;a<x+w-24;a+=40)for(let b=1140-h;b<1080;b+=56)if(R()>.93)t+=rect(a,b,18,26,C.amb);else t+=rect(a,b,18,26,'#0b1f23','opacity=".7"');return t};
 for(let x=-100;x<1160;x+=r(100,150))bg+=bl(x,r(110,170),r(220,520)*(.6+Math.abs(x-600)/900),R()>.5?'#17393e':'#122e33');
 bg+=path('M-100 1120H1180V2060H-100Z','#12282c')+path(`M${vp[0]-26} 1120H${vp[0]+26}L1080 2060H-60Z`,'#1a3a3e')+ink('M570 1120L-60 2060M630 1120L1080 2060',7);
 for(let i=0;i<8;i++){const k=Math.pow(i/7,2),y=1140+k*820,w=6+k*30;bg+=path(`M${596-k*90-w/2} ${y}h${w}l${-k*10} ${18+k*90}h${-w}Z`,'#4f807c')}
 let poles='';for(const k of[.12,.25,.5,1]){const x=630+k*330,y=1120+k*520,h=k*1160;poles+=ink(`M${x} ${y}V${y-h}Q${x} ${y-h-60*k} ${x-150*k} ${y-h-50*k}`,3+k*16)+path(`M${x-210*k} ${y-h-50*k}h${80*k}l${-10*k} ${26*k}h${-60*k}Z`,C.hot)+(k>=.25?path(`M${x-210*k} ${y-h-26*k}h${80*k}L${x+90*k} ${y}H${x-430*k}Z`,C.hot,`opacity="${k==1?.2:.12}"`)+`<ellipse cx="${x-170*k}" cy="${y}" rx="${260*k}" ry="${46*k}" fill="${C.org}" opacity=".85"/>`:'')}
 let rain='';for(let i=0;i<190;i++){const x=r(-60,1180),y=r(-100,1950),l=r(40,100);rain+=`M${x} ${y}l${-l*.2} ${l}`}
 const man=path('M500 1660L330 1960H470L560 1670Z','#050a0a','opacity=".7"')+
  path('M470 1452C462 1540 474 1600 470 1668H524L532 1540L556 1668H606C596 1600 602 1540 592 1452Z','#0b1a1d',O)+path('M456 1664H526V1688H440C438 1674 446 1668 456 1664ZM552 1664H620C632 1670 634 1678 632 1688H552Z',C.ink)+
  path('M530 1196C478 1200 446 1220 438 1270C424 1350 420 1430 430 1500H630C642 1430 640 1350 622 1270C612 1220 582 1200 530 1196Z','#102a2f',O)+path('M582 1206C606 1220 618 1244 622 1270C640 1350 642 1430 630 1500H602C612 1420 606 1300 582 1206Z',C.org)+ink('M530 1220V1494M470 1280C462 1350 466 1420 462 1470M588 1290C594 1350 590 1420 592 1470',5)+
  path('M492 1196C486 1150 496 1116 530 1112C566 1112 576 1150 570 1196C550 1214 512 1214 492 1196Z',C.ink,O)+path('M556 1120C574 1140 574 1170 570 1196L556 1200C562 1170 562 1144 556 1120Z',C.org);
 return{bg,fg:poles+man+ink(rain,3,C.light,'opacity=".42"')}},
()=>{ // 7 — budak dan wau di bukit senja
 seed(72);const [d,g]=grad([[0,'#23585b'],[.5,'#6f9f8c'],[.8,'#e08a45'],[1,'#d8431a']]);
 let bg=d+full(g)+`<circle cx="250" cy="1250" r="170" fill="${C.amb}"/>`+glow(250,1250,560,C.amb,.6)+cloud(130,1240,1.1,C.hot,'#b34a30')+cloud(620,1300,1.3,'#ef7a3c','#b34a30')+cloud(1010,1180,1.2,C.hot,'#b34a30')+cloud(180,360,.8,'#8fb8a2','#5a908a')+bird(170,760,.6)+bird(270,700,.45,14);
 const hf=x=>-(x-100)*.13;let h='M-100 2060L-100 1636L1190 1468V2060Z';
 // wau bulan
 const wau=`<g transform="translate(730 480) rotate(24) scale(1.25)">${path('M0 -190C40 -150 40 -110 0 -70C-40 -110 -40 -150 0 -190Z',C.amb,O)}${path('M0 -70C120 -120 210 -80 240 10C160 -20 80 0 0 40C-80 0 -160 -20 -240 10C-210 -80 -120 -120 0 -70Z',C.org,O)}${path('M0 -58C100 -98 170 -72 200 -22C130 -34 70 -20 0 18C-70 -20 -130 -34 -200 -22C-170 -72 -100 -98 0 -58Z',C.cream)}${path('M0 -50C60 -74 116 -60 140 -36C90 -36 50 -24 0 4C-50 -24 -90 -36 -140 -36C-116 -60 -60 -74 0 -50Z',C.teal)}${ink('M0 40V120',9)}${path('M-130 200C-150 120 -70 70 0 120C70 70 150 120 130 200C100 160 50 150 0 178C-50 150 -100 160 -130 200Z',C.org,O)}${path('M-96 170C-90 130 -50 116 0 144C50 116 90 130 96 170C60 146 30 146 0 160C-30 146 -60 146 -96 170Z',C.amb)}${[-90,-45,0,45,90].map(x=>`<circle cx="${x}" cy="${-38+Math.abs(x)*.05}" r="10" fill="${C.hot}"/>`).join('')}${ink('M-130 200C-150 250 -120 280 -150 330M130 200C150 250 120 280 150 330',7,C.mar)}</g>`;
 const kid=`<g transform="translate(20 40)">`+path('M368 1380C340 1420 330 1480 330 1530H480C486 1480 470 1420 446 1380Z',C.org,O)+path('M440 1384C470 1420 486 1480 480 1530H450C452 1470 450 1420 440 1384Z',C.mar)+path('M346 1530L330 1650H372L396 1560L420 1640H462L464 1530Z','#10292d',O)+path('M322 1646H376V1668H310ZM416 1636H470L478 1658H416Z',C.ink)+path('M430 1396L520 1300L544 1318L456 1440Z','#c8662f',O)+path('M372 1396L330 1470L352 1486L396 1430Z','#c8662f',O)+`<circle cx="534" cy="1302" r="17" fill="${C.cream}" ${O}/><circle cx="408" cy="1326" r="54" fill="#c98a5c" ${O}/>`+path('M352 1340C340 1270 380 1250 420 1254C462 1262 470 1300 462 1322C440 1330 420 1350 414 1376C384 1384 356 1370 352 1340Z',C.ink)+`</g>`;
 return{bg:bg,fg:ink('M556 1340C640 1180 700 900 726 520',3)+wau+path(h,'#3a2c16')+grass(1640,470,1700,['#6d4a22','#1a1a0e','#a55a25','#4c4522'],hf)+kid+grass(1650,40,120,['#6d4a22','#1a1a0e','#a55a25'],hf)}},
()=>{ // 8 — mawar layu di tepi tingkap hujan
 seed(84);const [d,g]=grad([[0,'#0d2a2f'],[1,'#3c7170']]);
 let bg=d+full(g)+`<g opacity=".7">${[...Array(16)].map(()=>`<circle cx="${r(140,940)}" cy="${r(300,1300)}" r="${r(26,74)}" fill="${R()>.7?C.org:R()>.5?C.amb:C.light}" opacity="${r(.12,.42)}"/>`).join('')}</g>`;
 let dr='',dp='';for(let i=0;i<190;i++){const x=r(120,960),y=r(60,1380),q=r(3,10);dp+=`<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q*1.35}" fill="#a9d0c5" opacity=".6"/><ellipse cx="${x+q*.25}" cy="${y-q*.2}" rx="${q*.6}" ry="${q}" fill="#17393e" opacity=".7"/>`;if(R()>.8)dr+=`M${x} ${y}q${r(-10,10)} ${-r(40,120)} ${r(-10,10)} ${-r(130,300)}`}
 bg+=ink(dr,5,'#a9d0c5','opacity=".35"')+dp;
 let fr=path('M-100 -140H140V1460H-100ZM940 -140H1180V1460H940ZM-100 -140H1180V60H-100ZM140 700H940V732H140ZM524 60H556V1400H524Z','#0a1618',O)+path('M120 60H140V1400H120ZM556 60H566V1400H556ZM140 732H940V742H140Z',C.mid)+path('M-100 1400H1180V1530H-100Z','#4d1a12',O)+path('M-100 1530H1180V2060H-100Z','#130b09',O)+path('M-100 1400H1180V1420H-100Z',C.org)+hatch(-100,1440,1280,70,70,170,0)+hatch(-100,1550,1280,450,160,150,0,'#2f1711',.9);
 const vase='M600 1080H730C726 1130 734 1160 756 1210C786 1290 780 1400 740 1440H590C550 1400 544 1290 574 1210C596 1160 604 1130 600 1080Z';
 const petal=(x,y,a,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${path('M-44 0C-36 -34 30 -40 48 -4C30 22 -26 26 -44 0Z',C.org,O)}${path('M-20 6C0 14 26 10 48 -4C30 22 -10 24 -20 6Z',C.mar)}</g>`;
 const rose=`<g transform="translate(366 868) rotate(-152)">${path('M-10 80C-110 70 -130 -40 -84 -100C-50 -60 -20 -70 0 -110C30 -70 60 -70 92 -104C130 -30 104 70 10 80Z',C.org,O)}${path('M92 -104C130 -30 104 70 10 80C60 30 80 -30 92 -104Z',C.mar)}${path('M-60 -76C-44 -130 40 -140 66 -84C50 -40 -30 -36 -60 -76Z',C.hot,O)}${ink('M-36 -80C-20 -106 26 -106 40 -82M-20 -74C-4 -90 16 -88 24 -76M-84 -60C-70 0 -40 40 0 70M60 -60C50 0 30 40 4 70',5)}${path('M-60 70L-10 60L0 110L14 60L64 74L20 104H-20Z','#22361f',O)}</g>`;
 const stem=ink('M668 1420C660 1240 676 1020 610 860C560 750 440 720 402 800',20)+ink('M668 1420C660 1240 676 1020 610 860C560 750 440 720 402 800',11,'#3c5230');
 const leaf=(x,y,a,k)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${path('M0 0C40 -50 120 -50 170 10C110 40 40 40 0 0Z','#2f4a2c',O)}${path('M0 0C60 10 120 14 170 10C110 40 40 40 0 0Z','#16281a')}${ink('M0 0C60 -8 120 -4 170 10',4)}</g>`;
 let fg=fr+`<ellipse cx="690" cy="1450" rx="210" ry="22" fill="#080606" opacity=".7"/>`+stem+leaf(652,1000,62,1)+leaf(630,900,150,.8)+rose+path(vase,'#5f9c98',`opacity=".42"`)+clip(vase,rect(500,1290,320,200,'#174347','opacity=".75"')+path('M600 1080C596 1160 566 1210 566 1300V1440H596C580 1320 610 1200 626 1080Z','#cfe6da','opacity=".7"')+hatch(700,1120,80,300,50,50,2.2))+ink(vase,7)+`<ellipse cx="665" cy="1080" rx="66" ry="12" fill="none" ${O}/><ellipse cx="665" cy="1292" rx="104" ry="12" fill="none" stroke="#cfe6da" stroke-width="4"/>`+petal(330,1446,-6)+petal(440,1476,14,.8)+petal(250,1490,30,.7)+petal(390,1190,64,.75);
 return{bg,fg}},
()=>{ // 9 — dua insan di bawah bulan besar
 seed(93);let bg=full('#050808')+stars(230,1500)+glow(540,560,760,C.mid,.35);const m='M540 230A330 330 0 1 0 540 890A330 330 0 1 0 540 230Z';
 bg+=path(m,C.mid)+clip(m,path('M540 230A330 330 0 0 0 540 890A400 400 0 0 1 430 560A400 400 0 0 1 540 230Z',C.amb)+path('M600 230C520 420 520 700 620 890H900V200Z','#1b474b')+[...Array(20)].map(()=>{const x=r(230,850),y=r(250,870),q=r(12,52);return`<circle cx="${x}" cy="${y}" r="${q}" fill="#173f44" opacity=".75"/><path d="M${x-q} ${y}A${q} ${q} 0 0 0 ${x+q*.3} ${y+q*.95}" fill="none" stroke="${C.light}" stroke-width="5"/>`}).join('')+hatch(520,240,340,640,170,60,2.3,C.ink,.4))+ink(m,6);
 let gnd='M-100 2060V1650';for(let x=-100;x<=1190;x+=40)gnd+=`L${x} ${1640-Math.sin((x+100)/410)*46+r(-8,8)}`;gnd+='V2060Z';
 let fg=path(gnd,C.amb)+clip(gnd,path('M-100 1760C200 1690 500 1790 700 1720C900 1680 1000 1740 1190 1700V2060H-100Z',C.teal)+path('M-100 1900C200 1820 600 1930 1190 1840V2060H-100Z',C.deep)+[...Array(26)].map(()=>{const x=r(-60,1140),y=r(1660,1960),q=r(20,74);return`<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q*.22}" fill="#0b2226" opacity=".8"/>`+ink(`M${x-q} ${y+3}Q${x} ${y+q*.42} ${x+q} ${y+3}`,4,C.cream,'opacity=".6"')}).join('')+hatch(-100,1660,1280,400,240,60,.1,C.ink,.5));
 const his=path('M392 1360L386 1630H428L438 1420L450 1630H492L494 1360Z','#0f2529',O)+path('M380 1626H432V1650H380ZM446 1626H512C522 1636 522 1642 518 1650H446Z',C.ink)+path('M440 1130C396 1134 378 1160 376 1210C372 1280 380 1340 386 1384H500C506 1320 506 1240 494 1180C486 1146 470 1132 440 1130Z',C.mid,O)+path('M380 1190C374 1270 380 1340 386 1384H412C404 1310 400 1240 412 1150C392 1158 382 1170 380 1190Z',C.amb)+path('M446 1176C430 1230 440 1290 480 1330L560 1318L556 1290L494 1288C478 1260 482 1220 480 1184Z',C.light,O)+`<circle cx="566" cy="1302" r="15" fill="${C.cream}" ${O}/>`+path('M420 1132V1104H462V1132Z',C.cream)+path('M408 1070C404 1036 430 1022 456 1026C480 1032 488 1052 486 1072L496 1090L484 1096C482 1116 470 1122 450 1120C424 1118 410 1100 408 1070Z',C.cream,O)+path('M402 1096C388 1036 414 1002 456 1006C492 1010 498 1036 486 1052C466 1050 452 1056 446 1076C440 1090 430 1096 424 1110C412 1108 404 1104 402 1096Z',C.ink);
 const her=path('M650 1520L654 1630H684L688 1520ZM700 1520L704 1630H734L736 1520Z',C.cream,O)+path('M636 1626H688V1650H626C624 1636 628 1630 636 1626ZM688 1626H738V1650H688Z',C.ink)+path('M690 1166C650 1172 640 1200 644 1250L650 1340L612 1540C660 1560 730 1560 772 1536L738 1340C750 1280 750 1220 734 1186C724 1170 710 1166 690 1166Z',C.org,O)+path('M734 1186C750 1220 750 1280 738 1340L772 1536C750 1548 730 1552 712 1554L700 1340C716 1290 724 1230 712 1170Z',C.mar)+path('M700 1204C708 1250 690 1300 656 1330L584 1320L588 1294L648 1290C664 1260 664 1230 668 1204Z',C.hot,O)+path('M668 1166V1140H706V1166Z',C.cream)+path('M722 1104C722 1070 698 1058 674 1062C650 1068 644 1086 646 1106L636 1124L648 1130C650 1148 662 1154 680 1154C706 1152 722 1134 722 1104Z',C.cream,O)+path('M646 1086C640 1052 668 1036 700 1040C744 1048 756 1090 752 1150C756 1220 760 1280 744 1330C720 1320 704 1270 706 1210C706 1170 692 1140 690 1106C680 1090 664 1084 646 1086Z',C.ink);
 return{bg,fg:fg+his+her+ink('M466 1066Q473 1071 480 1066M652 1098Q659 1103 666 1098',4)}},
()=>{ // 10 — berdua di bangku menghadap laut senja
 seed(101);const [d,g]=grad([[0,'#1b484c'],[.45,'#3f7c78'],[.62,'#dd8a48'],[.66,C.hot]]);
 let bg=d+full(g)+glow(540,1160,680,C.hot,.65)+`<circle cx="540" cy="1130" r="190" fill="${C.amb}"/>`+cloud(60,1040,1.2,C.hot,'#b0492f')+cloud(1010,960,1.3,C.hot,'#b0492f')+cloud(880,1120,.8,'#ef7a3c','#a8422b')+cloud(250,480,.7,'#6ba39b','#437f7c')+bird(700,640,.7,-10)+bird(800,580,.5,6);
 const [d2,g2]=grad([[0,'#2b5f61'],[1,'#0c272d']]);bg+=d2+rect(-100,1200,1290,900,g2);let w='',q='';for(let i=0;i<200;i++){const y=1210+Math.pow(R(),1.4)*400;w+=`M${r(-100,1180)} ${y}h${r(30,160)}`}for(let y=1206;y<1640;y+=15){const h=r(50,190);q+=`M${540-h+r(-20,20)} ${y}H${540+h+r(-20,20)}`}bg+=ink(w,4,'#0b2326','opacity=".7"')+ink(q,7,C.amb,'opacity=".9"');
 const hf=x=>Math.pow((x-540)/640,2)*50;let h='M-100 2060';for(let x=-100;x<=1190;x+=30)h+=`L${x} ${1640+hf(x)}`;h+='L1190 2060Z';
 let fg=path(h,'#1e1a10')+grass(1650,420,1600,['#4c3a1c','#0d0f0a','#8a4a20','#2c3420'],hf);
 // lelaki (kiri) & perempuan (kanan), dari belakang
 const him='M438 1196C380 1206 336 1232 322 1300C306 1380 304 1470 306 1560H548V1240C520 1210 480 1196 438 1196Z',hr='M640 1256C590 1262 548 1290 540 1350C530 1420 530 1500 532 1560H752C752 1480 750 1400 738 1340C726 1284 690 1258 640 1256Z';
 fg+=path(him,'#173d42',O)+clip(him,path('M438 1196C500 1200 540 1220 548 1240V1280C520 1240 470 1220 400 1218Z',C.org)+path('M322 1300C306 1380 304 1470 306 1560H330C330 1460 336 1380 356 1290C366 1250 390 1220 430 1200C370 1210 334 1240 322 1300Z',C.hot)+ink('M436 1230C430 1330 440 1450 432 1560M370 1300C360 1380 372 1460 364 1560',5)+hatch(330,1300,200,240,60,60,1.9))+
  path(hr,'#8d2415',O)+clip(hr,path('M738 1340C750 1400 752 1480 752 1560H726C728 1480 726 1400 712 1330C700 1290 680 1268 640 1256C700 1258 728 1290 738 1340Z',C.hot)+ink('M690 1330C700 1400 696 1480 700 1560M590 1360C586 1430 592 1500 588 1560',5)+hatch(560,1330,170,220,50,60,1.3))+
  path('M400 1200C404 1176 406 1160 404 1140H474C474 1164 480 1180 490 1200C460 1216 426 1214 400 1200Z','#c0683a',O)+
  `<g transform="rotate(9 444 1090)">${path('M380 1100C366 1026 396 976 446 976C500 976 522 1026 508 1100C504 1140 486 1166 444 1168C402 1166 384 1140 380 1100Z',C.ink,O)}${ink('M430 1000C414 1040 412 1080 422 1130M466 1000C482 1040 480 1090 470 1130',4,'#2a4a4c')}</g>`+
  `<g transform="rotate(-20 612 1200)">${path('M548 1170C536 1096 570 1052 618 1052C670 1052 698 1098 690 1170C690 1260 712 1330 700 1420C660 1450 590 1450 556 1420C540 1340 556 1250 548 1170Z','#0b0f0f',O)}${path('M676 1090C694 1130 692 1160 690 1180C690 1260 712 1330 700 1420L680 1430C688 1330 668 1250 672 1170C674 1140 676 1116 676 1090Z',C.org)}${ink('M600 1070C584 1160 590 1290 580 1420M640 1070C652 1160 640 1290 650 1420M618 1070C616 1180 616 1300 616 1430',4,'#2a4a4c')}</g>`+
  // bangku
  [1450,1510,1570].map((y,i)=>rect(210,y,660,38,i==2?'#6b2a16':'#8a3a1c',O)+ink(`M230 ${y+8}H850`,5,C.hot)+ink(`M260 ${y+24}h${r(100,240)}M600 ${y+26}h${r(80,200)}`,3)).join('')+rect(250,1430,28,300,C.ink)+rect(802,1430,28,300,C.ink)+
  grass(1700,40,170,['#4c3a1c','#0d0f0a','#8a4a20'],hf);
 return{bg,fg}}
];
module.exports=S.map(f=>f);
