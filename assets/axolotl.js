// 3D axolotl: every part is a tube swept along a curve, so the body can swim and one front leg can grow with the slider
import * as THREE from 'three';
import {calm,$,viewer} from './viewer.js?v=7';
const grow=$('#grow'), stageOut=$('#stage-out'), STAGES=[[.14,'Wound: skin closes over the stump'],[.42,'Blastema: a bud of dividing cells'],[.72,'Growth: the bud lengthens and flattens'],[.94,'Pattern: fingers appear'],[2,'A complete leg']];
let k=.3, byHand=false; const tell=()=>{const s=STAGES.find(s=>k<s[0])[1];if(stageOut.textContent!==s)stageOut.textContent=s;grow.setAttribute('aria-valuetext',s)};
grow.oninput=()=>{byHand=true;k=grow.value/100;tell()}; tell();
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0), a=V(), b=V(), c=V(), p=V();
const curve=(pts,s)=>{let i=1;while(i<pts.length-1&&pts[i][0]<s)i++;const[q,r]=[pts[i-1],pts[i]],u=Math.max(0,Math.min(1,(s-q[0])/(r[0]-q[0])));return mix(q[1],r[1],u*u*(3-2*u))};
// half width and half height from nose (0) to tail tip (1)
const WIDE=[[0,.05],[.015,.42],[.055,.78],[.115,.92],[.175,.74],[.225,.52],[.3,.62],[.43,.70],[.56,.55],[.66,.30],[.82,.13],[1,.02]], TALL=[[0,.04],[.02,.24],[.07,.42],[.14,.5],[.225,.44],[.42,.62],[.56,.58],[.68,.62],[.8,.66],[.92,.42],[1,.03]];
class Tube{ // n rings of m points, closed round
  constructor(n,m,material){this.n=n;this.m=m;const g=this.g=new THREE.BufferGeometry(),ix=[];this.pos=new Float32Array(n*m*3);g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));
    for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const q=i*m+j,r=i*m+(j+1)%m;ix.push(q,r,q+m,r,r+m,q+m)} g.setIndex(ix);this.mesh=new THREE.Mesh(g,material);this.mesh.frustumCulled=false}
  sweep(at,wide,tall){const{n,m,pos}=this;for(let i=0;i<n;i++){const s=i/(n-1);at(Math.max(0,s-.01),a);at(Math.min(1,s+.01),b);b.sub(a).normalize();a.crossVectors(b,UP).normalize();c.crossVectors(a,b);at(s,p);const w=wide(s),h=tall(s);
      for(let j=0;j<m;j++){const t=j/m*TAU,x=Math.cos(t)*w,y=Math.sin(t)*h,o=(i*m+j)*3;pos[o]=p.x+a.x*x+c.x*y;pos[o+1]=p.y+a.y*x+c.y*y;pos[o+2]=p.z+a.z*x+c.z*y}}
    this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals()}}
