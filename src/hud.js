'use strict';
(()=>{
 const el=document.getElementById('hud'),g=el.getContext('2d'),F=S.F,mini=document.createElement('canvas');
 mini.width=mini.height=421;
 let w,h;
 S.screenSize=()=>{w=innerWidth;h=innerHeight;el.width=S.render.domElement.width;el.height=S.render.domElement.height;g.setTransform(el.width/w,0,0,el.height/h,0,0)};
 const path=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
 const box=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()};
 const text=(s,x,y,size,weight=700,color='#fff9eb',align='left')=>{g.fillStyle=color;g.textAlign=align;g.font=weight+' '+size+'px "Segoe UI", "Microsoft YaHei",sans-serif';g.fillText(s,x,y)};
 S.mapPrint=()=>{
   const ctx=mini.getContext('2d'),raw=ctx.createImageData(421,421),a=raw.data;
   for(let z=-210,i=0;z<=210;z++)for(let x=-210;x<=210;x++,i+=4){
    let y=S.height(x,z);if(y<0)continue;
    a[i]=y<1.8?255:145-y*3.9;a[i+1]=y<1.8?226:221-y*2;a[i+2]=y<1.8?143:133-y*1.8;a[i+3]=255
   }
   ctx.putImageData(raw,0,0);
   ctx.strokeStyle='#fffceac9';ctx.lineWidth=2.1;ctx.setLineDash([7,6]);ctx.beginPath();
   for(let p of F.path.points)ctx.lineTo(p.x+210,p.z+210);ctx.closePath();ctx.stroke();
 };
 S.drawHud=()=>{
   g.clearRect(0,0,w,h);if(!F.active)return;
   let small=w<750||h<510,margin=small?16:clamp(w*.03,21,55),edge=small?16:clamp(h*.04,20,46),
   r=small?50:clamp(w*.064,75,119),cx=margin+r,cy=edge+r;
   const opacity=smooth(1.55,2.56,F.t),t=F.t;
   g.save();g.globalAlpha=opacity;
   let range=max(208,hypot(F.pos.x,F.pos.z)+32);
   g.save();g.translate(cx,cy);path(0,0,r);
   g.shadowColor='#062a5059';g.shadowBlur=13;g.fillStyle='#004a77c9';g.fill();g.shadowBlur=0;g.clip();
   g.lineWidth=1;g.strokeStyle='#ffffff22';
   for(let i=-4;i<=4;i++){let a=r*.25*i;g.beginPath();g.moveTo(a,-r);g.lineTo(a,r);g.moveTo(-r,a);g.lineTo(r,a);g.stroke()}
   const u=r/range;
   g.drawImage(mini,-210*u,-210*u,421*u,421*u);
   F.gates.forEach(a=>{
    path(a.g.position.x*u,a.g.position.z*u,small?2.1:3.1);
    g.fillStyle=a.hit<0?'#ffca33':'#ffffffb3';g.fill();g.lineWidth=1.1;g.strokeStyle=a.hit<0?'#75410b':'#ffffffcc';g.stroke()
   });
   g.save();g.translate(F.pos.x*u,F.pos.z*u);g.rotate(-F.yaw);g.scale(small?.63:.82,small?.63:.82);
   g.beginPath();g.moveTo(0,-14);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();
   g.fillStyle='#fd4824';g.strokeStyle='#fff';g.lineWidth=3.2;g.fill();g.stroke();
   g.restore();path(0,0,r-1.6);g.lineWidth=3;g.strokeStyle='#fffaeebf';g.stroke();text('N',0,-r+15,11,800,'#fffff3','center');g.restore();
   let u1=small?.82:1;g.save();g.translate(cx,cy+r+17);g.scale(u1,u1);
   box(-45,-15,90,30,15,'#043651df');path(-28,0,6.2);g.strokeStyle='#ffce40';g.lineWidth=3;g.stroke();
   text(F.hits+' / '+F.total,8,5,15,800,'#fffaea','center');g.restore();
   g.save();g.translate(margin,h-edge);if(small)g.scale(.78,.78);
   box(0,-56,182,56,18,'#043956ce');text('空速   km/h',16,-35,11,600,'#b6e8ec');text('高度   m',113,-35,11,600,'#b6e8ec');
   text(Math.round(F.speed*3.6),15,-10,23,800);text(Math.round(F.pos.y),112,-10,23,800);box(94,-43,1,30,1,'#ffffff45');g.restore();
   if(F.t-F.hitTime<1.5){
    let k=F.t-F.hitTime,all=F.hits===F.total;
    g.globalAlpha=opacity*(1-smooth(.74,1.4,k));g.shadowColor='#7d4417';g.shadowBlur=8;
    text(all?'✦  全环穿越  ✦':'✦  +1',w/2,h*.24-16*k,all?27:22,900,'#fff1a2','center')
   }
   if(F.boost>.05){
    g.shadowBlur=0;g.strokeStyle='#f5feff';g.globalAlpha=.56*F.boost;
    g.lineWidth=1.4;
    for(let i=0;i<35;i++){
      const s=TAU*i/35,k=1-(i*.379+t*2.21)%1,x=w*.56*cos(s),y=h*.56*sin(s);
      g.beginPath();g.moveTo(w/2+x*(.76+k*.42),h/2+y*(.76+k*.42));g.lineTo(w/2+x*(.89+k*.42),h/2+y*(.89+k*.42));g.stroke()
    }
   }
   if(F.joy){
    g.globalAlpha=.45;const [x,y]=F.joy;path(x,y,58);g.fillStyle='#123654';g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke();
    path(x+52*F.stick[0],y+52*F.stick[1],17);g.fillStyle='#fffff5';g.fill()
   }
   g.restore()
 };
})();
