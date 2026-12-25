// SPA70 / MI891 cell. Statements follow Kamaraj et al., Angew. Chem. Int. Ed. 2026, e8640903
let lig='mi', rxr=false;
const facts={
  spa:{nuclear:.74,loc:'Can still enter the nucleus',coa:'Still able to bind',cor:'Recruited',rep:['Active','Almost completely reversed by RXRα']},
  mi:{nuclear:.2,loc:'Held in the cytoplasm',coa:'Not recruited',cor:'NCoR1 and SMRT favoured',rep:['Active','Holds, largely insensitive to RXRα']}};
const N=70;
const pxr=Array.from({length:N},(_,i)=>({r:rnd(i),a:rnd(i+99)*6.283,s:rnd(i+300),x:null,y:null}));
function home(p,i,w,h){ // target position: inside the nucleus or in the ring of cytoplasm
  const nx=w*.55,ny=h*.5,nr=h*.235;
  if((i+.5)/N<facts[lig].nuclear){const d=Math.sqrt(p.r)*nr*.8;return[nx+Math.cos(p.a)*d,ny+Math.sin(p.a)*d]}
  const k=.62+.24*p.r; let x=w*.5+Math.cos(p.a)*w*.45*k,y=h*.5+Math.sin(p.a)*h*.45*k;
  const d=Math.hypot(x-nx,y-ny),m=nr*1.22; if(d<m){x=nx+(x-nx)/d*m;y=ny+(y-ny)/d*m} return[x,y]}
scene($('#cell'),(g,w,h,t)=>{
  const wob=(a,k)=>1+.022*Math.sin(3*a+k)+.016*Math.sin(5*a-k*1.7);
  g.beginPath();for(let a=0;a<=6.3;a+=.05){const r=wob(a,calm?1:t*.25);g.lineTo(w*.5+Math.cos(a)*w*.465*r,h*.5+Math.sin(a)*h*.455*r)}g.closePath();
  g.fillStyle='#0d2a32';g.fill();g.strokeStyle='#3d6a74';g.lineWidth=2;g.stroke();
  const nx=w*.55,ny=h*.5,nr=h*.235;
  g.beginPath();g.arc(nx,ny,nr,0,7);g.fillStyle='#17404c';g.fill();g.setLineDash([16,5]);g.strokeStyle='#6ea2ad';g.stroke();g.setLineDash([]);
  if(rxr)for(let i=0;i<26;i++){const d=Math.sqrt(rnd(i+700))*nr*.85,a=rnd(i+800)*6.283;g.strokeStyle='#c3ccd2';g.lineWidth=2;g.beginPath();g.arc(nx+Math.cos(a)*d,ny+Math.sin(a)*d,5,0,7);g.stroke()}
  const active=lig==='spa'&&rxr, c=active?'134,168,220':'255,182,72';
  pxr.forEach((p,i)=>{let[x,y]=home(p,i,w,h);if(!calm){x+=Math.sin(t*(.5+p.s)+i)*7;y+=Math.cos(t*(.6+p.s*.8)+i*2)*7}
    if(p.x===null||calm){p.x=x;p.y=y}const k=.018+.03*p.s;p.x+=(x-p.x)*k;p.y+=(y-p.y)*k;glow(g,p.x,p.y,4.4+2*p.s,c,.9)});
  g.font="600 16px 'Source Sans 3',sans-serif";g.fillStyle='#b4cccc';g.textAlign='center';g.fillText('Nucleus',nx,ny-nr-12);g.fillText('Cytoplasm',w*.2,h*.53);
});
function showFacts(){const f=facts[lig];$('#f-loc').textContent=f.loc;$('#f-coa').textContent=f.coa;$('#f-cor').textContent=f.cor;$('#f-rep').textContent=f.rep[+rxr];
  $$('[data-lig]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lig===lig));$('#rxr').setAttribute('aria-pressed',rxr);$('#rxr').textContent=rxr?'Remove RXRα':'Add RXRα'}
$$('[data-lig]').forEach(b=>b.onclick=()=>{lig=b.dataset.lig;showFacts()});
$('#rxr').onclick=()=>{rxr=!rxr;showFacts()}; showFacts();