const skin=o=>new THREE.MeshPhysicalMaterial({color:0xe9748f,roughness:.4,clearcoat:.7,clearcoatRoughness:.3,sheen:.8,sheenColor:new THREE.Color(0xffc2cf),emissive:0x8a2340,emissiveIntensity:.22,...o});
const spine=(s,T,out)=>out.set((.44-s)*8.3,.05-.25*s*s,(.05+.75*s**1.7)*Math.sin(5.2*s-T*1.5));
const capped=(r,tip)=>s=>r(s)*Math.sqrt(Math.max(0,1-Math.max(0,(s-tip)/(1-tip))**2));
const limb=(v,rings,round)=>{const t=new Tube(rings,round,v.skin);v.g.add(t.mesh);return t};
function legParts(v,s,side,front){return{s,side,front,arm:limb(v,30,16),toes:Array.from({length:front?4:5},()=>limb(v,12,8))}}
function drawLeg(L,T,len,dig){const{s,side,front}=L,root=spine(s,T,V()),sw=calm?0:Math.sin(T*1.5+s*9+side)*.12;root.z+=side*curve(WIDE,s)*.55;root.y-=.12;
  const f=front?1:-1,elbow=root.clone().add(V(f*(.28+sw),-.12,side*.82)),wrist=elbow.clone().add(V(.62+sw*.6,-.42,side*.5)),path=new THREE.QuadraticBezierCurve3(root,elbow,wrist);
  L.arm.sweep((q,o)=>path.getPoint(q*len,o),capped(q=>mix(.36,.19,Math.min(1,q*len*1.15))*(len<.7?1.12:1),.72),capped(q=>mix(.34,.15,Math.min(1,q*len*1.15))*(len<.7?1.12:1),.72));
  const end=path.getPoint(len,V()),dir=Math.atan2(side*.5,.62),n=L.toes.length;L.toes.forEach((t,i)=>{t.mesh.visible=dig>.02;if(dig>.02){const q=dir+(i-(n-1)/2)*.42,l=(.62-.09*Math.abs(i-(n-1)/2))*dig;t.sweep((u,o)=>o.set(end.x+Math.cos(q)*(u*l*1.05-.1),end.y-.07*u-.05*Math.sin(u*3),end.z+Math.sin(q)*(u*l*1.05-.1)),capped(u=>mix(.105,.06,u),.75),capped(u=>mix(.09,.05,u),.75))}});return end}
