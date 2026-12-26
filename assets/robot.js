// pipetting robot, front view: the gantry head draws liquid from a reservoir and fills the plate one well per trip
const rc=$('#robot');
scene(rc,(g,w,h,t)=>{const n=6,T=calm?2.75:t/3.6,k=Math.floor(T)%n,p=calm?.75:T%1,deck=h*.86,rail=h*.1;
  const res={x:w*.08,w:w*.26},pl={x:w*.42,w:w*.52},cw=pl.w/n,wellX=c=>pl.x+cw*(c+.5),resX=res.x+res.w/2;
  // where the head is: reservoir, then over well k, then back
  const go=part(p,.36,.52),back=part(p,.86,1),x=mix(mix(resX,wellX(k),go),resX,back);
  const down=Math.max(part(p,.04,.14)*(1-part(p,.26,.34)),part(p,.56,.64)*(1-part(p,.76,.84))),tipY=mix(h*.48,deck-h*.15,down);
  const fill=part(p,.14,.26)*(1-part(p,.64,.76));
  // frame and rail
  g.strokeStyle='#4a717a';g.lineWidth=1.5;g.fillStyle='#0d2229';
  g.fillRect(w*.03,rail-h*.03,w*.94,h*.035);g.strokeRect(w*.03,rail-h*.03,w*.94,h*.035);
  g.fillRect(w*.03,rail,w*.03,deck-rail);g.fillRect(w*.94,rail,w*.03,deck-rail);
  g.beginPath();g.moveTo(w*.02,deck);g.lineTo(w*.98,deck);g.stroke();
  // reservoir trough with liquid
  const used=calm?.3:(k+fill)/n*.45;
  g.beginPath();g.roundRect(res.x,deck-h*.12,res.w,h*.12,[2,2,6,6]);g.fill();g.stroke();
  g.fillStyle='#2f6f78';g.fillRect(res.x+3,deck-h*.12+h*.12*(.25+used),res.w-6,h*.12*(.75-used)-3);
  // plate: wells filled up to the current one
  g.fillStyle='#0d2229';g.beginPath();g.roundRect(pl.x,deck-h*.09,pl.w,h*.09,4);g.fill();g.stroke();
  for(let c=0;c<n;c++){const wx=wellX(c),full=c<k||(c===k&&p>.76),top=deck-h*.08;g.fillStyle='#16333b';g.fillRect(wx-cw*.3,top,cw*.6,h*.065);
    if(full){g.fillStyle='#2f6f78';const lv=c===k?part(p,.64,.76):1;g.fillRect(wx-cw*.3,top+h*.065*(1-.7*lv),cw*.6,h*.065*.7*lv)}}
  // carriage on the rail, arm down to the head, eight channels drawn as a stack of tips
  g.fillStyle='#86a8dc';g.beginPath();g.roundRect(x-w*.07,rail-h*.045,w*.14,h*.06,3);g.fill();
  g.fillStyle='#5f7f9a';g.fillRect(x-w*.012,rail,w*.024,tipY-h*.2-rail);
  g.fillStyle='#86a8dc';g.beginPath();g.roundRect(x-w*.06,tipY-h*.2,w*.12,h*.08,3);g.fill();
  for(let i=2;i>=0;i--){const ox=i*w*.012,a=1-i*.3;g.fillStyle=`rgba(195,204,210,${a})`;g.beginPath();g.moveTo(x-w*.022+ox,tipY-h*.12-i*2);g.lineTo(x+w*.022+ox,tipY-h*.12-i*2);g.lineTo(x+w*.005+ox,tipY-i*2);g.lineTo(x-w*.005+ox,tipY-i*2);g.closePath();g.fill()}
  if(fill>0){g.fillStyle='#4fc9b0';const fy=tipY-h*.1*fill;g.beginPath();g.moveTo(x-w*.005-(w*.017*fill),fy);g.lineTo(x+w*.005+(w*.017*fill),fy);g.lineTo(x+w*.005,tipY);g.lineTo(x-w*.005,tipY);g.closePath();g.fill()}
  // a drop as the tips empty, and a glint on the filled well
  const drip=part(p,.66,.76);if(drip>0&&drip<1)glow(g,x,mix(tipY,deck-h*.05,drip),w*.012,TEAL,.9);
  if(p>.76&&p<.95&&!calm)glow(g,wellX(k),deck-h*.05,w*.02,AMBER,1-part(p,.8,.95));
  if(w>150){text(g,'reservoir',resX,deck+h*.08);text(g,'plate',pl.x+pl.w/2,deck+h*.08)}});
