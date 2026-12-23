'use strict';
(()=>{
 const {scene}=S;
 const halo=document.createElement('canvas');halo.width=halo.height=128;
 const pen=halo.getContext('2d'),rad=pen.createRadialGradient(64,64,0,64,64,64);
 for(let [p,a] of [[0,1],[.07,.99],[.16,.55],[.42,.17],[.7,.065],[1,0]])rad.addColorStop(p,'rgba(255,255,255,'+a+')');
 pen.fillStyle=rad;pen.fillRect(0,0,128,128);
 const sprite=new T.CanvasTexture(halo);
 const group=new T.Group();scene.add(group);
 let rot=[],bulbs=[],last=-1;
 S.night=0;S.nightGoal=false;
 const sun=scene.children.find(a=>a.isDirectionalLight),amb=scene.children.find(a=>a.isHemisphereLight);
 const mixColor=(target,from,to)=>{const a=new T.Color(from),b=new T.Color(to);return v=>target.copy(a).lerp(b,v)};
 const change=[mixColor(amb.color,0xe7f6ff,0x81a0ec),mixColor(amb.groundColor,0xffdfc3,0x523b86),mixColor(sun.color,0xfff1d9,0x9bacff),mixColor(scene.fog.color,0xb8ebfa,0x37348d)];
 function glow(g,p,color,size){
  let mat=new T.SpriteMaterial({color,map:sprite,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  let dot=new T.Sprite(mat);dot.position.copy(p);dot.scale.set(size,size,1);dot.renderOrder=4;g.add(dot);bulbs.push(mat)
 }
 S.lights=()=>{
   for(let ob of [...group.children])S.dispose(ob);rot=[];bulbs=[];last=-1;
   if(!S.coast)return;
   const coords=[],m=new T.Matrix4();
   S.coast.root.traverse(ob=>{
    if(!ob.isInstancedMesh)return;
    if(ob.name==='beacon'||ob.name==='mill'||ob.name.startsWith('casa')){
     for(let i=0;i<ob.count;i++){
      ob.getMatrixAt(i,m);
      if(ob.name==='beacon'){
       const p=new V(0,11.31,0).applyMatrix4(m);
       const rig=new T.Group();rig.position.copy(p);group.add(rig);rot.push(rig);
       glow(rig,new V(),0xffe68f,18);
       let geo=new T.CylinderGeometry(.49,11,94,26,1,true).rotateZ(PI/2).translate(47,0,0);
       let mat=new T.ShaderMaterial({uniforms:{uNight:S.nightUniform},
        vertexShader:'varying float d;void main(){d=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'uniform float uNight;varying float d;void main(){gl_FragColor=vec4(1.,.79,.42,.29*d*d*uNight);}',
        transparent:true,depthWrite:false,blending:T.AdditiveBlending});
       rig.add(new T.Mesh(geo,mat))
      }else if(ob.name.startsWith('casa')){
       for(let z of [-1.68,1.68]){const p=new V(0,1.56,z).applyMatrix4(m);coords.push(...p.toArray())}
      }
     }
    }
    ob.material.onBeforeCompile=shader=>{
     shader.uniforms.uNight=S.nightUniform;
     shader.fragmentShader='uniform float uNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       #ifdef USE_COLOR
        if (distance(vColor.rgb,vec3(.01521,.05126,.09990))<.003 || distance(vColor.rgb,vec3(1.,.847,.27))<.028)
           outgoingLight+=uNight*vec3(2.,1.01,.19);
       #endif
       #include <opaque_fragment>`)
    };
   });
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   const mat=new T.PointsMaterial({map:sprite,size:6.48,color:0xffad41,depthWrite:false,blending:T.AdditiveBlending,transparent:true});
   group.add(new T.Points(geo,mat));bulbs.push(mat);
 };
 const nav=new T.Group();S.plane.root.add(nav);
 const navs=[];
 for(let k of [-1,1]){
   const mat=new T.SpriteMaterial({color:k===1?0x53ffb5:0xff4621,map:sprite,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   const dot=new T.Sprite(mat);dot.position.set(4.92*k,.24,.06);dot.scale.set(1.6,1.6,1);nav.add(dot);navs.push(mat)
 }
 S.dusk=(dt,t)=>{
  let s=S.night=clamp(S.night+dt*(S.nightGoal?1:-1)*.72);
  const a=s*s*(3-2*s);
  if(a!==last){
   S.nightUniform.value=a;change.forEach(f=>f(a));sun.intensity=lerp(2.32,1.05,a);amb.intensity=lerp(1.68,.66,a);
   group.visible=nav.visible=a>.001;bulbs.forEach(b=>b.opacity=a);last=a
  }
  if(a){
   rot.forEach((ob,i)=>ob.rotation.y=t*.83+i*2.44);
   navs.forEach(m=>m.opacity=a*(.65+.35*cos(5*t)))
  }
 }
})();
