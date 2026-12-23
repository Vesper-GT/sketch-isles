'use strict';
const S=window.S={}, T=THREE, V=T.Vector3, PI=Math.PI, TAU=2*PI, {sin,cos,abs,max,min,sqrt,hypot,floor,exp}=Math;
const clamp=(u,l=0,h=1)=>Math.max(l,Math.min(h,u)), lerp=(a,b,t)=>a+(b-a)*t,
smooth=(a,b,t)=>{let s=clamp((t-a)/(b-a));return s*s*(3-2*s)},
rng=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
(() => {
 // A binary ink field and its signed chamfer transform. Erasing is a first class stroke.
 const N=421,H=210,n=N*N, field=new Uint8Array(n), d=new Float32Array(n),h=new Float32Array(n);
 const geom=new T.BufferGeometry(),p=new Float32Array(n*3),colors=new Float32Array(n*3),
 index=new Uint32Array(6*(N-1)**2), shore=new Uint8Array(n);
 const tex=new T.DataTexture(shore,N,N,T.RedFormat,T.UnsignedByteType);
 tex.magFilter=tex.minFilter=T.LinearFilter; S.shore=tex;
 const rand=rng(1805), grid=Float32Array.from({length:65536},()=>rand()*2-1);
 const mixNoise=(x,z)=>{
  const ix=floor(x),iz=floor(z),a=smooth(0,1,x-ix),b=smooth(0,1,z-iz),o=(ix&255)+((iz&255)<<8);
  return lerp(lerp(grid[o],grid[(o&65280)|((ix+1)&255)],a),lerp(grid[o+256&65535],grid[((o+256)&65280)|((ix+1)&255)],a),b)
 };
 const shape=new Float32Array(n),rug=new Float32Array(n),tint=new Float32Array(n),lith=new Float32Array(n);
 let k=0;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const id=j*N+i,x=i-H,z=j-H,A=(s,dx=0,dz=0)=>mixNoise(x/s+dx,z/s+dz);
  shape[id]=2.4*A(10)+1.22*A(4.95)+.71*A(2.4)+rand()*.33-.17;
  rug[id]=clamp(.47+.43*A(39,1)+.31*A(19)+.15*A(8.2)+.075*A(3.2));
  tint[id]=clamp(.53+.39*A(20,5)+.25*A(6.4,7,35)+.135*A(2.7)+.12*(rand()-.5));
  lith[id]=A(12,9,7)*.8+A(4,2,3)*.6;
  p[id*3]=x;p[id*3+2]=z;
  if(i<N-1&&j<N-1){index[k++]=id;index[k++]=id+N;index[k++]=id+1;index[k++]=id+1;index[k++]=id+N;index[k++]=id+N+1}
 }
 geom.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
 geom.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
 geom.setIndex(new T.BufferAttribute(index,1)); geom.boundingSphere=new T.Sphere(new V(),305);
 const land=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));
 land.castShadow=land.receiveShadow=true; S.land=land;land.name='Shore';
 function ink(ax,az,bx,bz,r,er){
  const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,R=r*r;
  for(let j=max(-205,floor(min(az,bz)-r));j<=min(205,max(bz,az)+r);j++){
   const from=max(-205,floor(min(ax,bx)-r)),to=min(205,max(ax,bx)+r),offset=(j+H)*N+H;
   for(let i=from;i<=to;i++){
    let t=clamp(((i-ax)*dx+(j-az)*dz)/l);
    if((i-ax-t*dx)**2+(j-az-t*dz)**2<=R)field[offset+i]=er?0:1
   }
  }
 }
 S.ink=ink;
 S.replay=(strokes)=>{
  field.fill(0);
  for(const s of strokes){
    if(s.runs){
      let a=s.runs;for(let i=0;i<a.length;i+=3){let row=(a[i+1]+H)*N+H;field.fill(1,row+a[i],row+a[i+2]+1)}
      continue
    }
    if(s.guide)continue;
    let a=s.pts[0];for(const b of s.pts){ink(...a,...b,s.r,s.er);a=b}}
 };
 const color=x=>new T.Color(x);
 const a0=color(0xffdb92),a1=color(0xffefbf),a2=color(0xf0bb76),
 grass=[color(0x55b87a),color(0x98d657),color(0xd3e857)],
 crag=[color(0xb27b5b),color(0xf2bb86)],out=color(0),st=color(0),lawn=color(0);
 S.height=(x,z)=>{
  if(abs(x)>=209||abs(z)>=209)return -12;
  let a=x+H,b=z+H,i=floor(a),j=floor(b),idx=i+j*N;
  return lerp(lerp(h[idx],h[idx+1],a-i),lerp(h[idx+N],h[idx+N+1],a-i),b-j)
 };
 S.raise=()=>{
  const m=field;
  let count=0,hash=597;
  for(let a=0;a<n;a++){
   if(m[a]){count++;hash=Math.imul(hash^a,16777619)}
   d[a]=(a<N+1||a>=n-N-1||a%N===0||a%N===N-1)?999:(m[a]!==m[a-1]||m[a]!==m[a+1]||m[a]!==m[a+N]||m[a]!==m[a-N])?.5:1000
  }
  S.hash=hash>>>0;S.ratio=count/n;
  const Q=1.4142;
  for(let a=N+1;a<n-N-1;a++)d[a]=min(d[a],1+min(d[a-1],d[a-N]),Q+min(d[a-1-N],d[a+1-N]));
  for(let a=n-N-2;a>N;a--)d[a]=min(d[a],1+min(d[a+1],d[a+N]),Q+min(d[a+1+N],d[a-1+N]));
  for(let a=0;a<n;a++){
   const v=(m[a]?d[a]:-d[a])+shape[a],g=rug[a],t=tint[a];
   let y=v<0?max(-12,v*.36):min(1.45,v*.32)+smooth(2.2,10,v)*(1.8+2.3*g)+smooth(6,31,v)*(2.2+17*g*g)+smooth(13,24,v)*1.9*g;
   h[a]=p[3*a+1]=y;shore[a]=clamp(112+y*9.3,0,255);
   if(y<-.9)continue;
   st.copy(a0).lerp(a1,t).lerp(a2,.52*smooth(1.2,2,y));
   let gr=clamp(t*.86+.08+.17*g-.01*y);
   out.copy(st).lerp(lawn.copy(gr<.5?grass[0]:grass[1]).lerp(gr<.5?grass[1]:grass[2],gr<.5?gr*2:gr*2-1),smooth(1.12,2.2,y+.35*lith[a]));
   let slope=max(abs(y-h[a-1]),abs(y-h[a-N]));
   out.lerp(st.copy(crag[0]).lerp(crag[1],t),smooth(.77,1.42,slope+.25*lith[a])*smooth(2,4,y));
   out.multiplyScalar(.72+.15*t+.04*lith[a]).toArray(colors,3*a);
  }
  geom.attributes.position.needsUpdate=true;geom.attributes.color.needsUpdate=true;
  geom.computeVertexNormals();tex.needsUpdate=true;
  land.visible=count>0;
 };
 function curve(points,closed=false,n=90){
  let c=new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)),closed,'centripetal');
  return c.getSpacedPoints(n).map(p=>[p.x,p.z])
 }
 S.curve=curve;
 S.heart=()=>{let a=[];for(let i=0;i<=140;i++){
   let t=i/140*TAU;a.push([sin(t)**3*107,-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*5.7-14])
  }return a};
 S.sample=(id)=>{
  let ss=[],add=(r,pts,er=false)=>ss.push({r,pts,er}),dot=(x,z,r,er)=>add(r,[[x,z]],er);
  if(id===0){
   add(23,S.heart());add(12,[[-146,5],[-136,21],[-121,29]]);dot(-108,43,6);
   add(10,[[114,56],[132,46],[142,28]]);dot(114,78,4);dot(153,-52,8);
   dot(139,-73,5);dot(-124,-82,6);dot(-82,82,8);dot(7,4,9);
  }else if(id===1){
   add(46,curve([[-75,20],[-54,5],[-15,4],[26,19]]));
   add(31,curve([[-35,41],[9,42],[52,34],[85,9],[103,-16]]));
   add(17,curve([[55,44],[91,27],[106,-23],[127,-47],[149,-44]]));
   add(15,curve([[102,-13],[85,-47],[65,-55]]));dot(-74,5,10,true);
   add(6,curve([[-130,18],[-109,30],[-88,33],[-63,27]]),true);
   add(10,curve([[-19,-45],[-26,-69],[-49,-82],[-65,-75]]));
   add(9,curve([[-16,-48],[-1,-77],[19,-83],[30,-75]]));
   dot(53,-86,5);dot(-84,-62,6);dot(126,51,8);dot(119,70,5);
   add(12,[[-35,67],[-16,89],[3,80]]);
  }else{
   add(15,curve([[-85,-20],[-88,-84],[-38,-55],[0,-60],[38,-55],[88,-84],[85,-20],[99,12],[86,55],[40,77],[0,80],[-41,77],[-87,55],[-99,12]],true));
   add(9,[[-45,-7],[-44,4]]);add(9,[[45,-7],[44,4]]);
   add(7,curve([[-25,27],[-14,34],[0,23],[14,34],[25,27]]));dot(0,15,6);
   for(let m of [-1,1]){add(6,[[80*m,17],[145*m,4]]);add(6,[[78*m,30],[143*m,47]])}
  }
  return ss
 };
})();
