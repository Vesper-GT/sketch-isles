'use strict';
const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']});
 try{
  const p=await b.newPage({viewport:{width:1440,height:810},offline:true});
  await p.goto(pathToFileURL(path.resolve('一笔群岛.html')).href);
  const results=await p.evaluate(()=>{
   S.director=true;
   let tests=[...['heart','whale','cat'].map((s,i)=>[s,S.sample(i)]),
     ['dot',[{r:10,pts:[[115,10]]}]],
     ['line',[{r:12,pts:[[-144,0],[144,0]]}]],
     ['zigzag',[{r:15,pts:[[-170,86],[-95,-84],[0,76],[95,-84],[170,86]]}]],
     ...['龙','飞行岛','W','明天','O','一','LOVE','缘'].map(n=>[n,S.typeIsles(n)])];
   return tests.map(([name,ink])=>{
    S.load(ink);S.launch();
    let f=S.F,limit=f.path.length*1.08,worst=100,state=0;
    for(let i=0;i<12000&&f.s<limit&&!f.round&&f.hits<f.total;i++){
     S.flight(1/30,i/30);
     if(![...f.pos.toArray(),...S.cam.position.toArray(),...S.cam.quaternion.toArray()].every(Number.isFinite))throw Error(name+' invalid vector');
     worst=Math.min(worst,f.pos.y-Math.max(0,S.height(f.pos.x,f.pos.z)));
     state=f.hits;
    }
    let row={name,gates:state+'/'+f.total,sec:Math.round(f.t),minHeight:worst.toFixed(2),m:Math.round(f.path.length)};
    S.landNow();return row
   })
  });
  console.table(results);
  if(results.some(a=>a.minHeight<=0||new Set(a.gates.split('/')).size!==1))throw Error('route coverage')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
