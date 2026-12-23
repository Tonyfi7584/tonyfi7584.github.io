// The cat, the snow and their two small desktops. Used by the home page, Miaomiao and Chuxue.
const spare={},$=i=>document.getElementById(i)||(spare[i]??=document.createElement('button')),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- the cat: the original public-domain sprites, 32 frames of 32x32
const cat=$('cat'),K=matchMedia('(min-width:820px)').matches?2:1.6;
const F={sit:[0,0],wash:[1,0],scratch:[2,3],yawn:[4,4],sleep:[5,6],awake:[7,7],U:[8,9],D:[10,11],L:[12,13],R:[14,15],UL:[16,17],UR:[18,19],DL:[20,21],DR:[22,23]};
let cx=0,cy=0,mx=0,my=0,on=false,st='sleep',n=0,tick=0,dog=false,seen=false;
const set=s=>{if(s!==st){st=s;n=0}};
const draw=()=>{cat.hidden=!on;if(!on)return;const f=F[st][st==='sleep'?(tick>>2)&1:tick&1];cat.style.backgroundPosition=-32*f+'px 0';cat.style.transform=`translate(${Math.round(cx-16)}px,${Math.round(cy-32)}px) scale(${K})`};
const bed=()=>{const r=$('catb').getBoundingClientRect();return[r.left+scrollX+34,r.top+scrollY+2]};
const home=()=>{[cx,cy]=bed()};
const goal=(x,y)=>{mx=Math.min(Math.max(x+scrollX,24),document.documentElement.clientWidth-24);my=Math.min(y+scrollY+20,document.documentElement.scrollHeight-4)};
function step(){tick++;n++;
  if(!on){draw();return}
  const dx=mx-cx,dy=my-cy,d=Math.hypot(dx,dy),far=d>26;
  if(st==='sleep'||st==='sit'||st==='wash'||st==='scratch'||st==='yawn'){
    if(far)set('awake');
    else if(st==='sit'&&n>5)set('wash');else if(st==='wash'&&n>12)set('scratch');else if(st==='scratch'&&n>5)set('yawn');else if(st==='yawn'&&n>7)set('sleep');
  }else if(st==='awake'){if(n>3)set('R')}
  else if(!far)set('sit');
  if(!['sleep','sit','wash','scratch','yawn','awake'].includes(st)){
    const v=Math.min(d,d>900?70:d>400?36:19);cx+=dx/d*v;cy+=dy/d*v;
    const a=Math.atan2(dy,dx)*180/Math.PI;
    set(a>-22&&a<=22?'R':a>22&&a<=67?'DR':a>67&&a<=112?'D':a>112&&a<=157?'DL':a<=-22&&a>-67?'UR':a<=-67&&a>-112?'U':a<=-112&&a>-157?'UL':'L');
  }
  draw()}
