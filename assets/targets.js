import * as THREE from 'three';
import {calm,$,load,mat,amber,viewer,ease} from './viewer.js?v=11';
// twelve targets, each model fetched when first chosen
const COL={pxr:0x86a8dc,car:0x4fc9b0,fxr:0x8fd16a,lxr:0xcfe05a,ppar:0xff7a62,ht2c:0xf07fb4,wdr5:0xb58cf0,jak2:0x5cc4ee,irak4:0xe06fd0,smarca2:0x6f8dff,cbp:0xdcbf9c,btk:0xff5d73};
const cache={}, tb=$$('[data-t]'); let want='pxr';
const show=async(v,k)=>{want=k;cache[k]??=load(k).then(m=>{m.body.material=mat(COL[k]);m.lig.material=amber();const g=new THREE.Group();g.add(m.body,m.lig);const s=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());g.userData.fit=6.7/Math.max(s.y,s.x*.95,s.z*.95);return g}).catch(e=>{delete cache[k];throw e});
  const g=await cache[k]; if(want!==k)return; v.g.clear(); g.scale.setScalar(g.userData.fit*(calm?1:.72)); v.g.add(g); v.now=g};
const tv=viewer($('#v-target'),14.5,v=>show(v,want),(v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.3;if(v.now){const s=v.now.scale.x;v.now.scale.setScalar(s+(v.now.userData.fit-s)*ease(dt,6))}});
const info=b=>{const d=b.dataset;$('#t-name').textContent=b.textContent.trim();$('#t-class').textContent=`${d.full}. ${d.class}.`;$('#t-note').textContent=d.note;const a=$('#t-pdb');a.textContent='PDB '+d.pdb;a.href='https://www.rcsb.org/structure/'+d.pdb};
tb.forEach(b=>b.onclick=()=>{press(tb,b);info(b);show(tv,b.dataset.t).catch(()=>{})}); info(tb[0]);
