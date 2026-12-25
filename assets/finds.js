// moving drawings for the key findings. Uses the helpers in site.js
const finds=[
  // same pocket, different result: SPA70 lets the receptor enter the nucleus, MI891 holds it outside (Angewandte Chemie, 2026)
  (g,w,h,t)=>{const p=calm?.8:t%7/7, dock=part(p,.05,.3), go=part(p,.42,.7), a=1-part(p,.93,1);
    [['SPA70',1],['MI891',0]].forEach(([n,enters],i)=>{const cx=w*(.25+.5*i),cy=h*.46,R=Math.min(w*.2,h*.42),nx=cx+R*.55;
      g.beginPath();g.ellipse(cx,cy,R*1.18,R*.96,0,0,TAU);g.fillStyle='#0d2a32';g.fill();g.strokeStyle='#3d6a74';g.lineWidth=2;g.stroke();
      g.beginPath();g.arc(nx,cy,R*.42,0,TAU);g.fillStyle='#17404c';g.fill();g.setLineDash([9,4]);g.strokeStyle='#6ea2ad';g.stroke();g.setLineDash([]);
      const x=cx-R*.5+(enters?go*R*1.05:Math.sin(go*9.4)*R*.06),y=cy+(calm?0:Math.sin(t*1.7+i)*3);
      blob(g,x,y,R*.27,BLUE,t+i,a);glow(g,mix(cx-R*.9,x,dock),mix(cy-R*1.05,y,dock),4.5,AMBER,a);
      text(g,n,cx,h-6,'#e9f1ef')})},
  // dose curve from the published IC50; CAR stays at baseline (J. Med. Chem., 2025)
  (g,w,h,t)=>{const L=w*.08,R=w*.8,T=h*.14,B=h*.8,X=c=>L+(R-L)*c/4,Y=c=>mix(B-h*.16,T,1/(1+10**(c-Math.log10(378)))),p=calm?1:Math.min(1,t%8/4.5),end=4*p;
    g.strokeStyle='#21414a';g.lineWidth=1.5;g.beginPath();g.moveTo(L,T-8);g.lineTo(L,B);g.lineTo(R,B);g.stroke();
    const ic=Math.log10(378);if(end>ic){g.setLineDash([4,5]);g.strokeStyle='#ffb648';g.beginPath();g.moveTo(X(ic),Y(ic));g.lineTo(X(ic),B);g.stroke();g.setLineDash([]);text(g,'IC₅₀ 378 nM',X(ic),h-6,'#ffb648')}
    g.lineWidth=3;g.lineJoin='round';
    g.strokeStyle='#86a8dc';g.beginPath();for(let c=0;c<=end;c+=.05)g.lineTo(X(c),Y(c));g.stroke();
    g.strokeStyle='#4fc9b0';g.beginPath();g.moveTo(L,B-9);g.lineTo(X(end),B-9);g.stroke();
    glow(g,X(end),Y(end),5,BLUE,1);glow(g,X(end),B-9,4,TEAL,1);text(g,'PXR',R+14,Y(4)-6,'#86a8dc','left');text(g,'CAR',R+14,B-2,'#4fc9b0','left')},
  // the PROTAC brings the ligase, PXR is tagged and lost (J. Med. Chem., 2025)
  (g,w,h,t)=>{const p=calm?.5:t%8/8,near=part(p,.05,.32),tag=part(p,.38,.58),gone=part(p,.62,.8),back=part(p,.9,1),cy=h*.48,r=h*.22,mx=w*.5,xp=mx-mix(w*.24,r*1.35,near),xl=mx+mix(w*.3,r*1.35,near)+gone*(1-back)*w*.06,on=calm?1:1-back;
    g.lineWidth=4;g.strokeStyle=`rgba(${AMBER},${.9*on})`;g.beginPath();for(let k=0;k<=1;k+=.05)g.lineTo(mix(mx-r*.55,mx+r*.55,k),cy+Math.sin(k*TAU*1.5+(calm?0:t*3))*4);g.stroke();
    blob(g,xl,cy,r*1.12,TEAL,t*.8,.95*on);
    if(gone<1)blob(g,xp,cy,r*(1-gone*.5),BLUE,t,(1-gone)*on);
    for(let i=0;i<26;i++)if(gone>0&&gone<1){const a=rnd(i)*TAU,d=r*(.4+gone*(1+rnd(i+60)*1.6));glow(g,xp+Math.cos(a)*d,cy+Math.sin(a)*d*.8,2.6,RED,(1-gone)*.9)}
    for(let i=0;i<4;i++){const k=part(tag,i/4,(i+1)/4)*(1-gone);if(k>0)glow(g,xp-r*.5-i*r*.24,cy-r*.95-i*r*.18,3.6*k,RED,k)}
    glow(g,mx-r*.55,cy,5,AMBER,on);glow(g,mx+r*.55,cy,5,AMBER,on);
    if(on>.05){g.globalAlpha=on;text(g,'PXR',xp,h-6,gone>.5?'#4a717a':'#86a8dc');text(g,'Cereblon',xl,h-6,'#4fc9b0');g.globalAlpha=1}},
  // probes travel over the surface and settle on the two predicted sites (Cells, 2022)
  (g,w,h,t)=>{const p=calm?.9:t%8/8,cx=w*.5,cy=h*.5,r=h*.36,rim=a=>[cx+Math.cos(a)*r*1.5*(1+.05*Math.sin(3*a)),cy+Math.sin(a)*r*(1+.06*Math.sin(5*a))],found=part(p,.5,.66)*(1-part(p,.94,1));
    g.beginPath();for(let a=0;a<=TAU+.1;a+=.08)g.lineTo(...rim(a));g.closePath();const f=g.createRadialGradient(cx-r*.5,cy-r*.5,4,cx,cy,r*1.6);f.addColorStop(0,'#3f6d7c');f.addColorStop(1,'#12343c');g.fillStyle=f;g.fill();g.strokeStyle='#5d8f9c';g.lineWidth=2;g.stroke();
    glow(g,cx,cy,6,AMBER,.9);text(g,'main pocket',cx,cy+26);
    [[3.75,'255,154,61','BF‑3','right',-1],[.35,'255,107,107','Site III','left',1]].forEach(([goal,c,n,al,s])=>{const[x,y]=rim(goal),beat=calm?1:1+.3*Math.sin(t*4);
      for(let i=0;i<9;i++){const a=mix(goal+(rnd(i+goal*9)-.5)*TAU+(calm?0:t*.5*(i%2?1:-1)),goal+(i-4)*.035,part(p,.25,.55));const[u,v]=rim(a);glow(g,u,v,2.4,c,.75)}
      if(found>0){glow(g,x,y,10*beat*found,c,found);text(g,n,x+s*24,y+5,`rgba(${c},${found})`,al)}})}
];
document.querySelectorAll('canvas[data-find]').forEach(c=>scene(c,finds[c.dataset.find]));

