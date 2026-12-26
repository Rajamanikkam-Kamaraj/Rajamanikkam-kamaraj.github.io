// moving 3D drawings for the key findings on the research page
// dose curve from the published IC50 of MI891 (J. Med. Chem., 2025): PXR falls, CAR stays at baseline. Schematic, not raw data
import * as THREE from 'three';
import {calm,$,load,viewer,ease} from './viewer.js?v=20';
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
viewer($('#v-dose'),9.6,async v=>{await fonts();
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

// shared pieces for the three scenes below
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), fonts=()=>Promise.allSettled([document.fonts.load("600 62px 'Source Sans 3'")]);
const floor=(w,d,nx,nz,y)=>{const q=[];for(let i=0;i<=nx;i++)q.push((i/nx-.5)*w,y,-d/2,(i/nx-.5)*w,y,d/2);for(let i=0;i<=nz;i++)q.push(-w/2,y,(i/nz-.5)*d,w/2,y,(i/nz-.5)*d);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));return new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x3d6a74,transparent:true,opacity:.6}))};
// glass shell: clear in the middle, bright at the rim
const glass=(color,sx,sy,sz,fill=.05,rim=.75)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,64,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:{value:new THREE.Color(color)},uF:{value:fill},uR:{value:rim}},
  vertexShader:'varying vec3 vN,vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 uC;uniform float uF,uR;varying vec3 vN,vV;void main(){vec3 n=normalize(vN);float f=pow(1.-abs(dot(n,normalize(vV))),2.4),s=pow(max(0.,dot(n,normalize(vec3(.35,.75,.6)))),40.);gl_FragColor=vec4(uC*(.7+f*.8)+s*.5,uF+uR*f+s*.35);}'}));o.scale.set(sx,sy,sz);return o};
// receptor-like body: lumpy surface with one pocket facing `pocket`
const protein=(color,r,seed,pocket)=>{const g=new THREE.SphereGeometry(1,96,64),p=g.attributes.position,q=V(),dir=pocket&&V(...pocket).normalize();
  for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).normalize();const{x,y,z}=q;let k=1+.10*Math.sin(3.1*x+seed)*Math.cos(2.7*y+seed*2)+.07*Math.sin(5.3*y+seed)*Math.sin(4.7*z+seed)+.045*Math.sin(9*x+seed)*Math.sin(8*z)*Math.cos(9*y+seed);if(dir)k-=.42*part(q.dot(dir),.74,1);p.setXYZ(i,x*k*r,y*k*r,z*k*r)}
  g.computeVertexNormals();const n=g.attributes.normal,m=97;for(let j=0;j<=64;j++){const s=j*m,e=s+96,a=V().fromBufferAttribute(n,s).add(V().fromBufferAttribute(n,e)).normalize();n.setXYZ(s,a.x,a.y,a.z);n.setXYZ(e,a.x,a.y,a.z)}
  return new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color,roughness:.38,clearcoat:.5,clearcoatRoughness:.35,emissive:color,emissiveIntensity:.14,transparent:true}))};
const sway=(v,t,held,yaw,amount,pitch)=>{if(held||v.touched)return;v.yaw=yaw+(calm?0:Math.sin(t*.35)*amount);v.pitch=pitch+(calm?0:Math.sin(t*.27)*.04)};