home();draw();addEventListener('resize',()=>{if(!on){home();draw()}});addEventListener('load',()=>{if(!on){home();draw()}});document.fonts&&document.fonts.ready.then(()=>{if(!on){home();draw()}});
setInterval(()=>{if(!document.hidden)step()},125);
const look=(x,y)=>{if(on)goal(x,y)};
addEventListener('pointermove',e=>look(e.clientX,e.clientY),{passive:true});
addEventListener('pointerdown',e=>look(e.clientX,e.clientY),{passive:true});
$('catb').onclick=e=>{on=!on;$('catb').textContent=on?(dog?'Call the dog back':'Call the cat back'):(dog?'Let the dog out':'Let the cat out');if(on)goal(e.clientX||cx+80,e.clientY||cy-scrollY);else{[cx,cy]=bed();set('sleep');draw()}};
// ---- the snow
const cv=$('snow'),g=cv.getContext('2d');let W,H,fl=[],want=0,run=false,drift=[],pr=1;
const size=()=>{pr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*pr;cv.height=H*pr;g.setTransform(pr,0,0,pr,0,0);drift=new Float32Array(Math.ceil(W/4)+2)};size();addEventListener('resize',size);
const flake=y=>({x:Math.random()*W,y,r:1+Math.random()*2.4,v:.5+Math.random()*1.1,p:Math.random()*7,w:.3+Math.random()*.7});
function fall(){g.clearRect(0,0,W,H);
  if(fl.length<want&&Math.random()<.7)fl.push(flake(-6));
  g.fillStyle='#fff';g.strokeStyle='#5c708388';g.lineWidth=.6;
  for(let i=fl.length;i--;){const f=fl[i];f.p+=.018;f.y+=f.v*(want>200?2:1);f.x+=Math.sin(f.p)*f.w;
    const b=Math.max(0,Math.min(drift.length-1,f.x/4|0));
    if(f.y>H-drift[b]){if(want&&drift[b]<(want>200?120:26)){for(let j=-3;j<4;j++)if(b+j>=0&&b+j<drift.length)drift[b+j]+=f.r*.16*(4-Math.abs(j))/4}
      if(want)fl[i]=flake(-6);else fl.splice(i,1);continue}
    g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill();if(f.y<H)g.stroke()}
  let deep=0;for(let i=0;i<drift.length;i++){if(!want)drift[i]*=.985;deep=Math.max(deep,drift[i])}
  if(deep>.3){for(let i=1;i<drift.length-1;i++)drift[i]=drift[i]*.98+(drift[i-1]+drift[i+1])*.01;g.fillStyle='#eef3f6';g.beginPath();g.moveTo(0,H);for(let i=0;i<drift.length;i++)g.lineTo(i*4,H-drift[i]);g.lineTo(W,H);g.fill()}
  if(want||fl.length||deep>.3)requestAnimationFrame(fall);else{run=false;g.clearRect(0,0,W,H)}}
const snow=k=>{want=k;$('snowb').textContent=k?'Enough snow':'Let it snow';if(!run){run=true;fall()}};
$('snowb').onclick=()=>{desks.go=true;snow(want?0:Math.min(150,W/7|0))};
// ---- two small desktops. They run while they are on screen
const desks={go:!calm};
const WIN=[[150,150,470,330,'#eef1f3','#d5dbe0'],[700,250,430,300,'#1b232b','#2a3540'],[520,470,330,190,'#f6efe0','#e6dcc6']];
function desktop(c,w){const k=c.createLinearGradient(0,0,0,800);k.addColorStop(0,'#1b2731');k.addColorStop(1,'#3d5163');c.fillStyle=k;c.fillRect(0,0,1280,800);
  c.fillStyle='#2c3d4b';c.beginPath();c.moveTo(0,560);c.bezierCurveTo(260,580,420,730,640,730);c.bezierCurveTo(860,730,1040,590,1280,540);c.lineTo(1280,800);c.lineTo(0,800);c.fill();
  c.fillStyle='#0f161ccc';c.fillRect(0,0,1280,34);c.fillStyle='#ffffffb0';for(const[x,l]of[[24,18],[62,64],[142,44],[202,52],[1130,36],[1182,74]]){c.beginPath();c.roundRect(x,12,l,10,5);c.fill()}
  for(const[x,y,W,H,bg,bar]of w){c.save();c.shadowColor='#0008';c.shadowBlur=34;c.shadowOffsetY=14;c.fillStyle=bg;c.beginPath();c.roundRect(x,y,W,H,12);c.fill();c.restore();
    c.fillStyle=bar;c.beginPath();c.roundRect(x,y,W,34,[12,12,0,0]);c.fill();['#e5695e','#e9b44c','#6fb56a'].forEach((q,i)=>{c.fillStyle=q;c.beginPath();c.arc(x+20+i*20,y+17,6,0,7);c.fill()});
    c.fillStyle=bg==='#1b232b'?'#ffffff26':'#1a232c24';for(let i=0,yy=y+60;yy<y+H-24;yy+=26,i++){c.beginPath();c.roundRect(x+24,yy,(W-48)*[.9,.72,.84,.4,.78,.62,.88,.5,.7][i%9],10,5);c.fill()}}}
