'use strict';
// Play back a deterministic brush trace and real flight inputs in the offline page.
// Composite the title, brush pointer, HUD and a final cross-dissolve separately.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const mux=require('./mux.js'), root=path.resolve(__dirname,'..');
const film=path.join(root,'一笔群岛 · 首航.mp4'),read=s=>Buffer.from(s,'base64');
const fps=30, duration=28, count=fps*duration, launchTime=5, width=1920, height=1080;
(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio'],headless:true});
 try{
  let p=await b.newPage({offline:true,viewport:{width,height}});
  p.on('pageerror',e=>console.error(e.stack));p.on('console',m=>console.log(m.text().slice(0,500)));
  if(!process.argv.includes('--check')){
  await p.goto(pathToFileURL(path.join(root,'一笔群岛.html')).href);
  await p.evaluate(async({width,height,fps,duration,count,launchTime})=>{
   S.director=true;
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   const g=canvas.getContext('2d',{alpha:false}), three=document.getElementById('sky'), hud=document.getElementById('hud');
   const pack=u=>new Uint8Array(u).toBase64(),keys=[],frames=[],audio=[],pings=[];
   let err=null,avcC='',config='',last=-1,i=0;
   let encoder=new VideoEncoder({output:(c,m)=>{
     if(c.type==='key')keys.push(frames.length);
     if(c.timestamp<=last)err=Error('unexpected video packet order');last=c.timestamp;
     let a=new Uint8Array(c.byteLength);c.copyTo(a);frames.push(pack(a));
     if(m.decoderConfig?.description)avcC=pack(m.decoderConfig.description)
   },error:e=>{err=e}});
   encoder.configure({codec:'avc1.420028',avc:{format:'avc'},width,height,framerate:fps,bitrate:13900000,hardwareAcceleration:'prefer-software',latencyMode:'quality'});
   const ink=S.sample(0),primary=ink[0],pts=primary.pts,outline=[];
   // Resample the drawing in time, preserving each input point for the final terrain.
   let len=0;
   for(let j=0;j<pts.length;j++){if(j)len+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]);outline.push(len)}
   let idx=0,opening=true,built=0,fly=0;
   S.load([]);S.ping=()=>pings.push(i/fps);
   function tag(label,x,y,size,alpha,center=false){
    g.save();g.globalAlpha=alpha;g.fillStyle='#fffbe9';g.shadowColor='#002843b0';g.shadowBlur=11;g.shadowOffsetY=3;g.translate(x,y);
    g.transform(1,0,-.105,1,0,0);g.textAlign=center?'center':'left';g.font='1000 '+size+'px "Microsoft YaHei",sans-serif';g.fillText(label,0,0);g.restore()
   }
   const still=document.createElement('canvas');still.width=width;still.height=height;
   const dt=1/fps;
   function show(t){
    let u=t-launchTime;
    let pointer=null;
    if(t<3.35){
     let k=clamp((t-.22)/3.08),a=len*k;
     while(idx<pts.length-1&&outline[idx+1]<a)idx++;
     let a1=pts[idx],b1=pts[Math.min(pts.length-1,idx+1)],frac=(a-outline[idx])/(outline[idx+1]-outline[idx]||1);
     pointer=[lerp(a1[0],b1[0],frac),lerp(a1[1],b1[1],frac)];
     if(k>0){S.replay([{r:primary.r,pts:pts.slice(0,idx+1).concat([pointer])}]);S.raise()}
    }else if(t<launchTime){
     let target=Math.min(ink.length,Math.floor((t-3.35)*11)+1);
     if(target!==built){built=target;S.load(ink.slice(0,built))}
    }else if(!fly){
     S.load(ink);S.launch();fly=1
    }
    if(S.F.active){
     S.F.cockpit=u>=5.15&&u<7.42;
     if(i===(launchTime+11)*fps)S.roll();
     if(u>=13.7)S.nightGoal=true;
    }
    if(t>=26&&fly===1){fly=2;still.getContext('2d').drawImage(canvas,0,0);S.landNow()}
    S.draw(dt,t);g.drawImage(three,0,0);
    if(pointer){
      let n=new V(pointer[0],0,pointer[1]).project(S.cam),x=(n.x+1)*width*.5,y=(1-n.y)*height*.5;
      g.save();g.lineWidth=3;g.strokeStyle='#fffcef';g.fillStyle='#ffecc528';g.beginPath();g.arc(x,y,primary.r*3.7,0,TAU);g.fill();g.stroke();
      g.fillStyle='#ff573e';g.beginPath();g.arc(x,y,8,0,TAU);g.fill();g.stroke();g.restore()
    }
    if(u<0){
     let a=1-smooth(4.52,5,t);
     tag('一笔群岛',64,116,72,a);tag('S K E T C H   I S L E S',73,155,20,a);
     if(t>3.67){
      g.save();g.globalAlpha=smooth(3.67,4.27,t)*a;g.fillStyle='#fa5033';g.beginPath();g.roundRect(1594,931,244,87,44);g.fill();g.fillStyle='#fffce9';
      g.font='900 34px "Microsoft YaHei"';g.textAlign='center';g.fillText('起 飞   ↗',1716,986);g.restore()
     }
    }else if(fly===1){g.drawImage(hud,0,0)}
    else{
     g.save();g.globalAlpha=1-smooth(26,26.78,t);g.drawImage(still,0,0);g.restore();
     tag('一笔群岛',64,116,72,smooth(26.27,26.91,t));tag('S K E T C H   I S L E S',73,155,20,smooth(26.28,26.95,t))
    }
    if(t>27.62){g.fillStyle='rgba(2,12,30,'+smooth(27.62,28,t)+')';g.fillRect(0,0,width,height)}
   }
   window.batch=async n=>{
    for(let k=0;k<n;k++,i++){
     show(i/fps);
     const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1000000/fps),duration:Math.round(1000000/fps)});
     encoder.encode(frame,{keyFrame:i%(fps*2)===0});frame.close();
     if(encoder.encodeQueueSize>7)await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}));
     if(err)throw err
    }
    return pings;
   };
   window.part=j=>frames.slice(j,j+30);
   window.finalize=async()=>{
    await encoder.flush();encoder.close();if(err)throw err;
    const buf=await IsleSound.offline(duration,launchTime,pings);
    let ac=new AudioEncoder({output:(c,m)=>{
      let b=new Uint8Array(c.byteLength);c.copyTo(b);audio.push(pack(b));if(m.decoderConfig?.description)config=pack(m.decoderConfig.description)
    },error:e=>{err=e}});
    ac.configure({codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,bitrate:160000,aac:{format:'aac'}});
    for(let j=0;j<buf.length;j+=1024){
     let a=new Float32Array(2048);a.set(buf.getChannelData(0).subarray(j,j+1024));a.set(buf.getChannelData(1).subarray(j,j+1024),1024);
     const packet=new AudioData({format:'f32-planar',sampleRate:48000,numberOfChannels:2,numberOfFrames:1024,timestamp:Math.round(j*1e6/48000),data:a});
     ac.encode(packet);packet.close()
    }
    await ac.flush();ac.close();if(err)throw err;
    return {avcC,keys,config,audio,pings}
   }
  },{width,height,fps,duration,count,launchTime});
  for(let j=0;j<count;j+=30){let a=await p.evaluate(()=>window.batch(30));if(j%90===0)console.log('Rendered',j+30,'rings',a)}
  let {keys,config,avcC,audio,pings}=await p.evaluate(()=>window.finalize());
  let video=[];
  for(let j=0;j<count;j+=30)video.push(...await p.evaluate(j=>window.part(j),j));
  console.log('Encoded video and audio',video.length,audio.length,'gates',pings);
  if(!config||!avcC||video.length!==count||audio.length<duration*48000/1024-1)throw Error('incomplete encode');
  const file=mux({width,height,fps,keys,video:video.map(read),avcC:read(avcC),codec:'aac',audio:audio.map(read),rate:48000,config:read(config),channels:2});
  fs.writeFileSync(film,file);console.log('wrote',file.length);
  }
  await p.goto(pathToFileURL(film).href,{waitUntil:'domcontentloaded'});
  const verify=await p.evaluate(async duration=>{
   const v=document.querySelector('video');v.muted=true;
   await v.play();
   const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1350;let g=canvas.getContext('2d');let i=0;
   for(let t of [.8,1.9,3,4.6,5.9,6.5,7.1,7.42,8.1,9,10.6,11.8,13.3,14.3,15,16.62,17.5,18.8,19.7,20.8,22.6,24.4,25.5,27.3]){
    v.currentTime=t;let start=performance.now();
    while((v.seeking||v.readyState<2)&&performance.now()-start<3000)await new Promise(r=>setTimeout(r,15));
    g.drawImage(v,(i%4)*400,Math.floor(i/4)*225,400,225);i++
   }
   let start=performance.now();
   while(!v.ended&&performance.now()-start<4500)await new Promise(r=>setTimeout(r,40));
   v.style.display='none';canvas.style.cssText='position:fixed;left:0;top:0;z-index:10000';document.body.append(canvas);
   return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,end:v.ended,error:v.error?.message,audio:v.webkitAudioDecodedByteCount}
  },duration);
  await p.setViewportSize({width:1600,height:1350});await p.screenshot({path:path.join(root,'output/playwright/film.jpg'),quality:92});console.log(verify);
  if(!verify.end||verify.duration!==duration||verify.error||!verify.audio)throw Error('Playback failure')
 } finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