// same pocket, different result: SPA70 lets the receptor enter the nucleus, MI891 holds it outside (Angewandte Chemie, 2026)
viewer($('#v-cells'),10.6,async v=>{await fonts();v.g.add(floor(9.4,2.4,10,2,-1.3));
  v.cells=[['SPA70',true],['MI891',false]].map(([n,enters],i)=>{const g=new THREE.Group();g.position.set(i?2.4:-2.4,.22,0);const nuc=glass(0x8fd0e2,.82,.82,.82,.2,.95);nuc.position.set(1.02,0,0);
    const pores=new THREE.Group(),dot=new THREE.SphereGeometry(.035,8,6),pm=new THREE.MeshBasicMaterial({color:0x8fc3d0,transparent:true,opacity:.75});for(let k=0;k<54;k++){const y=1-2*(k+.5)/54,r=Math.sqrt(1-y*y),a=k*2.4,o=new THREE.Mesh(dot,pm);o.position.set(1.02+Math.cos(a)*r*.83,y*.83,Math.sin(a)*r*.83);pores.add(o)}
    const body=protein(0x5f8fe0,.47,2+i,[.1,.45,1]),lig=light(0xff9a1f,.62),core=new THREE.Mesh(new THREE.SphereGeometry(.105,16,12),new THREE.MeshBasicMaterial({color:0xffb648}));
    const shell=glass(0x62c4d4,2.25,1.45,1.35,.09,.95);nuc.renderOrder=3;shell.renderOrder=5;g.add(body,core,lig,nuc,pores,shell,label(n,'#ffb648',0,-1.86,.9,.56));if(!i)g.add(label('nucleus','#9dc7d2',1.02,1.02,0,.36));v.g.add(g);return{enters,body,lig,core}});v.ready=true},
 (v,dt,t,held)=>{if(!v.ready)return;const p=calm?.8:t%9/9,dock=part(p,.05,.26),go=part(p,.38,.66),a=1-part(p,.94,1);sway(v,t,held,-.1,.16,.16);v.cam.position.z=Math.max(9.6,22/v.cam.aspect);
  v.cells.forEach(({enters,body,lig,core},i)=>{const x=-.95+(enters?go*1.97:Math.sin(go*9.4)*.12),y=calm?0:Math.sin(t*1.6+i)*.05;body.position.set(x,y,0);body.rotation.y=calm?0:Math.sin(t*.6+i)*.25;body.material.opacity=a*part(p,0,.05);
    const s=V(.05,.2,.40).applyEuler(body.rotation).add(body.position),from=V(-2.1,1.9,.9);core.position.lerpVectors(from,s,dock);lig.position.copy(core.position);lig.material.opacity=a*.55;core.visible=a>.3})});

// the PROTAC brings the ligase, PXR is tagged and lost (J. Med. Chem., 2025)
viewer($('#v-degrade'),10,async v=>{await fonts();v.g.add(floor(8,2.6,8,2,-1.2));
  v.pxr=protein(0x5f8fe0,1.05,2,[1,.1,.25]);v.lig=protein(0x24b395,1.12,5,[-1,.1,.25]);v.g.add(v.pxr,v.lig);
  v.link=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0xffb648,emissive:0xff9420,emissiveIntensity:.6,roughness:.3}));v.link.frustumCulled=false;
  v.ends=[0,1].map(()=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.17,24,16),v.link.material),l=light(0xff9a1f,.75);o.add(l);return o});v.g.add(v.link,...v.ends);
  v.tags=Array.from({length:4},()=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.19,24,16),new THREE.MeshPhysicalMaterial({color:0xff7a62,emissive:0xff5a40,emissiveIntensity:.45,roughness:.3,clearcoat:.6}));v.g.add(o);return o});
  v.bits=Array.from({length:70},(_,i)=>{const o=light(i%3?0x7fa8f5:0xff8a70,.16+.16*rnd(i));v.g.add(o);return o});
  v.names=[label('PXR','#a9c4ee',0,-1.62,1.1,.52),label('Cereblon','#6fe0c9',0,-1.62,1.1,.52),label('PROTAC','#ffb648',0,1.6,0,.46)];v.g.add(...v.names);v.ready=true},
 (v,dt,t,held)=>{if(!v.ready)return;const p=calm?.52:t%10/10,near=part(p,.05,.3),tag=part(p,.34,.56),gone=part(p,.6,.8),out=part(p,.93,1),show=part(p,0,.04)*(1-out);sway(v,t,held,.05,.2,.16);v.cam.position.z=Math.max(9.2,19.5/v.cam.aspect);
  const xp=mix(-2.8,-1.42,near),xl=mix(2.9,1.5,near)+gone*.35,bob=calm?0:Math.sin(t*1.4)*.05;v.pxr.position.set(xp,bob+.15,0);v.lig.position.set(xl,.15-bob,0);if(!calm){v.pxr.rotation.x=Math.sin(t*.5)*.12;v.lig.rotation.x=Math.cos(t*.45)*.12}
  v.pxr.scale.setScalar(Math.max(.001,1-.55*gone));v.pxr.material.opacity=(1-gone)*show;v.pxr.visible=gone<.99;v.lig.material.opacity=show;
  const A=V(mix(-.62,-.72,near),bob+.1,.25),B=V(xl-.78,-bob+.1,.25);if(near<1)B.x=mix(.62,B.x,near);const pts=Array.from({length:14},(_,i)=>{const u=i/13;return V(mix(A.x,B.x,u),mix(A.y,B.y,u)+Math.sin(u*9.4+(calm?0:t*2.4))*.11*Math.sin(u*Math.PI),mix(A.z,B.z,u)+Math.cos(u*9.4+(calm?0:t*2.4))*.11*Math.sin(u*Math.PI))});
  v.link.geometry.dispose();v.link.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),50,.065,10);v.ends[0].position.copy(A);v.ends[1].position.copy(B);const alive=show>.5;v.link.visible=v.ends[0].visible=v.ends[1].visible=alive;
  v.tags.forEach((o,i)=>{const k=part(tag,i/4,(i+1)/4)*(1-part(gone,.2,.6));o.visible=k>.01;o.scale.setScalar(Math.max(.001,k));o.position.set(xp-.35-i*.27,bob+1.12+i*.17+(calm?0:Math.sin(t*2+i)*.03),.15)});
  v.bits.forEach((o,i)=>{const y=1-2*rnd(i+90),r=Math.sqrt(1-y*y),a=rnd(i+40)*TAU,d=.7+gone*(.7+1.3*rnd(i+140));o.position.set(xp+Math.cos(a)*r*d,bob+y*d*.85,Math.sin(a)*r*d);o.material.opacity=Math.sin(Math.PI*Math.min(1,gone))*.95});
  v.names[0].position.x=xp;v.names[1].position.x=xl;v.names[0].material.opacity=(1-gone*.75)*show;v.names[1].material.opacity=v.names[2].material.opacity=show;v.names[2].position.set((A.x+B.x)/2,1.5,.2)});

