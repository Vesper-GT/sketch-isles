// Gull 07, a floatplane built from airfoil stations and longitudinal lofts.
(() => {
'use strict';
const T = THREE, V = T.Vector3, TAU = Math.PI * 2;
const scarlet = '#f33019', cream = '#fff3cc', saffron = '#ffb133',
      dark = '#152637', blue = '#31556b', brass = '#df903c', wine = '#9c1716';
const wing = [[8,8,1000,412],[1040,8,1000,412]],
      tail = [8,432,502,275], fin = [524,432,314,275],
      hull = [8,725,1632,290], float = [854,432,1186,275],
      cowl = [1656,725,384,290];
function livery(){
  const c=document.createElement('canvas');
  c.width=2048; c.height=1024;
  const g=c.getContext('2d');
  const seam='rgba(69,8,10,.64)', sun='rgba(255,227,174,.52)';
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
  const patch=(slot,draw)=>{
    g.save();g.translate(slot[0],slot[1]);
    g.beginPath();g.rect(-5,-5,slot[2]+10,slot[3]+10);g.clip();
    draw();g.restore();
  };
  const paint=(d,color)=>{g.fillStyle=color;g.fill(new Path2D(d));};
  const pen=(d,width=2,color=seam)=>{g.lineWidth=width;g.strokeStyle=color;g.stroke(new Path2D(d));};
  function fasteners(x,y,dx,dy,N){
    for(let i=0;i<N;i++){
      dot(x,y+1.8,2.1,sun);dot(x,y,1.9,seam);
      x+=dx;y+=dy;
    }
  }
  function crest(x,y,size){
    g.save();g.translate(x,y);g.scale(size,size);
    dot(0,0,101,wine);dot(0,0,96,cream);dot(0,0,84,'#14445d');
    dot(0,-25,37,saffron);
    paint("M-83 -22 Q-37 -25 0 3 Q42 -25 83 -22 Q27 2 0 55 Q-28 2 -83 -22",cream);
    g.restore();
  }
  rect(0,0,c.width,c.height,scarlet);
  wing.forEach((slot,idx)=>patch(slot,()=>{
    rect(808,-8,93,440,cream);rect(764,-8,25,440,saffron);
    rect(918,-8,10,440,saffron);
    paint("M136 36 L721 36 L731 44 L121 57Z",saffron);
    paint("M132 62 L667 50 L669 55 L132 77Z",cream);
    rect(0,0,1000,14,'#ff7045');
    rect(0,395,1000,27,'#ce2418');
    rect(0,406,1000,9,'#9f2115');
    for(let x of [184,404,725,945]){
      rect(x,0,2.6,410,'rgba(98,18,6,.41)');
      rect(x+3,0,2.1,410,'rgba(255,205,116,.27)');
      fasteners(x-9,9,0,19,21);
    }
    pen('M129 416V322Q129 309 141 309H853Q868 309 868 322V416M404 309V415',6);
    pen('M130 416V323Q130 314 143 314H850Q863 314 863 324V416',3,sun);
    fasteners(142,299,18,0,40);
    for(let x of [185,383,447,712,842]){
      rect(x-8,301,16,22,wine);rect(x-7,307,14,5,dark);
      rect(x-7,314,14,4,saffron);
    }
    if(idx===0) crest(568,189,1.09);
    else {
      // Custom painted registration, slanted forward in flight.
      g.save();g.translate(438,98);g.transform(1,0,-.18,1,32,0);
      const number='M0 32 L29 0 H100 L130 32 V151 L100 181 H29 L0 151Z M44 48V135L51 142H79L86 135V48L79 40H51Z M151 0H276V38L208 181H159L228 42H151Z';
      g.translate(5,6);paint(number,wine);g.translate(-5,-6);paint(number,cream);g.restore();
    }
  }));
  patch(tail,()=>{
    rect(366,-6,58,295,cream);rect(342,-6,12,295,saffron);
    rect(438,-6,10,295,saffron);
    pen("M46 280V186H427V280",5);pen("M50 280V191H423V280",2,sun);
    fasteners(53,177,18,0,21);
    pen("M144 0V186",2);fasteners(134,13,0,17,10);
    rect(0,0,502,8,'#ff7045');
  });
  patch(fin,()=>{
    rect(-8,9,330,36,cream);rect(-8,53,330,11,saffron);
    pen('M239 -6V290',5);pen('M235 -6V290',2,sun);
    fasteners(248,29,0,16,16);
    crest(132,160,.72);
  });
  patch(hull,()=>{
    rect(0,187,1640,120,'#d71b16');
    paint('M-8 142 Q445 192 814 144 T1650 96 V144 Q1190 115 775 186 T-8 181Z',cream);
    paint('M-8 192 C670 307 910 115 1650 151 L1650 161 C1050 117 697 336 -8 207Z',saffron);
    paint('M692 -5 Q848 64 1093 -5Z',cream);
    rect(1092,-6,41,312,saffron);rect(1147,-6,96,312,cream);
    for(let x of [130,416,819,1315]){
      rect(x,-4,3,295,'rgba(89,16,8,.47)');rect(x+4,-6,2,298,sun);
      fasteners(x-9,4,0,15,20);
    }
    crest(931,83,.49);
  });
  patch(float,()=>{
    rect(-8,142,1200,158,'#821f1b');
    rect(-8,175,1200,145,'#263e4a');
    rect(-8,99,1200,41,cream);
    rect(-8,80,1200,11,saffron);
    rect(-8,163,1200,10,'#ac7564');
    rect(123,-8,60,180,cream);rect(201,-8,12,180,saffron);
    for(let x of [319,502,898,1048]){
      rect(x,-3,3,177,seam);fasteners(x-11,8,0,15,10);
    }
  });
  patch(cowl,()=>{
    rect(19,-7,51,316,cream);rect(81,-7,18,316,saffron);
    rect(365,-7,12,316,wine);
    for(let i=0;i<9;i++){
      rect(174,i*32+11,155,11,wine);rect(176,i*32+11,150,7,dark);
      rect(176,i*32+18,150,2,sun);
    }
    fasteners(121,2,0,14,21);
    fasteners(350,2,0,14,21);
  });
  const tex=new T.CanvasTexture(c);
  tex.anisotropy=4;
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

function makePlane(){
  const root=new T.Group(), prop=new T.Group();
  root.name='Gull 07';root.add(prop);prop.position.z=-2.595;
  const atlas=livery(), V3=(x,y,z)=>new V(x,y,z);
  const gloss=new T.MeshPhongMaterial({vertexColors:true,map:atlas,shininess:52,specular:0x55423b});
  const solid=new T.MeshPhongMaterial({vertexColors:true,shininess:48,specular:0x67534a});
  const clear=new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x9eb6cc});
  // A little sky bounce along the lacquer and reflected horizon on the canopy.
  function enamel(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 e=normalize(vViewPosition);
      vec3 r=inverseTransformDirection(reflect(-e,normal),viewMatrix);
      float fres=pow(1.-max(0.,dot(normal,e)),3.);
      float sky=smoothstep(-.38,.45,r.y);
      outgoingLight+=mix(vec3(.075,.011,.006),vec3(.24,.33,.32),sky)*(.064+.58*fres);
      #include <opaque_fragment>
    `);
  }
  solid.onBeforeCompile=gloss.onBeforeCompile=enamel;
  clear.onBeforeCompile=function(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 e=normalize(vViewPosition);
      vec3 r=inverseTransformDirection(reflect(-e,normal),viewMatrix);
      float fres=pow(1.-max(0.,dot(normal,e)),2.);
      float sky=smoothstep(.07,.82,r.y);
      float glint=smoothstep(.87,.9,r.y)*(1.-smoothstep(.96,.98,r.y));
      vec3 refl=mix(vec3(.021,.067,.103),vec3(.16,.63,.77),sky);
      outgoingLight+=refl*(.72+fres)+vec3(.32,.32,.29)*glint;
      #include <opaque_fragment>
    `);
  };
  const piles=new Map(), hinged=[];
  let holder=root;
  // Combine all fixed pieces of like material, including indexed faces.
  function submit(geo,color,material=solid,parent=holder){
    if(!piles.has(parent))piles.set(parent,new Map());
    const byMat=piles.get(parent);
    if(!byMat.has(material))byMat.set(material,{xyz:[],normal:[],rgb:[],uv:[],index:[]});
    const p=byMat.get(material),base=p.xyz.length/3;
    let c=new T.Color(color),attr=geo.attributes;
    for(let i=0;i<attr.position.count;i++){
      p.xyz.push(attr.position.getX(i),attr.position.getY(i),attr.position.getZ(i));
      p.normal.push(attr.normal.getX(i),attr.normal.getY(i),attr.normal.getZ(i));
      const k=attr.color?attr.color.getX(i):1;
      p.rgb.push(c.r*k,c.g*k,c.b*k);
      if(material.map)p.uv.push(attr.uv.getX(i),attr.uv.getY(i));
    }
    if(geo.index){for(let n of geo.index.array)p.index.push(base+n);}
    else for(let n=0;n<attr.position.count;n++)p.index.push(base+n);
    geo.dispose();
  }
  function mergeAll(){
    for(let [parent,byMat] of piles)for(let [material,p] of byMat){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p.xyz,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(p.normal,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(p.rgb,3));
      if(p.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));
      geo.setIndex(p.index);
      const m=new T.Mesh(geo,material);
      m.castShadow=true;m.frustumCulled=false;parent.add(m);
    }
    piles.clear();
  }
  function capsule(x,y,z,rx,ry,rz,color,segments=12,material=solid){
    submit(new T.SphereGeometry(1,segments,Math.max(5,segments/2)).scale(rx,ry,rz).translate(x,y,z),color,material);
  }
  function bar(a,b,r,c,n=8,r2=r){
    const A=V3(...a),B=V3(...b),mid=A.clone().lerp(B,.5);
    const q=new T.Quaternion().setFromUnitVectors(V3(0,1,0),B.clone().sub(A).normalize());
    submit(new T.CylinderGeometry(r2,r,A.distanceTo(B),n).applyQuaternion(q).translate(...mid),c);
  }
  function grid(N,K,fn,slot,color=0xffffff,flip=false,material=slot?gloss:solid){
    const g=new T.BufferGeometry(),xyz=[],uv=[],ao=[],index=[];
    const [x,y,w,h]=slot||[0,0,1,1];
    for(let j=0;j<K;j++)for(let i=0;i<=N;i++){
      const [px,py,pz,u,v,a=1]=fn(i*TAU/N,j);
      xyz.push(px,py,pz);ao.push(a);
      uv.push((x+u*w)/2048,1-(y+v*h)/1024);
      const p=i+j*(N+1),q=p+N+1;
      if(i<N&&j<K-1){
        if(flip)index.push(p,q,p+1,p+1,q,q+1);
        else index.push(p,p+1,q,p+1,q+1,q);
      }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(ao,1));
    g.setIndex(index);g.computeVertexNormals();
    const norm=g.attributes.normal;
    for(let j=0;j<K;j++){
      const a=j*(N+1),b=a+N;
      const n=new V().fromBufferAttribute(norm,a).add(new V().fromBufferAttribute(norm,b)).normalize();
      norm.setXYZ(a,...n);norm.setXYZ(b,...n);
    }
    submit(g,color,material);
  }
  // Station data: z, half-width, half-height, centreline y, ambient occlusion.
  function body(stations,slot,color=0xffffff,x=0,segments=32,material){
    const start=stations[0][0],range=stations.at(-1)[0]-start;
    grid(segments,stations.length,(angle,j)=>{
      const [z,w,h,y=0,k=1]=stations[j],s=Math.sin(angle);
      return [x+Math.cos(angle)*w,y+h*s,z,(z-start)/range,Math.acos(s)/Math.PI,k];
    },slot,color,false,material);
  }
  function band(z,r,w,c,y=0,ratio=1){
    const step=Math.min(.014,w/4);
    body([[z-step,r*.96,r*.96*ratio,y],[z,r,r*ratio,y],[z+w,r,r*ratio,y],[z+w+step,r*.96,r*.96*ratio,y]],null,c);
  }

  body([[-1.69,.615,.626,0,.55],[-1.48,.669,.698,0,.79],[-1.07,.697,.74,.01],[-.55,.693,.755,.01],[.15,.66,.739,.015],[.77,.601,.67,.015],[1.16,.535,.61,.02],[1.67,.429,.485,.044],[2.21,.337,.363,.076],[2.79,.247,.275,.12],[3.45,.18,.205,.149],[3.77,.147,.165,.162],[3.945,.099,.117,.179],[4.01,.053,.075,.19],[4.035,.001,.001,.193]],hull);
  // Radial engine, dark cooling slot, brass seams and a polished spinner.
  body([[-2.408,.49,.49],[-2.4,.587,.587],[-2.37,.648,.648],[-2.286,.717,.717],[-2.17,.748,.748],[-2.07,.757,.757],[-1.63,.759,.759],[-1.60,.743,.743],[-1.59,.645,.645]],cowl);
  bar([0,0,-2.38],[0,0,-2.406],.56,dark,32);
  band(-2.414,.542,.028,brass);band(-1.67,.765,.032,wine);
  band(-1.593,.687,.066,dark);band(-1.505,.694,.044,brass);
  for(let i=0;i<9;i++){
    const a=TAU*i/9,s=Math.sin(a),c=Math.cos(a);
    bar([s*.18,c*.18,-2.416],[s*.427,c*.427,-2.416],.085,blue,6);
    capsule(s*.408,c*.408,-2.426,.044,.044,.034,cream,8);
  }
  bar([0,0,-2.406],[0,0,-2.649],.165,dark,12);
  for(let s of [-1,1])for(let z of [-2.032,-1.746]){
    capsule(s*.13,.741,z,.013,.013,.012,brass,8);
  }
  // One-piece tinted canopy with a gasket, hand-fitted bows and a bright ridge.
  const dome=[[-1.087,.068,.08,.677],[-1.033,.21,.171,.662],[-.875,.343,.349,.643],[-.644,.411,.526,.614],[-.37,.452,.632,.587],[-.03,.463,.671,.55],[.295,.449,.669,.504],[.633,.406,.617,.459],[.882,.348,.54,.414],[1.109,.268,.434,.37],[1.36,.17,.322,.322],[1.62,.059,.237,.248]];
  body(dome,null,'#113248',0,24,clear);
  function bow(i,w,c){
    const [z,rx,ry,y]=dome[i];
    body([-.52,-.38,.38,.52].map((u,j)=>{
      const h=dome[i+Math.sign(u)],f=Math.abs(u*w/(h[0]-z)),t=j===0||j===3?.004:.02;
      return [z+u*w,rx+(h[1]-rx)*f+t,ry+(h[2]-ry)*f+t,y+(h[3]-y)*f];
    }),null,c,0,24);
  }
  bow(3,.065,dark);bow(4,.043,cream);bow(7,.078,wine);bow(8,.063,brass);
  for(let side of [-1,1]){
    for(let j=1;j<dome.length-1;j++){
      const ridge=([z,w,h,y])=>[w*side*.978,y+.255*h,z];
      bar(ridge(dome[j]),ridge(dome[j+1]),.025,dark,6);
      if(j>=3&&j<=8){
        const strut=([z,w,h,y])=>[w*side*.244,y+.978*h,z];
        bar(strut(dome[j]),strut(dome[j+1]),.013,'#19667c',6);
      }
    }
    bar([side*.62,-.313,-1.58],[side*.692,-.39,-1.212],.081,blue,10);
    bar([side*.692,-.39,-1.215],[side*.695,-.399,-1.185],.068,dark,10);
  }
  function airfoil(stations,side,slot,vertical=false){
    const reach=stations.at(-1)[0];
    const main=slot===wing[0]||slot===wing[1];
    const first=main?piles.get(root).get(gloss).xyz.length/3:0;
    grid(24,stations.length,(t,j)=>{
      const [dist,h,z,chord,thick,ao]=stations[j],v=.5-.5*Math.cos(t);
      const height=h+Math.sin(t)*thick*(1.24-.6*v)+(vertical?0:.18*thick*Math.sin(v*Math.PI));
      const depth=z+chord*(v-.5);
      // The aileron folds about a chordwise 75% hinge. Keep the skin continuous.
      if(main&&dist>2.02&&dist<4.34&&v>.751){
        const i=first+25*j+Math.round(t*24/TAU);
        hinged.push({i,side,h,z:z+chord*.25,y0:height-h,z0:depth-z-chord*.25});
      }
      return vertical?[height,dist,depth,v,1-dist/reach,ao]:[side*dist,height,depth,dist/reach,v,ao];
    },slot,0xffffff,side<0||vertical);
  }
  for(const side of [-1,1]){
    airfoil([[.39,-.187,-.111,2.53,.215,.49],[.63,-.181,-.11,2.37,.21,.69],[.88,-.175,-.11,2.24,.192,.96],[1.08,-.17,-.112,2.21,.186],[1.997,-.09,-.072,2.126,.164],[2.039,-.086,-.07,2.122,.162],[2.57,-.04,-.047,2.075,.15],[3.84,.064,.043,1.919,.132],[4.31,.106,.086,1.831,.123],[4.358,.111,.091,1.821,.122],[4.50,.123,.108,1.794,.119],[4.68,.138,.115,1.693,.115],[4.82,.145,.112,1.524,.101],[4.91,.149,.10,1.243,.084],[4.98,.151,.076,.784,.055],[5,.151,.063,.002,.003]],side,wing[side===1?1:0]);
    airfoil([[0,.22,3.2,1.27,.115,.54],[.26,.236,3.23,1.159,.108,.84],[.46,.245,3.253,1.063,.097],[1.432,.29,3.415,.865,.081],[1.66,.302,3.456,.778,.072],[1.83,.311,3.484,.599,.067],[1.904,.315,3.505,.353,.033],[1.93,.315,3.501,.01,.002]],side,tail);
    capsule(side*4.934,.161,-.36,.046,.046,.103,side===1?'#42ffe5':'#ffd196',10);
    capsule(side*3.929,-.015,.458,.034,.074,.173,wine,8);
    // Double-step pontoons and braced fairings.
    const px=1.254*side;
    body([[-2.39,.004,.002,-1.28],[-2.305,.105,.083,-1.29],[-2.146,.197,.173,-1.32],[-1.88,.254,.252,-1.354],[-1.55,.281,.288,-1.378],[-1.05,.299,.315,-1.398],[-.364,.305,.328,-1.403],[.334,.30,.335,-1.404],[.366,.299,.27,-1.35],[.858,.262,.246,-1.332],[1.559,.183,.156,-1.295],[1.982,.127,.112,-1.26],[2.20,.063,.065,-1.221],[2.25,.003,.004,-1.19]],float,0xffffff,px,16);
    for(const z of [-.805,.651]){
      bar([side*.389,-.402,z],[px,-1.093,z+.116],.069,dark,8);
      bar([side*2.545,-.085,z*.848],[px,-1.093,z+.116],.052,blue,8);
      bar([side*2.55,-.067,z*.849],[px,-1.085,z+.116],.033,cream,8);
      capsule(px,-1.081,z+.116,.142,.075,.199,brass,10);
    }
    bar([px,-1.121,-.703],[px,-.331,.727],.014,dark,5);
    bar([px,-1.107,.743],[px,-.336,-.764],.014,dark,5);
    capsule(px,-.32,-.427,.075,.101,.381,wine,10);
  }
  airfoil([[.128,0,2.987,1.914,.105,.46],[.29,0,3.081,1.746,.096,.69],[.521,0,3.19,1.55,.088,.88],[.829,0,3.284,1.346,.082],[1.18,0,3.37,1.141,.071],[1.43,0,3.48,.945,.062],[1.56,0,3.51,.73,.053],[1.632,0,3.53,.51,.042],[1.655,0,3.55,.214,.031],[1.658,0,3.55,.004,.004]],1,fin,true);
  capsule(0,.173,4.012,.05,.05,.052,cream,8);
  // Propeller and its optical shutter arc. Leave the physical blades visible at idle.
  capsule(0,0,-2.725,.279,.279,.326,scarlet,20);band(-2.755,.283,.069,saffron);
  holder=prop;
  for(let i=0;i<2;i++){
    const s=i>0?1:-1;
    bar([0,s*.068,0],[0,s*1.497,0],.04,blue,8,.068);
    capsule(0,s*.891,0,.122,.724,.039,dark,12);
    capsule(0,s*1.485,0,.075,.131,.043,saffron,12);
  }
  mergeAll();
  const blade=prop.children[0];
  blade.castShadow=false;
  blade.material=solid.clone();blade.material.transparent=true;blade.material.depthWrite=false;
  const disk=new T.Mesh(new T.CircleGeometry(1.616,48),new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{power:{value:0}},
    vertexShader:'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float power;
      void main(){float d=length(p),a=atan(p.y,p.x);
      float u=.5+.5*cos(2.*a+.39);
      float rim=smoothstep(.91,.98,d);float ring=smoothstep(.96,.982,d);
      gl_FragColor=vec4(mix(vec3(.11,.17,.22),vec3(1.,.75,.41),rim),
        power*(.039+pow(u,4.)*.15+ring*.22)*smoothstep(.135,.26,d)*(1.-smoothstep(.986,1.,d)));
      #include <colorspace_fragment>
      }`
  }));
  prop.add(disk);
  const surf=root.children.find(m=>m.material===gloss).geometry.attributes;
  for(const j of hinged){j.ny=surf.normal.getY(j.i);j.nz=surf.normal.getZ(j.i);}
  let phase=0, last=-1, previousBank=0, power=0;
  // Near the nose use the integrated shutter arc instead of strobing blades.
  const eye=new V(), hub=new V();
  function viewFade(cam){
    eye.setFromMatrixPosition(cam.matrixWorld);
    hub.setFromMatrixPosition(prop.matrixWorld);
    return T.MathUtils.smoothstep(eye.distanceTo(hub),2.75,6.5);
  }
  blade.onBeforeRender=(renderer,scene,cam)=>{
    const f=viewFade(cam);
    blade.material.opacity=.008+f*(.712-.56*power);
  };
  disk.onBeforeRender=(renderer,scene,cam)=>{
    disk.material.uniforms.power.value=(.22+.78*power)*(.29+.71*viewFade(cam));
  };
  function update(t,speed=1,bank=0){
    power=Math.max(0,Math.min(1,speed));
    const dt=t-last;
    phase=last<0||dt<0||dt>.4 ? t*(7+29*power) : phase+dt*(7+29*power);
    last=t;prop.rotation.z=phase%TAU;
    if(Math.abs(bank-previousBank)>.001){
      previousBank=bank;
      const a=Math.max(-.31,Math.min(.31,bank*.42)),c=Math.cos(a),s=Math.sin(a);
      for(const j of hinged){
        const b=s*j.side;
        surf.position.setY(j.i,j.h+c*j.y0-b*j.z0);surf.position.setZ(j.i,j.z+b*j.y0+c*j.z0);
        surf.normal.setY(j.i,c*j.ny-b*j.nz);surf.normal.setZ(j.i,b*j.ny+c*j.nz);
      }
      surf.normal.needsUpdate=surf.position.needsUpdate=true;
    }

  }
  return {root,update};
}
window.makePlane=makePlane;
})();