const still=(cv,w)=>{const o=document.createElement('canvas');o.width=1280;o.height=800;desktop(o.getContext('2d'),w);return o};
const run2=(id,frame)=>{const cv=$(id),c=cv.getContext('2d');let vis=false,last=0,once=false;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(cv);
  let on=false;const loop=t=>{if(on&&t!==0&&t-last<0)return;if(!vis){on=false;return}const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(desks.go||!once){frame(c,desks.go?dt:0,cv);once=true}requestAnimationFrame(loop)}};
// the cat's desktop
if(document.getElementById('cats')){const bg=still(0,WIN),im=new Image(),dg=new Image();im.src='/img/neko.png';dg.src='/img/dog.png';let x=330,y=690,px=900,py=300,tx=900,ty=300,acc=0,tk=0,s='sleep',m=0,user=0,rest=1.2,T=0;
 const cv=$('cats');const mv=e=>{const r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*1280;ty=(e.clientY-r.top)/r.height*800;user=T+3};cv.addEventListener('pointermove',mv);cv.addEventListener('pointerdown',mv);
 const S=q=>{if(q!==s){s=q;m=0}};
 run2('cats',(c,dt)=>{T+=dt;rest-=dt;if(T>user&&rest<0){tx=140+Math.random()*1000;ty=150+Math.random()*560;rest=Math.random()<.35?9:2.6+Math.random()*2.5}
  const e=1-Math.exp(-dt*(T<user?18:3.2));px+=(tx-px)*e;py+=(ty-py)*e;acc+=dt;
  while(acc>.125){acc-=.125;tk++;m++;const dx=px-x,dy=py+26-y,d=Math.hypot(dx,dy),far=d>46;
   if(['sleep','sit','wash','scratch','yawn'].includes(s)){if(far)S('awake');else if(s==='sit'&&m>5)S('wash');else if(s==='wash'&&m>12)S('scratch');else if(s==='scratch'&&m>5)S('yawn');else if(s==='yawn'&&m>7)S('sleep')}
   else if(s==='awake'){if(m>3)S('R')}else if(!far)S('sit');
   if(!['sleep','sit','wash','scratch','yawn','awake'].includes(s)){const v=Math.min(d,38);x+=dx/d*v;y+=dy/d*v;const a=Math.atan2(dy,dx)*180/Math.PI;S(a>-22&&a<=22?'R':a>22&&a<=67?'DR':a>67&&a<=112?'D':a>112&&a<=157?'DL':a<=-22&&a>-67?'UR':a<=-67&&a>-112?'U':a<=-112&&a>-157?'UL':'L')}}
  c.drawImage(bg,0,0);c.imageSmoothingEnabled=false;const f=F[s][s==='sleep'?(tk>>2)&1:tk&1];const q=dog?dg:im;if(q.complete)c.drawImage(q,f*32,0,32,32,Math.round(x-48),Math.round(y-96),96,96);
  c.save();c.translate(px,py);c.scale(1.7,1.7);c.fillStyle='#fff';c.strokeStyle='#10161b';c.lineWidth=1.3;c.beginPath();c.moveTo(0,0);c.lineTo(0,17);c.lineTo(4,13.4);c.lineTo(6.8,19.6);c.lineTo(9.6,18.4);c.lineTo(6.9,12.4);c.lineTo(12.2,12.2);c.closePath();c.fill();c.stroke();c.restore()})}
