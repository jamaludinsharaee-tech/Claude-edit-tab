// Alat lukis bersama (SVG, kanvas 1080x1920).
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

module.exports={C,seed,R,r,rect,path,ink,O,full,grad,glow,clip,hatch,bird,cloud,grass,branch,tree,bush,stars};
