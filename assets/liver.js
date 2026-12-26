// a cinematic liver (outline from the Human Reference Atlas, Visible Human male) and three microscope-style views that follow the published changes.
// Statements follow Biomed. Pharmacother. 2026, 197, 119168 (MI891) and Nat. Commun. 2025, 16, 1418 (MI-883)
import * as THREE from 'three';
import {calm,$,load,viewer,ease} from './viewer.js?v=17';
const ARM={
  diet:{fat:1,chol:1,bile:.4,act:'None. This is the comparison group.',did:'Fat collects in droplets inside the liver cells.',model:'Humanized PXR and CAR mice on a rich diet',f:['','High on this diet'],c:['','High on this diet'],b:['','Starting level']},
  mi891:{fat:.3,chol:null,bile:null,act:'Blocks PXR',did:'Lowered liver triglyceride, with fewer and smaller droplets. The fat-making genes Scd1, Thrsp and Acaca went down. Blood triglyceride did not change.',model:'Female mice, high-fat diet, five daily doses',f:['↓','Lower'],c:['','Not reported'],b:['','Not reported']},
  mi883:{fat:1,chol:.4,bile:1,act:'Blocks PXR and activates CAR',did:'Lowered cholesterol in the blood and free cholesterol in the liver. More bile acid left the body. Triglycerides did not change.',model:'High-fat or high-cholesterol diet, three doses a week',f:['=','Unchanged'],c:['↓','Lower'],b:['↑','Higher']}};
let arm='diet'; const buttons=$$('[data-liver]'), now={fat:1,chol:1,bile:.4,seeC:1,seeB:1};
function show(){const d=ARM[arm];$('#l-act').textContent=d.act;$('#l-did').textContent=d.did;$('#l-model').textContent=d.model;for(const k of'fcb'){const[a,t]=d[k],e=$('#l-'+k);e.textContent=(a?a+' ':'')+t;e.dataset.dir=a}}
buttons.forEach(b=>b.onclick=()=>{arm=b.dataset.liver;press(buttons,b);show()}); show();

// shared by the 3D liver and the round views, so both always show the same state
let stamp=0;
function step(){const n=performance.now(),dt=Math.min(.05,(n-stamp)/1000),d=ARM[arm],e=ease(dt,1.8);stamp=n;
  now.fat+=(d.fat-now.fat)*e;now.chol+=((d.chol??1)-now.chol)*e;now.bile+=((d.bile??.4)-now.bile)*e;now.seeC+=((d.chol===null?.22:1)-now.seeC)*e;now.seeB+=((d.bile===null?.22:1)-now.seeB)*e}
const level=(amount,q)=>Math.max(0,Math.min(1,(amount-q)*8+.5*(amount>=1)));

