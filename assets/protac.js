import {calm,$,load,mat,amber,viewer,ease} from './viewer.js?v=15';
const glass=(c,o)=>mat(c,{transparent:true,opacity:o,depthWrite:false}), glowing=(c,i=0)=>mat(c,{emissive:c,emissiveIntensity:i});
// PROTAC complex: target up, ligase down, PROTAC stays
let apart=0; const pull=$('#pull'); let pm=null;
viewer($('#v-protac'),25,async v=>{const m=await load('protac');for(const[n,c]of[['target',0x6f8dff],['ligase',0x4fc9b0],['elongin',0x8fa6ad]]){m[n].material=glass(c,.22);m[n+'R'].material=glowing(c,.32)}m.lig.material=amber();v.g.add(...Object.values(m));pm=m;v.s=0},
  (v,dt,t,held)=>{if(!held&&!calm)v.yaw+=dt*.25;if(!pm)return;if(!calm)pm.lig.material.emissiveIntensity=.75+.3*Math.sin(t*2.4);v.s+=(apart-v.s)*ease(dt,3);v.cam.position.z=25+v.s*6;pm.target.position.y=pm.targetR.position.y=v.s*1.5;for(const n of['ligase','ligaseR','elongin','elonginR'])pm[n].position.y=-v.s*1.5});
pull.onclick=()=>{apart=1-apart;pull.setAttribute('aria-pressed',!!apart);pull.textContent=apart?'Put it together':'Pull it apart'};

