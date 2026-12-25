import * as THREE from 'three';
import {calm,$,load,mat,stick,viewer,ease} from './viewer.js';
const $$=s=>[...document.querySelectorAll(s)], press=(all,on)=>all.forEach(b=>b.setAttribute('aria-pressed',b===on));

// allosteric sites on the surface; the chosen one glows. Vertex colour: r = ambient occlusion, g = site number / 4. Residues: Kamaraj et al., Cells 2022, 11, 2974
const SITE={1:{c:0x4cc3ff,dir:[-1.06,1.25,.92],note:'AF-2 is where coactivators and corepressors dock. A molecule bound here could keep them out. Fifteen residues form the site, and Lys277 probably acts as a charge clamp.'},
  2:{c:0xffb43d,dir:[-1.54,1.57,-1.14],note:'BF-3 was first described in the androgen receptor. We aligned the sequences and located the fourteen matching residues in PXR.'},
  3:{c:0xff4f9f,dir:[1.56,.22,.98],note:'Site III is a pocket we predicted by computation. It lies on helix 3 and the β1 and β1′ strands, which only PXR has.'}};
let site=1;
const lit=[1,2,3].map(n=>({value:n===1?1:0})), beat={value:1}, tone=n=>({value:new THREE.Color(SITE[n].c)}), lamp=new THREE.PointLight(SITE[1].c,0,4.5,1.4);
const glass=(c,o)=>mat(c,{transparent:true,opacity:o,depthWrite:false}), glowing=(c,i=0)=>mat(c,{emissive:c,emissiveIntensity:i});
const aim=s=>{const[x,y,z]=SITE[s].dir;return[-Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))*.8]};
function siteSurface(){
  const m=new THREE.MeshStandardMaterial({color:0x5c6fa3,roughness:.42});
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{w1:lit[0],w2:lit[1],w3:lit[2],c1:tone(1),c2:tone(2),c3:tone(3),beat});
    q.vertexShader='attribute vec3 site;attribute float ao;varying vec3 vSite;varying float vAo;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSite=site;vAo=ao;');
    q.fragmentShader='uniform float w1,w2,w3,beat;uniform vec3 c1,c2,c3;varying vec3 vSite;varying float vAo;\n'+q.fragmentShader
      .replace('#include <color_fragment>',`vec3 on=smoothstep(.25,.75,vSite), w=on*vec3(w1,w2,w3); vec3 hue=c1*on.x+c2*on.y+c3*on.z;
        diffuseColor.rgb=mix(diffuseColor.rgb,hue,(on.x+on.y+on.z)*.28+(w.x+w.y+w.z)*.72)*vAo;`)
      .replace('#include <emissivemap_fragment>','float edge=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.); totalEmissiveRadiance+=(c1*w.x+c2*w.y+c3*w.z)*(.3+.9*edge)*beat*(.35+.65*vAo);')};
  return m}
const sv=viewer($('#v-sites'),14.4,async v=>{const {body}=await load('sites'),old=body.geometry.attributes.color,n=old.count,one=new Float32Array(n*3),ao=new Float32Array(n);
  for(let i=0;i<n;i++){ao[i]=old.getX(i);const k=Math.round(old.getY(i)*4);if(k)one[i*3+k-1]=1}
  body.geometry.setAttribute('site',new THREE.BufferAttribute(one,3));body.geometry.setAttribute('ao',new THREE.BufferAttribute(ao,1));body.material=siteSurface();v.g.add(body,lamp)},
  (v,dt,t,held)=>{
    const k=ease(dt,4); beat.value=calm?1:1+.45*Math.sin(t*2.6); lit.forEach((u,i)=>u.value+=((i+1===site?1:0)-u.value)*k);
    const d=SITE[site].dir,l=Math.hypot(...d),out=3.1/l; lamp.position.lerp(new THREE.Vector3(d[0]*out,d[1]*out,d[2]*out),k); lamp.color.lerp(new THREE.Color(SITE[site].c),k); lamp.intensity=9*beat.value;
    if(held||v.touched)return;let[y,p]=aim(site);if(!calm)y+=Math.sin(t*.5)*.3;const r=ease(dt,3);v.yaw+=Math.atan2(Math.sin(y-v.yaw),Math.cos(y-v.yaw))*r;v.pitch+=(p-v.pitch)*r});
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
