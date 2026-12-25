// night panel beside Methods: firefly luciferase and fireflies.
// To remove it: delete <figure class="night"> and this script's line in index.html.
import * as THREE from 'three';
import {calm,$,load,mat,viewer} from './viewer.js?v=2';
const box=$('.night'), sky=$('#fireflies'), g=sky.getContext('2d'), rnd=i=>{const x=Math.sin(i*73.3+9.1)*43758.5;return x-Math.floor(x)}; let w,h,shine=.5,mouse=null;
const lamp=new THREE.PointLight(0xd8ff5a,8,7,1.5);
viewer($('#v-luc'),18.5,async v=>{const m=await load('luc');m.body.material=mat(0x9cc84a,{emissive:0x86b81e,emissiveIntensity:.2});m.lig.material=new THREE.MeshStandardMaterial({color:0xf4ff9a,emissive:0xe8ff4a,emissiveIntensity:1.6});
  m.lig.geometry.computeBoundingSphere();lamp.position.copy(m.lig.geometry.boundingSphere.center);v.m=m;v.g.add(m.body,m.lig,lamp)},
  (v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.35;if(!v.m)return;v.m.body.material.emissiveIntensity=.12+.4*shine;v.m.lig.material.emissiveIntensity=1+2*shine;lamp.intensity=6+34*shine});

// each fly: position, velocity, own blinking rhythm
const flies=Array.from({length:10},(_,i)=>({x:rnd(i),y:rnd(i+20)*.8,vx:0,vy:0,f:.5+rnd(i+40)*.5,s:.75+rnd(i+60)*.6}));
const flash=(i,t)=>calm?.8:Math.max(0,Math.sin(t*flies[i].f*2+i*1.9))**1.6;
function fly(p,i,t,dt){
  const X=p.x*w,Y=p.y*h,a=calm?0:Math.sin(t*.35+i*2.4)*3+i; let ax=Math.cos(a)*26,ay=Math.sin(a*1.3)*22;
  if(mouse){const dx=mouse[0]-X,dy=mouse[1]-Y,d=Math.hypot(dx,dy)||1,k=d>46?95:-120;ax+=dx/d*k;ay+=dy/d*k}
  ax+=(X<24)*90-(X>w-24)*90;ay+=(Y<24)*90-(Y>h*.86)*90;
  p.vx=(p.vx+ax*dt)*(1-dt*.9);p.vy=(p.vy+ay*dt)*(1-dt*.9);p.x+=p.vx*dt/w;p.y+=p.vy*dt/h;
  const L=flash(i,t),s=8.5*p.s,dir=p.vx<0?-1:1;
  g.save();g.translate(p.x*w,p.y*h);g.scale(dir,1);g.rotate(Math.max(-.5,Math.min(.5,p.vy/90))-.25);
  const q=g.createRadialGradient(-s*.9,0,0,-s*.9,0,s*7);q.addColorStop(0,`rgba(226,255,96,${.95*L})`);q.addColorStop(.12,`rgba(214,250,80,${.6*L})`);q.addColorStop(.35,`rgba(180,235,50,${.2*L})`);q.addColorStop(1,'rgba(170,230,40,0)');g.fillStyle=q;g.beginPath();g.arc(-s*.9,0,s*7,0,7);g.fill();
  g.fillStyle='rgba(205,225,200,.13)';for(const k of[-1,1]){g.save();g.rotate(-1.1+k*(.25+(calm?0:.3*Math.sin(t*46+i))));g.beginPath();g.ellipse(s*.9,0,s*1.15,s*.36,0,0,7);g.fill();g.restore()}
  g.fillStyle='#2b2118';g.beginPath();g.ellipse(0,0,s*1.05,s*.42,0,0,7);g.fill();
  g.fillStyle=`rgb(${120+126*L},${120+135*L},${40+80*L})`;g.beginPath();g.ellipse(-s*.95,0,s*.72,s*.42,0,0,7);g.fill();
  g.fillStyle='#d98a4a';g.beginPath();g.ellipse(s*.85,0,s*.34,s*.36,0,0,7);g.fill();g.fillStyle='#1a130d';g.beginPath();g.arc(s*1.15,0,s*.2,0,7);g.fill();
  g.strokeStyle='#6b5a45';g.lineWidth=1;g.beginPath();g.moveTo(s*1.2,-s*.1);g.lineTo(s*1.8,-s*.55);g.moveTo(s*1.2,0);g.lineTo(s*1.9,-s*.2);g.stroke();g.restore();return L;
}
function draw(t,dt){
  g.clearRect(0,0,w,h);
  for(let i=0;i<46;i++){const x=(i+.5)/46*w,n=h*(.05+.09*rnd(i+200)),b=calm?0:Math.sin(t*.9+i*.5)*4;g.strokeStyle=i%3?'#16382b':'#1f4a35';g.lineWidth=2+rnd(i+90)*2;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x,h-n*.6,x+b+(rnd(i+9)-.5)*16,h-n);g.stroke()}
  let sum=0;flies.forEach((p,i)=>sum+=fly(p,i,t,dt));shine+=(Math.min(1,sum/4)-shine)*.08;
}
let on=false,last=0; const loop=t=>{if(!on)return;draw(t/1000,Math.min(.05,(t-last)/1000));last=t;if(!calm)requestAnimationFrame(loop)};
new ResizeObserver(()=>{const d=Math.min(devicePixelRatio,2);w=sky.clientWidth;h=sky.clientHeight;sky.width=w*d;sky.height=h*d;g.setTransform(d,0,0,d,0,0);draw(1,0)}).observe(sky);
box.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const b=sky.getBoundingClientRect();mouse=[e.clientX-b.left,e.clientY-b.top]}},{passive:true}); box.addEventListener('pointerleave',()=>mouse=null);
new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)requestAnimationFrame(t=>{last=t;loop(t)})}).observe(sky);