const spot=(()=>{const e=document.createElement('canvas');e.width=e.height=64;const g=e.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.25,'rgba(255,255,255,.55)');f.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=f;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(e)})();
const light=(color,size)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:spot,color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.scale.setScalar(size);return o};
viewer($('#axolotl'),13.6,v=>{v.pitch=.82;v.yaw=.22;v.skin=skin();
  const spots=skin({color:0xffffff,vertexColors:true});v.body=new Tube(150,36,spots);const col=new Float32Array(150*36*3),q=new THREE.Color();
  for(let i=0;i<150;i++)for(let j=0;j<36;j++){const s=i/149,back=Math.sin(j/36*TAU),n=Math.max(0,rnd(i*36+j)-.8)*5*(back>.1?1:0)*(s<.75?1:0);q.set(0xe9748f).lerp(new THREE.Color(0xffd9dd),Math.max(0,-back)*.7).lerp(new THREE.Color(0xa83a5c),n*.42).lerp(new THREE.Color(0xffb0c4),part(s,.6,1)*.6);col.set([q.r,q.g,q.b],(i*36+j)*3)}
  v.body.g.setAttribute('color',new THREE.BufferAttribute(col,3));v.g.add(v.body.mesh);
  v.legs=[legParts(v,.36,-1,true),legParts(v,.6,-1,false),legParts(v,.6,1,false),legParts(v,.36,1,true)];
  // gills: a stalk with soft filaments on both sides
  const stalk=new THREE.MeshPhysicalMaterial({color:0xc62a55,roughness:.4,emissive:0x8a0f35,emissiveIntensity:.5}),hair=new THREE.MeshStandardMaterial({color:0xff5f86,roughness:.5,emissive:0xd02a58,emissiveIntensity:.55}),cone=new THREE.ConeGeometry(.026,1,5);cone.translate(0,.5,0);const one=new THREE.Object3D();
  v.gills=[];for(const side of[-1,1])for(let i=0;i<3;i++){const g=new THREE.Group(),l=1.75-i*.12,path=new THREE.QuadraticBezierCurve3(V(0,0,0),V(-.12-i*.12,.35+.12*i,side*l*.6),V(-.55-i*.42,.42+.28*i,side*l)),t=new Tube(18,8,stalk);t.sweep((u,o)=>path.getPoint(u,o),capped(u=>mix(.12,.04,u),.8),capped(u=>mix(.12,.04,u),.8));g.add(t.mesh);
    const N=84,h=new THREE.InstancedMesh(cone,hair,N);for(let j=0;j<N;j++){const u=.16+.84*(j/N),d=path.getTangent(u),x=j%2?1:-1;path.getPoint(u,one.position);const out=V(x*.9,.25*Math.sin(j*2.4),0).addScaledVector(d,.55).normalize();one.quaternion.setFromUnitVectors(UP,out);one.scale.set(1,.42*Math.sin(u*2.6+.35)+.06,1);one.updateMatrix();h.setMatrixAt(j,one.matrix)}
    h.frustumCulled=false;g.add(h);g.userData={s:.135+i*.026,side,i};v.g.add(g);v.gills.push(g)}
  v.head=new THREE.Group();const dark=new THREE.MeshPhysicalMaterial({color:0x140a10,roughness:.08,clearcoat:1}),white=new THREE.MeshBasicMaterial({color:0xffffff});
  for(const z of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.125,24,16),dark);e.position.set(-.62,.3,z*.53);const w=new THREE.Mesh(new THREE.SphereGeometry(.032,10,8),white);w.position.set(-.56,.41,z*.53+.03);const n=new THREE.Mesh(new THREE.SphereGeometry(.028,8,6),new THREE.MeshStandardMaterial({color:0xa04a66}));n.position.set(-.09,.16,z*.15);v.head.add(e,w,n)}
  const smile=new Tube(24,6,new THREE.MeshStandardMaterial({color:0x7d2a45,roughness:.6}));smile.sweep((u,o)=>{const q=(u-.5)*2.1;o.set(.02-.86*(1-Math.cos(q)),.02+.05*Math.abs(q),.80*Math.sin(q))},capped(()=>.022,.8),capped(()=>.022,.8));v.head.add(smile.mesh);v.g.add(v.head);v.tip=[light(0xffa52e,2),...Array.from({length:9},()=>light(0xffb648,.3))];v.g.add(...v.tip);v.ready=true},
 (v,dt,t,held)=>{if(!v.ready)return;const T=calm?.6:t;if(!byHand&&!calm){k=Math.min(1,(t%13)/9.5);grow.value=k*100;tell()}
  if(!held&&!v.touched&&!calm){v.yaw=.22+Math.sin(t*.3)*.22;v.pitch=.82+Math.sin(t*.23)*.1}
  v.body.sweep((s,o)=>spine(s,T,o),s=>curve(WIDE,s),s=>curve(TALL,s));v.legs.slice(0,3).forEach(L=>drawLeg(L,T,1,1));
  const len=k<.14?.34:k<.42?mix(.34,.46,part(k,.14,.42)):mix(.46,1,part(k,.42,.74)),tip=drawLeg(v.legs[3],T,len,part(k,.7,.95));
  const h=spine(0,T,V());v.head.position.copy(h);v.head.rotation.y=calm?0:Math.sin(T*1.5)*.02;
  for(const g of v.gills){const{s,side,i}=g.userData;spine(s,T,g.position);g.position.y+=.2;g.position.z+=side*curve(WIDE,s)*.72;g.rotation.set(side*(calm?0:.1*Math.sin(T*1.3+i*.8)),(calm?0:.09*Math.sin(T*1.1+i+side)),0)}
  const heat=1-part(k,.86,1),beat=calm?1:1+.14*Math.sin(T*4),[core,...bits]=v.tip;core.material.color.set(k<.14?0xff4a32:0xffa52e);core.position.copy(tip);core.position.y+=.12;core.scale.setScalar((k<.14?1:1.7)*beat);core.material.opacity=heat*.5;
  bits.forEach((o,i)=>{const q=T*.9+i*.7,r=.45+.22*Math.sin(T*1.7+i);o.position.set(tip.x+Math.cos(q)*r,tip.y+.25+.25*Math.sin(q*1.3+i),tip.z+Math.sin(q)*r);o.material.opacity=k<.14?0:heat*.9})});