// the two predicted sites on the real PXR surface; probes gather on the one that faces the viewer (Cells, 2022)
const SPOT=[{n:'BF-3',c:0xff9a3d,css:'#ffb067',dir:V(-1.54,1.57,-1.14),slot:2},{n:'Site III',c:0xff5f5f,css:'#ff8f8f',dir:V(1.56,.22,.98),slot:3}];
viewer($('#v-predict'),12.6,async v=>{const[{body}]=await Promise.all([load('sites'),fonts()]),old=body.geometry.attributes.color,n=old.count,col=new Float32Array(n*3),q=new THREE.Color();
  for(let i=0;i<n;i++){const s=SPOT.find(s=>s.slot===Math.round(old.getY(i)*4));q.set(s?s.c:0x54798a).multiplyScalar(old.getX(i));col.set([q.r,q.g,q.b],i*3)}
  body.geometry.setAttribute('color',new THREE.BufferAttribute(col,3));body.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42});v.g.add(body);
  v.lamp=new THREE.PointLight(0xffffff,0,5,1.3);v.g.add(v.lamp);v.probes=Array.from({length:26},(_,i)=>{const o=light(0xffb648,.22+.14*rnd(i));v.g.add(o);return o});
  v.spots=SPOT.map(s=>{const o=light(s.c,2.6),l=label(s.n,s.css,0,0,0,.72);v.g.add(o,l);return{o,l}});v.ready=true},
 (v,dt,t,held)=>{if(!v.ready)return;const cycle=calm?0:t/7,i=Math.floor(cycle)%2,p=calm?.8:cycle%1,s=SPOT[i],found=part(p,.42,.62)*(1-part(p,.92,1)),[y,pitch]=[-Math.atan2(s.dir.x,s.dir.z),.12+Math.atan2(s.dir.y,Math.hypot(s.dir.x,s.dir.z))*.55];v.cam.position.z=Math.max(12,16/v.cam.aspect);
  if(!held&&!v.touched){const e=ease(dt,1.7),goal=y+(i?-.45:.45)*(calm?0:1)*(1-p);v.yaw+=Math.atan2(Math.sin(goal-v.yaw),Math.cos(goal-v.yaw))*e;v.pitch+=(pitch-v.pitch)*e}
  const hub=s.dir.clone().setLength(2.35),beat=calm?1:1+.16*Math.sin(t*4);v.lamp.position.copy(s.dir).setLength(3.3);v.lamp.color.set(s.c);v.lamp.intensity=4.5*found*beat;
  v.probes.forEach((o,j)=>{const a=rnd(j+3)*TAU+(calm?0:t*(.35+.4*rnd(j))*(j%2?1:-1)),h=(rnd(j+70)-.5)*2.6,free=V(Math.cos(a)*3,h,Math.sin(a)*3),near=hub.clone().add(V(rnd(j+9)-.5,rnd(j+19)-.5,rnd(j+29)-.5).multiplyScalar(1.1)),k=part(p,.12+.2*rnd(j+5),.5);o.position.lerpVectors(free,near,k);o.material.opacity=.6*part(p,0,.1)*(1-part(p,.92,1))});
  v.spots.forEach(({o,l},j)=>{const on=j===i?found:0;o.position.copy(SPOT[j].dir).setLength(2.4);o.material.opacity=on*.24;o.scale.setScalar(2.4*beat);l.material.opacity=on;l.position.set(3.35,.7,1).applyQuaternion(v.g.quaternion.clone().invert())})});
