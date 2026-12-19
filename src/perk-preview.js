/**
 * Perk previews: a tiny looping cartoon on each perk card that shows what the
 * perk does (faster shots, bullets passing through, lightning jumping...), so
 * nobody has to decode an icon. Plain 2D canvas, no game state touched.
 * "Compare" scenes put a grey NORMAL lane above a yellow lane with the perk.
 */
const W=200,H=112,TAU=Math.PI*2;
const YEL='#ffc400',WHITE='#f6f4ee',GREY='#8d877b',RED='#ff3b26',GREEN='#5be37d',CYAN='#8ff0ff',ORANGE='#ff8a1f',BUG='#8a5326';
const TOP=34,BOT=86;

// ---- drawing helpers -------------------------------------------------------
function floor(g){g.fillStyle='#12110e';g.fillRect(0,0,W,H);g.strokeStyle='rgba(255,255,255,.045)';g.lineWidth=1;g.beginPath();for(let x=8;x<W;x+=16){g.moveTo(x+.5,0);g.lineTo(x+.5,H);}for(let y=8;y<H;y+=16){g.moveTo(0,y+.5);g.lineTo(W,y+.5);}g.stroke();}
function text(g,str,x,y,{size=13,col=WHITE,align='center',alpha=1}={}){g.save();g.globalAlpha*=alpha;g.font=`${size}px "Bebas Neue",Impact,"Arial Narrow",sans-serif`;g.textAlign=align;g.textBaseline='middle';g.fillStyle='#000';g.fillText(str,x+1.5,y+1.5);g.fillStyle=col;g.fillText(str,x,y);g.restore();}
function pop(g,str,x,y,age,{col=WHITE,size=15,life=.7}={}){if(age<0||age>life)return;const k=age/life;text(g,str,x,y-16*k,{size:size*(k<.15?.7+k*2:1),col,alpha:1-k*k});}
function operator(g,x,y,{dim=false,angle=0,glow=0}={}){g.save();g.translate(x,y);g.rotate(angle);if(glow>0){g.globalAlpha*=glow;g.fillStyle=GREEN;g.beginPath();g.arc(0,0,13,0,TAU);g.fill();g.globalAlpha/=glow;}g.fillStyle='#000';g.fillRect(3,-3,15,6);g.fillStyle='#3d3a33';g.fillRect(4,-2,13,4);g.beginPath();g.arc(0,0,7.5,0,TAU);g.fillStyle=dim?GREY:YEL;g.fill();g.lineWidth=2;g.strokeStyle='#000';g.stroke();g.restore();}
function roach(g,x,y,{s=1,hit=0,dead=0,boss=false,t=0}={}){if(dead>=1)return;g.save();g.translate(x,y);g.globalAlpha*=1-dead;g.scale(s*(1-dead*.4),s*(1-dead*.4));if(dead>0)g.rotate(dead*2.5);
 const wig=Math.sin(t*22)*1.6;g.strokeStyle='#000';g.lineWidth=1.6;g.beginPath();for(const side of[-1,1])for(let i=-1;i<=1;i++){g.moveTo(i*4,0);g.lineTo(i*4+(i===0?wig:-wig)*side,side*9);}g.moveTo(-8,-1);g.lineTo(-14,-6+wig*.5);g.moveTo(-8,1);g.lineTo(-14,6-wig*.5);g.stroke();
 g.beginPath();g.ellipse(0,0,9,5.6,0,0,TAU);g.fillStyle=boss?'#a8321c':BUG;g.fill();g.lineWidth=2;g.stroke();g.beginPath();g.ellipse(-7,0,3.2,3.6,0,0,TAU);g.fillStyle=boss?'#5c160b':'#4a2a12';g.fill();g.stroke();
 if(hit>0){g.globalAlpha*=hit;g.fillStyle=WHITE;g.beginPath();g.ellipse(0,0,9,5.6,0,0,TAU);g.fill();}g.restore();}
