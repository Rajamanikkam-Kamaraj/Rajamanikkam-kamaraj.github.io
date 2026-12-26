// dose curve in 3D from the published IC50 of MI891 (J. Med. Chem., 2025): PXR falls, CAR stays at baseline. Schematic, not raw data
import * as THREE from 'three';
import {calm,$,viewer} from './viewer.js?v=8';
const W=8.4, H=2.7, IC=Math.log10(378), X=c=>(c/4-.5)*W, PXR=c=>.42+(H-.42)/(1+10**(c-IC)), CAR=()=>.3, BACK=-.75, FRONT=.75;
const paint=(w,h,draw)=>{const e=document.createElement('canvas');e.width=w;e.height=h;draw(e.getContext('2d'));const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;return t};
const spot=paint(64,64,g=>{const f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.2,'rgba(255,255,255,.6)');f.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=f;g.fillRect(0,0,64,64)});
const light=(color,size)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:spot,color,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));o.scale.setScalar(size);return o};
const label=(s,color,x,y,z,size=.5)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:paint(512,96,g=>{g.font="600 62px 'Source Sans 3',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(s,256,50)}),transparent:true,depthTest:false}));o.scale.set(size*5.33,size,1);o.position.set(x,y,z);o.renderOrder=9;return o};
// a lit wall under each curve and a bright tube on its edge; both are revealed up to the current dose
const end={value:0}, wall=(f,z,color)=>{const n=160,pos=[],up=[],ix=[];for(let i=0;i<=n;i++){const c=i/n*4;pos.push(X(c),0,z,X(c),f(c),z);up.push(0,1);if(i<n){const q=i*2;ix.push(q,q+2,q+1,q+1,q+2,q+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('up',new THREE.Float32BufferAttribute(up,1));g.setIndex(ix);
  return new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uEnd:end,uC:{value:new THREE.Color(color)}},vertexShader:'attribute float up;varying float vU,vX;void main(){vU=up;vX=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uEnd;uniform vec3 uC;varying float vU,vX;void main(){if(vX>uEnd)discard;float line=smoothstep(.06,.0,abs(fract(vX*2.4)-.5));float front=smoothstep(.9,0.,uEnd-vX);gl_FragColor=vec4(uC*(1.+front),.05+.42*vU*vU+line*.10+front*.22);}'}))};
const edge=(f,z,color)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:60},(_,i)=>new THREE.Vector3(X(i/59*4),f(i/59*4),z))),180,.062,12),m=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.3,roughness:.4});
  m.onBeforeCompile=q=>{q.uniforms.uEnd=end;q.vertexShader='varying float vX;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvX=position.x;');q.fragmentShader='uniform float uEnd;varying float vX;\n'+q.fragmentShader.replace('void main() {','void main() {if(vX>uEnd)discard;')};return new THREE.Mesh(g,m)};
viewer($('#v-dose'),9.6,async v=>{await Promise.allSettled([document.fonts.load("600 62px 'Source Sans 3'")]);
  const s=v.stage=new THREE.Group();s.position.y=-1.08;v.g.add(s);
  const grid=[];for(let c=0;c<=4;c++)grid.push(X(c),0,-1.3,X(c),0,1.3);for(const z of[-1.3,0,1.3])grid.push(X(0),0,z,X(4),0,z);const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(grid,3));s.add(new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0x3d6a74,transparent:true,opacity:.75})));
  s.add(wall(PXR,BACK,0x86a8dc),edge(PXR,BACK,0x5f8fe0),wall(CAR,FRONT,0x4fc9b0),edge(CAR,FRONT,0x24b395));
  ['1 nM','10 nM','100 nM','1 µM','10 µM'].forEach((n,c)=>s.add(label(n,'#9db5b5',X(c),-.24,1.55,.44)));
  s.add(label('PXR','#a9c4ee',X(.35),H+.38,BACK,.58),label('MI891','#ffb648',X(3),2.5,BACK,.58),label('CAR','#6fe0c9',X(.35),.78,FRONT,.58));
  v.ic=new THREE.Group();const post=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,PXR(IC),8),new THREE.MeshBasicMaterial({color:0xffb648}));post.position.set(X(IC),PXR(IC)/2,BACK);const halo=light(0xffa52e,.9);halo.position.set(X(IC),PXR(IC),BACK);v.ic.add(post,halo,label('IC₅₀ 378 nM','#ffb648',X(IC)-1.3,.95,BACK+.05,.52));s.add(v.ic);
  v.heads=[light(0x6f9ff5,1.2),light(0x3fd9b8,.95)];
  v.mol=Array.from({length:46},(_,i)=>{const o=light(0xffab3d,.2+.12*rnd(i));o.userData={c:4*Math.sqrt(rnd(i+20)),q:rnd(i+40),z:BACK+(rnd(i+60)-.5)*.5};return o});s.add(...v.heads,...v.mol);v.ready=true},
 (v,dt,t,held)=>{if(!v.ready)return;const p=calm?1:Math.min(1,t%11/6.5),c=4*p*p*(3-2*p);end.value=X(c)+.001;
  if(!held&&!v.touched){v.yaw=calm?-.22:-.14+Math.sin(t*.35)*.15;v.pitch=calm?.2:.2+Math.sin(t*.27)*.05}
  v.cam.position.z=Math.max(10.2,20/v.cam.aspect);
  v.heads[0].position.set(X(c),PXR(c),BACK);v.heads[1].position.set(X(c),CAR(),FRONT);v.ic.visible=c>=IC;
  // MI891 molecules fall on PXR; more of them at higher dose
  for(const o of v.mol){const u=o.userData,k=calm?.5:(t*.32+u.q)%1,y=PXR(u.c);o.position.set(X(u.c),y+(1-k*k)*.85,u.z);o.material.opacity=u.c<c?Math.min(1,k*5,(1-k)*4):0}});
