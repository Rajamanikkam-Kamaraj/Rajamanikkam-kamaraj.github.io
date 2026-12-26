import * as THREE from 'three';
import {calm,$,load,mat} from './viewer.js?v=17';
// rows of mini-proteins on one canvas: each tile is a small viewport, so the page needs a single WebGL context
const box=$('.binders'), canvas=box.querySelector('canvas'), spots=[...box.querySelectorAll('.spot')];
const COL=[0xffb648,0x4fc9b0,0xff7a62,0x86a8dc,0xb58cf0,0x8fd16a,0xf07fb4,0x5cc4ee,0xcfe05a,0x6f8dff,0xff5d73,0xdcbf9c];
const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.3; r.autoClear=false; r.setClearColor(0,0); r.setScissorTest(true);
const world=new THREE.Scene(), cam=new THREE.PerspectiveCamera(28,1,.1,60); world.add(new THREE.HemisphereLight(0xdcebff,0x12343a,1.7));
for(const[c,i,x,y,z]of[[0xffffff,2.6,4,6,8],[0x4fd0c0,1.8,-6,-2,-5]]){const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);world.add(l)}
const mouse={x:0,y:0,over:-1}, tiles=[]; let W=0,H=0,on=false,last=0,started=false;
function size(){W=box.clientWidth;H=box.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.75,4096/Math.max(W,H)));r.setSize(W,H,false)}
function frame(t){
  if(!on)return; requestAnimationFrame(frame); const dt=Math.min(.05,(t-last)/1000); last=t;
  r.setViewport(0,0,W,H);r.setScissor(0,0,W,H);r.clear(); const o=box.getBoundingClientRect();
  tiles.forEach(b=>b.g.visible=false);
  tiles.forEach((b,i)=>{const s=spots[i].getBoundingClientRect(), hot=mouse.over===i, k=1-Math.exp(-dt*5);
    if(!calm)b.yaw+=dt*b.speed*(b.boost=b.boost+((hot?4:1)-b.boost)*k);
    b.scale+=((hot?1.14:1)-b.scale)*k; b.glow+=((hot?.5:.12)-b.glow)*k; b.tilt+=((calm?0:mouse.y*.35)-b.tilt)*k;
    b.g.rotation.set(b.tilt,b.yaw,b.lean); b.g.scale.setScalar(b.fit*b.scale); b.g.position.y=calm?0:Math.sin(t*.0009+i)*.09; b.ribbon.emissiveIntensity=b.glow;
    const x=s.left-o.left,y=H-(s.top-o.top)-s.height; r.setViewport(x,y,s.width,s.height);r.setScissor(x,y,s.width,s.height); cam.aspect=s.width/s.height;cam.updateProjectionMatrix();
    b.g.visible=true;r.render(world,cam);b.g.visible=false});
}
async function start(){
  const m=await load('mini'); cam.position.z=9.4;
  spots.forEach((s,i)=>{const id=s.dataset.pdb,c=COL[i],ribbon=mat(c,{emissive:c,emissiveIntensity:.12}),g=new THREE.Group(),R=m['R'+id],S=m['S'+id];
    R.material=ribbon;S.material=mat(c,{transparent:true,opacity:.16,depthWrite:false});g.add(R,S);world.add(g);
    const d=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
    tiles.push({g,ribbon,fit:3.9/Math.max(d.y,d.x*1.05,d.z*1.05),yaw:i*.8,speed:i%2?-.55:.55,lean:(i%3-1)*.18,scale:1,glow:.12,tilt:0,boost:1})});
}
new ResizeObserver(size).observe(box);
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!on)return;mouse.y=e.clientY/innerHeight*2-1;mouse.over=spots.findIndex(s=>s.parentElement.matches(':hover'))},{passive:true});
new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!started){started=true;start()}if(on&&!was)requestAnimationFrame(t=>{last=t;frame(t)})},{rootMargin:'200px'}).observe(box);
