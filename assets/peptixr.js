import {calm,$,load,mat,amber,viewer,ease} from './viewer.js?v=17';
// PXR surface with the SRC-1 helix (PDB 1NRL). The helix faces +z and lifts out along it
let out=0, m=null; const lift=$('#lift');
viewer($('#v-pep'),14,async v=>{const q=await load('af2');q.body.material=mat(0x86a8dc);q.pep.material=mat(0xffa52e,{emissive:0xff8a10,emissiveIntensity:.35});q.leu.material=mat(0xff7a62,{emissive:0xff5a40,emissiveIntensity:.35});v.g.add(q.body,q.pep,q.leu);v.s=1.6;v.yaw=-.5;m=q},
  (v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.3;if(!m)return;v.s+=(out*1.6-v.s)*ease(dt,1.8);v.cam.position.z=14+v.s*2.6;m.pep.position.z=m.leu.position.z=v.s});
if(lift)lift.onclick=()=>{out=1-out;lift.setAttribute('aria-pressed',!!out);lift.textContent=out?'Put the helix back':'Lift the helix out'};
