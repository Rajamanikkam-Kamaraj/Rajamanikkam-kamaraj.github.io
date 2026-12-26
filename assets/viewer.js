import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, $=s=>document.querySelector(s);
const loader=new GLTFLoader(), fetchModel=n=>loader.loadAsync(new URL(`targets/${n}.glb${new URL(import.meta.url).search}`,import.meta.url).href);
export const load=n=>fetchModel(n).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>fetchModel(n))).then(g=>{const m={};g.scene.traverse(o=>{if(o.isMesh)m[o.name]=o});return m});
export const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.5,vertexColors:true,...o});
export const amber=()=>new THREE.MeshStandardMaterial({color:0xffa52e,emissive:0xff8a10,emissiveIntensity:.6,roughness:.4});

// one small scene per figure: drag to turn, draws only while on screen
export function viewer(canvas,dist,first,tick){
  if(!canvas)return; // a page may show only some of the drawings
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.3;
  const world=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,1,.1,100), g=new THREE.Group(); cam.position.z=dist; world.add(g,new THREE.HemisphereLight(0xdcebff,0x12343a,1.6));
  for(const[c,i,x,y,z]of[[0xffffff,2.6,4,6,8],[0x4fd0c0,1.6,-6,-2,-5]]){const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);world.add(l)}
  const v={g,cam,r,yaw:0,pitch:0}; let on=false,last=0,held=null,ready=false;
  canvas.addEventListener('pointerdown',e=>{held=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!held)return;v.yaw+=(e.clientX-held[0])*.01;v.pitch=Math.max(-1.4,Math.min(1.4,v.pitch+(e.clientY-held[1])*.008));held=[e.clientX,e.clientY];v.touched=true});
  for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>held=null);
  new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.75));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(canvas);
  const frame=t=>{if(!on)return;requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;tick(v,dt,t/1000,!!held);g.rotation.set(v.pitch,v.yaw,0);r.render(world,cam)};
  new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!ready){ready=true;first(v)}if(on&&!was)requestAnimationFrame(t=>{last=t;frame(t)})},{rootMargin:'200px'}).observe(canvas);
  return v;
}
export const ease=(dt,k)=>calm?1:1-Math.exp(-dt*k);
