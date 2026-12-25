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

