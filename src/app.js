'use strict';
(()=>{
 const $=id=>document.getElementById(id),sky=$('sky'),ptr=$('pointer'),tip=$('tip'),F=S.F;
 if(!S.render){$('error').hidden=false;return}
 // Keep an untouched, self-contained copy for offline playable postcards.
 const template='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
 const payload=JSON.parse($('payload').textContent);
 const icon=i=>'<svg aria-hidden="true"><use href="#i-'+i+'"/></svg>';
 document.querySelectorAll('button[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)));
 let id=payload?-1:0,strokes=payload?.ink||S.sample(0),history=[],future=[],drawing=null,active=null,er=false,r=20,muted=false;
 let dirty=false,resumeTip=0,clock=0,stop=0,prev=performance.now(),lastRise=-1;
 const originalTip=tip.textContent,userText=payload?.text||'';
 const toast=(s,duration=1800)=>{clearTimeout(stop);let box=$('toast');box.textContent=s;box.classList.add('show');stop=setTimeout(()=>box.classList.remove('show'),duration)};
 let mapDepth=0;
 S.mapPos=()=>{
  const ratio=S.cam.aspect;
  mapDepth=max(288,385/ratio)/(2*Math.tan(PI/9));
  return new V(0,mapDepth*.986,mapDepth*.166)
 };
 const orient=()=>{let c=S.cam;c.position.copy(S.mapPos());c.fov=40;c.up.set(0,1,0);c.lookAt(0,0,0);c.updateProjectionMatrix();c.updateMatrixWorld()};
 function refresh(){
   $('undo').disabled=!history.length;
   for(let b of document.querySelectorAll('[data-example]'))b.classList.toggle('selected',Number(b.dataset.example)===id);
   const empty=!S.ratio;
   $('launch').disabled=$('mail').disabled=$('clear').disabled=empty;
   tip.classList.toggle('message',!!userText&&id===-1);tip.textContent=empty?'拖动鼠标，画出你的第一座岛':userText&&id===-1?userText:originalTip;
   tip.style.opacity=1;clearTimeout(resumeTip);
   if(!empty&&!userText&&id<0)resumeTip=setTimeout(()=>tip.style.opacity=0,4300)
 }
 const gen=()=>{
  dirty=false;S.raise();S.populate();refresh()
 };
 const snap=()=>({strokes,id});
 const saveUndo=()=>{history.push(snap());if(history.length>48)history.shift();future=[]};
 function load(o){
   strokes=o.strokes;id=o.id;S.replay(strokes);gen()
 }
 S.load=(ink,num=-2)=>load({strokes:ink,id:num});
 S.strokes=()=>strokes;
 function undo(redo=false){
  if(active!==null||F.active)return;
  const a=redo?future:history,b=redo?history:future;
  if(a.length){b.push(snap());load(a.pop())}
 }
 function tool(k){
  er=k;$('pen').classList.toggle('chosen',!er);$('erase').classList.toggle('chosen',er);ptr.classList.toggle('rub',er)
 }
 function newMap(num=-2){
  if(active!==null)return;
  saveUndo();load({id:num,strokes:num<0?[]:S.sample(num)});tool(false)
 }
 $('new').onclick=$('clear').onclick=()=>newMap();
 $('undo').onclick=()=>undo();$('pen').onclick=()=>tool(false);$('erase').onclick=()=>tool(true);
 for(let b of document.querySelectorAll('button[data-example]'))b.onclick=()=>newMap(+b.dataset.example);
 for(let b of document.querySelectorAll('button[data-r]'))b.onclick=()=>{
   r=+b.dataset.r;document.querySelectorAll('button[data-r]').forEach(x=>x.classList.toggle('chosen',b===x))
 };
 const pointer=(x,y)=>{
  const p=new V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(S.cam);
  let eye=S.cam.position,q=p.sub(eye);q.multiplyScalar(-eye.y/q.y).add(eye);
  if(abs(q.x)>201||abs(q.z)>201){ptr.style.display='none';return null}
  ptr.style.left=x+'px';ptr.style.top=y+'px';ptr.style.display='block';
  let size=2*r*innerHeight/(mapDepth*2*Math.tan(PI/9));
  ptr.style.width=ptr.style.height=size+'px';return [Math.round(q.x*10)/10,Math.round(q.z*10)/10]
 };
 function dab(p){
   if(!p)return;
   let a=drawing.pts.at(-1);
   if(a&&hypot(a[0]-p[0],a[1]-p[1])<.97)return;
   S.ink(...(a||p),...p,drawing.r,drawing.er);drawing.pts.push(p);
   dirty=true;IsleSound.draw(.5+p[0]/410,.5+p[1]/410)
 }
 sky.onpointerdown=e=>{
  if(e.button!==0||active!==null)return;
  if(F.active){
   if(F.t<1.28)return;
   F.joy=[e.clientX,e.clientY];F.stick=[0,0]
  }else{
   let p=pointer(e.clientX,e.clientY);if(!p){toast('请在画面中央的海域落笔');return}
   saveUndo();drawing={r,er,pts:[]};strokes=[...strokes,drawing];id=-2;
   dab(p);tip.style.opacity=0;
  }
  active=e.pointerId;sky.setPointerCapture(active)
 };
 sky.onpointermove=e=>{
   if(active!==null&&active!==e.pointerId)return;
   if(F.active){
    if(F.joy&&active===e.pointerId){
     F.stick=[clamp((e.clientX-F.joy[0])/58,-1,1),clamp((e.clientY-F.joy[1])/58,-1,1)]
    }
   }else{
    let p=pointer(e.clientX,e.clientY);if(drawing)dab(p)
   }
 };
 function finish(e){
   if(active===null||(e&&active!==e.pointerId))return;
   if(drawing){if(e?.type==='pointerup')dab(pointer(e.clientX,e.clientY));drawing=null;gen()}
   active=null;F.joy=null;F.stick=[0,0];
   if(!e||e.pointerType!=='mouse')ptr.style.display='none'
 }
 sky.onpointerup=sky.onpointercancel=sky.onlostpointercapture=finish;
 sky.onpointerleave=()=>ptr.style.display='none';
 window.onblur=()=>{finish();F.keys={}};
 S.switchMode=()=>{
  $('auto').classList.toggle('on',F.auto);
  $('auto').querySelector('span').textContent=F.auto?'自动巡航':'自由驾驶';
  document.querySelector('.flightKeys span').innerHTML=F.auto?'<b>W A S D</b> 接管驾驶':'<b>W S</b> 升降 · <b>A D</b> 转向'
 };
 S.ping=i=>{if(!S.director)IsleSound.chime(i)};
 S.launch=()=>{
  if(F.active)return;finish();if(!S.ratio)return;
  ptr.style.display='none';document.body.classList.add('piloting');
  S.takeoff(strokes);S.mapPrint();S.switchMode();if(!S.director)IsleSound.takeoff();
  if(innerWidth<810)toast('拖动屏幕接管驾驶 · 点右下角恢复巡航',3100)
 };
 S.landNow=()=>{
  if(!F.active)return;
  finish();document.body.classList.remove('piloting');S.exit();orient();refresh();$('toast').classList.remove('show');if(!S.director)IsleSound.land()
 };
 $('launch').onclick=S.launch;$('back').onclick=S.landNow;$('roll').onclick=S.roll;
 $('view').onclick=()=>F.cockpit=!F.cockpit;
 $('auto').onclick=()=>{S.auto(!F.auto);if(!F.auto)toast('拖动屏幕或使用方向键驾驶')};
 function mute(){
  muted=!muted;IsleSound.mute(muted);$('sound').innerHTML=icon(muted?'muted':'sound');
  $('sound').title=muted?'打开声音 M':'静音 M'
 }
 $('sound').onclick=mute;
 $('dusk').onclick=()=>{S.nightGoal=!S.nightGoal;$('dusk').innerHTML=icon(S.nightGoal?'sun':'moon')};
 if(payload?.night){S.night=1;$('dusk').click()}
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}};
 const download=(file,blob)=>{
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  link.download=file;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),12000)
 };
 $('type').onclick=()=>{
   if(active!==null)return;
   $('name').value=strokes[0]?.word||'';$('name').setCustomValidity('');
   $('typeCard').showModal();$('name').focus();$('name').select()
 };
 $('cancelType').onclick=()=>$('typeCard').close();
 $('name').oninput=()=>$('name').setCustomValidity('');
 $('typeForm').onsubmit=e=>{
   e.preventDefault();
   const name=$('name').value.trim();
   const ink=name.replace(/[^\x00-\x7F]/gu,'xx').length<=6&&S.typeIsles(name);
   if(!ink){$('name').setCustomValidity('请输入一到三个字，或六个英文字母');$('name').reportValidity();return}
   saveUndo();S.load(ink);tool(false);$('typeCard').close()
 };
 $('mail').onclick=()=>{if(active===null){$('words').value=userText;$('card').showModal()}};
 $('save').onclick=e=>{
   e.preventDefault();
   const data=JSON.stringify({ink:strokes,night:S.nightGoal,text:$('words').value.trim()}).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
   const file=template.replace(/(<script id="payload" type="application\/json">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+data+b);
   download('一笔群岛 · 飞行明信片.html',new Blob([file],{type:'text/html;charset=utf-8'}));$('card').close()
 };
 $('snap').onclick=()=>{
  S.draw(0);sky.toBlob(blob=>{if(blob)download('一笔群岛 · '+(F.active?'航拍':'海图')+'.png',blob)});
  $('flash').animate([{opacity:.82},{opacity:0}],{duration:330})
 };
 window.addEventListener('pointerdown',()=>IsleSound.unlock(),{capture:true});
 window.addEventListener('keydown',e=>{
  if($('card').open||$('typeCard').open||e.metaKey||e.altKey)return;
  let k=e.code;
  if(e.ctrlKey){if(k==='KeyZ'||k==='KeyY'){e.preventDefault();undo(e.shiftKey||k==='KeyY')}return}
  if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
  if(e.repeat)return;
  IsleSound.unlock();
  if(k==='KeyM')mute();
  if(k==='KeyN')$('dusk').click();
  if(k==='KeyF')$('full').click();
  if(k==='KeyP')$('snap').click();
  if(!F.active){
   if(active!==null&&k!=='Space')return;
   if(k==='KeyT')$('type').click();if(k==='Space')S.launch();if(k==='KeyB')tool(false);if(k==='KeyE')tool(true);return
  }
  F.keys[k]=true;
  if(k==='Escape'||k==='KeyQ')S.landNow();
  if(k==='KeyC')$('view').click();if(k==='KeyR')S.auto(true);
  if(k==='Space')S.roll()
 });
 window.addEventListener('keyup',e=>F.keys[e.code]=false);
 window.addEventListener('resize',()=>{S.resize();S.screenSize();if(!F.active)orient()});
 S.draw=(dt,time)=>{
   clock=time===undefined?clock+dt:time;
   let map=1;
   if(F.active){
    map=S.flight(dt,clock);
    if(!S.director)IsleSound.engine(clamp(F.speed/48),F.bank,clamp(F.pos.y/80))
   }else {
    if(dirty&&clock-lastRise>.033){
     lastRise=clock;S.raise();dirty=false;
     if(S.coast&&drawing?.er)S.coast.root.visible=false
    }
    orient()
   }
   S.dusk(dt,clock);S.updateWorld(clock,map);S.render.render(S.scene,S.cam);S.drawHud()
 };
 function loop(now){
   const dt=clamp((now-prev)*.001,0,.075);prev=now;
   if(!S.director&&!document.hidden)S.draw(dt);requestAnimationFrame(loop)
 }
 S.replay(strokes);gen();S.screenSize();S.draw(0);window.ready=true;requestAnimationFrame(loop)
})();
