// fatty liver and what the two compounds changed in mice. Statements follow Biomed. Pharmacother. 2026, 197, 119168 (MI891) and Nat. Commun. 2025, 16, 1418 (MI-883)
const LIVER={
  diet:{fat:1,chol:1,bile:.35,act:'No compound',liver:'Fat collects in droplets inside the cells',blood:'Cholesterol goes up',model:'Humanized PXR and CAR mice on a rich diet'},
  mi891:{fat:.36,chol:1,bile:.35,act:'Blocks PXR',liver:'Less triglyceride, with fewer and smaller droplets. The fat-making genes Scd1, Thrsp and Acaca went down.',blood:'Triglycerides unchanged',model:'Female mice, high-fat diet, five daily doses'},
  mi883:{fat:.92,chol:.42,bile:1,act:'Blocks PXR and activates CAR',liver:'Less free cholesterol. Under the microscope, stored fat looked unchanged.',blood:'Lower cholesterol, and more bile acid leaves in the stool',model:'High-fat or high-cholesterol diet, dosed three times a week'}};
let cond='diet'; const lv={fat:1,chol:1,bile:.35}, lb=$$('[data-liver]');
const showLiver=()=>{const d=LIVER[cond];for(const k of['act','liver','blood','model'])$('#l-'+k).textContent=d[k]};
lb.forEach(b=>b.onclick=()=>{cond=b.dataset.liver;press(lb,b);showLiver()}); showLiver();
const shape=new Path2D('M60 360C20 120 240 30 480 50 660 60 860 90 960 190 990 230 940 280 860 310 720 360 620 420 520 490 380 580 100 590 60 360Z');
const probe=document.createElement('canvas').getContext('2d'), drops=[]; for(let i=0;drops.length<95;i++){const x=40+rnd(i)*920,y=50+rnd(i+500)*520;if([[-22,0],[22,0],[0,-22],[0,22]].every(([a,b])=>probe.isPointInPath(shape,x+a,y+b))&&drops.every(d=>Math.hypot(d.x-x,d.y-y)>30))drops.push({x,y,r:9+rnd(i+900)*15,k:rnd(i+70)});if(i>4000)break}
scene($('#liver-fig'),(g,w,h,t)=>{const T=calm?0:t, d=LIVER[cond]; for(const k in lv)lv[k]+=(d[k]-lv[k])*(calm?1:.03);
  const k=Math.min(w/1040,h/880); g.save(); g.translate((w-1000*k)/2,h*.02); g.scale(k,k); const b=1+.008*Math.sin(T*1.6); g.translate(500,300);g.scale(b,b);g.translate(-500,-300);
  // vessels behind: bile duct (green) and blood (red)
  g.lineCap='round'; const duct=new Path2D('M470 440C480 590 610 600 640 700S760 800 960 800'), vein=new Path2D('M30 740C260 640 420 760 560 700S840 560 980 640');
  g.lineWidth=44;g.strokeStyle='#5d2430';g.stroke(vein);g.lineWidth=34;g.strokeStyle='#8a3040';g.stroke(vein);
  g.lineWidth=30;g.strokeStyle='#2d4a22';g.stroke(duct);g.lineWidth=22;g.strokeStyle='#466f2f';g.stroke(duct);
  const cub=(p,u)=>{const v=1-u;return[0,1].map(i=>v*v*v*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u*u*u*p[3][i])}, along=(a,b,u)=>u<.5?cub(a,u*2):cub(b,u*2-1);
  const V1=[[30,740],[260,640],[420,760],[560,700]],V2=[[560,700],[700,640],[840,560],[980,640]],D1=[[470,440],[480,590],[610,600],[640,700]],D2=[[640,700],[670,800],[760,800],[960,800]];
  for(let i=0;i<34;i++){const u=(i/34+T*.045)%1,[x,y]=along(V1,V2,u),on=Math.min(1,Math.max(0,lv.chol*34-i*(1)));const s=rnd(i)<lv.chol?1:0;if(s)glow(g,x,y+(rnd(i+9)-.5)*18,8.5,'255,214,140',.9*Math.min(1,on+.2));else glow(g,x,y,5,'255,122,98',.35)}
  for(let i=0;i<22;i++){if(i/22>lv.bile)continue;const u=(i*.381+T*.09)%1,[x,y]=along(D1,D2,u);glow(g,x,y,7,'176,224,96',.9*Math.min(1,u*6))}
  // liver
  const f=g.createLinearGradient(100,60,700,560); const yel=lv.fat*.55; f.addColorStop(0,`rgb(${176+34*yel|0},${84+62*yel|0},${66+18*yel|0})`);f.addColorStop(1,`rgb(${98+46*yel|0},${40+44*yel|0},${38+8*yel|0})`);
  g.shadowColor='rgba(255,140,90,.35)';g.shadowBlur=40;g.fillStyle=f;g.fill(shape);g.shadowBlur=0;g.save();g.clip(shape);
  g.strokeStyle='rgba(40,12,14,.28)';g.lineWidth=2.5;for(let r=0;r<11;r++)for(let c=0;c<16;c++){const x=c*66+(r%2)*33,y=30+r*57;g.beginPath();for(let q=0;q<6;q++)g.lineTo(x+38*Math.cos(q*1.0472+.5236),y+38*Math.sin(q*1.0472+.5236));g.closePath();g.stroke()}
  drops.forEach((p,i)=>{const live=Math.max(0,Math.min(1,(lv.fat*1.15-p.k)*5)),r=p.r*live*(.55+.45*lv.fat)*(1+.05*Math.sin(T*2+i));if(r<.6)return;const q=g.createRadialGradient(p.x-r*.35,p.y-r*.4,r*.1,p.x,p.y,r);q.addColorStop(0,'#fffbe6');q.addColorStop(.35,'#ffdf8d');q.addColorStop(1,'#e8a53a');g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,r,0,TAU);g.fill()});
  const s=g.createLinearGradient(0,40,0,330);s.addColorStop(0,'rgba(255,225,205,.34)');s.addColorStop(1,'rgba(255,225,205,0)');g.fillStyle=s;g.beginPath();g.ellipse(360,130,330,90,-.12,0,TAU);g.fill();
  g.restore(); g.strokeStyle='rgba(50,16,16,.55)';g.lineWidth=6;g.beginPath();g.moveTo(640,62);g.quadraticCurveTo(612,230,628,408);g.stroke(); g.restore();
  const X=x=>(w-1000*k)/2+x*k,Y=y=>h*.02+y*k; text(g,'Liver',X(150),Y(52),'#e9f1ef'); text(g,'Blood',X(40),Y(800),'#f0a3a0','left'); text(g,'Bile',X(985),Y(858),'#b5d98a','right')});
