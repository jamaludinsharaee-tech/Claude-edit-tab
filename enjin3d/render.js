// node render.js <projek> <kerja.json> <folder keluar> <lebar> <pekerja>
const fs=require('fs'),path=require('path'),es=require('esbuild');const {chromium}=require('playwright');
(async()=>{const [,,P,J,out,w0,n0]=process.argv,w=+w0||1080,h=w*16/9,N=+n0||3,jobs=JSON.parse(fs.readFileSync(J));fs.mkdirSync(out,{recursive:true});
 const js=es.buildSync({entryPoints:[path.join(__dirname,'halaman.js')],bundle:true,write:false,format:'iife',alias:{projek:path.resolve(P)},nodePaths:[path.join(__dirname,'node_modules')]}).outputFiles[0].text;
 const font=fs.readFileSync(path.join(__dirname,'node_modules/@fontsource/montserrat/files/montserrat-latin-900-normal.woff2')).toString('base64');
 const t0=Date.now();let next=0,ok=0;const kerja=async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});p.on('console',m=>m.type()=='error'&&console.error(m.text()));await p.setContent('<body></body>');await p.addScriptTag({content:js});await p.evaluate(a=>mula(a),{w,h,font});
  while(next<jobs.length){const k=next;next+=8;for(const q of jobs.slice(k,k+8)){const d=await p.evaluate(a=>bingkai(a),q);fs.writeFileSync(path.join(out,String(q.n).padStart(5,'0')+'.jpg'),Buffer.from(d,'base64'));if(++ok%200==0)console.log(ok+'/'+jobs.length,Math.round((Date.now()-t0)/1000)+'s')}}await b.close()};
 await Promise.all([...Array(Math.min(N,Math.ceil(jobs.length/8)))].map(kerja));console.log('bingkai',ok,Math.round((Date.now()-t0)/1000)+'s')})();
