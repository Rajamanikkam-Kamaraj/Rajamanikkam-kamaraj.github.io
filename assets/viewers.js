import * as THREE from 'three';
import {calm,$,load,mat,amber,viewer,ease} from './viewer.js';
const $$=s=>[...document.querySelectorAll(s)], press=(all,on)=>all.forEach(b=>b.setAttribute('aria-pressed',b===on));

// allosteric sites. Vertex colour: r = ambient occlusion, g = site number / 4. Residues: Kamaraj et al., Cells 2022, 11, 2974
const SITE={1:{c:0x5b9dff,dir:[-1.06,1.25,.92],note:'AF-2 is where coactivators and corepressors dock. A molecule bound here could keep them out. Fifteen residues form the site, and Lys277 probably acts as a charge clamp.'},
  2:{c:0xff9a3d,dir:[-1.54,1.57,-1.14],note:'BF-3 was first described in the androgen receptor. We aligned the sequences and located the fourteen matching residues in PXR.'},
  3:{c:0xff6b6b,dir:[1.56,.22,.98],note:'Site III is a pocket we predicted by computation. It lies on helix 3 and the β1 and β1′ strands, which only PXR has.'}};
let site=1, skin=null, base=null;
function paint(){ if(!skin)return; const a=skin.geometry.attributes.color,bone=new THREE.Color(0xb9c9cc),c=new THREE.Color();
  for(let i=0;i<a.count;i++){const s=base[i*2+1],ao=base[i*2];c.copy(bone);if(s)c.lerp(new THREE.Color(SITE[s].c),s===site?1:.35);a.setXYZ(i,c.r*ao,c.g*ao,c.b*ao)} a.needsUpdate=true}
const aim=s=>{const[x,y,z]=SITE[s].dir;return[-Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))*.8]};
const sv=viewer($('#v-sites'),15,async v=>{const m=await load('sites'),old=m.body.geometry.attributes.color;base=new Float32Array(old.count*2);
  for(let i=0;i<old.count;i++){base[i*2]=old.getX(i);base[i*2+1]=Math.round(old.getY(i)*4)}
  m.body.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(old.count*3),3));m.body.material=mat(0xffffff);skin=m.body;v.g.add(skin);paint()},
  (v,dt,t,held)=>{if(held||v.touched)return;let[y,p]=aim(site);if(!calm)y+=Math.sin(t*.5)*.3;const k=ease(dt,3);v.yaw+=Math.atan2(Math.sin(y-v.yaw),Math.cos(y-v.yaw))*k;v.pitch+=(p-v.pitch)*k});
[sv.yaw,sv.pitch]=aim(1);
const sb=$$('[data-site]'), showSite=()=>$('#site-note').textContent=SITE[site].note;
sb.forEach(b=>b.onclick=()=>{site=+b.dataset.site;sv.touched=false;press(sb,b);paint();showSite()}); showSite();

// PROTAC complex: target up, ligase down, PROTAC stays
let apart=0; const pull=$('#pull'); let pm=null;
viewer($('#v-protac'),25,async v=>{const m=await load('protac');m.target.material=mat(0x6f8dff);m.ligase.material=mat(0x4fc9b0);m.elongin.material=mat(0x6d8890);m.lig.material=amber();v.g.add(...Object.values(m));pm=m;v.s=0},
  (v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.25;if(!pm)return;v.s+=(apart-v.s)*ease(dt,3);v.cam.position.z=25+v.s*6;pm.target.position.y=v.s*1.5;pm.ligase.position.y=pm.elongin.position.y=-v.s*1.5});
pull.onclick=()=>{apart=1-apart;pull.setAttribute('aria-pressed',!!apart);pull.textContent=apart?'Put it together':'Pull it apart'};

// twelve targets, each model fetched when first chosen
const COL={pxr:0x86a8dc,car:0x4fc9b0,fxr:0x8fd16a,lxr:0xcfe05a,ppar:0xff7a62,ht2c:0xf07fb4,wdr5:0xb58cf0,jak2:0x5cc4ee,irak4:0xe06fd0,smarca2:0x6f8dff,cbp:0xdcbf9c,btk:0xff5d73};
const cache={}, tb=$$('[data-t]'); let want='pxr';
const show=async(v,k)=>{want=k;cache[k]??=load(k).then(m=>{m.body.material=mat(COL[k]);m.lig.material=amber();const g=new THREE.Group();g.add(m.body,m.lig);const s=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());g.userData.fit=6.7/Math.max(s.y,s.x*.95,s.z*.95);return g}).catch(e=>{delete cache[k];throw e});
  const g=await cache[k]; if(want!==k)return; v.g.clear(); g.scale.setScalar(g.userData.fit*(calm?1:.72)); v.g.add(g); v.now=g};
const tv=viewer($('#v-target'),14.5,v=>show(v,want),(v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.3;if(v.now){const s=v.now.scale.x;v.now.scale.setScalar(s+(v.now.userData.fit-s)*ease(dt,6))}});
const info=b=>{const d=b.dataset;$('#t-name').textContent=b.textContent.trim();$('#t-class').textContent=`${d.full}. ${d.class}.`;$('#t-note').textContent=d.note;const a=$('#t-pdb');a.textContent='PDB '+d.pdb;a.href='https://www.rcsb.org/structure/'+d.pdb};
tb.forEach(b=>b.onclick=()=>{press(tb,b);info(b);show(tv,b.dataset.t).catch(()=>{})}); info(tb[0]);
