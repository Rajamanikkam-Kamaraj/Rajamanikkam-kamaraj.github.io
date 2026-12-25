import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const canvas=document.getElementById('receptor'), stage=canvas.parentElement, act=stage.closest('.act'), steps=[...act.querySelectorAll('.step')];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, V=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); // throws without WebGL: the poster image stays
renderer.localClippingEnabled=true; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.25;
const world=new THREE.Scene(), cam=new THREE.PerspectiveCamera(32,1,.1,100), mol=new THREE.Group(); world.add(mol);
world.add(new THREE.HemisphereLight(0xcfe4ff,0x0b2a30,1.5));
const key=new THREE.DirectionalLight(0xffffff,2.6); key.position.set(4,6,8); world.add(key);
const rim=new THREE.DirectionalLight(0x4fd0c0,2.2); rim.position.set(-6,-2,-5); world.add(rim);

const LIG=V(-.02,-.14,.7), plane=new THREE.Plane(), clip=[plane];
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.5,transparent:true,...o});
const M={surf:mat(0x7199dc,{vertexColors:true,clippingPlanes:clip}), ribbon:mat(0x86a8dc,{vertexColors:true}), h12:mat(0xff7a62,{emissive:0xff5a3c,emissiveIntensity:.35}),
  rxr:mat(0xaab5bf,{vertexColors:true}), lig:mat(0xffa52e,{emissive:0xff8a10,emissiveIntensity:.6,roughness:.4}), res:mat(0xe9f1ef,{depthTest:false})};
const inside=new THREE.MeshBasicMaterial({color:0x173f50,toneMapped:false,side:THREE.BackSide,transparent:true,clippingPlanes:clip}); // back faces read as a solid cut

// soft round sprite, used for the ligand's halo and the drifting molecules
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0xff9a2a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.45})); halo.position.copy(LIG); halo.scale.setScalar(2.6); mol.add(halo);
const lamp=new THREE.PointLight(0xffa437,6,3.2,1.6); lamp.position.copy(LIG); mol.add(lamp);
const drift=Array.from({length:46},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:[0xffb648,0x7fd8b8,0x86a8dc][i%3],blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.14+.3*Math.random()}));
  s.userData=[(Math.random()-.5)*17,(Math.random()-.5)*11,-6+Math.random()*9,Math.random()*6.3]; s.scale.setScalar(.1+Math.random()**3*.75); world.add(s); return s});

// one view per step, chosen by data-view in the page. cut: how far in front of the ligand the receptor is sliced (large = whole)
const views=[
  {yaw:-.35,pitch:.12,dist:15.5,cut:.42,surf:1,ribbon:0,rxr:0,res:0,x:0,y:0,spin:1},
  {yaw:.75,pitch:.2,dist:17.5,cut:5,surf:1,ribbon:0,rxr:0,res:0,x:0,y:0,spin:1},
  {yaw:.1,pitch:.1,dist:9.6,cut:.5,surf:1,ribbon:0,rxr:0,res:1,x:0,y:0,spin:0},
  {yaw:.25,pitch:.05,dist:17,cut:5,surf:.1,ribbon:1,rxr:1,res:0,x:1.2,y:.7,spin:0}];
const viewOf=i=>+steps[i].dataset.view, now={...views[viewOf(0)]}; let spin=0, drag={yaw:0,pitch:0}, held=null;
const tags=[['W299',V(.56,-.43,.02),2],['Q285',V(-.21,-.21,.13),2],['F288',V(.28,.11,.16),2],['Ligand',V(.35,-.5,1),2],['α12',V(-.78,.57,1.52),3],['PXR',V(1.4,1.2,0),3],['RXRα',V(-3.2,-2.4,-.5),3]]
  .map(([t,p,s])=>{const el=document.createElement('span');el.textContent=t;document.getElementById('labels').append(el);return{el,p,s}});

canvas.addEventListener('pointerdown',e=>{held=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!held)return;drag.yaw+=(e.clientX-held[0])*.008;drag.pitch=Math.max(-1.2,Math.min(1.2,drag.pitch+(e.clientY-held[1])*.006));held=[e.clientX,e.clientY]});
for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>held=null);

// the scene leans towards the mouse; touch and reduced motion keep it still
const mouse={x:0,y:0,on:false}, look={x:0,y:0}, cover=act.querySelector('.cover .copy');
if(!calm){addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1;mouse.on=true},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{mouse.x=mouse.y=0;mouse.on=false})}