function bullet(g,x,y,{col=YEL,len=8,angle=0}={}){g.save();g.translate(x,y);g.rotate(angle);g.strokeStyle=col;g.lineWidth=2.6;g.lineCap='round';g.shadowColor=col;g.shadowBlur=6;g.beginPath();g.moveTo(-len,0);g.lineTo(0,0);g.stroke();g.restore();}
function bar(g,x,y,w,frac,{col=GREEN,h=6,ghost=null}={}){g.fillStyle='#000';g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle='#2b2924';g.fillRect(x,y,w,h);if(ghost!=null&&ghost>frac){g.fillStyle=WHITE;g.fillRect(x,y,w*Math.min(1,ghost),h);}g.fillStyle=col;g.fillRect(x,y,w*Math.max(0,Math.min(1,frac)),h);}
function ring(g,x,y,r,col,alpha=1,width=3){if(alpha<=0||r<=0)return;g.save();g.globalAlpha*=alpha;g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.restore();}
function spark(g,x,y,age,col=YEL){if(age<0||age>.18)return;const r=4+age*40;g.save();g.globalAlpha*=1-age/.18;g.strokeStyle=col;g.lineWidth=2;g.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+.3;g.moveTo(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}g.stroke();g.restore();}
function zap(g,x1,y1,x2,y2,t,alpha=1){if(alpha<=0)return;const steps=7,seed=Math.floor(t*30);g.save();g.globalAlpha*=alpha;g.strokeStyle=CYAN;g.shadowColor=CYAN;g.shadowBlur=8;g.lineWidth=2.2;g.beginPath();g.moveTo(x1,y1);for(let i=1;i<steps;i++){const k=i/steps,n=Math.sin((seed+i)*12.9898)*43758.5453,j=((n-Math.floor(n))-.5)*12;g.lineTo(x1+(x2-x1)*k+j*.4,y1+(y2-y1)*k+j);}g.lineTo(x2,y2);g.stroke();g.restore();}
function boom(g,x,y,age,{r=26,life=.45}={}){if(age<0||age>life)return;const k=age/life;g.save();g.globalAlpha*=1-k;g.fillStyle=ORANGE;g.beginPath();g.arc(x,y,r*(.3+k*.7),0,TAU);g.fill();g.fillStyle=YEL;g.beginPath();g.arc(x,y,r*(.15+k*.4),0,TAU);g.fill();g.restore();ring(g,x,y,r*(.4+k),WHITE,1-k,2);}
function shield(g,x,y,alpha){if(alpha<=0)return;g.save();g.globalAlpha*=alpha;g.translate(x,y);g.fillStyle='#7fc3ff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,-9);g.lineTo(8,-5);g.lineTo(7,4);g.lineTo(0,10);g.lineTo(-7,4);g.lineTo(-8,-5);g.closePath();g.fill();g.stroke();g.restore();}
/** Grey "NORMAL" lane on top, yellow perk lane below. */
function lanes(g,label){g.save();g.strokeStyle='rgba(255,255,255,.12)';g.setLineDash([4,4]);g.beginPath();g.moveTo(0,60.5);g.lineTo(W,60.5);g.stroke();g.restore();
 chip(g,'NORMAL',4,6,GREY);chip(g,label,4,62,YEL);}
function chip(g,str,x,y,col){g.save();g.font='11px "Bebas Neue",Impact,"Arial Narrow",sans-serif';const w=g.measureText(str).width+8;g.fillStyle=col;g.fillRect(x,y,w,13);g.fillStyle='#0b0b0a';g.textBaseline='middle';g.fillText(str,x+4,y+7);g.restore();}
function headline(g,str){chip(g,str,4,4,YEL);}
const phase=(t,p)=>((t%p)+p)%p;
function dimmed(g,on,draw){g.save();if(on)g.globalAlpha*=.5;draw();g.restore();}

// ---- scenes ---------------------------------------------------------------
/** Same gun, two lanes: the perk lane fires more bullets. */
function fireRate(g,t,{boost,label,arc=false}){lanes(g,label);
 for(const [y,mult,dim] of [[TOP,1,true],[BOT,boost,false]])dimmed(g,dim,()=>{
  const rate=3.2*mult,speed=240,sx=36,ex=164,travel=(ex-sx)/speed,n=Math.floor(t*rate);let last=-9,hits=0;
  for(let k=n;k>=0&&k>n-8;k--){const age=t-k/rate;if(age<travel)bullet(g,sx+age*speed,y);else{last=Math.max(last,k/rate+travel);}}
  hits=Math.max(0,Math.floor((t-travel)*rate)+1);const since=t-last;operator(g,22,y,{dim});
  if(arc&&!dim){roach(g,186,y-18,{s:.7,t,hit:since<.1&&hits%2===0?1:0});roach(g,186,y+18,{s:.7,t,hit:since<.1&&hits%2===0?1:0});if(hits%2===0){zap(g,172,y,186,y-18,t,1-since/.2);zap(g,172,y,186,y+18,t,1-since/.2);}}
  roach(g,172,y,{t,hit:since<.07?1:0});spark(g,164,y,since);});}
/** Reload bar fills; the perk lane finishes first. */
function reload(g,t,{mult,label}){lanes(g,label);const P=2.4,ph=phase(t,P);
 for(const [y,m,dim] of [[TOP,1,true],[BOT,mult,false]])dimmed(g,dim,()=>{const dur=1.7*m,frac=Math.min(1,ph/dur);operator(g,22,y,{dim});
  bar(g,44,y-4,84,frac,{col:dim?GREY:YEL,h:8});if(frac>=1){text(g,'READY',162,y,{size:16,col:dim?WHITE:YEL});ring(g,22,y,12+(ph-dur)*30,YEL,Math.max(0,1-(ph-dur)*3),2);}
  else{g.save();g.translate(160,y);g.rotate(ph*8);g.strokeStyle=WHITE;g.lineWidth=2.4;g.beginPath();g.arc(0,0,6,0,TAU*.75);g.stroke();g.restore();}});}
/** Two runners race to a flag; the perk lane gets there first. */
function move(g,t,{mult,label}){lanes(g,label);const P=2.8,ph=phase(t,P),base=2.2;
 for(const [y,m,dim] of [[TOP,1,true],[BOT,mult,false]])dimmed(g,dim,()=>{const dur=base/m,k=Math.min(1,ph/dur),x=20+k*150;
  g.fillStyle=dim?GREY:YEL;g.fillRect(180,y-14,3,24);g.beginPath();g.moveTo(183,y-14);g.lineTo(194,y-10);g.lineTo(183,y-6);g.fill();
  if(k<1)for(let i=1;i<=3;i++){g.globalAlpha*=.6;g.fillStyle=GREY;g.beginPath();g.arc(x-6-i*7,y+((i+Math.floor(ph*12))%2?3:-3),1.6,0,TAU);g.fill();g.globalAlpha/=.6;}
  operator(g,x,y,{dim});if(k>=1&&!dim)text(g,'FIRST!',150,y-16,{size:14,col:YEL,alpha:Math.min(1,(ph-dur)*5)});});}
/** One shot each: the perk lane knocks off a bigger chunk of health. */
function damage(g,t,{mult,label,boss=false}){lanes(g,label);const P=1.8,ph=phase(t,P),fly=.35;
 for(const [y,m,dim] of [[TOP,1,true],[BOT,mult,false]])dimmed(g,dim,()=>{operator(g,22,y,{dim});const rx=boss?136:140;
  if(ph<fly)bullet(g,36+(rx-14-36)*(ph/fly),y);const after=ph-fly,hp=after<0?1:1-.32*m;
  roach(g,rx,y,{t,boss,s:boss?1.5:1,hit:after>=0&&after<.08?1:0});bar(g,rx-22,y+(boss?13:10),44,hp,{col:RED,h:5,ghost:after>=0&&after<.4?1:null});
  spark(g,rx-12,y,after);pop(g,`-${Math.round(20*m)}`,rx+24,y-6,after,{col:dim?WHITE:YEL,size:dim?14:18});});}
/** Several shots; crits burst with a big yellow number. */
function crit(g,t,{pattern,label,mult=1}){headline(g,label);const P=2.4,shots=4,ph=phase(t,P),y=64,rx=140,fly=.25,gap=P/shots;operator(g,24,y);let flash=0;
 for(let i=0;i<shots;i++){const st=i*gap,age=ph-st;if(age>=0&&age<fly)bullet(g,38+(rx-50)*(age/fly),y);const after=age-fly;if(after>=0&&after<.08)flash=1;
  if(pattern[i]){if(after>=0&&after<.3){ring(g,rx,y,10+after*70,YEL,1-after/.3,3);}pop(g,`CRIT ${Math.round(24*mult)}`,rx,y-22,after,{col:YEL,size:22,life:.6});}
  else pop(g,String(Math.round(12*mult)),rx+4,y-18,after,{col:WHITE,size:14,life:.5});}
 roach(g,rx,y,{t,hit:flash});}
/** Shot goes through roaches in a line. */
function pierce(g,t,{count,bounce=false,label}){headline(g,label);const P=2,ph=phase(t,P),y=66,xs=[96,128,160],speed=200,sx=36;operator(g,22,y);
 const stopX=xs[count-1]+4,end=(stopX-sx)/speed,bx=sx+Math.min(ph,end)*speed;
 if(ph<end)bullet(g,bx,y,{len:12});
 xs.forEach((x,i)=>{const hitAt=(x-sx)/speed,after=ph-hitAt;const touched=i<count;roach(g,x,y,{t,hit:touched&&after>=0&&after<.1?1:0});if(touched){spark(g,x,y,after);pop(g,'HIT',x,y-16,after,{col:YEL,size:14});}});
 if(bounce){const bx2=170,by2=26,after=ph-end,dur=.25;roach(g,bx2,by2,{t,s:.9,hit:after>dur&&after<dur+.1?1:0});if(after>=0&&after<dur){const k=after/dur;bullet(g,stopX+(bx2-stopX)*k,y+(by2-y)*k,{angle:Math.atan2(by2-y,bx2-stopX)});}spark(g,bx2,by2,after-dur);}}
/** Hit one roach, the bullet bounces to another for half damage. */
function ricochet(g,t,{label}){headline(g,label);const P=1.9,ph=phase(t,P),A=[118,72],B=[172,30],t1=.4,t2=.3;operator(g,22,72);
 if(ph<t1)bullet(g,36+(A[0]-10-36)*(ph/t1),72);const a1=ph-t1,a2=a1-t2;
 if(a1>=0&&a1<t2){const k=a1/t2;bullet(g,A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,{angle:Math.atan2(B[1]-A[1],B[0]-A[0])});}
 roach(g,...A,{t,hit:a1>=0&&a1<.08?1:0});roach(g,...B,{t,hit:a2>=0&&a2<.08?1:0});spark(g,A[0]-8,A[1],a1);spark(g,B[0],B[1],a2);
 pop(g,'20',A[0],A[1]-16,a1,{size:14});pop(g,'+10',B[0],B[1]-16,a2,{col:YEL,size:18});}
/** Kill one roach, lightning jumps to two more. */
function arc(g,t,{label}){headline(g,label);const P=2.1,ph=phase(t,P),M=[118,66],others=[[170,32],[172,96]],fly=.38;operator(g,22,66);
 if(ph<fly)bullet(g,36+(M[0]-10-36)*(ph/fly),66);const after=ph-fly;
 roach(g,...M,{t,hit:after>=0&&after<.06?1:0,dead:after>0?Math.min(1,after/.35):0});
 for(const o of others){roach(g,...o,{t,hit:after>.05&&after<.35&&Math.floor(after*20)%2===0?1:0});if(after>=0&&after<.4)zap(g,M[0],M[1],o[0],o[1],t,1-after/.4);pop(g,'ϟ',o[0],o[1]-16,after-.05,{col:CYAN,size:18});}
 pop(g,'KILL',M[0],M[1]-18,after,{col:YEL,size:15});}
/** Kill one roach, it bursts and hurts the ones around it. */
function burst(g,t,{label,big=false}){headline(g,label);const P=2.2,ph=phase(t,P),C=[128,66],near=[[158,44],[160,90],[100,92],[98,40]],fly=.38,R=big?46:36;operator(g,22,66);
 if(ph<fly)bullet(g,36+(C[0]-12-36)*(ph/fly),66);const after=ph-fly;
 roach(g,...C,{t,hit:after>=0&&after<.06?1:0,dead:after>0?1:0});boom(g,...C,after,{r:R});
 for(const n of near){const a=after-.08;const killed=big&&a>.15;roach(g,...n,{t,hit:a>=0&&a<.12?1:0,dead:killed?Math.min(1,(a-.15)/.3):0});pop(g,big?'KILL':'-8',n[0],n[1]-14,a,{col:ORANGE,size:14});}}
/** Count shots; every Nth one explodes. */
function blast(g,t,{every,label}){headline(g,label);const gap=.42,P=every*gap+.6,ph=phase(t,P),y=66,rx=158,fly=.22;operator(g,24,y);let flash=0;
 for(let i=0;i<every;i++){const st=i*gap,age=ph-st;if(age>=0&&age<fly)bullet(g,38+(rx-50)*(age/fly),y,{col:i===every-1?ORANGE:YEL,len:i===every-1?12:8});const after=age-fly;if(after>=0&&after<.08)flash=1;
  if(i===every-1){boom(g,rx,y,after,{r:34,life:.5});pop(g,'BOOM',rx,y-26,after,{col:ORANGE,size:22});}else{spark(g,rx-10,y,after);pop(g,String(i+1),rx,y-20,after,{size:15,life:.45});}}
 roach(g,rx,y,{t,hit:flash});roach(g,rx+22,y-22,{t,s:.8,hit:flash});roach(g,rx+22,y+22,{t,s:.8,hit:flash});
 for(let i=0;i<every;i++){const fired=ph>=i*gap;g.fillStyle=fired?(i===every-1?ORANGE:YEL):'#2b2924';g.fillRect(16+i*10,92,7,9);g.strokeStyle='#000';g.lineWidth=1.5;g.strokeRect(16+i*10,92,7,9);}}
/** Kill roaches one by one; every Nth kill refills the magazine. */
function scavenge(g,t,{every,amount,label}){headline(g,label);const gap=.5,P=every*gap+.9,ph=phase(t,P),y=64,fly=.2,targets=[];for(let i=0;i<every;i++)targets.push([150+(i%2)*18,30+i*(64/Math.max(1,every-1))]);operator(g,26,y);
 let ammo=.35;targets.forEach(([x,ty],i)=>{const st=i*gap,age=ph-st,after=age-fly;if(age>=0&&age<fly){const k=age/fly;bullet(g,40+(x-40)*k,y+(ty-y)*k,{angle:Math.atan2(ty-y,x-40)});}
  roach(g,x,ty,{t,s:.85,hit:after>=0&&after<.06?1:0,dead:after>0?Math.min(1,after/.3):0});pop(g,String(i+1),x,ty-14,after,{size:14,life:.5});
  if(i===every-1&&after>=0){const k=Math.min(1,after/.45);if(k<1){text(g,`+${amount}`,x+(30-x)*k,ty+(y-ty)*k-10,{col:YEL,size:18});}else{ammo=.35+amount*.06;pop(g,`+${amount} AMMO`,40,y-26,after-.45,{col:YEL,size:16,life:.6});}}});
 bar(g,10,84,40,ammo,{col:YEL,h:7});text(g,'AMMO',30,98,{size:11,col:GREY});}
/** Kill roaches and/or clear the room; green health flows to the operator. */
function heal(g,t,{perKill=0,onClear=0,label}){headline(g,label);const P=2.6,ph=phase(t,P),y=66,ox=30,kills=[[150,40],[158,90]],gap=.55,fly=.2;let hp=.4;operator(g,ox,y,{glow:0});
 kills.forEach(([x,ky],i)=>{const st=.1+i*gap,age=ph-st,after=age-fly;if(age>=0&&age<fly){const k=age/fly;bullet(g,44+(x-44)*k,y+(ky-y)*k,{angle:Math.atan2(ky-y,x-44)});}
  roach(g,x,ky,{t,s:.85,hit:after>=0&&after<.06?1:0,dead:after>0?Math.min(1,after/.3):0});
  if(perKill&&after>=0){const k=Math.min(1,after/.4);if(k<1)text(g,'✚',x+(ox-x)*k,ky+(y-ky)*k,{col:GREEN,size:16});else{hp+=perKill>=3?.12:.05;pop(g,`+${perKill}`,ox,y-30,after-.4,{col:GREEN,size:16});}}});
 if(onClear){const clearAt=.1+kills.length*gap+.35,a=ph-clearAt;if(a>=0){text(g,'ROOM CLEAR',126,40,{size:20,col:YEL,alpha:Math.min(1,a*6)*(a>.9?Math.max(0,1-(a-.9)*4):1)});const k=Math.min(1,Math.max(0,(a-.25)/.4));hp+=k*(onClear>=40?.4:.25);if(k>0&&k<1)ring(g,ox,y,12+k*16,GREEN,1-k,3);pop(g,`+${onClear}`,ox,y-30,a-.25,{col:GREEN,size:18,life:.8});}}
 bar(g,ox-20,y-22,40,hp,{col:GREEN,h:5});}
/** A roach bites; the perk lane loses less health. */
function armor(g,t,{mult,label}){lanes(g,label);const P=1.8,ph=phase(t,P),bite=.45;
 for(const [y,m,dim] of [[TOP,1,true],[BOT,mult,false]])dimmed(g,dim,()=>{const ox=76,lunge=ph<bite?Math.pow(ph/bite,3):Math.max(0,1-(ph-bite)*2.5),rx=150-(150-96)*lunge,after=ph-bite;
  operator(g,ox,y,{dim,angle:0});roach(g,rx,y,{t});if(!dim)shield(g,ox+14,y,after>=0&&after<.5?1-after/.5:0);
  const loss=.3*m,hp=after<0?.9:.9-loss;bar(g,ox-20,y+12,40,hp,{col:GREEN,h:5,ghost:after>=0&&after<.4?.9:null});pop(g,`-${Math.round(20*m)}`,ox+44,y-8,after,{col:dim?RED:YEL,size:dim?16:18});
  if(after>=0&&after<.1){g.save();g.globalAlpha*=.5;g.fillStyle=RED;g.beginPath();g.arc(ox,y,10,0,TAU);g.fill();g.restore();}});}
/** Max health bar grows longer. */
function maxHealth(g,t,{bonus,label,armored=false}){headline(g,label);const P=2.4,ph=phase(t,P),k=Math.min(1,Math.max(0,(ph-.5)/.5)),base=90,extra=bonus*1.1;operator(g,100,52,{glow:k>0&&k<1?(1-k)*.6:0});
 const x=100-(base+extra*k)/2;bar(g,x,78,base+extra*k,1,{col:GREEN,h:10});g.fillStyle='#000';g.fillRect(x+base,77,2,12);
 if(armored)shield(g,122,48,k);pop(g,`+${bonus} MAX HP`,100,40,ph-.6,{col:GREEN,size:18,life:1.2});
 if(ph>.5&&ph<1.2)ring(g,100,52,10+(ph-.5)*40,GREEN,1-(ph-.5)/.7,3);}
/** Combo timer drains; the perk lane holds it twice as long. */
function combo(g,t,{mult,label}){lanes(g,label);const P=2.6,ph=phase(t,P),hold=1.1;
 for(const [y,m,dim] of [[TOP,1,true],[BOT,mult,false]])dimmed(g,dim,()=>{const left=Math.max(0,1-ph/(hold*m));operator(g,22,y,{dim});
  text(g,left>0?'x3':'x0',62,y,{size:22,col:left>0?(dim?WHITE:YEL):GREY});bar(g,82,y-4,96,left,{col:dim?GREY:YEL,h:8});if(left<=0)text(g,'LOST',130,y-14,{size:12,col:RED});});}
/** Dodge roll; the perk lane's dodge recharges faster and reloads rounds. */
function dodge(g,t,{mult,label,ammo=0}){lanes(g,label);const P=2.4,ph=phase(t,P),roll=.25,cd=1.6;
 for(const [y,m,dim] of [[TOP,1,true],[BOT,mult,false]])dimmed(g,dim,()=>{const k=Math.min(1,ph/roll),x=26+k*44;
  if(k<1)for(let i=1;i<=3;i++){g.save();g.globalAlpha*=.25*(1-i/4);operator(g,x-i*9,y,{dim});g.restore();}
  operator(g,x,y,{dim,angle:k<1?k*TAU:0});const charge=Math.min(1,Math.max(0,(ph-roll)/(cd/m)));bar(g,96,y-4,60,charge,{col:dim?GREY:CYAN,h:8});
  text(g,charge>=1?'READY':'',178,y,{size:12,col:dim?WHITE:CYAN});if(ammo&&!dim)pop(g,`+${ammo} AMMO`,x,y-18,ph-roll,{col:YEL,size:14,life:.8});});}

/** A frame that shows the payoff, used when motion is reduced. */
const STILL={fireRate:()=>1.05,reload:()=>1.3,move:()=>2.1,damage:()=>.45,crit:()=>1.55,pierce:o=>o.bounce?.95:.7,ricochet:()=>.78,arc:()=>.55,burst:()=>.6,blast:o=>(o.every-1)*.42+.32,scavenge:o=>(o.every-1)*.5+.9,heal:o=>o.onClear?2.05:.8,armor:()=>.6,maxHealth:()=>1.4,combo:()=>1.5,dodge:()=>1.2};
export function perkStillTime(id){const entry=PERK_PREVIEWS[id];return entry?STILL[entry[0]](entry[1]):0;}
const SCENES={fireRate,reload,move,damage,crit,pierce,ricochet,arc,burst,blast,scavenge,heal,armor,maxHealth,combo,dodge};
/** Perk id -> [scene, options]. Every perk in run-perks.js has one. */
export const PERK_PREVIEWS=Object.freeze({
 rapid:['fireRate',{boost:1.2,label:'+20% FIRE RATE'}],
 reload:['reload',{mult:.7,label:'30% FASTER RELOAD'}],
 heavy:['damage',{mult:1.15,label:'+15% DAMAGE'}],
 pierce:['pierce',{count:2,label:'GOES THROUGH 1 MORE'}],
 keen:['crit',{pattern:[0,0,1,0],label:'MORE CRITS'}],
 volatile:['burst',{label:'KILLS EXPLODE'}],
 scavenger:['scavenge',{every:3,amount:4,label:'EVERY 3RD KILL = AMMO'}],
 leech:['heal',{perKill:1,label:'HEAL ON KILL'}],
 medic:['heal',{onClear:20,label:'HEAL ON ROOM CLEAR'}],
 fleet:['move',{mult:1.1,label:'+10% SPEED'}],
 thick:['armor',{mult:.85,label:'-15% DAMAGE TAKEN'}],
 momentum:['combo',{mult:2,label:'COMBO LASTS 2X'}],
 ricochet:['ricochet',{label:'SHOTS BOUNCE'}],
 arc:['arc',{label:'KILLS CHAIN LIGHTNING'}],
 blast:['blast',{every:5,label:'5TH SHOT EXPLODES'}],
 slip:['dodge',{mult:2,ammo:5,label:'DODGE 2X + RELOAD'}],
 tank:['maxHealth',{bonus:25,label:'BIGGER HEALTH BAR'}],
 hunter:['damage',{mult:1.35,boss:true,label:'+35% VS BIG ROACHES'}],
 storm:['fireRate',{boost:1.35,arc:true,label:'FASTER + LIGHTNING'}],
 juggernaut:['maxHealth',{bonus:60,armored:true,label:'+60 HP + ARMOR'}],
 vampire:['heal',{perKill:3,onClear:40,label:'BIG HEALS'}],
 deadeye:['crit',{pattern:[1,0,1,0],mult:1.3,label:'CRITS + DAMAGE'}],
 ghost:['move',{mult:1.22,label:'+22% SPEED'}],
 demolition:['burst',{big:true,label:'KILLS BLOW UP ALL'}],
 bottomless:['scavenge',{every:2,amount:6,label:'EVERY 2ND KILL = AMMO'}],
 pinball:['pierce',{count:3,bounce:true,label:'THROUGH 2 + BOUNCE'}]
});

/** Draws one frame of a perk's cartoon at time t (seconds). Returns false for unknown perks. */
export function drawPerkPreview(g,id,t=0){const entry=PERK_PREVIEWS[id];if(!entry||!g)return false;const [scene,options]=entry;g.save();floor(g);SCENES[scene](g,Math.max(0,t),options);g.restore();return true;}

/** Owns the preview canvases of the open picker and one shared animation loop. */
export function createPerkPreviewPlayer({still=()=>false,now=()=>performance.now(),raf=cb=>requestAnimationFrame(cb),cancel=id=>cancelAnimationFrame(id)}={}){
 let items=[],frame=0,start=0;
 function canvasFor(id){const canvas=document.createElement('canvas');canvas.className='perk-preview';canvas.width=W*2;canvas.height=H*2;canvas.setAttribute('aria-hidden','true');canvas.dataset.perk=id;return canvas;}
 function paint(t){for(const item of items){const g=item.canvas.getContext('2d');if(!g)continue;g.setTransform(2,0,0,2,0,0);drawPerkPreview(g,item.id,t);}}
 function tick(){frame=0;if(!items.length)return;paint((now()-start)/1000);frame=raf(tick);}
 return {
  create(id){const canvas=canvasFor(id);items.push({id,canvas});return canvas;},
  play(){if(frame)cancel(frame);frame=0;start=now();if(!items.length)return;if(still()){for(const item of items){const g=item.canvas.getContext('2d');if(g){g.setTransform(2,0,0,2,0,0);drawPerkPreview(g,item.id,perkStillTime(item.id));}}return;}frame=raf(tick);},
  stop(){if(frame)cancel(frame);frame=0;items=[];},
  get size(){return items.length;}
 };
}
/** Drawing kit shared with rank-preview.js (Rank unlock cartoons). */
export const PREVIEW_KIT=Object.freeze({W,H,TAU,YEL,WHITE,GREY,RED,GREEN,CYAN,ORANGE,floor,text,pop,operator,roach,bullet,bar,ring,spark,zap,boom,shield,chip,headline,phase});
