const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// deterministic scatter, and one button pressed in a group
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)}, press=(all,on)=>all.forEach(b=>b.setAttribute('aria-pressed',b===on));

const menu=$('.menu'), nav=$('#nav');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));

// canvas helper: sizes for the screen, draws only while visible
function scene(canvas,draw){
  const g=canvas.getContext('2d'); let on=false,w,h;
  const size=()=>{const d=Math.min(devicePixelRatio,2);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0)};
  const loop=t=>{if(!on)return;g.clearRect(0,0,w,h);draw(g,w,h,t/1000);requestAnimationFrame(loop)};
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)requestAnimationFrame(loop)}).observe(canvas);
}
const glow=(g,x,y,r,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r*3.2);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(.3,`rgba(${rgb},${a*.45})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.beginPath();g.arc(x,y,r*3.2,0,7);g.fill();g.fillStyle=`rgba(255,255,255,${a*.75})`;g.beginPath();g.arc(x,y,r*.42,0,7);g.fill()};

// drawing helpers for the schematic figures
const BLUE='134,168,220', AMBER='255,182,72', RED='255,122,98', TEAL='79,201,176', INK='#9db5b5', TAU=6.2832;
const part=(p,a,b)=>{const x=Math.max(0,Math.min(1,(p-a)/(b-a)));return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k;
const text=(g,s,x,y,c=INK,al='center')=>{g.font="600 15px 'Source Sans 3',sans-serif";g.textAlign=al;g.fillStyle=c;g.fillText(s,x,y)};
// a soft receptor with a pocket; open = 0..1 fades it out
const blob=(g,x,y,r,rgb,t,a=1)=>{g.beginPath();for(let k=0;k<=TAU;k+=.12){const q=r*(1+.07*Math.sin(3*k+t)+.05*Math.sin(5*k-t*1.3));g.lineTo(x+Math.cos(k)*q,y+Math.sin(k)*q)}g.closePath();
  const f=g.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r*1.1);f.addColorStop(0,`rgba(${rgb},${a})`);f.addColorStop(1,`rgba(${rgb},${a*.35})`);g.fillStyle=f;g.fill()};


// entrances on scroll
if(!calm){
  const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  $$('.orbit,.me h2,.me h1,.me h3,.me p,.path li,.over .sub,.collab li,.path,.finds>li,.news>li,.split>div,.split>figure,.cards>li,.stages>li').forEach(el=>{el.classList.add('wait',...el.matches('.path')?[]:['rise']);el.style.setProperty('--d',[...el.parentElement.children].indexOf(el)*90+'ms');seen.observe(el)});
}
// light under the cursor
$$('.finds>li,.news>li').forEach(li=>li.addEventListener('pointermove',e=>{const b=li.getBoundingClientRect();li.style.setProperty('--mx',e.clientX-b.left+'px');li.style.setProperty('--my',e.clientY-b.top+'px')},{passive:true}));

// visit counter: one count per browser and day, robots left out, no cookies. Opening any page with ?me once stops counting that browser
{const out=$('#visits'), day=new Date().toISOString().slice(0,10), box={get:()=>{try{return localStorage.getItem('counted')}catch{return day}},set:v=>{try{localStorage.setItem('counted',v)}catch{}}};
if(new URLSearchParams(location.search).has('me'))box.set('never');
const seen=box.get(), first=seen!==day&&seen!=='never'&&!navigator.webdriver&&!/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent);
if(location.hostname.endsWith('.github.io')&&(first||out))fetch(`https://abacus.jasoncameron.dev/${first?'hit':'get'}/${location.hostname}/visits`).then(r=>r.ok?r.json():Promise.reject()).then(({value})=>{if(first)box.set(day);if(!out)return;
  out.hidden=false;const b=out.querySelector('b'),show=n=>b.textContent=n.toLocaleString('en');if(calm)return show(value);
  new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now(),run=t=>{const p=Math.max(0,Math.min(1,(t-t0)/1400));show(Math.round(value*(1-(1-p)**3)));if(p<1)requestAnimationFrame(run)};requestAnimationFrame(run)}).observe(out)}).catch(()=>{})}
