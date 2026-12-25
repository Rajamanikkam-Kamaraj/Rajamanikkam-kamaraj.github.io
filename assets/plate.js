// simulated high-throughput screen: a head sweeps the plate, wells fill, a few light up
const pc=$('#plate'), modes=$$('[data-wells]'), at={x:-99,y:-99}; let cols=24,born=null,auto=true,run=0;
const setPlate=n=>{cols=n===384?24:48;born=null;run++;modes.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wells===n))};
modes.forEach(b=>b.onclick=()=>{auto=false;setPlate(+b.dataset.wells)});
pc.addEventListener('pointermove',e=>{const b=pc.getBoundingClientRect();at.x=e.clientX-b.left;at.y=e.clientY-b.top}); pc.addEventListener('pointerleave',()=>at.x=at.y=-99);
scene(pc,(g,w,h,t)=>{born??=t;const age=calm?99:t-born,rows=cols*2/3,pad=w*.045,cw=(w-pad*2)/cols,r=cw*.36,top=(h-cw*rows)/2,head=age/4.2*(cols+2);
  if(auto&&!calm&&age>9)return setPlate(cols===24?1536:384);
  g.beginPath();g.roundRect(1,top-pad*.8,w-2,cw*rows+pad*1.6,14);g.fillStyle='#0d2229';g.fill();g.strokeStyle='#4a717a';g.lineWidth=1.5;g.stroke();
  const empty=new Path2D(),full=new Path2D(),hits=[];
  for(let c=0;c<cols;c++)for(let q=0;q<rows;q++){const x=pad+cw*(c+.5),y=top+cw*(q+.5),i=c*rows+q+run*977,d=Math.hypot(x-at.x,y-at.y),R=r*(1+Math.max(0,1-d/46)*.45),P=c<head?full:empty;
    P.moveTo(x+R,y);P.arc(x,y,R,0,TAU);if(rnd(i)<(cols===24?.026:.012)&&c<head-2)hits.push([x,y,Math.min(1,(head-2-c)/3),i])}
  g.fillStyle='#16333b';g.fill(empty);g.fillStyle='#2f6f78';g.fill(full);
  if(head<cols+1){const x=pad+cw*head;g.fillStyle='rgba(134,168,220,.16)';g.fillRect(x-cw*2,top,cw*2,cw*rows);g.fillStyle='#86a8dc';g.fillRect(x-1,top,2,cw*rows)}
  for(const[x,y,a,i]of hits)glow(g,x,y,r*(calm?1.1:1.1+.22*Math.sin(t*3+i)),AMBER,a)});