// cinematic liver: a solid wet body lit from behind with one round window on the inside; its colour follows the fat, cholesterol and bile acids leave through their vessels
const U={uT:{value:0},uFat:{value:1},uTurn:{value:new THREE.Matrix4()}};
const VERT=`attribute vec4 along;uniform mat4 uTurn;varying vec3 vP,vN,vW;varying vec4 vA;
void main(){vP=position;vN=normal;vA=along;vW=(uTurn*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const HEAD=`uniform mat4 uTurn;uniform float uT,uFat;varying vec3 vP,vN,vW;varying vec4 vA;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float hills(vec3 p){return vn(p*1.7)*.6+vn(p*4.1)*.25+vn(p*9.)*.07;}
vec3 turn(vec3 n){return normalize(mat3(uTurn)*n);}
`;
const shade=(frag,o={})=>new THREE.ShaderMaterial({uniforms:U,vertexShader:VERT,fragmentShader:HEAD+frag.replace('END','gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'),transparent:!!o.see,depthWrite:!o.see||!o.side,side:o.side??THREE.FrontSide});
const glass=back=>shade(`void main(){float e=.02,b=hills(vP);vec3 gr=vec3(hills(vP+vec3(e,0,0))-b,hills(vP+vec3(0,e,0))-b,hills(vP+vec3(0,0,e))-b)/e;
  vec3 n=turn(normalize(vN)-.16*gr)*${back?'-1.':'1.'},v=normalize(cameraPosition-vW);float f=pow(1.-clamp(dot(n,v),0.,1.),2.3);
  vec3 flesh=mix(vec3(.17,.007,.009),vec3(.50,.185,.03),clamp((uFat-.3)/.7*(.62+.6*b),0.,1.));float ring=length(vP.xy-vec2(-1.5,.3)),open=1.-smoothstep(1.12,1.16,ring),edge=smoothstep(1.10,1.15,ring)*(1.-smoothstep(1.21,1.26,ring));
  float key=max(0.,dot(n,normalize(vec3(.5,.8,.6)))),cool=max(0.,dot(n,normalize(vec3(-.95,.15,-.25)))-.05),hot=max(0.,dot(n,normalize(vec3(.95,.3,-.2)))-.05);
  float s1=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.45,.8,.55)))),70.),s2=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.7,.5,.4)))),26.);
  vec3 c=${back?'flesh*(.05+.3*f)+vec3(.1,.75,.7)*f*cool*.5':'flesh*(.16+1.05*key)*mix(.45,1.,vA.r)+f*(vec3(.02,.80,.72)*cool*1.1+vec3(1.,.30,.03)*hot*1.6+flesh*.5)+s1*vec3(1.,.93,.82)*.75+s2*vec3(.35,.8,.8)*.1'};
  float a=${back?'.85':'mix(1.,.05+.25*f,open)'};
  ${back?'':'c=mix(mix(c,c*.5,open),vec3(1.,.55,.12),edge);if(vN.z<0.&&open>.5)a=1.;'}END}`,{see:true,side:back?THREE.BackSide:THREE.FrontSide});
const vessel=(tint,glow,dir)=>shade(`void main(){vec3 n=turn(vN),v=normalize(cameraPosition-vW);float d=max(0.,dot(n,normalize(vec3(.4,.8,.6)))),f=pow(1.-clamp(dot(n,v),0.,1.),2.);
  float w=fract(vA.r*2.2-uT*${dir}),p=smoothstep(.55,.95,w)*(1.-smoothstep(.95,1.,w));vec3 c=${tint}*(.45+.8*d)+${glow}*(f*.7+p*1.5+.16);float a=1.;END}`);
const gem=(tint,glow)=>shade(`void main(){vec3 n=turn(vN),v=normalize(cameraPosition-vW);float f=pow(1.-clamp(dot(n,v),0.,1.),2.),s=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.45,.8,.55)))),60.);vec3 c=${tint}*(.35+max(0.,dot(n,normalize(vec3(.5,.8,.6)))))+${glow}*f+s*.7;float a=1.;END}`);

const along=(path,q,out)=>{const x=q*(path.length-1),i=Math.min(path.length-2,x|0),k=x-i,a=path[i],b=path[i+1];for(let j=0;j<3;j++)out[j]=a[j]+(b[j]-a[j])*k;return out};
const PER=11, DUST=110, one=new THREE.Object3D(), at=[0,0,0], CHOL=new THREE.Color(0xffa019), BILE=new THREE.Color(0x4dff5e), MOTE=new THREE.Color(0x7fc9c0);
const tags=[...document.querySelectorAll('.tags span')].map(e=>[e,new THREE.Vector3(...e.dataset.at.split(',').map(Number)),new THREE.Vector3()]);
viewer($('#v-liver'),18.5,async v=>{
  const at=n=>new URL(`targets/${n}${new URL(import.meta.url).search}`,import.meta.url);
  const[m,way]=await Promise.all([load('liver'),fetch(at('liver.json')).then(r=>r.json())]);
  for(const p of way.bile){const[x,y,z]=p.at(-1);p.push([x+.1,y-.6,z+.1],[x+.45,y-1.25,z+.25])} // bile acids go on past the duct
  for(const o of Object.values(m))o.geometry.setAttribute('along',o.geometry.attributes.color);
  const put=(geo,material,order)=>{const o=new THREE.Mesh(geo,material);o.renderOrder=order;v.g.add(o);return o}, L=m.liver.geometry;
  put(L,glass(true),0);put(L,glass(false),9);
  const red=['vec3(.62,.05,.06)','vec3(1.,.22,.12)','.22'], blue=['vec3(.22,.10,.42)','vec3(.50,.36,1.)','-.22'];
  for(const[n,c]of[['portal',red],['hepatic',blue]])put(m[n].geometry,vessel(...c),2);
  put(m.gall.geometry,gem('vec3(.05,.12,.015)','vec3(.40,.85,.20)'),2);put(m.duct.geometry,gem('vec3(.08,.16,.02)','vec3(.45,.85,.22)'),2);
  v.fat=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,3),new THREE.MeshPhysicalMaterial({color:0xffd272,emissive:0xff9420,emissiveIntensity:.42,roughness:.12,transparent:true,opacity:.86}),way.drops.length);
  v.fat.renderOrder=4;v.fat.frustumCulled=false;v.g.add(v.fat);
  const N=(way.blood.length+way.bile.length)*PER+DUST,geo=new THREE.BufferGeometry(),A=(n,s)=>{const a=new THREE.BufferAttribute(new Float32Array(N*s),s);geo.setAttribute(n,a);return a.array};
  v.pos=A('position',3);v.col=A('tint',3);v.look=A('look',2);v.geo=geo;v.way=way;
  const pts=new THREE.Points(geo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,uniforms:{uPx:v.px={value:1}},
    vertexShader:'attribute vec3 tint;attribute vec2 look;uniform float uPx;varying vec3 vC;varying float vO;void main(){vC=tint;vO=look.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=look.x*uPx/-p.z;}',
    fragmentShader:'varying vec3 vC;varying float vO;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float k=smoothstep(.36,.22,r),h=pow(1.-r,2.2);gl_FragColor=vec4(vC*(h*.7+k)+k*.1,(h*.6+k*.8)*vO);}'}));
  pts.frustumCulled=false;pts.renderOrder=8;v.g.add(pts);v.born=performance.now();v.ready=true},
 (v,dt,t,held)=>{step();if(!v.ready)return;const T=calm?3:t,E=calm?1:1-Math.pow(1-Math.min(1,(performance.now()-v.born)/3500),3);
  if(!held&&!calm&&!v.touched){v.yaw=.05+Math.sin(T*.24)*.3;v.pitch=.1+Math.sin(T*.17)*.08} if(calm&&!v.touched){v.yaw=.12;v.pitch=.1}
  v.cam.position.z=18-5*E+(calm?0:Math.sin(T*.13)*.5);U.uT.value=T;U.uFat.value=now.fat;v.g.rotation.set(v.pitch,v.yaw,0);v.g.updateMatrixWorld();U.uTurn.value.copy(v.g.matrixWorld);v.px.value=v.r.domElement.height*1.87;
  v.cam.updateMatrixWorld();for(const[e,p,q]of tags){q.copy(p).applyMatrix4(v.g.matrixWorld).project(v.cam);e.style.left=(q.x+1)*50+'%';e.style.top=(1-q.y)*50+'%'}
  v.way.drops.forEach((p,i)=>{const a=level(now.fat,rnd(i+7)),s=(.09+.15*rnd(i+500)**2)*a*(.55+.45*now.fat)*(1+(calm?0:.06*Math.sin(T*1.3+i)));one.position.set(p[0]+Math.sin(T*.5+i)*.025,p[1]+Math.sin(T*.4+i*2)*.03,p[2]);one.scale.setScalar(Math.max(s,1e-4));one.updateMatrix();v.fat.setMatrixAt(i,one.matrix)});v.fat.instanceMatrix.needsUpdate=true;
  let n=0;const dot=(p,c,size,a)=>{v.pos.set(p,n*3);v.col.set([c.r,c.g,c.b],n*3);v.look.set([size,a],n*2);n++};
  const flow=(paths,c,amount,see,speed,size,seed)=>paths.forEach((p,j)=>{for(let k=0;k<PER;k++){const i=j*PER+k+seed,q=(rnd(i)+T*speed*(.7+.6*rnd(i+900)))%1;along(p,q,at);at[0]+=(rnd(i+300)-.5)*.08;at[1]+=(rnd(i+600)-.5)*.08;dot(at,c,size*(.8+.5*rnd(i+40)),level(amount,rnd(i+77))*see*Math.min(1,q*8,(1-q)*8))}});
  flow(v.way.blood,CHOL,now.chol,now.seeC,.07,.38,1000);flow(v.way.bile,BILE,now.bile,now.seeB,.08,.36,3000);
  for(let i=0;i<DUST;i++){at[0]=(rnd(i+5000)-.5)*9;at[1]=((rnd(i+5200)*6+T*.09*(1+rnd(i)))%6)-3;at[2]=(rnd(i+5400)-.5)*6;dot(at,MOTE,.05+.09*rnd(i+5600),.22+.2*Math.sin(T+i))}
  for(const k of['position','tint','look'])v.geo.attributes[k].needsUpdate=true});

// three round views: stained tissue, blood, bile acids
const RED='#7f1420', cells=[], drops=[], sheet=document.createElement('canvas'); sheet.width=sheet.height=420;
{const g=sheet.getContext('2d'),S=420; g.fillStyle='#f3dbe4';g.fillRect(0,0,S,S);
  for(let r=-1;r<9;r++)for(let c=-1;c<8;c++){const i=(r+1)*9+c+1;cells.push([(c+.5+(r&1)*.5)*60+(rnd(i)-.5)*16,(r+.5)*53+(rnd(i+90)-.5)*14,i])}
  for(const[x,y,i]of cells){g.beginPath();for(let k=0;k<6;k++){const a=k*TAU/6+.5+(rnd(i*7+k)-.5)*.35,R=31+rnd(i*5+k)*5;g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}g.closePath();const f=g.createRadialGradient(x,y,4,x,y,36);f.addColorStop(0,'#e59ab4');f.addColorStop(1,`hsl(${338+rnd(i+30)*10} 58% ${66+rnd(i+31)*8}%)`);g.fillStyle=f;g.fill();g.lineJoin='round';g.strokeStyle='#f7e8ee';g.lineWidth=3.2;g.stroke();
    for(let k=0;k<26;k++){g.fillStyle=`rgba(${k%2?'150,60,110':'255,225,235'},.22)`;g.beginPath();g.arc(x+(rnd(i*31+k)-.5)*50,y+(rnd(i*37+k)-.5)*50,1.3,0,TAU);g.fill()}
    const nx=x+(rnd(i+60)-.5)*20,ny=y+(rnd(i+61)-.5)*20,n=g.createRadialGradient(nx-2,ny-2,1,nx,ny,9);n.addColorStop(0,'#8a63b4');n.addColorStop(1,'#45256f');g.fillStyle=n;g.beginPath();g.arc(nx,ny,8.4,0,TAU);g.fill();g.fillStyle='#2f1550';g.beginPath();g.arc(nx+2,ny+1,1.9,0,TAU);g.fill();
    for(let k=0;k<4;k++){const a=rnd(i*11+k)*TAU,d=11+rnd(i*13+k)*13;drops.push([x+Math.cos(a)*d,y+Math.sin(a)*d,3.5+rnd(i*17+k)**1.5*9,rnd(i*19+k)])}}
  for(let i=0;i<16;i++){g.save();g.translate(rnd(i+400)*S,rnd(i+420)*S);g.rotate(rnd(i+440)*3);g.fillStyle='#54307c';g.beginPath();g.ellipse(0,0,8,2.6,0,0,TAU);g.fill();g.restore()}}
const rbc=(g,x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(1,.72+.28*Math.abs(Math.sin(a*1.7)));const f=g.createRadialGradient(0,0,r*.1,0,0,r);f.addColorStop(0,'#a3212c');f.addColorStop(.45,'#c93a40');f.addColorStop(.8,'#d9504f');f.addColorStop(1,'#8e1a25');g.fillStyle=f;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.restore()};
const ball=(g,x,y,r,a,b)=>{const f=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);f.addColorStop(0,'#fff');f.addColorStop(.3,a);f.addColorStop(1,b);g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
scene($('#lenses'),(g,w,h,t)=>{const T=calm?2:t;step();
  const R=Math.min(w/6-6,h/2-4), lens=(i,a,draw)=>{const x=w*(i*2+1)/6,y=h/2;g.save();g.globalAlpha=a;g.beginPath();g.arc(x,y,R,0,TAU);g.clip();g.translate(x-R,y-R);g.scale(R/100,R/100);draw();g.restore();
    const s=g.createRadialGradient(x,y,R*.7,x,y,R);s.addColorStop(0,'rgba(7,22,27,0)');s.addColorStop(1,'rgba(7,22,27,.5)');g.fillStyle=s;g.beginPath();g.arc(x,y,R,0,TAU);g.fill();g.strokeStyle='#9db5b5';g.lineWidth=2.5;g.stroke()};
  lens(0,1,()=>{const k=200/330,ox=calm?-20:-25+Math.sin(T*.12)*22,oy=calm?-20:-25+Math.cos(T*.1)*22;g.translate(ox,oy);g.scale(k*1.18,k*1.18);g.drawImage(sheet,0,0);
    for(const[x,y,r,q]of drops){const a=Math.max(0,Math.min(1,(now.fat*1.08-q)*6)),z=r*a*(.5+.5*now.fat);if(z<.5)continue;g.fillStyle='#fffdfb';g.beginPath();g.arc(x,y,z,0,TAU);g.fill();g.strokeStyle='rgba(150,70,110,.45)';g.lineWidth=.9;g.stroke()}});
  lens(1,now.seeC,()=>{const f=g.createLinearGradient(0,0,0,200);f.addColorStop(0,'#3d0a12');f.addColorStop(.5,RED);f.addColorStop(1,'#3d0a12');g.fillStyle=f;g.fillRect(0,0,200,200);
    for(let i=0;i<30;i++){const s=.6+.5*rnd(i+5),x=((rnd(i)*260+T*16*s)%260)-30,y=12+rnd(i+50)*176+Math.sin(T*.6+i)*4;rbc(g,x,y,13+5*s,rnd(i+70)*6+T*.25*(i%2?1:-1))}
    for(let i=0;i<30;i++){const a=Math.max(0,Math.min(1,(now.chol-i/30)*10)),x=((rnd(i+200)*240+T*22*(.7+.5*rnd(i+220)))%240)-20,y=14+rnd(i+240)*172+Math.sin(T+i)*5;if(a>.02)ball(g,x,y,5.4*a,'#ffe08a','#d99516')}});
  lens(2,now.seeB,()=>{const f=g.createLinearGradient(0,0,0,200);f.addColorStop(0,'#5a5a1c');f.addColorStop(1,'#2b330f');g.fillStyle=f;g.fillRect(0,0,200,200);
    for(let i=0;i<9;i++){g.strokeStyle='rgba(190,200,90,.10)';g.lineWidth=14;g.beginPath();for(let y=0;y<=200;y+=20)g.lineTo(i*26+Math.sin(y*.025+T*.5+i)*12,y);g.stroke()}
    for(let i=0;i<40;i++){const a=Math.max(0,Math.min(1,(now.bile-i/40)*10)),y=((rnd(i+300)*240+T*26*(.7+.5*rnd(i+320)))%240)-20,x=14+rnd(i+340)*172+Math.sin(T*.9+i)*6;if(a>.02)ball(g,x,y,6*a,'#cfe86a','#6f9420')}});
});
