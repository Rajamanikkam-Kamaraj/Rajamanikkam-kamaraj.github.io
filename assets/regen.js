// axolotl seen from above; one front leg grows back with the slider
const grow=$('#grow'), stageOut=$('#stage-out'), STAGES=[[.14,'Wound: skin closes over the stump'],[.42,'Blastema: a bud of dividing cells'],[.72,'Growth: the bud lengthens and flattens'],[.94,'Pattern: fingers appear'],[2,'A complete leg']];
let k=.3, byHand=false; const tell=()=>{const s=STAGES.find(s=>k<s[0])[1];if(stageOut.textContent!==s)stageOut.textContent=s;grow.setAttribute('aria-valuetext',s)};
grow.oninput=()=>{byHand=true;k=grow.value/100;tell()}; tell();
const curve=(pts,s)=>{let i=1;while(i<pts.length-1&&pts[i][0]<s)i++;const[a,b]=[pts[i-1],pts[i]],u=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0])));return mix(a[1],b[1],u*u*(3-2*u))};
const BODY=[[0,0],[.012,.3],[.05,.62],[.115,.8],[.175,.7],[.225,.5],[.3,.6],[.43,.68],[.56,.56],[.66,.36],[.82,.2],[1,.02]], FIN=[[.5,0],[.62,.5],[.78,.62],[.92,.42],[1,.03]];
scene($('#axolotl'),(g,w,h,t)=>{const T=calm?.6:t; if(!byHand&&!calm){k=Math.min(1,(t%13)/9.5);grow.value=k*100;tell()}
  const U=Math.min(w/9.4,h/6.6)*.82,L=8.3*U; g.save();g.translate(w*.5,h*.5);g.rotate(-.2);
  const P=s=>[(.47-s)*L,(.05+.62*s**1.7)*U*Math.sin(5.2*s-T*1.7)], N=s=>{const a=P(s-.004),b=P(s+.004),d=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/d,(b[0]-a[0])/d]}, at=(s,o)=>{const p=P(s),n=N(s);return[p[0]-n[0]*o,p[1]-n[1]*o]}; // o>0: towards the viewer's lower side
  const skin=(pts,a,b)=>{g.beginPath();for(let s=a;s<=b;s+=.008)g.lineTo(...at(s,curve(pts,s)*U));for(let s=b;s>=a;s-=.008)g.lineTo(...at(s,-curve(pts,s)*U));g.closePath()};
  g.lineCap=g.lineJoin='round';
  // leg: len 0..1, digits 0..1
  const leg=(s,side,front,len,dig,c)=>{const o=curve(BODY,s)*U*.7,a=at(s,side*o),sw=calm?0:Math.sin(T*1.7+s*9+side)*.12,A=(front?.3:-.55)+sw,el=[a[0]+Math.sin(A)*.62*U,a[1]+side*Math.cos(A)*.95*U],B=(front?.75:.5)+sw,ha=[el[0]+Math.sin(B)*.8*U,el[1]+side*Math.cos(B)*.55*U];
    const u=Math.min(1,len*1.9),v=Math.max(0,(len-.52)/.48),e=[mix(a[0],el[0],u),mix(a[1],el[1],u)],f=v?[mix(el[0],ha[0],v),mix(el[1],ha[1],v)]:e;
    g.strokeStyle=c;g.lineWidth=.42*U;g.beginPath();g.moveTo(...a);g.lineTo(...e);g.stroke();g.lineWidth=.34*U;g.beginPath();g.moveTo(...e);g.lineTo(...f);g.stroke();
    if(dig>0){g.lineWidth=.13*U;const n=front?4:5;for(let i=0;i<n;i++){const q=Math.atan2(ha[1]-el[1],ha[0]-el[0])+(i-(n-1)/2)*.42;g.beginPath();g.moveTo(...f);g.lineTo(f[0]+Math.cos(q)*.48*U*dig,f[1]+Math.sin(q)*.48*U*dig);g.stroke()}} return f};
  g.shadowColor='rgba(240,140,160,.35)';g.shadowBlur=26; skin(FIN,.5,1);g.fillStyle='rgba(247,190,204,.4)';g.fill();
  leg(.37,-1,true,1,1,'#e9a9b8');leg(.62,-1,false,1,1,'#e9a9b8');leg(.62,1,false,1,1,'#e9a9b8');
  const len=k<.14?.42:k<.42?mix(.42,.52,part(k,.14,.42)):mix(.52,1,part(k,.42,.74)), tip=leg(.37,1,true,len,part(k,.7,.95),'#e9a9b8');
  // gills
  for(const side of[-1,1])for(let i=0;i<3;i++){const b=at(.13+i*.026,side*.62*U),A=-.05+i*.3+(calm?0:Math.sin(T*1.5+i*.8)*.1),n=16;let x=b[0],y=b[1],q=A;g.strokeStyle='#c93a62';g.lineWidth=.13*U;const pts=[];for(let j=0;j<n;j++){pts.push([x,y,q]);x-=Math.sin(q)*.085*U;y+=side*Math.cos(q)*.085*U;q+=.032}
    g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.stroke();g.lineWidth=.045*U;g.strokeStyle='#ef6d8d';pts.forEach(([x,y,q],j)=>{if(j<2)return;const l=.2*U*Math.sin(j/n*2.9+.15);for(const z of[-1,1]){const r=q+z*.9;g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.sin(r)*l,y+side*Math.cos(r)*l);g.stroke()}})}
  // body, light along the back, speckles, face
  skin(BODY,0,1);const f=g.createLinearGradient(0,-U,0,U);f.addColorStop(0,'#fbdde2');f.addColorStop(.5,'#f5bcc8');f.addColorStop(1,'#d88ba0');g.fillStyle=f;g.fill();g.shadowBlur=0;
  g.strokeStyle='rgba(255,245,246,.55)';g.lineWidth=.1*U;g.beginPath();for(let s=.2;s<.86;s+=.02)g.lineTo(...at(s,-.06*U));g.stroke();
  g.fillStyle='rgba(176,84,112,.32)';for(let i=0;i<60;i++){const s=.06+rnd(i)*.7,o=(rnd(i+80)-.5)*1.5*curve(BODY,s)*U,p=at(s,o);g.beginPath();g.arc(p[0],p[1],(.02+rnd(i+160)*.03)*U,0,TAU);g.fill()}
  for(const s of[-1,1]){const e=at(.062,s*.47*U);g.fillStyle='#22151c';g.beginPath();g.arc(e[0],e[1],.115*U,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(e[0]+.035*U,e[1]-.04*U,.035*U,0,TAU);g.fill();const n=at(.012,s*.12*U);g.fillStyle='#b76a80';g.beginPath();g.arc(n[0],n[1],.03*U,0,TAU);g.fill()}
  // the glow that marks the new tissue
  const heat=1-part(k,.86,1),beat=calm?1:1+.18*Math.sin(T*4); if(heat>0){if(k<.14)glow(g,tip[0],tip[1],.15*U,RED,.9);else{const r=k<.42?mix(.12,.3,part(k,.14,.42)):.24;glow(g,tip[0],tip[1],r*U*beat,AMBER,heat);for(let i=0;i<7;i++){const a=T*.9+i*.9,d=(r+.14)*U*(1+.3*Math.sin(T*2+i));glow(g,tip[0]+Math.cos(a)*d,tip[1]+Math.sin(a)*d,.05*U,AMBER,heat*.8)}}}
  g.restore()});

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
