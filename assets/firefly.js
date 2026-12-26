// one firefly that roams around the Methods text. To remove it: delete the canvas "fly" and this script's line in about.html
{const cv=$('#fly'), text=$('#methods'); let x=0,y=0,vx=0,vy=0,last=0,shine=0,mouse=null;
if(!calm){cv.parentElement.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const b=cv.getBoundingClientRect();mouse=[e.clientX-b.left,e.clientY-b.top]}},{passive:true});cv.parentElement.addEventListener('pointerleave',()=>mouse=null)}
scene(cv,(g,w,h,t)=>{const dt=Math.min(.05,t-last);last=t;const c=cv.getBoundingClientRect(),b=text.getBoundingClientRect(),T=b.top-c.top,H=b.height;
  // a slow loop around the heading and paragraph, with small side trips
  const a=t*.42,gx=b.left-c.left+b.width*(.5+.53*Math.cos(a)+.05*Math.sin(t*1.7)),gy=T+H*(.5+.62*Math.sin(a*1.0)+.1*Math.sin(t*1.3));
  if(!x&&!y||calm){x=calm?b.left-c.left+130:gx;y=calm?T+4:gy}
  let ax=(gx-x)*2.2,ay=(gy-y)*2.2;if(mouse){const dx=mouse[0]-x,dy=mouse[1]-y,d=Math.hypot(dx,dy)||1;if(d<150){ax-=dx/d*(150-d)*5;ay-=dy/d*(150-d)*5}} // shy of the cursor
  vx=(vx+ax*dt)*(1-1.6*dt);vy=(vy+ay*dt)*(1-1.6*dt);if(!calm){x+=vx*dt;y+=vy*dt}
  x=Math.max(16,Math.min(w-16,x));y=Math.max(16,Math.min(h-16,y));
  shine=calm?.9:Math.max(.12,Math.sin(t*1.9)**2);const s=10,dir=vx<0?-1:1;
  g.save();g.translate(x,y);g.scale(dir,1);g.rotate(Math.max(-.5,Math.min(.5,vy/160))-.18);
  const q=g.createRadialGradient(-s,s*.1,0,-s,s*.1,s*4.6);q.addColorStop(0,`rgba(214,236,20,${.95*shine})`);q.addColorStop(.3,`rgba(226,226,40,${.42*shine})`);q.addColorStop(1,'rgba(232,214,70,0)');g.fillStyle=q;g.beginPath();g.arc(-s,s*.1,s*4.6,0,TAU);g.fill();
  const flap=calm?.3:Math.sin(t*52)*.45;for(const k of[-1,1]){g.save();g.translate(-s*.05,-s*.2);g.rotate(-1.9+k*.35+flap*k);g.fillStyle='rgba(90,110,120,.28)';g.strokeStyle='rgba(60,70,80,.35)';g.lineWidth=.6;g.beginPath();g.ellipse(s*.95,0,s*1.05,s*.34,0,0,TAU);g.fill();g.stroke();g.restore()}
  const body=g.createLinearGradient(0,-s*.5,0,s*.5);body.addColorStop(0,'#5a4030');body.addColorStop(1,'#1d120c');
  g.fillStyle=`rgb(${150+90*shine|0},${165+75*shine|0},${50+30*shine|0})`;g.beginPath();g.ellipse(-s*.95,s*.06,s*.72,s*.38,-.06,0,TAU);g.fill();g.strokeStyle='rgba(90,90,20,.5)';g.lineWidth=.8;for(const k of[-1.25,-.9]){g.beginPath();g.moveTo(s*k,-s*.28);g.lineTo(s*k,s*.4);g.stroke()}
  g.fillStyle=body;g.beginPath();g.ellipse(0,0,s*.72,s*.42,0,0,TAU);g.fill();g.fillStyle='#d9824a';g.beginPath();g.ellipse(s*.68,0,s*.32,s*.35,0,0,TAU);g.fill();g.fillStyle='#17100c';g.beginPath();g.arc(s*.98,s*.02,s*.2,0,TAU);g.fill();
  g.strokeStyle='#2a1c14';g.lineWidth=1;g.beginPath();g.moveTo(s*1.1,-s*.1);g.quadraticCurveTo(s*1.4,-s*.5,s*1.75,-s*.5);g.moveTo(s*1.12,0);g.quadraticCurveTo(s*1.5,-s*.25,s*1.85,-s*.18);for(const k of[-.3,.05,.4]){g.moveTo(s*k,s*.35);g.lineTo(s*(k-.12),s*.7)}g.stroke();g.restore()});}
