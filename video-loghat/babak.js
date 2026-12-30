// Ilustrasi asal, dilukis dengan kod. Setiap babak: (m) => {bg, fg}; m = bingkai gerak 0, 1, 2.
const {C,seed,R,r,rect,path,ink,O,full,grad,glow,clip,hatch,bird,cloud,grass}=require('../enjin/lukis.js');
const many=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const at=(x,y,k,s,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${s}</g>`;
const el=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const tulis=(x,y,s,t,f,e='')=>`<text x="${x}" y="${y}" font-family="Teks" font-style="italic" font-size="${s}" fill="${f}" text-anchor="middle" ${e}>${t}</text>`;
const KULIT='#c98a55',GELAP='#9c5f35';

// ---------- watak ----------
const muka=(o)=>{ // pusat (0,0)
 const {m=0,g=0,mood='senang',kulit=KULIT}=o,x=g*11,E='M0 -84C52 -84 76 -46 74 0C72 50 38 86 0 86C-38 86 -72 50 -74 0C-76 -46 -52 -84 0 -84Z';
 let t=(o.tudung?'':el(-74,8,14,20,kulit,O)+el(74,8,14,20,kulit,O))+path(E,kulit,O)+clip(E,path('M26 -90C62 -40 60 40 10 92H90V-90Z',GELAP,'opacity=".75"')+el(-42+x,30,17,11,C.org,'opacity=".45"')+el(44+x,30,17,11,C.org,'opacity=".45"'));
 const ey=-4,brow={senang:[-36,-40,-40,-36],marah:[-44,-26,-26,-44],sedih:[-28,-42,-42,-28],tidur:[-32,-34,-34,-32]}[mood];
 t+=mood=='tidur'?ink(`M${-42+x} ${ey}q15 12 30 0M${12+x} ${ey}q15 12 30 0`,6):el(-27+x,ey,9,12,C.ink)+el(27+x,ey,9,12,C.ink)+el(-24+x,ey-4,3,4,'#fff')+el(30+x,ey-4,3,4,'#fff');
 t+=ink(`M${-44+x} ${brow[0]}L${-13+x} ${brow[1]}M${13+x} ${brow[2]}L${44+x} ${brow[3]}`,8)+ink(`M${x+g*4} 6q${g<0?-9:9} 13 ${g<0?2:-2} 16`,4);
 if(o.misai)t+=path(`M${x} 30C${x-16} 22 ${x-34} 32 ${x-42} 46C${x-24} 46 ${x-10} 42 ${x} 38C${x+10} 42 ${x+24} 46 ${x+42} 46C${x+34} 32 ${x+16} 22 ${x} 30Z`,C.ink);
 if(o.cermin)t+=ink(`M${-48+x} -8a21 20 0 1 0 42 0a21 20 0 1 0 -42 0M${6+x} -8a21 20 0 1 0 42 0a21 20 0 1 0 -42 0M${-6+x} -10h12`,5);
 const my=52;
 t+=m==0?(mood=='marah'||mood=='sedih'?ink(`M${-16+x} ${my+4}q16 -13 32 0`,6):ink(`M${-20+x} ${my-5}q20 17 40 0`,6)):m==1?el(x,my,15,9,'#4a120d',`stroke="${C.ink}" stroke-width="5"`):el(x,my+3,20,21,'#4a120d',`stroke="${C.ink}" stroke-width="5"`)+el(x,my+14,12,7,C.hot);
 return t};
const rambut='M-80 4C-96 -70 -50 -118 6 -114C66 -112 94 -66 80 4C70 -14 66 -32 60 -46C36 -34 6 -40 -14 -56C-28 -38 -48 -32 -62 -30C-70 -18 -74 -8 -80 4Z';
const kilat=ink('M-58 -72C-40 -98 -10 -104 18 -100',6,'#3f7c78');
const kepala=(o)=>{
 if(o.tudung)return path('M0 -122C76 -122 106 -62 100 4C98 50 116 96 128 146C70 186 -70 186 -128 146C-116 96 -98 50 -100 4C-106 -62 -76 -122 0 -122Z',o.tudung,O)+path('M20 -120C80 -112 104 -60 100 4C98 50 116 96 128 146C108 160 84 168 58 172C80 110 78 40 82 0C84 -60 60 -102 20 -120Z',o.tudung2)+at(0,2,.92,muka({...o}))+ink('M-70 60C-40 112 40 112 72 60M-60 120C-20 146 30 146 74 118',5)+ink('M-82 -40C-74 -84 -40 -106 -4 -108',6,C.amb,'opacity=".75"');
 let t=muka(o)+path(rambut,o.warnaRambut||'#0b1112',O)+kilat;
 if(o.topi)t+=path('M-70 -52C-66 -130 -40 -146 0 -146C40 -146 66 -130 70 -52Z',C.cream,O)+path('M-130 -44C-60 -74 60 -74 130 -44C100 -24 -100 -24 -130 -44Z',C.cream,O)+path('M-71 -62C-30 -76 30 -76 71 -62L70 -82C30 -96 -30 -96 -70 -82Z',C.org,O)+path('M30 -140C60 -126 68 -96 70 -84L52 -88C52 -110 44 -128 30 -140Z','#a8794a');
 if(o.songkok)t+=path('M-82 -38L-72 -134C-30 -146 30 -146 72 -134L82 -38C30 -56 -30 -56 -82 -38Z','#10181a',O)+ink('M-66 -122C-30 -134 20 -134 50 -130',5,C.mid);
 return t};
const lengan=(sx,sy,p,c,kulit=KULIT)=>{const d=`M${sx} ${sy}Q${p[0]} ${p[1]} ${p[2]} ${p[3]}`;const a=Math.atan2(p[3]-p[1],p[2]-p[0]),hx=p[2]+Math.cos(a)*24,hy=p[3]+Math.sin(a)*24;return el(hx,hy,24,24,kulit,O)+ink(d,54)+ink(d,42,c)};
// tapak kaki di (0,0), dewasa ~ 660 tinggi. L/Rr = [siku x,y, tangan x,y]
const watak=(x,y,k,o)=>{
 const {baju=C.org,gelap=C.mar,seluar='#12292e',L=[-130,-330,-120,-230],Rr=[130,-330,120,-230],hk=1,naik=0}=o,b=`translate(0 ${-naik})`;
 let t=el(10,4,150,20,'#040808','opacity=".5"');
 t+=o.kurung?path('M-44 -34H-6V4H-60C-62 -14 -54 -24 -44 -34ZM6 -34H44C54 -24 62 -14 60 4H6Z',C.ink):path('M-66 -270L-58 -20H-6L0 -200L6 -20H58L66 -270Z',seluar,O)+path('M-60 -30H-4V4H-84C-86 -14 -76 -26 -60 -30ZM4 -30H60C76 -26 86 -14 84 4H4Z',C.ink);
 const bd=o.kurung?'M0 -486C-52 -486 -84 -466 -92 -420C-96 -300 -112 -140 -124 -30C-60 -12 60 -12 124 -30C112 -140 96 -300 92 -420C84 -466 52 -486 0 -486Z':'M0 -486C-52 -486 -86 -466 -92 -420L-84 -238C-40 -224 40 -224 84 -238L92 -420C86 -466 52 -486 0 -486Z';
 let u='';
 if(o.beg)u+=rect(-112,-470,224,220,C.mar,`rx="44" ${O}`);
 if(o.belakang)u+=lengan(...(o.belakang=='L'?[-78,-440,L]:[78,-440,Rr]),baju);
 u+=path(bd,baju,O)+clip(bd,path('M30 -490C80 -400 40 -200 66 0H140V-490Z',gelap,'opacity=".8"')+(o.corak||''))+ink(bd,6);
 if(o.kolar)u+=path('M-34 -484L0 -430L34 -484L20 -500H-20Z',o.kolar,O);
 if(o.tali)u+=path('M-10 -440H10L18 -330L0 -306L-18 -330Z',o.tali,O);
 if(o.beg)u+=ink('M-60 -480C-70 -420 -66 -360 -72 -300M60 -480C70 -420 66 -360 72 -300',16)+ink('M-60 -480C-70 -420 -66 -360 -72 -300M60 -480C70 -420 66 -360 72 -300',8,C.amb);
 if(!o.tudung)u+=path('M-22 -520H22V-478Q0 -462 -22 -478Z',GELAP,O);
 u+=at(0,-570+(1-hk)*-60-(o.m||0)*3,hk,kepala(o),o.senget||0);
 if(o.belakang!='L')u+=lengan(-78,-440,L,baju);if(o.belakang!='R')u+=lengan(78,-440,Rr,baju);
 t+=`<g transform="${b}">${u}${o.depan||''}</g>`;
 return at(x,y,k,t)};
const bunga=c=>many(26,i=>{const x=-110+(i*53)%230,y=-450+Math.floor(i/4)*66+(i%2)*20;return many(5,j=>el(x+Math.cos(j*1.257)*9,y+Math.sin(j*1.257)*9,6,6,c))+el(x,y,4,4,C.mar)});
const jalur=c=>many(5,i=>rect(-140,-440+i*46,280,14,c));
const IBU={tudung:C.teal,tudung2:C.deep,baju:C.org,gelap:C.mar,kurung:1,corak:bunga(C.amb)};
const AYAH={baju:C.mid,gelap:C.deep,seluar:'#38301c',misai:1,songkok:1,kolar:C.teal,corak:rect(-5,-430,10,200,C.deep)};
const BUDAK={baju:C.amb,gelap:'#a5571f',seluar:C.teal,hk:1.32,corak:jalur(C.org)};

// ---------- latar Sarawak ----------
const pancar=(x,y,c,o)=>many(16,i=>{const a=i*Math.PI/8;return path(`M${x} ${y}L${x+Math.cos(a-.09)*2000} ${y+Math.sin(a-.09)*2000}L${x+Math.cos(a+.09)*2000} ${y+Math.sin(a+.09)*2000}Z`,c,`opacity="${o}"`)});
const dun=(x,y,k)=>at(x,y,k,rect(-150,-90,300,100,C.cream,O)+many(9,i=>rect(-136+i*32,-78,16,78,C.mar))+path('M-190 -86C-150 -120 150 -120 190 -86L170 -74H-170Z',C.amb,O)+path('M-140 -108C-90 -150 -40 -190 0 -270C40 -190 90 -150 140 -108C60 -92 -60 -92 -140 -108Z',C.amb,O)+path('M0 -270C40 -190 90 -150 140 -108C100 -100 70 -98 44 -97C40 -150 24 -210 0 -270Z','#a5571f')+ink('M0 -270V-318M-84 -140C-50 -120 -44 -104 -44 -98M0 -262V-98',5));
const rumahPanjang=(x,y,k)=>at(x,y,k,many(9,i=>rect(-240+i*58,-40,10,60,C.ink))+rect(-250,-110,500,72,'#8a4a20',O)+many(8,i=>rect(-228+i*60,-96,28,48,i%3?C.ink:C.amb))+path('M-290 -104L-230 -190H230L290 -104Z',C.mar,O)+hatch(-240,-180,480,70,60,40,1.57,C.ink,.5)+ink('M-230 -190L-256 -222M230 -190L256 -222',7));
const kenyalang=(x,y,k,rot=0)=>at(x,y,k,path('M-60 10C-150 -20 -190 10 -260 0L-250 34C-180 40 -130 60 -60 46Z',C.cream,O)+path('M-214 4L-196 6L-190 38L-208 36Z',C.ink)+path('M-20 0C-60 -120 -140 -170 -200 -190C-120 -210 20 -170 60 -20Z','#0d1718',O)+path('M-80 20C-40 -30 60 -40 110 -20C120 20 40 60 -40 54Z','#0d1718',O)+path('M20 10C0 90 -50 140 -90 160C-10 160 60 100 80 20Z','#17393e',O)+el(120,-24,34,30,C.cream,O)+path('M140 -36C190 -40 220 -10 226 24C190 6 160 4 138 0Z',C.amb,O)+path('M110 -48C130 -84 180 -80 196 -56C170 -58 160 -40 144 -34Z',C.org,O)+el(126,-28,5,5,C.ink),rot);
const santubong=(y,c)=>path(`M-100 2060V${y}C40 ${y-20} 120 ${y-120} 220 ${y-190}C280 ${y-240} 330 ${y-330} 400 ${y-350}C460 ${y-356} 480 ${y-290} 560 ${y-270}C680 ${y-240} 760 ${y-150} 860 ${y-120}C960 ${y-90} 1080 ${y-40} 1190 ${y-30}V2060Z`,c);
const keluarga=(m,o={})=>{const w=[[60,-560,120,-640],[90,-570,170,-630],[110,-550,205,-590]][m],f=q=>[-q[0]-70,q[1]+70,-q[2]-10,q[3]+20];
 return watak(262,1480,.94,{...IBU,L:o.lompat?f(w):[-130,-340,-96,-250],Rr:[130,-350,150,-250],mood:'senang',g:.3,naik:o.lompat?m*9:0})+watak(800,1480,1,{...AYAH,L:[-130,-350,-150,-250],Rr:[w[0]+70,w[1]+70,w[2]+10,w[3]+20],mood:'senang',g:-.3,naik:o.lompat?(2-m)*9:0})+watak(546,1500,.66,{...BUDAK,L:f(w),Rr:[w[0]+70,w[1]+70,w[2]+10,w[3]+20],mood:'senang',m:o.lompat?2:0,naik:m*(o.lompat?22:7)})};
const tanah=(y,cols)=>path(`M-100 ${y}C250 ${y-40} 800 ${y-40} 1190 ${y}V2060H-100Z`,cols[0])+grass(y+20,460,900,cols,x=>-Math.sin((x+100)/1290*Math.PI)*28);

const buka=m=>{seed(411);const [d,g]=grad([[0,'#123237'],[.5,C.mid],[.72,C.amb],[1,C.org]]);
 let bg=d+full(g)+glow(560,1000,640,C.amb,.7)+`<circle cx="700" cy="900" r="130" fill="#f3c47a"/>`+cloud(180,700,1,C.light,'#437f7c')+cloud(960,640,.9,C.light,'#437f7c')+santubong(1200,'#2a5a5c')+kenyalang(330,640,.62,-8)+path('M-100 1190C300 1170 800 1180 1190 1200V1420H-100Z','#1d4a4e')+many(50,()=>ink(`M${r(-90,1100)} ${r(1210,1390)}h${r(30,150)}`,4,R()>.5?C.amb:C.deep,'opacity=".6"'))+dun(880,1212,.8)+rumahPanjang(200,1224,.62);
 return{bg,fg:tanah(1390,['#38301c','#1a1a0e','#6d4a22','#4c4522'])+keluarga(m)}};
const mula=m=>{seed(433);let bg=full(C.org)+pancar(540,1050,C.amb,.55)+glow(540,1050,700,'#ffd98f',.7)+santubong(1250,C.mar)+kenyalang(250,610,.7,-12)+at(840,600,1,`<g transform="scale(-1 1)">${kenyalang(0,0,.66,-10)}</g>`)+path('M-100 1240H1190V1440H-100Z',C.teal)+many(40,()=>ink(`M${r(-90,1100)} ${r(1260,1390)}h${r(30,150)}`,4,C.amb,'opacity=".6"'))+dun(860,1262,.8)+rumahPanjang(210,1272,.62);
 let cf='';for(let i=0;i<90;i++){const x=r(0,1080),y=r(560,1500);cf+=rect(x,y,r(10,22),r(8,14),[C.cream,C.teal,C.amb,C.mar,C.light][i%5],`stroke="${C.ink}" stroke-width="3" transform="rotate(${r(0,180)} ${x} ${y})"`)}
 return{bg:bg+cf,fg:tanah(1390,['#4d1a12','#1c0c09','#8a3a1c','#6b2a16'])+keluarga(m,{lompat:1})}};
const kira=m=>{seed(422);const c=[C.teal,C.org,C.amb][m],n=3-m;
 const bg=full('#0a1719')+hatch(-100,-100,1280,2200,260,160,.5,'#17393e',.6);
 const D={3:'M-120 -190C-40 -270 140 -240 130 -110C126 -40 60 -10 0 -6C80 0 150 40 140 130C130 260 -60 270 -140 180',2:'M-130 -130C-110 -270 140 -270 130 -110C120 0 -60 90 -140 220H150',1:'M-90 -140L20 -230V220M-90 220H130'}[n];
 const fg=el(540,960,430,430,c,`stroke="${C.ink}" stroke-width="14"`)+path(`M540 960V530A430 430 0 ${m==0?'0 1 912 1175':m==1?'1 1 168 1175':'1 1 538 530'}Z`,C.ink,'opacity=".28"')+`<circle cx="540" cy="960" r="372" fill="none" stroke="${C.cream}" stroke-width="10"/>`+ink('M20 960H1060M540 440V1480',5,C.cream,'opacity=".7"')+at(554,974,1.05,ink(D,120,C.ink))+at(540,960,1.05,ink(D,96,C.ink)+ink(D,74,C.cream));
 return{bg,fg}};

const bilik=s=>m=>{seed(444);const [d,g]=grad([[0,'#1b484c'],[1,'#3f7c78']]);
 let bg=d+full(g)+many(13,i=>rect(-90+i*100,-140,14,1500,C.teal,'opacity=".6"'))+rect(-100,1300,1280,760,'#5a2a16')+many(8,i=>ink(`M-100 ${1360+i*85}H1180`,5,'#34120d'))+hatch(-100,1320,1280,620,120,150,0,'#34120d',.6)+rect(-100,1284,1280,24,C.mar,O);
 bg+=glow(740,820,520,C.amb,.7)+rect(560,610,390,410,C.mar,O)+rect(584,634,342,362,'#f0b04c',O)+clip('M584 634H926V996H584Z',`<circle cx="790" cy="800" r="74" fill="#ffe3a6"/>`+cloud(660,960,.6,C.hot,'#b9563a')+santubong(1040,'#8a4a20'))+rect(746,634,18,362,C.mar)+rect(584,800,342,16,C.mar)+path('M530 590H610C620 760 600 900 560 1050H530ZM980 590H900C890 760 910 900 950 1050H980Z',C.org,O)+rect(510,572,490,24,C.ink)+path('M584 1000L926 1000L1010 1700L380 1700Z',C.amb,'opacity=".14"');
 // jam dinding
 bg+=el(240,720,66,66,C.cream,O)+ink('M240 720V676M240 720L222 750',7)+many(12,i=>ink(`M${240+Math.cos(i*.5236)*52} ${720+Math.sin(i*.5236)*52}L${240+Math.cos(i*.5236)*58} ${720+Math.sin(i*.5236)*58}`,4));
 let fg=el(720,1560,420,34,'#080403','opacity=".6"')+rect(1010,1010,50,540,C.mar,`rx="16" ${O}`)+rect(420,1350,620,120,'#8a3a1c',O)+rect(420,1350,620,14,C.hot)+rect(440,1470,40,86,C.mar,O)+rect(980,1470,40,86,C.mar,O)+path('M430 1350C430 1300 460 1290 500 1290H1000C1016 1290 1020 1320 1016 1350Z',C.cream,O)+path('M810 1300C790 1220 830 1190 900 1190C980 1190 1020 1220 1010 1300Z','#e9d2ac',O);
 const jerit=s=='ibu';
 fg+=at(880,1200,.86,kepala({mood:jerit?'tidur':'tidur',m:jerit?0:m}),14);
 fg+=path('M424 1352C410 1270 470 1220 560 1230C660 1236 740 1220 820 1262C850 1280 856 1320 846 1352Z',C.mid,O)+clip('M424 1352C410 1270 470 1220 560 1230C660 1236 740 1220 820 1262C850 1280 856 1320 846 1352Z',many(6,i=>path(`M${440+i*76} 1200l38 80l-38 80l-38 -80Z`,i%2?C.org:C.amb,'opacity=".85"')))+ink('M424 1352C410 1270 470 1220 560 1230C660 1236 740 1220 820 1262C850 1280 856 1320 846 1352');
 if(jerit)fg+=tulis(930,1070,54,'Zzz',C.cream,`stroke="${C.ink}" stroke-width="10" paint-order="stroke"`);
 fg+=watak(250,1540,1.04,{...IBU,mood:'marah',g:.8,m:jerit?m:0,L:[-190,-350,-96,-270],Rr:jerit?[150,-420,250,-430-m*14]:[190,-350,96,-270],senget:jerit?3:0});
 return{bg,fg}};

const kelas=s=>m=>{seed(455);const [d,g]=grad([[0,'#2f6a6c'],[1,'#7da083']]);
 let bg=d+full(g)+rect(-100,1270,1280,800,'#4d2a18')+many(8,i=>ink(`M${540+(i-3.5)*170} 1270L${540+(i-3.5)*420} 2060`,5,'#2a130c'))+rect(-100,1254,1280,22,C.mar,O);
 bg+=rect(300,540,700,440,'#8a4a20',O)+rect(326,566,648,388,'#12332c',O)+hatch(340,580,600,340,60,120,.1,'#1f4d42',.7)+tulis(650,650,48,'Hari ini: Bahasa Sarawak','#dfe6d0')+tulis(650,726,46,'kamek = saya','#f0c070')+tulis(650,790,46,'kitak = awak','#f0c070')+tulis(650,854,46,'sik = tidak','#f0c070')+rect(560,954,120,14,C.cream,O);
 bg+=`<g transform="translate(0 -60)">`+path('M60 640V900L210 860V600Z',C.cream,O)+path('M80 660V868L190 838V630Z',C.org)+ink('M100 700L170 680M100 740L170 720M100 780L150 766',6,C.cream)+'</g>';
 const cik=s=='cikgu';
 let fg=watak(262,1500,1.06,{baju:C.org,gelap:C.mar,seluar:'#102a2f',cermin:1,kolar:C.cream,tali:C.teal,mood:cik?'marah':m?'marah':'marah',g:.9,m:cik?m:0,L:[-190,-350,-90,-280],Rr:cik?[170,-400,260,-440-m*12]:[180,-340,60,-330]});
 fg+=watak(770,1530,.84,{...BUDAK,baju:C.cream,gelap:'#a8794a',corak:'',kolar:C.teal,tali:C.mar,g:-.7,mood:cik?'sedih':'senang',m:cik?0:m,L:cik?[-120,-330,-70,-290]:[-160,-470,-130,-600-m*8],Rr:[120,-330,70,-290]});
 fg+=path('M560 1310H1000L1050 1376H510Z','#c98a4c',O)+rect(510,1376,540,34,'#8a4a20',O)+rect(540,1410,34,190,'#5a2a16',O)+rect(986,1410,34,190,'#5a2a16',O)+path('M640 1322L770 1318L780 1356L620 1360ZM780 1318L910 1322L930 1360L784 1356Z',C.cream,O)+ink('M664 1334H744M656 1346H744M806 1334H892M808 1346H900',3,'#5c3520')+ink('M960 1326L986 1362',9,C.org);
 return{bg,fg}};

const gelas=(x,y,isi)=>path(`M${x-32} ${y-96}H${x+32}L${x+24} ${y}H${x-24}Z`,'#cfe6da',`opacity=".55"`)+(isi?path(`M${x-29} ${y-62}H${x+29}L${x+24} ${y}H${x-24}Z`,isi):'')+ink(`M${x-32} ${y-96}H${x+32}L${x+24} ${y}H${x-24}Z`,6)+ink(`M${x-18} ${y-80}L${x-14} ${y-20}`,5,'#fff','opacity=".8"');
const warung=s=>m=>{seed(466);const [d,g]=grad([[0,'#23585b'],[.6,'#d08a4a'],[1,C.hot]]);
 let bg=d+full(g)+glow(300,1050,600,C.amb,.6)+cloud(120,800,.8,C.hot,'#b9563a')+santubong(1270,'#5a3a22')+rumahPanjang(180,1282,.6)+rect(-100,1280,1280,800,'#4a2a18')+hatch(-100,1300,1280,700,180,120,0,'#24120a',.7);
 // rangka gerai
 bg+=rect(470,760,640,560,'#3a1a10',O)+rect(500,960,580,18,'#8a4a20',O)+rect(500,1110,580,18,'#8a4a20',O)+many(7,i=>rect(520+i*76,890,48,70,[C.org,C.teal,C.amb,C.mid][i%4],`rx="8" ${O}`))+many(6,i=>rect(530+i*88,1040,58,70,[C.cream,C.mar,C.light][i%3],`rx="10" ${O}`))+rect(456,700,26,860,C.mar,O)+rect(1040,700,26,860,C.mar,O);
 const tu=s=='tukang';
 let fg=watak(800,1590,1,{baju:C.mid,gelap:C.deep,misai:1,g:-.8,mood:'senang',m:tu?m:0,L:tu?[-190,-400,-150,-500-m*8]:[-150,-330,-90,-300],Rr:[150,-330,90,-300],corak:path('M-60 -400H60L80 -200H-80Z',C.cream),depan:tu?gelas(-150,-508-m*8,0):''});
 fg+=rect(470,1330,600,36,C.cream,O)+rect(490,1366,560,230,'#8a3a1c',O)+many(8,i=>ink(`M${520+i*70} 1370V1592`,4,C.mar))+rect(560,1424,420,104,C.cream,`rx="12" ${O}`)+tulis(770,1492,48,'KOPI &amp; TEH C',C.mar)+gelas(960,1330,'#a5571f')+(tu?'':gelas(560,1330,0));
 // awning
 fg+=many(8,i=>path(`M${420+i*88} 640H${508+i*88}V750A44 40 0 0 1 ${420+i*88} 750Z`,i%2?C.cream:C.org,O))+rect(410,626,724,28,C.mar,O);
 fg+=watak(236,1560,1.04,{baju:C.amb,gelap:'#a5571f',seluar:C.teal,topi:1,beg:1,g:.9,mood:s=='akhir'?'marah':'senang',m:tu?0:m,L:[-150,-340,-100,-260],Rr:tu?[150,-340,120,-250]:s=='akhir'?[190,-420,180,-540-m*12]:[170,-400,230,-420-m*8],corak:jalur(C.cream)});
 return{bg,fg}};

const berita=m=>{seed(477);const [d,g]=grad([[0,'#081619'],[1,'#17393e']]);
 let bg=d+full(g)+many(9,i=>rect(-90+i*150,-140,70,1560,C.teal,'opacity=".28"'))+rect(-100,1390,1280,700,'#0a1719')+ink('M-100 1390H1180',8)+glow(540,900,700,C.mid,.6);
 bg+=rect(70,590,940,560,C.ink,`rx="26" ${O}`)+rect(96,616,888,508,C.amb);
 // skrin: jalan sesak
 bg+=clip('M96 616H984V1124H96Z',rect(96,616,888,508,'#d08a4a')+santubong(860,'#8a3a1c')+many(12,i=>rect(90+i*78,r(700,790),62,220,i%2?C.mar:'#5a2a16'))+path('M96 850H984V1124H96Z','#23393b')+many(3,q=>ink(`M96 ${930+q*74}H984`,6,C.cream,'stroke-dasharray="50 34" opacity=".7"'))+many(21,i=>{const q=Math.floor(i/7),x=70+(i%7)*140+q*30,y=914+q*78,c=[C.org,C.mid,C.cream,C.mar,C.amb,C.light][i*5%6];return path(`M${x+22} ${y-30}L${x+38} ${y-60}H${x+84}L${x+102} ${y-30}Z`,'#0f2b30',O)+rect(x,y-32,122,34,c,`rx="10" ${O}`)+el(x+28,y+4,13,13,C.ink)+el(x+94,y+4,13,13,C.ink)+el(x+4,y-18,6,6,C.hot)}))+rect(96,616,300,60,C.org,O)+tulis(246,661,44,'LANGSUNG',C.cream);
 let fg=watak(540,1650,1.2,{baju:'#12292e',gelap:'#07100f',kolar:C.cream,tali:C.org,mood:'senang',m,g:0,L:[-160,-340,-70,-306-m*6],Rr:[160,-340,70,-306-m*4]});
 fg+=path('M60 1330H1020L1070 1400H10Z',C.cream,O)+path('M30 1400H1050L1000 1700H80Z',C.mar,O)+path('M30 1400H1050L1044 1430H36Z',C.hot)+rect(230,1452,620,76,C.ink,`rx="10" ${O}`)+tulis(540,1508,54,'BERITA KAMEK',C.amb)+path('M430 1346H650L664 1384H416Z','#efe0c4',O)+ink('M456 1358H620M450 1370H590',4,'#5c3520')+at(850,1372,1,path('M-34 -70H34V0H-34Z',C.teal,O)+ink('M34 -56C64 -56 64 -14 34 -14',8));
 return{bg,fg}};

const dapur=s=>m=>{seed(488);const [d,g]=grad([[0,'#0d1f24'],[1,'#1f4b50']]);
 let bg=d+full(g)+many(9,i=>ink(`M-100 ${900+i*48}H1180`,3,C.deep))+many(16,i=>ink(`M${-90+i*84} 900V1290`,3,C.deep))+rect(-100,1290,1280,800,'#2a1610')+hatch(-100,1310,1280,640,170,130,0,'#120805',.8)+rect(-100,1276,1280,20,C.ink);
 bg+=`<g transform="translate(10 -110)">`+rect(70,630,310,350,C.mar,O)+rect(92,652,266,306,'#07141a',O)+`<circle cx="270" cy="760" r="52" fill="${C.cream}"/><circle cx="250" cy="750" r="46" fill="#07141a"/>`+many(9,()=>el(r(110,340),r(670,930),3,3,C.cream))+rect(217,652,14,306,C.mar)+'</g>'+ink('M720 -140V560',8)+path('M610 660C620 590 670 556 720 556C770 556 820 590 830 660Z',C.org,O)+el(720,664,46,20,'#ffe3a6')+path('M612 662H828L1080 1400H380Z',C.amb,'opacity=".15"')+glow(720,760,430,C.amb,.5)+rect(890,800,200,20,'#8a4a20',O)+many(3,i=>rect(900+i*60,740,44,60,[C.teal,C.amb,C.mar][i],`rx="8" ${O}`));
 const ib=s=='ibu';
 let fg=watak(290,1530,1.06,{...IBU,mood:'marah',g:.8,m:ib?m:0,L:[-190,-350,-96,-270],Rr:ib?[170,-430,240,-470-m*14]:[190,-350,96,-270],senget:ib?3:0});
 fg+=watak(770,1540,.84,{...BUDAK,mood:'sedih',g:-.7,m:ib?0:m,L:ib?[-130,-330,-60,-280]:[-120,-330,-20,-330],Rr:ib?[130,-330,60,-280]:[120,-330,30,-320]});
 fg+=path('M530 1330H1010L1070 1400H470Z','#c98a4c',O)+rect(470,1400,600,36,'#8a4a20',O)+rect(510,1436,40,190,'#5a2a16',O)+rect(990,1436,40,190,'#5a2a16',O)+el(770,1364,120,24,C.cream,O)+el(770,1360,76,13,'#efe0c4',`stroke="#a8794a" stroke-width="4"`)+ink('M614 1350L596 1384M934 1350L952 1384',9,'#cfe6da');
 return{bg,fg}};

const tutup=m=>{seed(499);const [d,g]=grad([[0,'#0d2a2f'],[.5,'#23585b'],[.75,'#d8742c'],[1,C.org]]);
 let bg=d+full(g)+stars(90,700)+glow(540,1150,720,C.hot,.7)+`<circle cx="540" cy="1080" r="190" fill="${C.amb}"/>`+cloud(90,1040,1,C.hot,'#b0492f')+cloud(1010,980,1.1,C.hot,'#b0492f')+santubong(1230,'#4d2a22')+path('M-100 1220H1190V1420H-100Z','#17393e')+many(60,()=>ink(`M${r(-90,1100)} ${r(1236,1390)}h${r(30,150)}`,4,C.amb,'opacity=".55"'))+dun(890,1236,.78)+rumahPanjang(190,1244,.6);
 // lampu gantung
 const ly=x=>640+Math.sin((x+60)/1200*Math.PI)*90;let w='M-60 640';for(let x=-60;x<=1140;x+=30)w+=`L${x} ${ly(x)}`;bg+=ink(w,5)+many(9,i=>{const x=30+i*128,y=ly(x);return glow(x,y+40,90,C.amb,.55)+path(`M${x-22} ${y+16}H${x+22}L${x+30} ${y+44}L${x+18} ${y+72}H${x-18}L${x-30} ${y+44}Z`,i%2?C.org:C.amb,O)});
 return{bg,fg:tanah(1390,['#2a1a12','#0d0f0a','#6b2a16','#38301c'])+keluarga(m)}};
const stars=require('../enjin/lukis.js').stars;

module.exports=[buka,kira,mula,bilik('ibu'),bilik('budak'),kelas('cikgu'),kelas('budak'),warung('pelancong'),warung('tukang'),warung('akhir'),berita,dapur('budak'),dapur('ibu'),tutup,tutup];