let W=0,H=0;
function size(){W=stage.clientWidth;H=stage.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(W,H,false);cam.aspect=W/H;
  const wide=W>820; wide?cam.setViewOffset(W,H,-W*.2,0,W,H):cam.setViewOffset(W,H,0,H*.2,W,H); cam.updateProjectionMatrix()}
const progress=()=>{const y=innerHeight*.5;let i=0;steps.forEach((s,k)=>{if(s.getBoundingClientRect().top<y)i=k});return viewOf(i)};

const parts={}; let last=0, visible=true;
const fade=(n,o)=>{const m=parts[n];M[n].opacity=o;m.visible=o>.01;M[n].depthWrite=o>.6};
function frame(t){
  if(!visible)return; requestAnimationFrame(frame);
  const dt=Math.min(.05,(t-last)/1000); last=t; const step=progress(), v=views[step], k=calm?1:1-Math.exp(-dt*3.2);
  for(const p in v)now[p]+=(v[p]-now[p])*k;
  if(!held){if(!calm&&v.spin)spin+=dt*.16;else spin-=spin*k; if(step>1){drag.yaw-=drag.yaw*k*.15;drag.pitch-=drag.pitch*k*.15}}
  spin=Math.atan2(Math.sin(spin),Math.cos(spin));
  const narrow=W<=820?1.5:1, m=calm?1:1-Math.exp(-dt*4), lean=step?.35:1;
  look.x+=(mouse.x*lean-look.x)*m; look.y+=(mouse.y*lean-look.y)*m;
  cam.position.set(0,0,now.dist*narrow); mol.rotation.set(now.pitch+drag.pitch+look.y*.3,now.yaw+spin+drag.yaw+look.x*.5,0,'XYZ');
  const focus=step===2||now.res>.02?now.res:0, l=LIG.clone().applyEuler(mol.rotation); mol.position.set(now.x-l.x*focus+look.x*.35,now.y-l.y*focus-look.y*.25,0); mol.updateMatrixWorld();
  const lw=LIG.clone().applyMatrix4(mol.matrixWorld); plane.setFromNormalAndCoplanarPoint(V(0,0,-1),V(0,0,lw.z+now.cut));
  fade('surf',now.surf); inside.opacity=now.surf; parts.inside.visible=now.surf>.6; fade('ribbon',now.ribbon); fade('h12',now.ribbon); fade('rxr',now.rxr); fade('res',now.res);
  const pulse=calm?1:1+.12*Math.sin(t*.0016); halo.material.opacity=.42*pulse; lamp.intensity=6*pulse;
  cam.updateMatrixWorld(); const ray=V(mouse.x,-mouse.y,.5).unproject(cam).sub(cam.position);
  drift.forEach(s=>{const[x,y,z,f]=s.userData,a=calm?0:t*.00012,o=s.away??={x:0,y:0},near=(z+7)*.13; // nearer dots travel further
    const px=x+Math.sin(a*2+f)*1.1+look.x*near,py=y+Math.cos(a*1.6+f*2)*.9-look.y*near,q=(z-cam.position.z)/ray.z,dx=px-ray.x*q,dy=py-ray.y*q,d=Math.hypot(dx,dy)||1,push=mouse.on&&d<2.2?(2.2-d)*.7/d:0;
    o.x+=(dx*push-o.x)*m;o.y+=(dy*push-o.y)*m;s.position.set(px+o.x,py+o.y,z)});
  if(cover)cover.style.translate=`${(-look.x*14).toFixed(1)}px ${(-look.y*9).toFixed(1)}px`;
  renderer.render(world,cam);
  tags.forEach(({el,p,s})=>{const q=p.clone().applyMatrix4(mol.matrixWorld).project(cam);el.style.opacity=s===step&&Math.abs(now.dist-v.dist)<1.2?1:0;el.style.transform=`translate(${((q.x+1)/2*W+12).toFixed(1)}px,${((1-q.y)/2*H-12).toFixed(1)}px)`});
}
new GLTFLoader().load(new URL('pxr.glb'+new URL(import.meta.url).search,import.meta.url).href,g=>{
  g.scene.traverse(o=>{if(o.isMesh){o.material=M[o.name];parts[o.name]=o}});
  mol.add(g.scene); const b=parts.surf.clone(); b.material=inside; parts.inside=b; mol.add(b);
  parts.surf.renderOrder=3; parts.res.renderOrder=4; parts.lig.renderOrder=5; // residues show through the cut, ligand on top
  new ResizeObserver(size).observe(stage); size(); stage.classList.add('live');
  new IntersectionObserver(([e])=>{const was=visible&&last;visible=e.isIntersecting;if(visible&&!was){last=performance.now();requestAnimationFrame(frame)}if(!visible)last=0}).observe(stage);
});
