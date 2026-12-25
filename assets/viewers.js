import * as THREE from 'three';
import {calm,$,load,mat,stick,viewer,ease} from './viewer.js';
const $$=s=>[...document.querySelectorAll(s)], press=(all,on)=>all.forEach(b=>b.setAttribute('aria-pressed',b===on));

// allosteric sites: ribbon in a see-through surface, both cut into site 0 (rest) to 3. Residues: Kamaraj et al., Cells 2022, 11, 2974
const SITE={1:{c:0x5b9dff,dir:[-1.06,1.25,.92],note:'AF-2 is where coactivators and corepressors dock. A molecule bound here could keep them out. Fifteen residues form the site, and Lys277 probably acts as a charge clamp.'},
  2:{c:0xff9a3d,dir:[-1.54,1.57,-1.14],note:'BF-3 was first described in the androgen receptor. We aligned the sequences and located the fourteen matching residues in PXR.'},
  3:{c:0xff6b6b,dir:[1.56,.22,.98],note:'Site III is a pocket we predicted by computation. It lies on helix 3 and the β1 and β1′ strands, which only PXR has.'}};
let site=1, sm=null;
const glass=(c,o)=>mat(c,{transparent:true,opacity:o,depthWrite:false}), glowing=(c,i=0)=>mat(c,{emissive:c,emissiveIntensity:i});
const aim=s=>{const[x,y,z]=SITE[s].dir;return[-Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))*.8]};
const sv=viewer($('#v-sites'),14.4,async v=>{const m=await load('sites');
  m.body0.material=glass(0x2fa8ec,.1); m.ribbon0.material=glowing(0x8296ad,.1); m.lig.material=mat(0xffffff);
  for(const s of[1,2,3]){m['body'+s].material=glass(SITE[s].c,.1);m['ribbon'+s].material=glowing(SITE[s].c);m['st'+s].material=new THREE.MeshStandardMaterial({color:SITE[s].c,emissive:SITE[s].c,emissiveIntensity:.22,roughness:.4,transparent:true,opacity:0})}
  v.g.add(...Object.values(m)); sm=m},
  (v,dt,t,held)=>{
    if(sm){const k=ease(dt,4),beat=calm?1:1+.25*Math.sin(t*2.4); // the chosen site lights up, the others fade to a tint
      for(const s of[1,2,3]){const on=s===site,b=sm['body'+s].material,r=sm['ribbon'+s].material,q=sm['st'+s];
        b.opacity+=((on?.34:.1)-b.opacity)*k; b.emissive.set(SITE[s].c); b.emissiveIntensity+=((on?.12*beat:0)-b.emissiveIntensity)*k; r.emissiveIntensity+=((on?.38*beat:0)-r.emissiveIntensity)*k; q.material.opacity+=((on?1:0)-q.material.opacity)*k; q.visible=q.material.opacity>.02}}
    if(held||v.touched)return;let[y,p]=aim(site);if(!calm)y+=Math.sin(t*.5)*.3;const k=ease(dt,3);v.yaw+=Math.atan2(Math.sin(y-v.yaw),Math.cos(y-v.yaw))*k;v.pitch+=(p-v.pitch)*k});
[sv.yaw,sv.pitch]=aim(1);
const sb=$$('[data-site]'), showSite=()=>$('#site-note').textContent=SITE[site].note;
sb.forEach(b=>b.onclick=()=>{site=+b.dataset.site;sv.touched=false;press(sb,b);showSite()}); showSite();

// PROTAC complex: target up, ligase down, PROTAC stays
let apart=0; const pull=$('#pull'); let pm=null;
viewer($('#v-protac'),25,async v=>{const m=await load('protac');for(const[n,c]of[['target',0x6f8dff],['ligase',0x4fc9b0],['elongin',0x8fa6ad]]){m[n].material=glass(c,.22);m[n+'R'].material=glowing(c,.32)}m.lig.material=stick();v.g.add(...Object.values(m));pm=m;v.s=0},
  (v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.25;if(!pm)return;if(!calm)pm.lig.material.emissiveIntensity=.75+.3*Math.sin(t*2.4);v.s+=(apart-v.s)*ease(dt,3);v.cam.position.z=25+v.s*6;pm.target.position.y=pm.targetR.position.y=v.s*1.5;for(const n of['ligase','ligaseR','elongin','elonginR'])pm[n].position.y=-v.s*1.5});
pull.onclick=()=>{apart=1-apart;pull.setAttribute('aria-pressed',!!apart);pull.textContent=apart?'Put it together':'Pull it apart'};

// twelve targets, each model fetched when first chosen
const COL={pxr:0x4cc3ff,car:0x4fc9b0,fxr:0x8fd16a,lxr:0xcfe05a,ppar:0xffd166,ht2c:0xf07fb4,wdr5:0xb58cf0,jak2:0xd5dcf5,irak4:0xe06fd0,smarca2:0x6f8dff,cbp:0xdcbf9c,btk:0xff5d73};
const cache={}, tb=$$('[data-t]'); let want='pxr';
const show=async(v,k)=>{want=k;cache[k]??=load(k).then(m=>{m.body.material=mat(COL[k]);m.lig.material=stick(0xffa52e,0xff8a10);const g=new THREE.Group();g.add(m.body,m.lig);const s=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());g.userData.fit=6.7/Math.max(s.y,s.x*.95,s.z*.95);return g}).catch(e=>{delete cache[k];throw e});
  const g=await cache[k]; if(want!==k)return; v.g.clear(); g.scale.setScalar(g.userData.fit*(calm?1:.72)); v.g.add(g); v.now=g};
const tv=viewer($('#v-target'),14.5,v=>show(v,want),(v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.3;if(v.now){const s=v.now.scale.x;v.now.scale.setScalar(s+(v.now.userData.fit-s)*ease(dt,6))}});
const info=b=>{const d=b.dataset;$('#t-name').textContent=b.textContent.trim();$('#t-class').textContent=`${d.full}. ${d.class}.`;$('#t-note').textContent=d.note;const a=$('#t-pdb');a.textContent='PDB '+d.pdb;a.href='https://www.rcsb.org/structure/'+d.pdb};
tb.forEach(b=>b.onclick=()=>{press(tb,b);info(b);show(tv,b.dataset.t).catch(()=>{})}); info(tb[0]);
