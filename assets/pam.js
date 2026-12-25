// how a PAM and a PAAM change the signal of a receptor. Concept drawing, no measured data
const MOD={none:{base:0,top:.55,ec:.55,say:'Serotonin alone gives the normal signal.',alone:'Nothing is bound, so the receptor stays quiet.'},
  pam:{base:0,top:.92,ec:.4,say:'The PAM sits beside serotonin and makes the same amount of it work better.',alone:'Without serotonin a PAM does nothing. The body stays in control of when the signal starts.'},
  paam:{base:.32,top:1,ec:.36,say:'The PAAM strengthens serotonin and adds a signal of its own.',alone:'A PAAM gives part of the signal even when serotonin is absent.'}};
let mod='pam', ser=true; const mb=$$('[data-mod]'), sb5=$('#ser'), cur={base:0,top:.92,ec:.4,dose:1,sig:.9}, sparks=[];
const respond=(m,x)=>m.base+(m.top-m.base)/(1+Math.exp(-(x-m.ec)*13)), showMod=()=>$('#mod-note').textContent=MOD[mod][ser?'say':'alone'];
mb.forEach(b=>b.onclick=()=>{mod=b.dataset.mod;press(mb,b);showMod()}); sb5.onclick=()=>{ser=!ser;sb5.setAttribute('aria-pressed',ser);showMod()}; showMod();
let lastT=0, due=0;
scene($('#pam-fig'),(g,w,h,t)=>{const T=calm?0:t,dt=Math.min(.05,t-lastT);lastT=t;const m=MOD[mod],e=calm?1:.06;for(const k of['base','top','ec'])cur[k]+=(m[k]-cur[k])*e;cur.dose+=((ser?1:0)-cur.dose)*e;cur.sig+=(respond(m,ser?.8:0)-cur.sig)*e;
  const my=h*.24,th=h*.17,cx=w*.5,R=Math.min(w*.2,h*.2),gap=R*2/6;
  // membrane
  for(const s of[-1,1])for(let x=8;x<w;x+=15){const y=my+s*th/2+Math.sin(x*.03+T+s)*2;g.strokeStyle='#28545f';g.lineWidth=2;g.beginPath();g.moveTo(x-3,y);g.lineTo(x-3,my+s*4);g.moveTo(x+3,y);g.lineTo(x+3,my+s*4);g.stroke();g.fillStyle='#4a8793';g.beginPath();g.arc(x,y,5.2,0,TAU);g.fill()}
  // seven helices
  const act=cur.sig; g.lineCap='round';for(let i=0;i<7;i++){const x=cx-R+i*gap,lean=(i-3)*(2.5+act*4),wob=calm?0:Math.sin(T*1.8+i)*1.5;const q=g.createLinearGradient(x-8,0,x+8,0);q.addColorStop(0,'#f7a8cd');q.addColorStop(1,'#a83f78');g.strokeStyle=q;g.lineWidth=gap*.74;g.beginPath();g.moveTo(x-lean*.4+wob,my-th*.62);g.lineTo(x+lean+wob,my+th*.62);g.stroke()}
  // serotonin in the main pocket, modulator at the side
  const sy=my-th*.72+(calm?0:Math.sin(T*2)*2); if(cur.dose>.02)glow(g,mix(cx-w*.2,cx,cur.dose),mix(-10,sy,cur.dose),9,AMBER,cur.dose);
  if(mod!=='none'){const c=mod==='pam'?TEAL:'181,140,240',mx=cx+R+gap*.9;glow(g,mx,my-th*.2,9,c,1);text(g,mod.toUpperCase(),mx+20,my-th*.2+5,`rgb(${c})`,'left')}
  if(ser)text(g,'Serotonin',cx+16,Math.max(16,sy-12),'#ffb648','left'); text(g,'Outside the cell',10,18,INK,'left'); text(g,'Inside',10,my+th*.5+30,INK,'left');
  // signal
  due+=dt*act*30; while(due>1){due--;sparks.push({x:cx+(Math.random()-.5)*R,y:my+th*.7,vx:(Math.random()-.5)*90,vy:40+Math.random()*50,a:1})}
  for(let i=sparks.length;i--;){const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt*.85;if(p.a<=0)sparks.splice(i,1);else glow(g,p.x,p.y,3.4,AMBER,p.a*.85)}
  // response curve
  const L=w*.13,Rr=w*.86,To=h*.6,B=h*.92,X=u=>mix(L,Rr,u),Y=v=>mix(B,To,v); g.strokeStyle='#4a717a';g.lineWidth=1.5;g.beginPath();g.moveTo(L,To-10);g.lineTo(L,B);g.lineTo(Rr,B);g.stroke();
  const line=(m,c,d)=>{g.setLineDash(d);g.strokeStyle=c;g.lineWidth=3;g.beginPath();for(let u=0;u<=1;u+=.02)g.lineTo(X(u),Y(respond(m,u)));g.stroke();g.setLineDash([])};
  line(MOD.none,'#5d7f8c',[5,6]); line(cur,mod==='none'?'#ffb648':mod==='pam'?'#4fc9b0':'#b58cf0',[]); const u=cur.dose*.8; glow(g,X(u),Y(respond(cur,u)),7,'255,255,255',1);
  text(g,'Signal',L,To-18,INK,'left');text(g,'More serotonin',Rr,h-8,INK,'right')});
