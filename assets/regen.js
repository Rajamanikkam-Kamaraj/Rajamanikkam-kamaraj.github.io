// earthworm assay. Statements follow Rajamanikkam et al., Turk. J. Zool. 2019, 43, 153-163
const WORM={control:{bud:'A blastema forms at the cut',div:'Active',mean:'The worm repairs itself'},drug:{bud:'None seen',div:'Not active',mean:'Colchicine stops cell division, so repair stops'},plant:{bud:'None seen',div:'Not active',mean:'The extract stops cell division as colchicine does'}};
let arm='control', born=null; const wb=$$('[data-worm]'), showWorm=()=>{const d=WORM[arm];for(const q in d)$('#w-'+q).textContent=d[q]};
wb.forEach(b=>b.onclick=()=>{arm=b.dataset.worm;born=null;press(wb,b);showWorm()}); showWorm();
scene($('#worm'),(g,w,h,t)=>{born??=t;const T=calm?0:t,ok=arm==='control',p=calm?1:Math.min(1,((t-born)%12)/8),n=44,extra=ok?Math.round(15*part(p,.12,.9)):0,U=Math.min(w/11,h/8),step=.165*U;
  const x0=w*.5-U*4.6,y0=h*.72,at=i=>{const x=x0+i*step*1.0;return[x,y0+Math.sin(i*.17-T*1.4)*.42*U]};
  for(let i=0;i<n+extra;i++){const[x,y]=at(i),fresh=i>=n,cl=i>11&&i<17,taper=Math.min(1,.45+i*.12),end=fresh?mix(.92,.5,(i-n)/15):1,r=.46*U*taper*end*(cl?1.13:1)*(1+(calm?0:.05*Math.sin(T*3-i*.5)));
    const q=g.createLinearGradient(x,y-r,x,y+r);const c=fresh?['#ffd9b8','#e2936f']:cl?['#f0b49a','#a8604f']:['#d98f7c','#7c3f3a'];q.addColorStop(0,c[0]);q.addColorStop(1,c[1]);g.fillStyle=q;g.beginPath();g.ellipse(x,y,step*.78,r,0,0,TAU);g.fill();g.strokeStyle='rgba(60,20,20,.35)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,step*.3,r*.98,0,-1.4,1.4);g.stroke()}
  const[tx,ty]=at(n+extra);if(ok)glow(g,tx,ty,.24*U*(calm?1:1+.15*Math.sin(T*4))*(1-.6*part(p,.85,1)),AMBER,.95);else{g.strokeStyle='#8d6a66';g.lineWidth=3;g.beginPath();g.ellipse(tx-step*.4,ty,step*.3,.44*U,0,-1.5,1.5);g.stroke()}
  // magnifier: cells at the cut
  const R=Math.min(h*.24,w*.24),mx=w*.62,my=h*.29;g.strokeStyle='#4a717a';g.lineWidth=1.5;g.beginPath();g.moveTo(mx-R*.7,my+R*.72);g.lineTo(tx-6,ty-.3*U);g.moveTo(mx+R*.7,my+R*.72);g.lineTo(tx+6,ty-.3*U);g.stroke();
  g.beginPath();g.arc(mx,my,R,0,TAU);g.fillStyle='#0d2a32';g.fill();g.save();g.clip();
  for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++){const i=(r+3)*7+c+3,x=mx+(c+(r&1)*.5)*R*.42,y=my+r*R*.36,z=ok&&rnd(i+3)<.62?(calm?.5:(T*.32+rnd(i))%1):0,d=part(z,.35,.85)*R*.12,cr=R*.17*(1-.12*(d>0));
    for(const s of d>0?[-1,1]:[0]){g.fillStyle=ok?'#2f6f78':'#24474f';g.beginPath();g.arc(x+s*d,y,cr,0,TAU);g.fill();if(z>.05)glow(g,x+s*d,y,cr*.32,AMBER,.95);else{g.fillStyle='#4a7a85';g.beginPath();g.arc(x+s*d,y,cr*.36,0,TAU);g.fill()}}}
  g.restore();g.strokeStyle='#9db5b5';g.lineWidth=3;g.beginPath();g.arc(mx,my,R,0,TAU);g.stroke();text(g,'Cells at the cut',mx-R-14,my-R*.2,INK,'right');text(g,ok?'dividing':'not dividing',mx-R-14,my-R*.2+22,ok?'#ffb648':'#9db5b5','right')});
