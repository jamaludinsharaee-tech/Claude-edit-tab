const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]),out=path.join(root,'.cache');fs.mkdirSync(out,{recursive:true});
const S=require(path.join(root,'babak.js')),cfg=JSON.parse(fs.readFileSync(path.join(root,'config.json')));
const font=(n,f)=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,'fonts',f)).toString('base64')})}`;
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1188,height:2112}});
 const shot=(f)=>p.screenshot({path:path.join(out,f),omitBackground:true});
 for(let i=0;i<S.length;i++){const V=S[i].length?[0,1,2]:[0];for(const m of V){const l=S[i](m);for(const k of m?['fg']:['bg','fg']){
  await p.setContent(`<style>${font('Teks','shantell-sans-latin-500-italic.woff2')}body{margin:0;background:transparent}</style><svg width="1188" height="2112" viewBox="-54 -96 1188 2112" xmlns="http://www.w3.org/2000/svg"><filter id="ruf" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="${i+3}"/><feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter><g filter="url(#ruf)">${l[k]}</g></svg>`);await p.evaluate(()=>document.fonts.ready);await shot(`${i+1}_${k}${m||''}.png`)}}}
 await p.setViewportSize({width:1080,height:1920});
 const css=`<style>${font('Teks','shantell-sans-latin-500-italic.woff2')}${font('Tanda','great-vibes-latin-400-normal.woff2')}body{margin:0;background:transparent;color:#fff;text-align:center}div{position:absolute;left:0;width:1080px}.s{display:inline-block;position:static;width:auto;background:#d8431a;border:5px solid #080c0c;border-radius:26px 30px 24px 32px;padding:2px 30px 8px;margin-bottom:18px;font-size:42px}.t{top:${cfg.teksY||960}px;transform:translateY(-50%);font:italic 58px/1.28 Teks;text-shadow:0 0 5px #000,0 3px 10px #000,0 0 26px #000a}.w{top:${cfg.tandaY||1540}px;font:46px/1.2 Tanda;text-shadow:0 0 4px #000,0 2px 8px #000}</style>`;
 for(let i=0;i<cfg.babak.length;i++){await p.setContent(css+`<div class="t">${cfg.babak[i].siapa?`<div class="s">${esc(cfg.babak[i].siapa)}</div><br>`:''}${esc(cfg.babak[i].tanpaTeks?'':cfg.babak[i].teks).replace(/\n/g,'<br>')}</div>`);await p.evaluate(()=>document.fonts.ready);await shot(`${i+1}_teks.png`)}
 await p.setContent(css+`<div class="w">${esc(cfg.watermark)}</div>`);await p.evaluate(()=>document.fonts.ready);await shot('watermark.png');
 await b.close()})();
