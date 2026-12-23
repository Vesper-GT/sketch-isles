'use strict';
const fs=require('fs'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch({channel:'msedge',args:['--mute-audio']});
try{
 const p=await b.newPage({offline:true,viewport:{width:1344,height:756},acceptDownloads:true});
 p.setDefaultTimeout(8000);
 p.on('pageerror',e=>console.error(e.stack));p.on('console',m=>console.log(m.text().slice(0,140)));
 const load=f=>p.goto(pathToFileURL(path.resolve(f)).href),shot=n=>p.screenshot({path:'output/playwright/name'+n+'.jpg',quality:91});
 await load('一笔群岛.html');
 await p.evaluate(()=>S.director=true);
 for(const name of ['夏','飞行','飞行岛','LOVE','天','龙']){
   await p.keyboard.press('t');await p.fill('#name',name);await p.click('#makeName');
   let stats=await p.evaluate(()=>{
    S.draw(0);
    let path=S.route(S.strokes()),steps=path.points;
    let minH=100,maxTurn=0,rate=0,total=0;
    for(let i=0;i<steps.length;i++){
      let a=steps[i],v=path.at(i*path.ds-8),w=path.at(i*path.ds+8);
      minH=Math.min(minH,a.y-S.height(a.x,a.z));maxTurn=Math.max(maxTurn,Math.abs(a.angleTo(w)));
      rate+=S.height(a.x,a.z)>0;total++
    }
    return [S.hash,S.ratio,S.strokes().length,path.length,minH.toFixed(2),(rate/total).toFixed(3)]
   });
   console.log(name,stats.join(' '));await shot(name)
 }
 await p.click('#mail');await p.fill('#words','飞到海边时，按一下 N 切换昼夜。');
 let [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
 let file='output/playwright/letter-sample.html';await d.saveAs(path.resolve(file));
 await load(file);console.log('reopen',await p.evaluate(()=>[S.hash,document.getElementById('tip').textContent]));
 await shot('card');await p.evaluate(()=>{S.director=true;S.launch()});
 const shots=await p.evaluate(()=>{
   let c=document.createElement('canvas');c.width=1440;c.height=8*203;let g=c.getContext('2d');
   let prev=0,metrics=[0,0];
   for(let i=0;i<32;i++){let t=i*.84+2.87;S.draw(t-prev,t);prev=t;
    let v=S.F.pos.clone().project(S.cam);
    metrics[0]=Math.max(metrics[0],Math.abs(v.x));metrics[1]=Math.max(metrics[1],Math.abs(v.y));
    g.drawImage(S.render.domElement,(i%4)*360,Math.floor(i/4)*203,360,203)
   }
   return [c.toDataURL('image/jpeg',.91).split(',')[1],metrics,S.F.hits,S.F.total]
 });
 fs.writeFileSync('output/playwright/nameReview.jpg',Buffer.from(shots[0],'base64'));
 console.log(shots.slice(1))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
