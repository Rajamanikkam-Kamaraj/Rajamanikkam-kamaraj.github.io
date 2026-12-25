// moving background and entrances for the About section
const over=document.querySelector('.over'), calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!calm){
  const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.orbit,.night,.me h2,.me h3,.me p,.path li,.over .sub,.collab li,.path,.finds>li,.news>li').forEach(el=>{el.classList.add('wait',...el.matches('.path')?[]:['rise']);el.style.setProperty('--d',[...el.parentElement.children].indexOf(el)*90+'ms');seen.observe(el)});
}
const cv=over.querySelector('canvas'), g=cv.getContext('2d'), TONE=['217,119,87','212,162,127','106,155,204','120,140,93'], mouse={x:-999,y:-999}; let w,h,on=false;
// each shape is a ring skeleton: number of fused hexagons, position, size, speed
const rnd=i=>{const x=Math.sin(i*91.7+4.2)*43758.5;return x-Math.floor(x)};
const mol=Array.from({length:18},(_,i)=>({x:rnd(i),y:rnd(i+40),s:16+rnd(i+80)*30,n:1+i%3,a:rnd(i+120)*6.3,v:(rnd(i+160)-.5)*.35,c:TONE[i%4],dx:0,dy:0}));
const hex=(x,y,s)=>{for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;g[k?'lineTo':'moveTo'](x+Math.cos(a)*s,y+Math.sin(a)*s)}g.closePath()};
function draw(t){
  g.clearRect(0,0,w,h);
  [[.12,.18,.34,'235,219,188'],[.9,.3,.3,'217,119,87'],[.55,.92,.36,'106,155,204']].forEach(([x,y,r,c],i)=>{const X=(x+Math.sin(t*.13+i*2)*.07)*w,Y=(y+Math.cos(t*.11+i)*.06)*h,R=r*Math.max(w,700),q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,`rgba(${c},${i?.16:.55})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,w,h)});
  for(const m of mol){
    const X=((m.x+t*.004*(1+m.v))%1.1-.05)*w, Y=m.y*h+Math.sin(t*.3+m.a)*22, dx=X-mouse.x, dy=Y-mouse.y, d=Math.hypot(dx,dy)||1, p=d<220?(220-d)*.5/d:0;
    m.dx+=(dx*p-m.dx)*.06; m.dy+=(dy*p-m.dy)*.06; const near=Math.min(1,Math.hypot(m.dx,m.dy)/50);
    g.save();g.translate(X+m.dx,Y+m.dy);g.rotate(m.a+t*m.v);g.lineWidth=2.4;g.lineJoin='round';g.strokeStyle=`rgba(${m.c},${.34+near*.5})`;g.beginPath();
    for(let k=0;k<m.n;k++)hex((k-(m.n-1)/2)*m.s*Math.sqrt(3),0,m.s);
    const e=((m.n-1)/2+.5)*m.s*Math.sqrt(3);g.moveTo(e,m.s*.5);g.lineTo(e+m.s*.75,m.s*.95);g.stroke();g.beginPath();g.arc(e+m.s*.75,m.s*.95,4.5,0,7);g.fillStyle=`rgba(${m.c},${.6+near*.4})`;g.fill();g.restore()}
}
const loop=t=>{if(!on)return;draw(t/1000);if(!calm)requestAnimationFrame(loop)};
new ResizeObserver(()=>{const d=Math.min(devicePixelRatio,1.5);w=over.clientWidth;h=over.clientHeight;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);draw(calm?0:performance.now()/1000)}).observe(over);
over.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const b=over.getBoundingClientRect();mouse.x=e.clientX-b.left;mouse.y=e.clientY-b.top}},{passive:true});
over.addEventListener('pointerleave',()=>mouse.x=mouse.y=-999);
new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)requestAnimationFrame(loop)}).observe(over);
