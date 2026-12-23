'use strict';
(()=>{
const {scene,cam}=S;

const plane=S.plane=makePlane(),ro=plane.root;
scene.add(ro);ro.visible=false;
const cap=(n,i)=>((i%n)+n)%n;
const wrap=a=>Math.atan2(sin(a),cos(a));
const dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
const head=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const tangent=(a,b)=>Math.atan2(b.y-a.y,hypot(b.x-a.x,b.z-a.z));
const approach=(a,b,d)=>a+wrap(b-a)*(1-exp(-d));
const clearAt=(x,z)=>{
 const h=max(S.height(x,z),S.height(x+4,z),S.height(x-4,z),S.height(x,z+4),S.height(x,z-4));
 let y=max(4.7,h+8.2);
 for(let L of S.coast?.landmarks||[]){
   const r=hypot(x-L.x,z-L.z)-L.r;
   y=max(y,L.y+5-max(0,r)*.75)
 }
 return y;
};
function route(strokes){
 // Keep surviving sketch samples in pen order. Resample by distance so pen speed
 // doesn't dictate airspeed. Open lines return on a wide offset arc.
 let parts=[];
 for(let s of strokes){
  if(s.er||s.runs)continue;
  let a=[];
  let prev=s.pts[0];
  for(let b of s.pts){
   let steps=max(1,Math.ceil(dist(b,prev)/6));
   for(let k=1;k<=steps;k++){
    let v=[lerp(prev[0],b[0],k/steps),lerp(prev[1],b[1],k/steps)];
    if(S.height(...v)>0&&(!a.length||dist(a.at(-1),v)>4))a.push(v)
   }
   prev=b
  }
  if(a.length)parts.push(a)
 }
 if(parts.some(a=>a.length>60))parts=parts.filter(a=>a.length>=(strokes[0]?.runs?4:10));
 let A=parts.flat(),x0=202,x1=-202,z0=202,z1=-202;
 for(const [x,z] of A){x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)}
 if(!A.length){A=[[0,0]];x0=x1=z0=z1=0}
 if(A.length<3||max(x1-x0,z1-z0)<76){
  let x=(x0+x1)/2,z=(z0+z1)/2;
  if(A.length===2&&dist(...A)>=76)A=S.curve(A,false,20);
  else A=Array.from({length:64},(_,i)=>[x+sin(i*TAU/64)*54,z+cos(i*TAU/64)*44-27])
 }
 if(dist(A[0],A.at(-1))>66){
   let a=A[0],b=A.at(-1),u=(a[1]-b[1])/dist(a,b),v=(b[0]-a[0])/dist(a,b);
   let side=A.reduce((s,p)=>s+(p[0]-a[0])*u+(p[1]-a[1])*v,0)>0?-1:1;
   for(let i=0;i<=12;i++){
    let t=i/12,m=(.48+.52*sin(t*PI))*93*side;
    A.push([lerp(b[0],a[0],t)+m*u,lerp(b[1],a[1],t)+m*v])
   }
 }
 const resample=(arr,step)=>{
  let nn=arr.length,ds=[0];
  for(let i=0;i<nn;i++)ds.push(ds[i]+dist(arr[i],arr[(i+1)%nn]));
  let length=ds[nn],n=clamp(Math.ceil(length/step),32,5000),j=0;
  let points=Array.from({length:n},(_,i)=>{
   let l=length*i/n;while(j<nn-1&&ds[j+1]<=l)j++;
   let a=arr[j],b=arr[(j+1)%nn],t=(l-ds[j])/(ds[j+1]-ds[j]||1);
   return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
  });
  return {points,length,ds:length/n}
 };
 for(let pass=0;pass<3;pass++){
  let {points,ds}=resample(A,2),n=points.length,w=min(floor(n/7),Math.ceil((pass===0?21:14)/ds));
  A=points.map((p,i)=>{
    let x=0,z=0;
    for(let k=-w;k<=w;k++){let q=points[cap(n,i+k)];x+=q[0];z+=q[1]}
    return [x/(2*w+1),z/(2*w+1)]
  })
 }
 let {points,length,ds}=resample(A,1.55);
 if(length<95){
  const x=clamp((x0+x1)*.5,-161,161),z=clamp((z0+z1)*.5,-160,160);
  const loop=Array.from({length:96},(_,i)=>[x+43*sin(TAU*i/96),z+40*cos(TAU*i/96)]);
  A=loop;({points,length,ds}=resample(A,1.55))
 }
 let n=points.length;
 let alt=points.map(([x,z],i)=>max(clearAt(x,z)+3,10+4*sin(i*TAU/n*3)+4*cos(i*TAU/n*2)));
 // Smooth upper envelope keeps nose and follow camera clear of the next ridge.
 let crest=alt.map((y,i)=>{
   for(let j=-38;j<=38;j++)y=max(y,alt[cap(n,i+j)]-.37*abs(j*ds));return y
 });
 const pos=points.map(([x,z],i)=>{
   let y=0,w=0;
   for(let j=-12;j<=12;j++){let u=(13-abs(j));y+=crest[cap(n,i+j)]*u;w+=u}
   return new V(x,y/w+1.4,z)
 });
 const at=s=>{let v=cap(length,s)/ds,j=floor(v)%n;return pos[j].clone().lerp(pos[(j+1)%n],v-floor(v))};
 return {at,length,points:pos,ds}
}
S.route=route;
const ringGroup=new T.Group();scene.add(ringGroup);ringGroup.visible=false;
let gates=[],stars=[];
const gold=new T.MeshBasicMaterial({color:0xffae1d}),paper=new T.MeshBasicMaterial({color:0xfffbd5});
const loopG=new T.TorusGeometry(9.1,.31,9,72),loopThin=new T.TorusGeometry(9.58,.055,4,72),
gem=new T.OctahedronGeometry(.66,0);
const flare=new T.MeshBasicMaterial({color:0xffdd47,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending});
const haloG=new T.TorusGeometry(9,.65,8,64);
function initGates(path){
 ringGroup.clear();gates=[];stars=[];
 let total=clamp(Math.round(path.length/94),3,24);
 for(let i=0;i<total;i++){
  let s=(i+.77)*path.length/total,g=new T.Group();ringGroup.add(g);
  g.position.copy(path.at(s));g.lookAt(path.at(s+2));
  g.add(new T.Mesh(loopG,gold),new T.Mesh(loopThin,paper),new T.Mesh(haloG,flare));
  let spin=new T.Group();g.add(spin);
  for(let j=0;j<8;j++){
   const v=j*PI/4,m=new T.Mesh(gem,paper);m.position.set(9.13*sin(v),9.13*cos(v),0);
   m.rotation.z=-v;m.scale.set(.75,1.58,.8);spin.add(m)
  }
  gates.push({s,g,spin,hit:-1,axis:new V(0,0,1).applyQuaternion(g.quaternion)})
 }
}
const dust=new T.InstancedMesh(gem,paper,180);
dust.frustumCulled=false;dust.count=0;scene.add(dust);
const dummy=new T.Object3D();
function burst(g,t){
 let rnd=rng(6589+floor(t*300));
 for(let j=0;j<80;j++){
  let v=j*TAU/80,a=new V(sin(v),cos(v),0).applyQuaternion(g.quaternion);
  let p=g.position.clone().addScaledVector(a,8.35);
  stars.push({p,v:a.multiplyScalar(rnd()*9-7).add(new V(rnd()-.5,rnd()*12-3,2*rnd()-1)),t,z:rnd()*2+1});
 }
 if(stars.length>175)stars.splice(0,stars.length-175)
}
const trails=[-1,1].map(side=>{
 const geo=new T.BufferGeometry(),pos=new Float32Array(64*6),col=new Float32Array(64*8),idx=[];
 for(let i=0;i<64;i++){
  if(i<63)idx.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);
  let a=.65*(1-i/63)**1.6;
  col.set([.89,1,1,a,.89,1,1,a],i*8)
 }
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,4));geo.setIndex(idx);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false}));
 mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 return {side,mesh,pos,list:[]}
});
const F=S.F={active:false,keys:{},auto:true,stick:[0,0],cockpit:false,rollTime:-9,hits:0};
S.takeoff=strokes=>{
 const path=route(strokes);initGates(path);
 const yaw=head(path.at(-7),path.at(8));
 Object.assign(F,{active:true,path,yaw,firstYaw:yaw,heading:yaw,bank:0,pitch:0,rollTime:-9,speed:28,auto:true,t:0,s:0,rejoin:-99,stick:[0,0],
    pos:path.at(0),cockpit:false,hits:0,gates,total:gates.length,round:0,cock:0,boost:0,hitTime:-3,keys:{}});
 trails.forEach(j=>j.list=[]);ro.visible=ringGroup.visible=true;dust.count=0;
 S.flight(0,0)
};
S.exit=()=>{
 ro.visible=ringGroup.visible=F.active=false;dust.count=0;trails.forEach(j=>j.mesh.visible=false)
};
S.auto=on=>{
 if(on&&!F.auto){
   let k=0,dd=Infinity;
   F.path.points.forEach((p,i)=>{let d=p.distanceToSquared(F.pos);if(d<dd){dd=d;k=i}});
   F.s=k*F.path.ds;F.rejoin=F.t
 }
 F.auto=on;S.switchMode?.()
};
S.roll=()=>{if(F.active&&F.t>1.8&&F.t-F.rollTime>1.45){F.rollTime=F.t;F.rollDir=F.bank<0?-1:1}};
function update(dt){
 let f=F,{keys,path,pos}=f,t=f.t+=dt; const before=pos.clone();
 let turn=(+(!!(keys.KeyA||keys.ArrowLeft)))-(+!!(keys.KeyD||keys.ArrowRight))-f.stick[0];
 let climb=(+!!(keys.KeyW||keys.ArrowUp))-(+!!(keys.KeyS||keys.ArrowDown))-f.stick[1];
 if(f.auto&&abs(turn)+abs(climb)>.12&&t>1.3)S.auto(false);
 let boost=keys.ShiftLeft||keys.ShiftRight||keys.fast?1:0;
 f.boost=lerp(f.boost,boost,1-exp(-dt*4));
 const damping=n=>1-exp(-dt*n);
 if(f.auto){
   const a=path.at(f.s-9),b=path.at(f.s+8),c=path.at(f.s+24);
   let turn=wrap(head(b,c)-head(a,b)),limit=1/(1+abs(turn)*.61);
   f.speed=lerp(f.speed,(32+f.boost*17)*limit,damping(4));
   f.s+=f.speed*dt*lerp(.5,1,smooth(.6,2.65,t));
   let target=path.at(f.s);
   const join=t-f.rejoin<2.2?smooth(0,2.2,t-f.rejoin):1;
   if(join<1){
    let h=head(pos,target);f.yaw=approach(f.yaw,h,dt*3);
    let steer=new V(-sin(f.yaw),0,-cos(f.yaw)).multiplyScalar(f.speed*dt);
    pos.add(steer).lerp(target,damping(1.4+join*4));pos.y=max(pos.y,clearAt(pos.x,pos.z))
   }else pos.copy(target);
   let delta=wrap(head(a,b)-f.yaw);f.yaw+=clamp(delta,-2.6*dt,2.6*dt);
   let tilt=clamp(turn*1.15+delta*.34,-.94,.94);
   f.bank=lerp(f.bank,tilt,damping(3.85));f.pitch=lerp(f.pitch,clamp(tangent(a,b),-.39,.39),damping(4));
 }else{
   let radius=hypot(pos.x,pos.z);
   if(radius>275){
    let target=Math.atan2(pos.x,pos.z);turn=clamp(wrap(target-f.yaw)*1.33,-1,1)
   }
   f.speed=lerp(f.speed,(29+f.boost*20)*(1-.23*sin(f.pitch)),damping(1.6));
   f.bank=lerp(f.bank,clamp(turn,-1,1)*1.06,damping(4.1));
   f.yaw+=f.bank*1.24*dt;
   let dx=-sin(f.yaw),dz=-cos(f.yaw),safe=3.35;
   for(let k=0;k<=30;k+=3)safe=max(safe,clearAt(pos.x+dx*k,pos.z+dz*k)-k*.49-1.6);
   let angle=clamp(climb*.64,-.68,.68);
   angle=max(angle,clamp((safe+2-pos.y)*.23,-.69,.78));
   if(pos.y>85)angle=min(angle,(93-pos.y)*.084);
   f.pitch=lerp(f.pitch,angle,damping(4));
   let dist=dt*f.speed;pos.x+=dx*dist*cos(f.pitch);pos.z+=dz*dist*cos(f.pitch);
   pos.y=max(pos.y+sin(f.pitch)*dist,safe)
 }
 f.heading=approach(f.heading,f.yaw,dt*5.7);
 f.cock=lerp(f.cock,+f.cockpit,damping(6.1));
 if(t<.28)return;
 gates.forEach(({g,hit,axis},i)=>{
   if(hit>=0||g.position.distanceToSquared(pos)>10**2)return;
   const d0=axis.dot(before)-axis.dot(g.position),d1=axis.dot(pos)-axis.dot(g.position);
   if(d0*d1>0||abs(d0-d1)<.00001)return;
   const crossing=before.clone().lerp(pos,d0/(d0-d1));
   if(g.position.distanceToSquared(crossing)<8.86**2){
    gates[i].hit=t;f.hits++;f.hitTime=t;burst(g,t);S.ping?.(f.hits);
    if(f.hits===gates.length)f.complete=t
   }
 });
 if(f.hits===gates.length&&t-f.complete>2.45){
  f.round++;f.hits=0;gates.forEach(a=>{a.hit=-1;a.g.visible=true})
 }
}
S.flight=(dt,clock)=>{
 let f=F;
 while(dt>0){let step=min(1/90,dt);update(step);dt-=step}
 const {t,yaw,bank,heading,boost,cock,pos,pitch}=f;
 const yb=.17*sin(2.5*t),roll=smooth(0,1.23,t-f.rollTime)*TAU*(f.rollDir||1);
 ro.position.copy(pos);ro.position.y+=yb;ro.rotation.set(pitch+.012*sin(3*t),yaw,bank+roll,'YXZ');
 plane.update(clock,f.speed/48,bank);
 gates.forEach(a=>{
  let since=t-a.hit;a.g.visible=(a.hit<0||since<.32);
  a.spin.rotation.z=.38*t;a.g.scale.setScalar(a.hit<0?1:1+1.85*smooth(0,.33,since))
 });
 stars=stars.filter(a=>t-a.t<1.18);
 dust.count=stars.length;stars.forEach((e,i)=>{
  const k=t-e.t;dummy.position.copy(e.p).addScaledVector(e.v,k);dummy.position.y-=6*k*k;
  dummy.rotation.set(k*e.z*3,k*4,e.z);dummy.scale.set(.14,.34,.1).multiplyScalar((1-k/1.18)*e.z);dummy.updateMatrix();
  dust.setMatrixAt(i,dummy.matrix);dust.setColorAt(i,new T.Color(i%3?0xffbd2c:0xfffff4))
 });dust.instanceMatrix.needsUpdate=true;if(dust.instanceColor)dust.instanceColor.needsUpdate=true;
 for(let j of trails){
  let w=new V(4.94*j.side,.14,.22).applyQuaternion(ro.quaternion).add(ro.position);
  if(!j.list.length||t-j.list[0].t>.012)j.list.unshift({v:w,t});
  if(j.list.length>64)j.list.pop();
  for(let i=0;i<64;i++){
   let a=j.list[min(i,j.list.length-1)],v=a.v,r=(.042+.028*boost)*(1+i*.04);
   j.pos.set([v.x,v.y-r,v.z,v.x+.35*r,v.y+r,v.z],i*6)
  }
  j.mesh.geometry.attributes.position.needsUpdate=true;j.mesh.visible=t>1.1
 }
 const map=1-smooth(0,2.85,t);
 const intro=1-smooth(0,3.7,t);
 const ratio=cam.aspect,dist=lerp(16.2+2.3*boost,27,clamp(1.08-ratio));
 const back=dist+intro*29;
 let eye=new V(pos.x+sin(heading)*back,pos.y+5.65+intro*18+yb*.43-pitch*7,pos.z+cos(heading)*back);
 eye.y=max(eye.y,clearAt(eye.x,eye.z)+.65);
 const aim=new V(pos.x-sin(heading)*13,pos.y+1+pitch*8,pos.z-cos(heading)*13);
 let up=new V(0,1,0).applyAxisAngle(new V(-sin(heading),0,-cos(heading)),-bank*.205);
 if(cock>.001){
  let point=v=>v.applyQuaternion(ro.quaternion).add(ro.position);
  let cc=point(new V(0,1.28,-1.38)),ca=point(new V(0,-.58,-17));
  eye.lerp(cc,cock);aim.lerp(ca,cock);up.lerp(new V(0,1,0).applyQuaternion(ro.quaternion),cock).normalize()
 }
 if(map>0){
  let az=heading-f.firstYaw*map,p=S.mapPos();
  const radius=lerp(back,p.z,map)+sin(map*PI)*88;
  eye.set(lerp(pos.x,0,map)+radius*sin(az),lerp(eye.y,p.y,map),lerp(pos.z,0,map)+radius*cos(az));
  aim.lerp(new V(),map);up.lerp(new V(0,1,0),map)
 }
 cam.fov=lerp(61+boost*9+cock*12,40,map);cam.position.copy(eye);cam.up.copy(up);cam.lookAt(aim);cam.updateProjectionMatrix();
 return map
};
})();
