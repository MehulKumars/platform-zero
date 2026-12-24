/** Films the site frame by frame. Time only moves when a frame is taken, so nothing is ever dropped. */
import { chromium } from 'playwright-core'; import { fileURLToPath } from 'node:url'; import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, renameSync, writeFileSync } from 'node:fs'; import { extname, join } from 'node:path'; import { spawn } from 'node:child_process';
const ROOT=fileURLToPath(new URL('../../',import.meta.url)), STAGE=join(ROOT,'scripts/film'), HERE=join(ROOT,'.film'), DIST=join(ROOT,'dist'); mkdirSync(HERE,{recursive:true}); const M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
export const FPS=+(process.env.FPS??60), DT=1000/FPS, BEAT=60/112;
export const io=(t)=>t<=0?0:t>=1?1:t<.5?4*t**3:1-(-2*t+2)**3/2, out=(t)=>t<=0?0:t>=1?1:1-(1-t)**4, mix=(a,b,k)=>a+(b-a)*k;
export async function rig({ name, state={}, path, scheme='dark', len }) {
  const srv=createServer((q,r)=>{ const u=decodeURIComponent(new URL(q.url,'http://x').pathname); let f=u.startsWith('/platform-zero/')?join(DIST,u.slice(15)):u==='/display.woff2'?join(ROOT,'src/fonts/display.woff2'):join(STAGE,u); if(existsSync(f)&&statSync(f).isDirectory())f=join(f,'index.html'); if(!existsSync(f)){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':M[extname(f)]??'application/octet-stream','access-control-allow-origin':'*'}); r.end(readFileSync(f)); }).listen(0);
  const base=`http://localhost:${srv.address().port}`; const b=await chromium.launch({executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome',args:['--no-sandbox','--force-color-profile=srgb','--hide-scrollbars','--font-render-hinting=none']});
  const c=await b.newContext({viewport:{width:1920,height:1080},colorScheme:scheme,serviceWorkers:'block'}); const p=await c.newPage(); p.on('pageerror',(e)=>console.log(name,'page error',e.message.slice(0,200)));
  await p.clock.install({time:new Date('2026-12-24T18:30:00')}); await p.goto(base+'/stage.html'); const today='2026-12-24';
  const full={v:1,started:'2026-12-01',steps:{},lessons:{},problems:{},cards:{},days:{'2026-12-21':34,'2026-12-22':14,'2026-12-24':12},code:{},notes:{},drafts:{},marks:{},projects:{},missions:{},interviews:[],settings:{goal:4,route:'fullstack',theme:'dark',name:'Mehul',lang:'py',font:15,welcomed:true},...state};
  await p.evaluate(([s])=>{ if(s) localStorage.setItem('platform-zero.v1',JSON.stringify(s)); else localStorage.removeItem('platform-zero.v1'); },[state===null?null:full]);
  let site; if(path!==undefined){ await p.evaluate((u)=>{ const f=document.createElement('iframe'); f.id='site'; f.src=u; f.allow='clipboard-write'; document.querySelector('#win').append(f); },`/platform-zero/#${path}`); const h=await p.waitForSelector('#site'); site=await h.contentFrame(); await site.waitForSelector('main h1',{state:'attached'}); await site.evaluate(()=>document.fonts.ready); await site.evaluate(()=>{ window.__tick=parent.__tick0??window.__tick; }); }
  const tickSrc=`(dt)=>{ document.body&&document.body.offsetWidth; for(const a of document.getAnimations()){ if(a.__t===undefined){a.__t=0;try{a.pause()}catch{}} else a.__t+=dt; const e=a.effect&&a.effect.getComputedTiming().endTime; try{ if(e!==Infinity&&a.__t>=e){a.finish()} else a.currentTime=a.__t }catch{} } }`;
  const S={ cam:{x:800,y:450,s:1}, m:{x:1500,y:1200,k:1,o:1}, rip:0, cap:null, scrim:0, glow:'#3a5da8', light:.3, black:0 }; let n=0; const ups=[]; const events=[];
  const tmp=`${HERE}/${name}.part.mp4`; const ff=process.env.DRY?null:spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-r',String(FPS),'-video_track_timescale','15360',tmp],{stdio:['pipe','inherit','inherit']});
  const api={ more:[], p, S, base, get site(){return site;}, get t(){return n/FPS;}, events,
    /** Runs real work (compiling, checking) without filming it. */
    async hidden(f,ms=60000){ const end=Date.now()+ms; while(!(await f())){ if(Date.now()>end) throw new Error(name+': nothing happened'); await p.clock.runFor(40); if(site) await site.evaluate(`(${tickSrc})(40)`).catch(()=>{}); await new Promise(r=>setTimeout(r,15)); } },
    async frame(){ for(const u of ups) u(); await p.evaluate((s)=>window.set(s),{...S,cap:S.cap&&{t:S.cap.t,a:n/FPS-S.cap.from,z:S.cap.to-n/FPS}}); if(site){ await p.mouse.move(S.m.x,S.m.y); } await p.clock.runFor(DT); await p.evaluate(`window.__tick(${DT})`); for(const f of [site,...api.more]) if(f) await f.evaluate(`(${tickSrc})(${DT})`);
      if(process.env.DRY){ const w=process.env.DRY.split(',').map(Number); const t=n/FPS; if(w.some((x)=>Math.abs(x-t)<DT/2000)) await p.screenshot({path:`${HERE}/dry-${name}-${t.toFixed(2)}.jpg`,type:'jpeg',quality:90}); }
      else { const buf=await p.screenshot({type:'jpeg',quality:92}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); } n++; },
    async wait(s){ const to=n+Math.round(s*FPS); while(n<to) await api.frame(); },
    /** Runs f(k) for s seconds, k from 0 to 1. */
    async during(s,f){ const a=n, N=Math.max(1,Math.round(s*FPS)); const u=()=>f(Math.min(1,(n-a+1)/N)); ups.push(u); await api.wait(s); ups.splice(ups.indexOf(u),1); },
    /** Same, but lets the script go on. */
    go(s,f,delay=0){ const a=n+Math.round(delay*FPS), N=Math.max(1,Math.round(s*FPS)); const u=()=>{ if(n<a) return; const k=Math.min(1,(n-a+1)/N); f(k); if(k===1) ups.splice(ups.indexOf(u),1); }; ups.push(u); },
    cam(to,s,ease=io,delay=0){ const a={...S.cam}; api.go(s,(k)=>{ const e=ease(k); for(const q of ['x','y','s','dy']) if(to[q]!==undefined) S.cam[q]=mix(a[q]??0,to[q],e); if(to.s!==undefined) S.cam.s=Math.exp(mix(Math.log(a.s),Math.log(to.s),e)); },delay); },
    /** Where a thing inside the site is on the stage right now. */
    async at(l,fx=.5,fy=.5){ const r=await l.boundingBox(); if(!r) throw new Error(name+': not on screen'); return {x:r.x+r.width*fx,y:r.y+r.height*fy,w:r.width,h:r.height}; },
    async to(l,s=.7,fx=.5,fy=.5){ const a={x:S.m.x,y:S.m.y}; const N=Math.round(s*FPS); for(let i=1;i<=N;i++){ const q=l.boundingBox?await api.at(l,fx,fy):l; const k=io(i/N), bow=Math.sin(k*Math.PI)*Math.min(60,Math.hypot(q.x-a.x,q.y-a.y)*.08); S.m.x=mix(a.x,q.x,k)+bow*.5; S.m.y=mix(a.y,q.y,k)-bow; await api.frame(); } },
    async down(){ await p.mouse.down(); api.go(.12,(k)=>{S.m.k=1-.16*k;}); events.push([n/FPS,'down']); }, async up(){ await p.mouse.up(); api.go(.25,(k)=>{S.m.k=.84+.16*out(k);}); },
    async click(){ await api.down(); api.go(.55,(k)=>{S.rip=out(k);}); await api.wait(.09); await api.up(); events.push([n/FPS,'click']); },
    async drag(dx,s,ease=io,each){ const a=S.m.x; await api.during(s,(k)=>{ S.m.x=a+dx*ease(k); each?.(k); }); },
    say(t,s,delay=0){ S.cap={t,from:n/FPS+delay,to:n/FPS+delay+s}; api.go(.4,(k)=>{S.scrim=Math.max(S.scrim,out(k));},delay); api.go(.35,(k)=>{S.scrim=1-k;},delay+s-.3); },
    async type(text,cps=26){ for(const ch of text){ await p.keyboard.type(ch); events.push([n/FPS,'key']); await api.wait(1/cps*(ch===' '?1.3:.7+Math.random()*.6)); } },
    async done(){ const want=Math.round(len*FPS); if(n>want) console.log(`${name}: ${(n/FPS).toFixed(2)} s, ${((n-want)/FPS).toFixed(2)} too long`); while(n<want) await api.frame(); if(ff){ ff.stdin.end(); await new Promise((r,j)=>ff.on('exit',(k)=>k?j(new Error('ffmpeg')):r())); renameSync(tmp,`${HERE}/${name}.mp4`); writeFileSync(`${HERE}/${name}.json`,JSON.stringify({len:n/FPS,events})); } await b.close(); srv.close(); console.log(name,'done',(n/FPS).toFixed(2),'s'); } };
  return api;
}
