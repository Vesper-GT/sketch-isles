'use strict';
(()=>{
const canvas=document.getElementById('sky'), scene=S.scene=new T.Scene(), camera=S.cam=new T.PerspectiveCamera(44,1,.28,3400);
const R=S.render=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.setClearColor(0xb1edfb);R.outputColorSpace=T.SRGBColorSpace;
const fog=scene.fog=new T.FogExp2(0xb8ebfa,.0034);
const sun=new T.DirectionalLight(0xfff1d9,2.32);
sun.position.set(-275,500,225);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-280,right:280,bottom:-280,top:280,near:80,far:1100});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(3072,3072);sun.shadow.normalBias=.095;sun.shadow.bias=-.0001;
scene.add(sun,new T.HemisphereLight(0xe7f6ff,0xffdfc3,1.68),S.land);
const rnd=rng(49287);
const noiseTex=new T.DataTexture(Uint8Array.from({length:65536},()=>floor(rnd()*256)),256,256,T.RedFormat);
noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping;noiseTex.generateMipmaps=true;
noiseTex.minFilter=T.LinearMipMapLinearFilter;noiseTex.magFilter=T.LinearFilter;noiseTex.needsUpdate=true;
const noise=`
uniform sampler2D uNoise;
uniform float uTime;
uniform float uMap;
uniform float uNight;
float n(vec2 p){
 vec2 f=fract(p);
 return texture2D(uNoise,(floor(p)+f*f*(3.-2.*f)+.5)/256.).r;
}
float fb(vec2 p){
 return n(p)*.52+n(2.06*p+31.13)*.28+n(4.11*p)*.14+n(8.34*p)*.06;
}
`;
S.nightUniform={value:0};
const uniforms={uNight:S.nightUniform,uNoise:{value:noiseTex},uTime:{value:0},uMap:{value:1}};
const sky=new T.Mesh(new T.SphereGeometry(2190,32,18),new T.ShaderMaterial({
 uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:noise+`
 varying vec3 ray;
 void main(){
  vec3 d=normalize(ray);
  float y=max(.0,d.y);
  vec3 col=mix(vec3(.845,.961,1.),vec3(.22,.72,.96),smoothstep(0.,.34,y));
  col=mix(col,vec3(.026,.32,.79),smoothstep(.24,1.,y));
  vec3 l=normalize(vec3(-.55,.56,.45));float sun=clamp(dot(d,l),0.,1.);
  vec2 uv=d.xz/(y+.065)*1.9+vec2(uTime*.017,0.);
  float cloud=fb(uv+fb(uv*1.67+47.15)*.83);
  float mask=smoothstep(.47,.605,cloud)*smoothstep(.015,.16,y);
  vec3 fluff=mix(vec3(.74,.872,.979),vec3(1.,1.,.993),smoothstep(.47,.7,cloud+.08*(cloud-fb(uv+.14))));
  col=mix(col,fluff,mask*.92);
  col+=vec3(.42,.25,.12)*pow(sun,7.)+vec3(.5,.6,.52)*pow(sun,95.)+.52*smoothstep(.9975,.998,sun);
  if(uNight>0.0){
    vec3 dusk=mix(vec3(.484,.292,.616),vec3(.045,.088,.297),smoothstep(0.,.49,y));
    dusk=mix(dusk,vec3(.023,.038,.148),smoothstep(.37,.98,y));
    float a=atan(d.z,d.x);
    float yy=y-.128-.09*sin(4.*a+uTime*.12)-.065*sin(7.*a+sin(uTime*.2));
    float aurora=smoothstep(.0,.13,yy)*(1.-smoothstep(.14,.37,yy))*(.06+.49*n(d.xz*17.+uTime*.21)+.15*n(89.*d.xz));
    dusk+=mix(vec3(0.,.91,.81),vec3(.6,.07,.94),smoothstep(.05,.28,yy))*aurora;
    vec2 star=vec2((a/6.2831853+.5)*448.,d.y*78.);float seed=n(mod(floor(star),vec2(448.,256.)));
    float ds=length(fract(star)-.5);
    dusk+=smoothstep(.91,.999,seed)*(.7+.3*sin(seed*1500.+uTime*2.))*(1.-smoothstep(.0,.215,ds))*smoothstep(.02,.19,y);
    float md=length(d-normalize(vec3(-.55,.254,.45)));
    dusk+=vec3(.7,.79,.9)*(.19*exp(-md*5.)+.39*exp(-md*18.)+1.1*(1.-smoothstep(.061,.064,md)));
    col=mix(col,dusk,uNight);
  }
  gl_FragColor=vec4(col,1.);
 }`
}));sky.renderOrder=-5;scene.add(sky);
const seaU=T.UniformsUtils.merge([T.UniformsLib.lights]);
Object.assign(seaU,uniforms,{uCoast:{value:S.shore}});
const sea=new T.Mesh(new T.PlaneGeometry(4100,4100).rotateX(-PI/2),new T.ShaderMaterial({
 lights:true,uniforms:seaU,
 vertexShader:`
 #include <common>
 #include <shadowmap_pars_vertex>
 varying vec3 vPos;
 void main(){
  vec3 transformed=position;
  vec3 transformedNormal=normalMatrix*normal;
  vec4 w=modelMatrix*vec4(position,1.);
  vPos=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
 }
 `,
 fragmentShader:noise+`
 #include <common>
 #include <packing>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 uniform sampler2D uCoast;
 varying vec3 vPos;
 void main(){
  vec2 p=vPos.xz;
  float t=uTime;
  vec3 eye=cameraPosition-vPos;float range=length(eye);eye/=range;
  float v=(112.-texture2D(uCoast,p/421.+.5).r*255.)/9.3;
  float m=fb(p*.017+vec2(t*.025,0.));
  vec2 pp=p*vec2(.31,.61);
  float a=n(pp+vec2(-t*.16,t*.47)), b=n(pp*1.76+vec2(t*.28,-t*.56)+a*.66);
  float w=a*.55+b*.45;
  float depth=clamp(v*.079+(.5-m)*.16,0.,1.);
  vec3 c=mix(vec3(.33,.927,.825),vec3(.012,.74,.778),smoothstep(0.,.62,depth));
  c=mix(c,vec3(.0,.46,.74),smoothstep(.38,1.35,depth+(1.-m)*.43));
  c=mix(c,vec3(.024,.342,.657),smoothstep(.90,1.6,depth+(.6-m)*.91));
  c+=vec3(.028,.05,.054)*(smoothstep(.47,.55,m)-.44)+vec3(.054,.081,.098)*(w-.46);
  float streak=n(p*vec2(.103,.81)+vec2(0.,t*.36)+m*.99);
  float sparkle=smoothstep(.81,.963,streak*.61+.39*b);
  float face=clamp(dot(normalize(vec3(-.55,1.,.45)),reflect(-eye,normalize(vec3((w-.52)*.56,1.,(a-b)*.42)))),0.,1.);
  float gleam=pow(face,21.);
  c+=vec3(1.,.984,.86)*(sparkle*(.77+1.1*gleam)+smoothstep(.94,.98,face)*.115);
  c+=vec3(.84,.97,1.)*(smoothstep(.72,.92,w)*.235+smoothstep(.85,.959,streak)*.069);
  c+=.086*(1.-smoothstep(.12,.68,depth))*smoothstep(.84,.99,sin((a+b)*8.+v));
  float f=v+.31*(w-.5)+.09*sin(1.72*t+p.y*.31);
  float foam=1.-smoothstep(.28,.63,f);
  float surf=abs(sin(3.72*f+1.48*t+m*1.4));
  foam+=.65*(1.-smoothstep(.1,.36,surf))*(1.-smoothstep(.35,2.51,f))*(.6+.45*a);
  c=mix(c,vec3(.92,1.,.973),clamp(foam,0.,1.));
  c*=mix(vec3(.5,.72,.84),vec3(1.),getShadowMask());
  float fresnel=pow(1.-max(.0,eye.y),3.);
  c=mix(c,vec3(.45,.818,.94)+gleam*.22,fresnel*.7);
  c=mix(c,vec3(.845,.961,1.),smoothstep(60.,680.,range)*(1.-uMap));
  c*=1.-uMap*.135*smoothstep(127.,300.,length(p));
  if(uNight>0.){
    vec3 nc=mix(vec3(.03,.43,.65),vec3(.022,.061,.212),smoothstep(.0,1.,depth+(m-.5)*.36));
    nc+=vec3(.0,.7,.84)*(foam*.77+smoothstep(.73,.92,w)*.67+sparkle*.7);
    nc+=vec3(.255,.424,.65)*gleam*streak*.8+vec3(.148,.11,.294)*fresnel;
    nc=mix(nc,vec3(.484,.292,.616),smoothstep(90.,705.,range)*(1.-uMap));
    c=mix(c,nc,uNight);
  }
  gl_FragColor=vec4(c,1.);
 }`
}));sea.receiveShadow=true;scene.add(sea);
function material(color){return new T.MeshLambertMaterial({color,flatShading:true,side:T.DoubleSide})}
function add(g,geo,mat,x,y,z){let mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh}
function tri(...xyz){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals();return g}
const boats=[],white=material(0xfffff0),rail=material(0x603d38);
for(let i=0;i<10;i++){
 let g=new T.Group();scene.add(g);boats.push(g);
 let paint=material([0xff5530,0xffc934,0xff5b42,0x3177bd,0xffa627][i%5]);
 add(g,new T.CylinderGeometry(1.15,.73,.84,8),paint,0,.32,0).scale.z=2.63;
 add(g,new T.CylinderGeometry(1.21,1.1,.18,8),white,0,.72,0).scale.z=2.64;
 add(g,new T.BoxGeometry(.102,6,.102),rail,0,3.57,-.21);
 add(g,tri(.04,1.48,-.26,.04,6.5,-.26,.38,1.48,-2.8),white,0,0,0);
 add(g,tri(.04,1.37,-.08,.37,5.13,.49,.6,1.37,2.76),white,0,0,0);
 add(g,tri(.04,1.37,-.08,.04,6.5,-.08,.37,5.13,.49),white,0,0,0);
 add(g,tri(.0,6.8,-.2,0,6.2,-.2,.0,6.53,1.15),paint,0,0,0);
 add(g,tri(.11,1.58,-.27,.11,1.99,-.27,.39,1.58,-2.59),paint,0,0,0);
 for(const v of [-1,1])add(g,tri(.72*v,0,-1.8,1.73*v,0,4.7,1.1*v,0,1.3),new T.MeshBasicMaterial({color:0xcafffc,transparent:true,opacity:.64,side:2}),0,.12,0);
 g.scale.setScalar(.72+.6*rnd())
}
function placeBoats(){
 let rand=rng(S.hash+1997),set=[];
 for(let b of boats){
  b.visible=false;
  for(let i=0;i<380;i++){
   let x=rand()*392-196,z=rand()*288-144,h=S.height(x,z);
   if(h> -5||h< -11.5||set.some(v=>hypot(v[0]-x,v[1]-z)<51))continue;
   b.visible=true;b.position.set(x,0,z);b.rotation.y=rand()*6;set.push([x,z]);break
  }
 }
}
const birds=[],birdMat=material(0xfffdf3);
const wing=tri(0,0,0,.78,.34,-.16,1.65,.11,.41,0,0,.28,0,0,0,1.65,.11,.41);
for(let i=0;i<27;i++){
 const g=new T.Group();
 for(let k of [-1,1]){let m=add(g,wing,birdMat,0,0,0);m.scale.x=k}
 g.scale.setScalar(.7+rnd()*.65);birds.push(g);scene.add(g);
}
const clouds=new T.Group();scene.add(clouds);
const cotton=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.ShaderMaterial({
 vertexShader:`varying vec3 v;varying float f;void main(){v=position;vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
 f=wp.y;gl_Position=projectionMatrix*viewMatrix*wp;}`,
 uniforms:{uNight:S.nightUniform},fragmentShader:`uniform float uNight;varying vec3 v;varying float f;void main(){float t=smoothstep(43.,125.,f+v.y*40.-v.x*20.);gl_FragColor=vec4(mix(mix(vec3(.775,.903,.976),vec3(1.,.995,.967),t),mix(vec3(.196,.18,.45),vec3(.455,.394,.675),t),uNight),1.);}`
}),360);
let obj=new T.Object3D();
for(let i=0;i<36;i++){
 const angle=i*TAU/36,d=420+rnd()*300,y=36+rnd()*56,s=13+rnd()*40;
 for(let j=0;j<10;j++){
  const l=(j-5)/5,k=(1-abs(l)*.8)*s;
  obj.position.set(cos(angle)*d+sin(angle)*s*2.17*l,y+k*.34,-sin(angle)*d+cos(angle)*s*2.17*l);
  obj.scale.set(k*1.42,k*(.62+rnd()*.77),k*1.12);obj.updateMatrix();cotton.setMatrixAt(i*10+j,obj.matrix)
 }
}
clouds.add(cotton);
S.dispose=root=>{
 let geo=new Set(),mat=new Set();
 root.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)[].concat(o.material).forEach(m=>mat.add(m));if(o.isInstancedMesh)o.dispose()});
 geo.forEach(g=>g.dispose());mat.forEach(m=>m.dispose());root.removeFromParent()
};
S.populate=()=>{
 if(S.coast){S.dispose(S.coast.root);S.coast=null}
 if(S.ratio&&window.populateIsles){
  S.coast=window.populateIsles({height:S.height,seed:S.hash,ratio:S.ratio,ground:S.land.geometry.attributes.color});
  scene.add(S.coast.root)
 }
 placeBoats();S.lights();
};
S.updateWorld=(t,map)=>{
 uniforms.uTime.value=t;uniforms.uMap.value=map;
 fog.density=.00335*(1-map);sky.position.copy(camera.position);
 clouds.visible=map<.98;clouds.rotation.y=t*.00087;
 if(S.coast)S.coast.update(t);
 boats.forEach((g,i)=>{g.rotation.z=.06*sin(1.84*t+i);g.position.y=.04*sin(2*t+i)});
 birds.forEach((b,i)=>{
  let a=i%9,n=floor(i/9),v=t*.14+2.1*n-.058*a,r=71+26*n+(a%2?1:-1)*a*1.65;
  b.position.set(cos(v)*r,30+5*n+sin(1.6*i+t*.65)*1.5,sin(v)*r);
  b.rotation.y=PI-v;
  b.children.forEach((m,k)=>m.rotation.z=(k?1:-1)*(.09+.48*sin(t*4+i)*max(.15,sin(.53*t+n*3))))
 });
};
S.resize=(w=innerWidth,h=innerHeight,px=Math.min(1.7,devicePixelRatio,Math.sqrt(3550000/(w*h))))=>{
 R.setPixelRatio(px);R.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
};
S.resize()
})();
