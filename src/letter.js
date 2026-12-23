'use strict';
// Preserve the actual ink runs in the card so recipients don't need the same fonts.
// Thin a second copy to a one-pixel medial graph and follow the strokes as a pilot.
S.typeIsles=word=>{
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true}),w=388,h=248;
 c.width=w;c.height=h;
 ctx.font='900 212px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",Arial,sans-serif';
 const m=ctx.measureText(word),width=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
 if(!word||width<1||height<1)return null;
 let scale=Math.min(329/width,194/height,1.8);
 ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.lineWidth=clamp(3.4/scale,1.7,12);
 ctx.translate(w/2,h/2);ctx.scale(scale,scale);
 const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5,y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
 ctx.strokeText(word,x,y);ctx.fillText(word,x,y);
 let mask=ctx.getImageData(0,0,w,h).data,runs=[],a=new Uint8Array(w*h),indices=[];
 for(let j=1;j<h-1;j++){
  let first=-1;
  for(let i=0;i<w;i++){
   let k=j*w+i;
   if(mask[4*k+3]>=112){
    a[k]=1;indices.push(k);if(first<0)first=i
   }else if(first>=0){runs.push(first-w/2,j-h/2,i-1-w/2);first=-1}
  }
 }
 if(!runs.length)return null;
 let offsets=[-w,1-w,1,w+1,w,w-1,-1,-w-1];
 for(let pass=0;pass<144;pass++){
  let changed=false;
  for(let sub=0;sub<2;sub++){
   let del=[];
   for(let k of indices){
    if(!a[k])continue;
    let n=0,jumps=0,prev=a[k-w-1];
    for(let step of offsets){let v=a[k+step];n+=v;if(!prev&&v)jumps++;prev=v}
    if(n<2||n>6||jumps!==1)continue;
    let N=a[k-w],E=a[k+1],S=a[k+w],W=a[k-1];
    if(sub===0?(!N||!E||!S)&&(!E||!S||!W):(!N||!E||!W)&&(!N||!S||!W))del.push(k)
   }
   if(del.length){changed=true;del.forEach(k=>a[k]=0)}
  }
  if(!changed)break
 }
 indices=indices.filter(k=>a[k]);
 let paths=[];
 while(indices.length){
  let i=indices.find(k=>offsets.reduce((s,d)=>s+a[k+d],0)===1)??indices[0],prev=-1,points=[];
  while(i>=0){
   points.push([i%w-w/2,(i/w|0)-h/2]);a[i]=0;
   let pick=-1,best=12;
   for(let j=0;j<8;j++)if(a[i+offsets[j]]){
    let turn=prev<0?0:Math.min(Math.abs(j-prev),8-Math.abs(j-prev));
    if(turn<best){pick=j;best=turn}
   }
   if(pick<0)break;prev=pick;i+=offsets[pick]
  }
  if(points.length>7)paths.push(points.filter((_,i)=>i%3===0||i===points.length-1));
  indices=indices.filter(k=>a[k])
 }
 let sorted=[];
 paths.sort((u,v)=>v.length-u.length);
 if(paths.length)sorted.push(paths.shift());
 while(paths.length){
  let pick=0,reverse=false,score=Infinity;
  const end=sorted.at(-1).at(-1);
  for(let k=0;k<paths.length;k++){
   for(let rev of [false,true]){
    let p=paths[k].at(rev?-1:0),s=Math.hypot(p[0]-end[0],p[1]-end[1])-.18*paths[k].length;
    if(s<score){pick=k;reverse=rev;score=s}
   }
  }
  let line=paths.splice(pick,1)[0];sorted.push(reverse?line.reverse():line)
 }
 if(!sorted.length)sorted.push([[runs[0],runs[1]]]);
 return [{runs,word},...sorted.map(pts=>({pts,guide:true}))]
};
