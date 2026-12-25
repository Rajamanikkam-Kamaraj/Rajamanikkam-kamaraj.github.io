const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// header
const bar=$('.bar'), menu=$('.menu'), nav=$('#nav');
const onScroll=()=>bar.classList.toggle('solid',scrollY>innerHeight*.6);
addEventListener('scroll',onScroll,{passive:true}); onScroll();
const openMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>openMenu(!nav.classList.contains('open'));
nav.onclick=()=>openMenu(false);
const spy=new IntersectionObserver(es=>es.forEach(e=>{const a=$(`#nav a[href="#${e.target.id}"]`);e.isIntersecting?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -50%'});
$$('section[id]').forEach(s=>spy.observe(s));

// canvas helper: sizes for the screen, draws only while visible
function scene(canvas,draw){
  const g=canvas.getContext('2d'); let on=false,w,h;
  const size=()=>{const d=Math.min(devicePixelRatio,2);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0)};
  const loop=t=>{if(!on)return;g.clearRect(0,0,w,h);draw(g,w,h,t/1000);requestAnimationFrame(loop)};
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)requestAnimationFrame(loop)}).observe(canvas);
}
const glow=(g,x,y,r,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r*3.2);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(.3,`rgba(${rgb},${a*.45})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.beginPath();g.arc(x,y,r*3.2,0,7);g.fill();g.fillStyle=`rgba(255,255,255,${a*.75})`;g.beginPath();g.arc(x,y,r*.42,0,7);g.fill()};

// SPA70 / MI891 cell. Statements follow Kamaraj et al., Angew. Chem. Int. Ed. 2026, e8640903
let lig='mi', rxr=false;
const facts={
  spa:{nuclear:.74,loc:'Can still enter the nucleus',coa:'Still able to bind',cor:'Recruited',rep:['Active','Almost completely reversed by RXRα']},
  mi:{nuclear:.2,loc:'Held in the cytoplasm',coa:'Not recruited',cor:'NCoR1 and SMRT favoured',rep:['Active','Holds, largely insensitive to RXRα']}};
const N=70, rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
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

// degradation: remaining = 100 - Dmax * c / (c + DC50)
const remaining=nM=>100-82*nM/(nM+89);
console.assert(Math.round(remaining(89))===59&&remaining(0)===100&&remaining(1e9)>=18,'degradation curve');
const dose=$('#dose'); let left=59;
const order=Array.from({length:100},(_,i)=>i).sort((a,b)=>rnd(a+1000)-rnd(b+1000)), life=Array(100).fill(1);
function setDose(){const n=10**dose.value;left=Math.round(remaining(n));$('#left').textContent=left;
  const s=n>=1000?(n/1000).toFixed(1)+' µM':n>=10?Math.round(n)+' nM':n.toFixed(1)+' nM';$('#dose-out').textContent=s;dose.setAttribute('aria-valuetext',s)}
dose.oninput=setDose; setDose();
scene($('#dots'),(g,w,h,t)=>{const cx=w/14,cy=h/9;
  for(let i=0;i<100;i++){const k=order[i],goal=i<left?1:0;life[i]+=(goal-life[i])*(calm?1:.07);
    const x=cx*(k%13)+cx+(k>=91?cx*2:0),y=cy*(Math.floor(k/13)+1)+(calm?0:Math.sin(t+k)*2),r=Math.min(cx,cy)*.19;
    g.strokeStyle='#2c525c';g.lineWidth=1.5;g.beginPath();g.arc(x,y,r,0,7);g.stroke();
    if(life[i]>.02)glow(g,x,y,r*(1+(1-life[i])*1.4),life[i]<.9&&!goal?'255,122,98':'134,168,220',life[i])}});

// publications: search, filter, and new papers from ORCID
const list=$('#pubs'), q=$('#q'), more=$('#more'); let f='all', all=false;
function showPubs(){const s=q.value.trim().toLowerCase();let n=0;
  $$('.pub').forEach(p=>{const hit=(f==='all'||p.dataset.kind===f)&&p.textContent.toLowerCase().includes(s);if(hit)n++;p.hidden=!hit||(!all&&!s&&n>8)});
  more.hidden=all||!!s||n<=8;$('#none').hidden=n>0}
q.oninput=showPubs; more.onclick=()=>{all=true;showPubs()};
$$('[data-f]').forEach(b=>b.onclick=()=>{f=b.dataset.f;$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));showPubs()}); showPubs();
// ORCID entries that are not separate papers in this list: German edition of the Angewandte paper, and two 2019 proceedings
const skip=['10.1002/ange.8640903','10.35940/ijeat.a1146.1291s419','10.35940/ijitee.b1164.1292s219'];
fetch('https://pub.orcid.org/v3.0/0000-0001-7115-0178/works',{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{
  const known=new Set([...skip,...$$('.pub').map(p=>p.dataset.doi.toLowerCase())]);
  d.group.map(x=>x['work-summary'][0]).forEach(w=>{
    const doi=w['external-ids']?.['external-id']?.find(e=>e['external-id-type']==='doi')?.['external-id-value']?.toLowerCase();
    if(w.type!=='journal-article'||!/^10\.\d{4,9}\/\S+$/.test(doi||'')||known.has(doi))return; known.add(doi);
    const li=document.createElement('li');li.className='pub';li.dataset.doi=doi;
    li.innerHTML='<span class="year"></span><div><h3><a target="_blank" rel="noopener"></a></h3><p><cite></cite></p></div><span class="role">New</span>';
    li.querySelector('.year').textContent=w['publication-date']?.year?.value||'';
    const a=li.querySelector('a');a.href='https://doi.org/'+doi;a.textContent=w.title.title.value.replace(/<[^>]+>/g,'');
    li.querySelector('cite').textContent=w['journal-title']?.value||'';list.prepend(li)});
  $('#pubcount').textContent=$$('.pub').length;showPubs()}).catch(()=>{}); // offline: the built-in list stands
