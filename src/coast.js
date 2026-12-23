// Coralline coast. All flora, buildings and animated landmarks are original mesh primitives.
(() => {
 'use strict';
 const T=THREE, {sin,cos,PI,abs,min,max,hypot,round,floor,sqrt}=Math, tau=2*PI;
 const col=new Map();
 function rgb(c){
   if(!col.has(c)){const v=new T.Color(c);col.set(c,[v.r,v.g,v.b])}
   return col.get(c)
 }
 const darker=(c,v)=>rgb(c).map(q=>q*v);
 const white=0xfff8dc, red=0xec4336, navy=0x214059, wood=0x804430, ochre=0xffad2b;
 // Append faces in model space. Individual rings support hand-painted shade at their bases.
 function model(draw){
   let p=[],c=[];
   function point(v,k){
     p.push(v[0],v[1],v[2]);
     const a=typeof k==='number'?rgb(k):k, m=v[3]??1;
     c.push(a[0]*m,a[1]*m,a[2]*m)
   }
   function face(k,a,b,d,e){
     point(a,k);point(b,k);point(d,k);
     if(e){point(a,k);point(d,k);point(e,k)}
   }
   function box(k,x,y,z,w,h,d,foundation=false){
     w/=2;d/=2;
     const a=[x-w,y,z+d,.83],b=[x+w,y,z+d,.83],e=[x-w,y,z-d,.83],f=[x+w,y,z-d,.83],
     j=[x-w,y+h,z+d],l=[x+w,y+h,z+d],m=[x-w,y+h,z-d],n=[x+w,y+h,z-d];
     face(k,a,b,l,j);face(k,b,f,n,l);face(k,f,e,m,n);face(k,e,a,j,m);face(k,j,l,n,m);
     if(!foundation)face(k,a,e,f,b)
   }
   function ring(x,z,n,profile,angle=0){
     let prev;
     for(const [y,r,k,b=1,dx=0,dz=0] of profile){
       const row=[];
       for(let i=0;i<n;i++){const u=angle+i*tau/n;row.push([x+dx+r*sin(u),y,z+dz+r*cos(u),b])}
       if(prev)for(let i=0;i<n;i++){
         let j=(i+1)%n, tint=Array.isArray(k)?k[i%k.length]:k;
         if(prev.r>0){
           if(r)face(tint,prev.v[i],prev.v[j],row[j],row[i]);
           else face(tint,prev.v[i],prev.v[j],row[i])
         }else face(tint,prev.v[i],row[j],row[i])
       }
       prev={v:row,r}
     }
   }
   // A rectangular detail on a wall. The local Z axis points outwards.
   function card(k,theta,x,y,z,w,h){
     const f=(a,b)=>[a*cos(theta)+z*sin(theta),b,z*cos(theta)-a*sin(theta)];
     face(k,f(x-w/2,y),f(x+w/2,y),f(x+w/2,y+h),f(x-w/2,y+h))
   }
   draw({face,box,ring,card});
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geom.setAttribute('color',new T.Float32BufferAttribute(c,3));
   geom.computeVertexNormals();
   return geom
 }
 function house(type){
   return model(({face,box,card,ring})=>{
     const [plaster,tile,paint,H]=[
       [0xfff4d2,0xf65d2c,0x237484,2.22],[0xffda83,0xce4231,0x408e77,3.87],
       [0xfff6ee,0x248896,0x265371,2.12],[0xffc0a0,0xdb4920,0x336787,2.36],
       [0xfff3e0,0xf68936,0x3a8c88,4.08],[0xffedbf,0xd84531,0x14737a,2.48]
     ][type];
     const A=1.92,B=1.49,R=1;
     const frame=0x573e3e;
     box(0xc99e74,0,-2,0,4,2.09,3.12,true);
     box(plaster,0,.07,0,A*2,H-.07,B*2,true);
     for(const s of [1,-1]){
       let θ=s>0?0:PI;
       const pt=(x,y,z)=>[x*s,y,z*s];
       face(plaster,pt(A,H,-B),pt(A,H,B),pt(A,H+R,0));
       const a=pt(-A-.23,H-.1,B+.27),b=pt(A+.23,H-.1,B+.27),u=pt(A+.23,H+R+.04,0),v=pt(-A-.23,H+R+.04,0);
       const up=q=>[q[0],q[1]+.12,q[2]];
       face(frame,a,b,up(b),up(a));face(tile,up(a),up(b),up(u),up(v));
       face(frame,v,u,b,a);face(frame,b,u,up(u),up(b));face(frame,v,a,up(a),up(v));
       for(let j=1;j<=3;j++){
         const r=(B+.27)*j/4,h=H+R+.17-(R+.14)*j/4;
         face(darker(tile,.82),pt(-A-.23,h,r),pt(A+.23,h,r),pt(A+.23,h+.026,r-.04),pt(-A-.23,h+.026,r-.04))
       }
       // Window boxes, contrasting shutters and shadowed doors.
       card(paint,θ,0,.092,B+.015,.76,1.49);
       card(navy,θ,0,1.12,B+.022,.53,.29);
       box(0xffe4ad,0,-1.38,s*(B+.15),1.02,1.49,.35,true);
       box(0xe7bb89,0,-1.38,s*(B+.45),1.08,1.24,.26,true);
       box(0xd79d77,0,-1.38,s*(B+.69),1.12,.99,.25,true);
       box(0xc29270,0,-1.38,s*(B+.93),1.15,.74,.25,true);
       for(const x of [-1.16,1.16])for(let j=0;j<(H>3?2:1);j++){
         let y=.67+j*1.68;
         card(navy,θ,x,y,B+.014,.49,.74);
         card(white,θ,x,y,B+.02,.04,.74);
         for(const t of [-1,1])card(paint,θ,x+t*.365,y,B+.024,.181,.75);
         card(0xe9c48e,θ,x,y-.09,B+.036,.82,.092)
       }
       if(H>3){
         card(navy,θ,0,2.35,B+.018,.5,.74);
         card(white,θ,0,2.35,B+.021,.045,.74)
       }
       for(const x of [-.68,.68])for(let j=0;j<(H>3?2:1);j++){
         card(paint,θ+PI/2,x,.77+j*1.63,A+.012,.48,.72);
         card(navy,θ+PI/2,x,.82+j*1.63,A+.02,.35,.58)
       }
       card(paint,θ+PI/2,0,H+.16,A+.01,.35,.35)
     }
     box(tile,0,H+R+.11,0,4.41,.135,.24);
     box(plaster,1.18,H+.36,.43,.45,1,.42);
     box(frame,1.18,H+1.33,.43,.57,.16,.57);
     if(type===3||type===0||type===1){
       for(const x of [-1.16,1.16]){
         box(0xbe643e,x,.47,1.61,.79,.17,.25);
         for(let j=-1;j<=1;j++){
           const k=j===0?0xff3d61:0xff8295;
           ring(x+j*.23,1.68,4,[[.57,.13],[.68,.17,k],[.81,0,k]])
         }
       }
     }
     if(type===2||type===3||type===0){
       for(let i=0;i<7;i++){
         let x=-.67+i*.19;
         const k=i%2?white:tile;
         face(k,[x,1.49,2.15],[x+.19,1.49,2.15],[x+.19,1.78,1.5],[x,1.78,1.5]);
         face(k,[x,1.35,2.15],[x+.19,1.35,2.15],[x+.19,1.49,2.15],[x,1.49,2.15])
       }
     }else box(white,0,1.58,1.62,1,.11,.51)
   })
 }
 function beacon(){
   return model(({ring,box,card,face})=>{
     ring(0,0,16,[
       [-3.8,2.76],[-.02,2.66,0x997566],[0,2.8,navy],[.25,2.8,0xe4c1a6],[.28,2,white],
       [.78,1.88,navy],[.79,1.8,navy],[3.35,1.62,white],[5.39,1.47,red],
       [7.53,1.33,white],[9.54,1.2,red],[9.82,1.58,navy],[9.94,1.72,navy],
       [10.17,1.72,white],[10.19,.96,white],[10.75,.96,navy],[10.86,1,ochre],
       [11.93,1,0xffed8e],[12.05,1.17,navy],[12.17,1.18,navy],[12.2,1.28,red],
       [12.55,1.09,red],[12.97,.52,red],[13.12,0,red]
     ]);
     for(let i=0;i<12;i++){
       const a=tau*i/12,x=sin(a),z=cos(a);
       box(navy,1.58*x,10.12,1.58*z,.064,.77,.064);
       box(navy,x,10.76,z,.075,1.29,.075);
       const p=(i,h)=>[1.58*sin(tau*i/12),h,1.58*cos(tau*i/12)];
       for(const h of [10.49,10.84]){
         face(navy,p(i,h),p(i+1,h),p(i+1,h+.046),p(i,h+.046));
         face(navy,p(i+1,h),p(i,h),p(i,h+.046),p(i+1,h+.046))
       }
     }
     for(let i=0;i<4;i++){
       const a=i*PI*.5;
       card(navy,a,0,5.86,1.45,.42,.85);
       card(0x498faa,a,0,5.96,1.46,.28,.61);
       card(navy,a,0,8.19,1.31,.39,.73)
     }
     card(navy,0,0,.66,1.84,.98,1.86);
     card(0x4093a1,0,0,.76,1.86,.72,1.6);
     box(0xedc091,0,.26,2.21,1.39,.35,.67);
     box(0xffdfae,0,.26,2.08,1.31,.55,.46);
     for(const [y,r] of [[13,.112],[13.39,.071]])ring(0,0,6,[[y,r],[y+1.4,r,ochre],[y+1.41,0,ochre]]);
     const a=[0,14.65,0], b=[0,13.85,0], c=[1.84,14.27,-.55];
     face(red,a,b,c);face(red,b,a,c)
   })
 }
 function mill(){
   return model(({ring,card,box})=>{
     ring(0,0,16,[
       [-4,2.75],[.04,2.7,0xc6a27a],[.08,2.81,0xa77859],[.25,2.81,white],[.29,2.23,white],
       [.91,2.14,0x367f8e],[6.65,1.62,white],[6.85,1.78,0xf8cd7d],
       [7.12,1.84,wood],[7.13,2.14,wood],[7.68,1.92,0x397887],
       [9.34,.36,0x30617b],[9.57,0,navy]
     ]);
     for(let i=0;i<6;i++){
       const t=i*PI/3;
       card(navy,t,0,4.35,1.85,.45,.86);
       card(ochre,t,0,4.42,1.86,.345,.64);
       card(navy,t,0,4.42,1.87,.053,.68);
       card(0x226a76,t,0,2.96,1.98,.34,.45)
     }
     box(wood,0,6.28,2,.59,.59,1.74);
     card(wood,0,0,.67,2.18,.89,1.82);
     card(0x30617b,0,0,.68,2.2,.74,1.69);
     box(0xf7d293,0,.27,2.26,1.41,.46,.51)
   })
 }
 function rotor(){
   return model(({face,box})=>{
     box(0x693c32,0,-.46,0,.38,.92,.46);
     box(0x693c32,0,-.19,0,.94,.38,.46);
     box(ochre,0,-.24,.25,.48,.48,.29);
     for(let k=0;k<4;k++){
       let a=k*PI/2;
       let p=(x,y,z)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
       function canvas(t,x0,y0,x1,y1,offset=0){
         let a=p(x0,y0,x0*.33+offset),b=p(x1,y0,x1*.33+offset),c=p(x1,y1,x1*.33+offset),d=p(x0,y1,x0*.33+offset);
         face(t,a,b,c,d);face(t,b,a,d,c)
       }
       canvas(white,-1,1.5,0,4.88);
       canvas(0xe2472e,-1,4.88,0,5.41);
       canvas(white,-1,5.41,0,5.68);
       canvas(0xd4ab77,-1.05,1.5,-1,5.68);
       for(let j=0;j<5;j++)canvas(0xb88348,-1.09,1.51+j,-.01,1.56+j,.025);
       if(k%2)box(wood,k===1?-2.89:2.89,-.089,0,5.78,.178,.178);
       else box(wood,0,k===0?0:-5.78,0,.178,5.78,.178)
     }
   })
 }

 function grove(kind){
   return model(({ring})=>{
     if(kind===0||kind===1){
       ring(0,0,5,[[-1,.19],[1.5,.14,0x805438]]);
       ring(0,0,7,[[.71,0,0,.36],[1.14,1.09,white,.47],[2,1.41,white,.92,.06],[2.95,1.03,white,1.06,.23],[3.34,0,white,1.32,.33]]);
       if(kind===1)ring(-.7,.58,5,[[.65,0,white,.55],[1.4,.95,white,.88],[2,.65,white,1.12],[2.26,0,white,1.32]]);
     }else if(kind===2){
       ring(0,0,4,[[-.8,.17],[1.36,.118,0x634330]]);
       ring(0,0,6,[[.72,0,white,.41],[1.35,.63,white,.58],[2.77,.54,white,.9],[4.6,0,white,1.35,.054,.09]])
     }else if(kind===3){
       ring(0,0,6,[[-.58,.44,white,.4],[.44,.96,white,.75],[1.12,0,white,1.33,.23,.11]])
     }else if(kind===4){
       ring(0,0,5,[[-1.25,.66,white,.34],[.36,.95,white,.78,.08,.29],[.82,0,white,1.1,-.21,.22]])
     }else{
       ring(0,0,5,[[-1,.16],[1.73,.09,wood]]);
       for(let j=0;j<3;j++){
         let r=1.31-j*.22,y=1.04+j*.86;
         ring(0,0,7,[[y-.21,0,white,.26],[y,r,white,.64],[y+1.91,0,white,1.24]])
       }
     }
   })
 }
 function parasol(tint){
   return model(({ring,box})=>{
     ring(0,0,6,[[-.54,.053],[1.71,.048,wood]]);
     const k=[tint,white];
     ring(0,0,12,[[1.55,0,white,.55],[1.41,1.12,k,.71],[1.56,1.13,k],[2.02,.01,k]]);
     box(tint,.41,.029,.63,.72,.06,1.72)
   })
 }
 const shadows=new WeakMap();
 // Bake contact shade onto the terrain at unit grid spacing. No screen pass or extra draw calls.
 function ambient(ground,instances){
   if(!ground||ground.itemSize!==3||ground.count!==421*421)return;
   const pixels=ground.array,previous=shadows.get(ground);
   let mask=previous?.mask||new Float32Array(ground.count);
   mask.fill(0);
   for(const [key,list] of instances){
     const house=key.startsWith('casa'),big=key==='mill'||key==='beacon';
     let radius=house?4.5:big?5.1:key==='tree2'?1.58:key==='tree4'?1.58:key.startsWith('shade')?1.91:2.38;
     const strength=house||big?.63:key==='tree4'?.29:.42;
     for(const {x,z,scale} of list){
       let r=radius*scale, r2=r*r;
       for(let j=max(-210,floor(z-r));j<=min(210,z+r);j++){
         for(let i=max(-210,floor(x-r));i<=min(210,x+r);i++){
           const t=1-((i-x)**2+(j-z)**2)/r2;
           if(t>0){
             let k=(j+210)*421+(i+210);
             mask[k]=max(mask[k],t*t*strength)
           }
         }
       }
     }
   }
   // Undo any previous bake if the terrain has not been recomputed between calls.
   const raw=previous?.raw||new Float32Array(pixels.length);
   if(previous?.version===ground.version)pixels.set(raw);else raw.set(pixels);
   for(let i=0;i<mask.length;i++){
     let m=mask[i];
     if(!m)continue;
     pixels[i*3]*=1-m;
     pixels[i*3+1]*=1-m*.78;
     pixels[i*3+2]*=1-m*.43;
   }
   ground.needsUpdate=true;
   shadows.set(ground,{mask,raw,version:ground.version})
 }
 window.populateIsles=({height,seed,ratio,ground})=>{
   const root=new T.Group(),landmarks=[],rotors=[],instances=new Map(),mat=new T.MeshLambertMaterial({vertexColors:true});
   root.name='Porto Bellavista';
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const pick=a=>a[floor(rand()*a.length)],rnd=(a,b)=>a+(b-a)*rand(),area=ratio*176400;
   const whiteRGB=0xffffff;
   function place(id,x,y,z,yaw,scale,paint=whiteRGB,sy=scale,sz=scale){
     if(!instances.has(id))instances.set(id,[]);
     instances.get(id).push({x,y,z,yaw,scale,sy,sz,paint})
   }
   const cells=new Map(),cell=(x,z)=>floor(x/9)+100*floor(z/9);
   function reserve(x,z,r){
     const i=cell(x,z);if(!cells.has(i))cells.set(i,[]);
     cells.get(i).push({x,z,r})
   }
   function clear(x,z,r){
     let i=cell(x,z);
     for(let t=-1;t<=1;t++)for(let s=-1;s<=1;s++){
       const bucket=cells.get(i+100*t+s);if(bucket)for(const q of bucket){
         if((x-q.x)**2+(z-q.z)**2<(r+q.r)**2)return false
       }
     }
     return true
   }
   function profile(x,z,r){
     let lo=height(x,z),hi=lo;
     for(let j=0;j<8;j++){
       let y=height(x+sin(j*PI/4)*r,z+cos(j*PI/4)*r);
       lo=min(lo,y);hi=max(hi,y)
     }
     return {lo,hi,rise:hi-lo}
   }
   let ridges=[],sand=[],flats=[],meadow=[];
   for(let x0=-206;x0<206;x0+=2.8)for(let z0=-206;z0<206;z0+=2.8){
     let x=x0+rand()*2.8,z=z0+rand()*2.8,y=height(x,z);
     if(y<-.42)continue;
     if(y<1.25){sand.push({x,z,y});continue}
     if(y<1.92)continue;
     let {lo,hi,rise}=profile(x,z,2.31),pt={x,z,y,rise,hi,lo,score:y-1.87*rise+rand()*1.3};
     meadow.push(pt);
     if(rise<2.6&&lo>1.12)ridges.push(pt);
     if(rise<1.82&&lo>1.5)flats.push(pt)
   }
   let towers=min(6,1+round(area/9630));
   ridges.sort((a,b)=>b.score-a.score);
   for(let pass=0;pass<2;pass++){
     for(let q of ridges){
       if(landmarks.length>=towers)break;
       const {x,z,hi}=q;
       if(landmarks.some(p=>hypot(x-p.x,z-p.z)<(pass?55:93)))continue;
       let wind=landmarks.length%3!==0,theta=rnd(-1.2,1.2);
       let s=wind?.9:1, y=hi-.14;
       if(wind){
         const hub=new T.Group(),sail=new T.Mesh(rotor(),mat);
         hub.position.set(x+sin(theta)*2.67*s,y+6.58*s,z+cos(theta)*2.67*s);
         hub.rotation.y=theta;hub.scale.setScalar(s);hub.add(sail);root.add(hub);
         sail.castShadow=sail.receiveShadow=true;
         rotors.push({sail,phase:rand()*PI,speed:rnd(.58,.89)});
       }
       place(wind?'mill':'beacon',x,y,z,theta,s);
       reserve(x,z,wind?5.23:4.15);
       landmarks.push({x,z,y:y+(wind?12.6:14.86)*s,r:wind?6.75:3.43})
     }
   }
   const pine=[0x0c7f6c,0x167d65,0x297853,0x338e67,0x176f57],broad=[0x4bad68,0x4fbb76,0x5ab860,0x318f5e,0x28ad82,0x67c152,0x38a976,0x73c063,0xb1cf51,0x278960];
   function tree(x,z,y,t,s,c){
     place('tree'+t,x,y,z,tau*rand(),s,c,s*rnd(.84,1.14),s*rnd(.78,1.14))
   }

   // A village chooses the contour that holds the longest usable street.
   const towns=[],roads=[],targets=min(18,1+round(area/3230));
   let homes=0,homeLimit=min(135,2+round(area/421));
   if(flats.length)for(let i=0;i<targets*20&&towns.length<targets&&homes<homeLimit;i++){
     let center=pick(flats),{x,z}=center;
     if(!clear(x,z,3)||towns.some(v=>hypot(x-v.x,z-v.z)<34))continue;
     let phi=0,best=-1;
     for(let k=0;k<6;k++){
       const a=k*PI/6;
       let q=rand()*.5;
       for(let u of [-11,-5.5,5.5,11])for(let w of [-3,3]){
         let h=height(x+cos(a)*u+sin(a)*w,z-sin(a)*u+cos(a)*w);
         if(h>1.7)q+=1/(1+.16*abs(h-center.y))
       }
       if(q>best){best=q;phi=a}
     }
     let n=0, left=20,right=-20;
     const bend=rnd(-.018,.018);
     const coord=(u,v)=>{
       let a=phi-Math.atan(2*bend*u);
       return [x+cos(phi)*u+sin(phi)*bend*u*u+sin(a)*v,z-sin(phi)*u+cos(phi)*bend*u*u+cos(a)*v]
     };
     for(let j of [0,-1,1,-2,2]){
       for(let side of [-1,1]){
         if(homes>=homeLimit||n>=8||rand()<.19)continue;
         const u=j*5.86+rnd(-.49,.49),v=side*rnd(3.09,4.13),[a,b]=coord(u,v);
         if(!clear(a,b,2.53))continue;
         const s=rnd(.81,1.03),{lo,hi,rise}=profile(a,b,s*2.31);
         if(lo<1.08||rise>1.75*s)continue;
         const h=.61*hi+.39*lo;
         n++;homes++;left=min(left,u);right=max(right,u);
         reserve(a,b,s*2.54);
         place('casa'+pick([0,1,1,2,3,4,5,5,0]),a,h,b,phi-Math.atan(2*bend*u)+(side>0?PI:0)+rnd(-.093,.093),s)
       }
     }
     if(!n)continue;
     towns.push({x,z});
     if(n>1)roads.push({coord,left:left-2.2,right:right+2.2});
     for(let u=left-2.9;u<right+3;u+=5.86){
       for(let t of [-1,1]){
         let [a,b]=coord(u,t*2.3),h=height(a,b);
         if(h<1.72||!clear(a,b,.46))continue;
         tree(a,b,h,2,rnd(.75,1.24),pick(pine));reserve(a,b,.65)
       }
     }
   }
   if(roads.length){
     // Thin warm paths follow the exact terrain sample, with width scaled on the verge.
     let ribbon=model(({face})=>{
       for(const {coord,left,right} of roads){
         let prev=null;
         for(let u=left;u<=right;u+=.55){
           let row=[];
           for(let j=-2;j<=2;j++){
             let [x,z]=coord(u,j*.46+.1*sin(.43*u)),y=height(x,z);
             if(y<1.1){row=[];break}
             row.push([x,y+.097,z,1-.08*abs(j)])
           }
           if(row.length&&prev)for(let j=0;j<4;j++)face(0xfadd9a,prev[j],prev[j+1],row[j+1],row[j]);
           prev=row.length?row:null;
           if(prev){const [x,y,z]=row[2];reserve(x,z,.85)}
         }
       }
     });
     let patch=new T.Mesh(ribbon,mat);patch.receiveShadow=true;root.add(patch)
   }
   const forestCount=min(1680,round(area/26)),scatter=min(580,round(area/79)),rockCount=min(660,round(sand.length*.29));
   // A sparse stand of pines has darker tall trees in its centre and shorter saplings on its edge.
   let trees=0;
   if(meadow.length)for(let i=0;i<forestCount&&trees<forestCount;i++){
     let {x,z,y}=pick(meadow),radius=rnd(4,10),kind=rand(),qty=round(rnd(4,18)),k=pick(kind<.24?pine:broad);
     for(let j=0;j<qty&&trees<forestCount;j++){
       const theta=rand()*tau,dr=j?sqrt(rand()):0,a=x+sin(theta)*dr*radius,b=z+cos(theta)*dr*radius,h=height(a,b);
       if(h<1.89||profile(a,b,.99).rise>1.95)continue;
       const s=rnd(.63,1.13)*(1.21-.4*dr),t=kind<.24?pick([2,5,5]):kind<.39?2:pick([0,0,1,0,1]);
       if(!clear(a,b,s*(t===2?.54:1)))continue;
       let paint=rand()<.42?k:pick(t===2||t===5?pine:broad);
       if(t<2&&rand()<.057)paint=pick([0xffcd3f,0xffba33,0xf89035,0xff8876]);
       tree(a,b,h,t,s,paint);
       reserve(a,b,s*(t===2?.58:.95));trees++
     }
   }
   for(let i=0;meadow.length&&i<scatter;i++){
     const {x,z,y}=pick(meadow);
     if(!clear(x,z,.41))continue;
     tree(x,z,y,3,rnd(.31,.99),pick(broad))
   }
   let beaches=0,rocks=0;
   if(sand.length)for(let i=0;i<sand.length&&beaches<min(18,1+round(sand.length/114));i++){
     const {x,z,y}=pick(sand);
     if(y<.45||y>.95||!clear(x,z,1.2))continue;
     let {rise,lo}=profile(x,z,1.04);if(rise>.66||lo<.11)continue;
     let yaw=Math.atan2(height(x-1,z)-height(x+1,z),height(x,z-1)-height(x,z+1));
     place(pick(['shade0','shade1']),x,y,z,yaw,rnd(.87,1.02));reserve(x,z,1.7);beaches++
   }
   for(let i=0;sand.length&&i<rockCount&&rocks<rockCount;i++){
     const {x,z,y}=pick(sand);
     let yaw=rand()*tau,
     c=pick([0xc99d78,0xa38373,0xb89b84,0x917778,0xe6ceab,0xcd9967]);
     for(let j=0;j<5&&rocks<rockCount;j++){
       const a=x+cos(yaw)*j*.96+rnd(-.53,.53),b=z+sin(yaw)*j*.96+rnd(-.53,.53),h=height(a,b),s=rnd(.83,1.89)*(1-.16*j);
       if(h>1.74||h<-.55||!clear(a,b,.23*s))continue;
       place('tree4',a,h,b,yaw,s,c,s*rnd(.61,1.46),s*rnd(.56,1.1));rocks++
     }
   }
   if(meadow.length){
     let field=model(({face})=>{
       for(let i=0;i<min(230,round(area/184));i++){
         let {x,z}=pick(meadow),petal=pick([white,0xffdc19,0xfc5434,0xff9327,0xfc965a]);
         for(let j=0;j<9;j++){
           let a=x+rnd(-2.4,2.4),b=z+rnd(-2.4,2.4),h=height(a,b);
           if(h<1.65||!clear(a,b,.07))continue;
           const w=rnd(.095,.26),y=h+w*1.4;
           face(petal,[a-w,y,b],[a,y+w,b+w],[a+w,y,b],[a,y+w*.55,b-w]);
           face(0x3d9f4b,[a-w,y-.06,b],[a+w,y-.06,b],[a,y-.47,b])
         }
       }
     });
     if(field.attributes.position.count){let patch=new T.Mesh(field,mat);patch.receiveShadow=true;root.add(patch)}
   }
   ambient(ground,instances);
   const obj=new T.Object3D(),paint=new T.Color();
   for(const [name,list] of instances){
     const geo=name==='beacon'?beacon():name==='mill'?mill():
       name.startsWith('tree')?grove(+name[4]):
       name.startsWith('shade')?parasol(name==='shade0'?red:0x00afba):house(+name[4]);
     const batch=new T.InstancedMesh(geo,mat,list.length);
     batch.castShadow=batch.receiveShadow=true;batch.name=name;
     list.forEach(({x,y,z,yaw,scale,sy,sz,paint:k},i)=>{
       obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(scale,sy,sz);obj.updateMatrix();
       batch.setMatrixAt(i,obj.matrix);batch.setColorAt(i,paint.setHex(k))
     });
     root.add(batch)
   }
   return {root,landmarks,update(t){for(let {sail,phase,speed} of rotors)sail.rotation.z=phase-t*speed}}
 };
})();