// the snow's desktop, with the plow
if(document.getElementById('snows')){const bg=still(0,WIN.slice(0,2)),N=430,ground=new Float32Array(N),tops=WIN.slice(0,2).map(w=>({x:w[0]+4,y:w[1],h:new Float32Array(Math.ceil((w[2]-8)/3))})),fs=[];
 const nf=y=>({x:Math.random()*1340-30,y,r:1.4+Math.random()*3,v:44+Math.random()*70,p:Math.random()*7});for(let i=0;i<170;i++)fs.push(nf(Math.random()*800));
 for(let i=0;i<N;i++)ground[i]=10+4*Math.sin(i/31)+3*Math.sin(i/11);tops.forEach(t=>t.h.forEach((_,i)=>{const e=Math.min(i,t.h.length-1-i);t.h[i]=Math.min(7,e*.8)}));
 let plow=null,wait=5,T=0;
 const land=(h,i,a,cap)=>{for(let j=-3;j<4;j++)if(h[i+j]!==undefined&&h[i+j]<cap)h[i+j]+=a*(4-Math.abs(j))/16};
 const pile=(c,h,x0,y0)=>{c.fillStyle='#f3f7fa';c.beginPath();c.moveTo(x0,y0+1);for(let i=0;i<h.length;i++)c.lineTo(x0+i*3,y0-h[i]);c.lineTo(x0+(h.length-1)*3,y0+1);c.fill()};
 const poly=(c,q)=>{c.beginPath();q.forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.closePath()};
 const gv=(c,y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const cap=(c,a,b,y,h)=>{c.fillStyle='#f3f7fa';c.beginPath();c.moveTo(a,y);c.bezierCurveTo(a,y+h,a+3,y+h*1.1,a+(b-a)*.3,y+h);c.bezierCurveTo(a+(b-a)*.55,y+h*1.25,b-4,y+h*.9,b,y);c.fill()};
 // y points up in here, and the blade tip is at 184, as in the app
 function truck(c,p){const oT='#ff9a2e',oB='#d96a0b',dk='#1f2024',box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},rr=(x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},ci=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  c.save();c.translate(p.x-184*1.5,800);c.scale(1.5,-1.5);box(6,15,150,6,dk);
  poly(c,[[11,21],[11,54],[87,54],[87,21]]);c.fillStyle=gv(c,54,21,oT,oB);c.fill();box(11,50,76,4,'#a84e05');cap(c,12,86,54,4);
  poly(c,[[88,21],[88,70],[91,73],[120,73],[128,52],[130,50],[130,21]]);c.fillStyle=gv(c,73,21,oT,oB);c.fill();
  const gl=[[96,50],[96,68],[118,68],[125,50]];poly(c,gl);c.fillStyle=gv(c,68,50,'#bfe3f7','#5f9cc4');c.fill();c.save();poly(c,gl);c.clip();poly(c,[[99,50],[104,50],[110,68],[105,68]]);c.fillStyle='#ffffff59';c.fill();
  c.translate(107,50);c.scale(1.12,1.12);c.translate(-115.5,-50);rr(110,50,11,6,2.5,'#1d2b45');ci(115.5,57.5,3.6,'#1d2b45');c.fillStyle='#c62828';c.beginPath();c.ellipse(115.5,58.6,3.7,4.4,0,0,Math.PI);c.fill();rr(111.5,57.8,8,2,1,'#9e1d1d');ci(115.5,64,1.3,'#fff');c.restore();
  c.strokeStyle='#0004';c.lineWidth=.8;c.beginPath();c.moveTo(96,22);c.lineTo(96,48);c.lineTo(124,48);c.stroke();rr(112,40,6,2,1,dk);cap(c,91,119,73,3.5);
  const lit=Math.sin(T*11)>0;if(lit){const g=c.createRadialGradient(110,77.5,0,110,77.5,26);g.addColorStop(0,'#ffa6008c');g.addColorStop(1,'#ffa60000');c.fillStyle=g;c.fillRect(80,50,60,60)}
  c.fillStyle=lit?'#ffa000':'#8a5200';c.beginPath();c.moveTo(106.4,74.5);c.lineTo(106.4,77);c.arc(110,77,3.6,Math.PI,0,true);c.lineTo(113.6,74.5);c.fill();rr(-3,15.6,11,2.6,1.2,'#8a9098');
  poly(c,[[130,21],[130,50],[150,46],[154,40],[154,21]]);c.fillStyle=gv(c,50,21,oT,oB);c.fill();box(150,27,4,2,dk);box(150,31,4,2,dk);rr(148.6,35.2,6,6,1.2,dk);rr(149.6,36.2,4.4,4,.8,'#fff3b0');
  box(152,12,12,6,dk);c.strokeStyle='#c3c8ce';c.lineWidth=2.5;c.beginPath();c.moveTo(156,18);c.lineTo(166,34);c.stroke();
  c.save();c.translate(-3,0);c.beginPath();c.moveTo(164,0);c.lineTo(180,0);c.bezierCurveTo(170,17.5,172,40,184,50);c.lineTo(175,51);c.bezierCurveTo(166,35,162,15,164,0);c.closePath();c.fillStyle=gv(c,50,0,oT,'#c45f08');c.fill();c.strokeStyle='#0007';c.lineWidth=1.2;c.stroke();box(163,0,19,3,dk);
  if(p.load>.5){const q=Math.min(28,5+Math.sqrt(p.load)*2.4);c.beginPath();c.rect(0,0,400,200);c.save();c.clip();c.fillStyle='#f3f7fa';c.beginPath();c.ellipse(178-q*.2+q*.8,-q*.35+q*.65,q*.8,q*.65,0,0,7);c.fill();c.restore()}c.restore();
  for(const X of[40,132]){ci(X,15,15,'#18191c');c.save();c.translate(X,15);c.rotate(-p.go/22);c.fillStyle='#2c2e33';for(let k=0;k<14;k++){c.rotate(Math.PI/7);c.fillRect(12.8,-1.4,2.4,2.8)}c.fillStyle='#a7adb4';c.beginPath();c.arc(0,0,7.8,0,7);c.fill();c.fillStyle='#5d636b';for(let k=0;k<6;k++){c.rotate(Math.PI/3);c.beginPath();c.arc(4.8,0,.9,0,7);c.fill()}c.beginPath();c.arc(0,0,2.4,0,7);c.fill();c.restore();c.strokeStyle=dk;c.lineWidth=2.2;c.beginPath();c.arc(X,15,17.5,Math.PI/9,Math.PI*8/9);c.stroke()}
  c.restore()}
 run2('snows',(c,dt)=>{T+=dt;wait-=dt;
  for(const f of fs){f.p+=dt*1.6;f.y+=f.v*dt;f.x+=Math.sin(f.p)*16*dt+7*dt;let hit=false;
   for(const t of tops){const i=(f.x-t.x)/3|0;if(i>=0&&i<t.h.length&&f.y>t.y-t.h[i]&&f.y-f.v*dt<=t.y-t.h[i]+2){const e=Math.min(i,t.h.length-1-i);land(t.h,i,f.r*.5,Math.min(20,e*1.1));hit=true;break}}
   if(!hit){const i=Math.max(0,Math.min(N-1,f.x/3|0));if(f.y>800-ground[i]){land(ground,i,f.r*.8,44);hit=true}}if(hit)Object.assign(f,nf(-8))}
  for(let i=1;i<N-1;i++)ground[i]=ground[i]*.96+(ground[i-1]+ground[i+1])*.02;
  if(!plow&&wait<0)plow={x:-10,go:0,load:0};
  if(plow){const v=150*dt;plow.x+=v;plow.go+=v;const e=Math.min(N,(plow.x-6)/3|0);for(let i=Math.max(0,e-8);i<e;i++){plow.load+=ground[i]*.12;ground[i]=Math.min(ground[i],1.5)}if(plow.x>1280+300){plow=null;wait=13}}
  c.drawImage(bg,0,0);tops.forEach(t=>pile(c,t.h,t.x,t.y));pile(c,ground,0,800);if(plow)truck(c,plow);
  c.fillStyle='#fff';for(const f of fs){c.globalAlpha=.55+f.r*.1;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}c.globalAlpha=1})}
// ---- type snow, meow or woof
let typed='';addEventListener('keydown',e=>{if(e.key.length!==1)return;typed=(typed+e.key.toLowerCase()).slice(-6);
  if(typed.endsWith('snow'))snow(want?0:420);
  if(typed.endsWith('woof')||typed.endsWith('meow')){dog=typed.endsWith('woof');cat.style.backgroundImage=`url(/img/${dog?'dog':'neko'}.png)`;if(!on)$('catb').click();else $('catb').textContent=dog?'Call the dog back':'Call the cat back'}});
