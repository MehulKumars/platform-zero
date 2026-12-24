import { rig, io, out, mix, BEAT } from './rig.mjs';
const r=await rig({name:'a',state:null,path:'/',len:56*BEAT}); const {S,site,p}=r; const css=(l)=>l.evaluate((e)=>{const q=e.getBoundingClientRect();return{x:q.x+q.width/2,y:q.y+q.height/2,w:q.width,h:q.height}});
const stage=(q)=>({x:960+(q.x-S.cam.x)*S.cam.s,y:540+(S.cam.dy||0)+(q.y-S.cam.y)*S.cam.s});
const sl=(n)=>site.getByRole('slider',{name:n}); const rad=sl('Corner radius');
await rad.focus(); await rad.press('ArrowRight'); await rad.press('ArrowLeft'); await site.evaluate(()=>{document.activeElement.blur();}); await r.hidden(async()=>true); for(let i=0;i<30;i++) await p.clock.runFor(40);
const chip=await css(rad), card=await css(site.locator('.pv-card')), bench=await css(site.locator('.bench'));
/* drags inside the page while the camera is free to move */
async function pull(l,dx,s,ease=io){ const a=await css(l); await r.down(); await r.during(s,(k)=>{ const q=stage({x:a.x+dx*ease(k),y:a.y}); S.m.x=q.x; S.m.y=q.y+6; }); await r.up(); }
/* 1. One number, very close. */
S.glow='#b0583a'; S.light=.22; S.black=1; S.cam={x:chip.x+8,y:chip.y,s:6.2,dy:0}; S.m={x:1500,y:1180,k:1,o:1}; r.go(.5,(k)=>{S.black=1-out(k);});
r.cam({s:5.9},1.4); await r.wait(.25); await r.to(rad,.95,.5,.62); await r.wait(.12);
r.cam({x:(chip.x+card.x)/2+10,y:card.y,s:2.75},2.9,io); await pull(rad,100,1.9); await r.wait(.1); 
const hue=sl('Hue'); await r.to(hue,.4,.5,.6); await pull(hue,100,1.15); await r.wait(.15);
r.cam({x:800,y:450,s:1.06},1.7,io); r.go(1.2,(k)=>{S.m.o=1-k;}); await r.wait(2.05);
/* 2. An algorithm that shows its steps. */
const B={x:bench.x,y:bench.y+16,s:1.92,dy:-34}; r.cam(B,1.25,io); r.go(.9,(k)=>{S.glow='#9a3f49';S.light=.22;}); r.go(.4,(k)=>{S.m.o=k;}); S.m.x=900; S.m.y=1000;
const tab=(n)=>site.getByRole('tab',{name:n}); await r.wait(.35); await r.to(tab('Algorithm'),.85); await r.click(); r.say('Every number is live',3.9,.15); await r.wait(.65);
const want=sl('Number to find'); await r.to(want,.7,.5,.6); await pull(want,-108,.95); r.go(.6,(k)=>{}); await r.wait(2.05);
/* 3. Break a server, then fix it. */
await r.to(tab('Server'),.6); S.glow='#1f7a68'; await r.click(); r.say('Break it. Then fix it.',4.1,.1); await r.wait(.25); const v=sl('Visitors a second'); await r.to(v,.5,.5,.6); await pull(v,96,1.05); await r.wait(.35); const n=sl('Servers'); await r.to(n,.5,.5,.6); await pull(n,80,.8); await r.wait(.15); const ca=sl('Answered from the cache'); await r.to(ca,.4,.5,.6); await pull(ca,32,.5); await r.wait(.55);
/* 4. Where are you heading? */
const y0=await site.evaluate(()=>{ const g=document.querySelector('.goalbox').getBoundingClientRect(); return g.top+scrollY-112; }); S.glow='#3a5da8'; r.cam({x:800,y:452,s:1.08,dy:-20},1.45,io); r.go(.5,(k)=>{S.m.o=1-k;}); await r.during(1.45,(k)=>{ site.evaluate((y)=>scrollTo(0,y),y0*io(k)); });
r.go(.35,(k)=>{S.m.o=k;}); S.m.x=1300; S.m.y=860; r.say('Pick a goal. Your path builds itself.',7.6,1.35);
await r.to(site.locator('.node.l-react'),.6); await r.wait(.5); await r.to(site.locator('.node.l-frame'),.4); await r.wait(.75);
const goal=(g)=>site.getByRole('radio',{name:g}); await r.to(goal('AI engineer'),.75,.4); await r.click(); r.cam({x:930,y:450,s:1.2,dy:-28},1.6,io,.1); await r.wait(1.9); await r.to(goal('Full-stack web developer'),.5,.4); await r.click(); await r.wait(2.2); await r.to(site.locator('.node.l-react'),.7); await r.wait(.6);
r.go(.4,(k)=>{S.black=k;},Math.max(0,56*BEAT-r.t-.42)); await r.done();
