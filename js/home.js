// ---- the free apps take turns
{const S=[...document.querySelectorAll('.slides>*')],P=[...document.querySelectorAll('.shots>*')],D=[...document.querySelectorAll('.dot')],b=$('pause');let k=0,play=!calm;
 const show=i=>{k=i;[S,P].forEach(a=>a.forEach((e,j)=>e.classList.toggle('on',j===i)));D.forEach((e,j)=>e.setAttribute('aria-pressed',j===i))};
 const label=()=>{b.textContent=play?'Pause':'Play'};label();
 D.forEach((e,i)=>e.onclick=()=>{play=false;label();show(i)});b.onclick=()=>{play=!play;label()};
 setInterval(()=>{if(play&&!document.hidden)show((k+1)%S.length)},7000)}
// ---- if you are reading this you have already found them
$('xiao').onclick=()=>{const b=$('xiao');b.k=(b.k||0)+1;b.style.transform=b.k%5?`scale(${[1,.72,.5,.32,.18][b.k%5]})`:''};
$('shan').onclick=()=>$('sky').classList.toggle('up');
$('gu').onclick=()=>{const r=$('gu').getBoundingClientRect(),s=$('sky').getBoundingClientRect();for(let i=0;i<4;i++)setTimeout(()=>{const e=document.createElement('span');e.className='echo';e.lang='zh-Hans';e.textContent='谷';e.style.left=r.left-s.left+(i%2?26:-26)*i+'px';e.style.top=r.top-s.top+'px';$('sky').append(e);setTimeout(()=>e.remove(),2300)},i*420)};
let taps=0;$('sun').onclick=()=>{if(++taps===7){taps=0;snow(want>200?0:420)}};
// ---- the goat: three taps on the title
{const goat=$('goat'),meh=$('meh'),sky=$('sky');let n=0,t=0,hush=0,ac=null;
 const bleat=()=>{meh.hidden=false;goat.classList.remove('walk');clearTimeout(hush);hush=setTimeout(()=>{meh.hidden=true;goat.classList.add('walk')},1700);
  if(!ac)return;const c=ac,s=c.currentTime+.05,d=1.15,o=c.createOscillator(),v=c.createOscillator(),vg=c.createGain(),am=c.createGain(),ag=c.createGain(),out=c.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(330,s);o.frequency.linearRampToValueAtTime(430,s+.12);o.frequency.linearRampToValueAtTime(340,s+d);
  v.frequency.value=9;vg.gain.value=26;v.connect(vg);vg.connect(o.frequency);am.gain.value=.6;ag.gain.value=.4;v.connect(ag);ag.connect(am.gain);
  out.gain.setValueAtTime(0,s);out.gain.linearRampToValueAtTime(.16,s+.06);out.gain.setValueAtTime(.16,s+d-.3);out.gain.linearRampToValueAtTime(0,s+d);
  for(const[f,q]of[[750,5],[1750,7],[2600,8]]){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;o.connect(b);b.connect(am)}
  am.connect(out);out.connect(c.destination);o.start(s);v.start(s);o.stop(s+d);v.stop(s+d)};
 // u runs 0 to 2 along the two curves of the far hill
 const place=u=>{const W=sky.clientWidth,g=goat.style;
  if(W<760){g.left=u/2*(W+100)-20+'px';g.bottom=sky.clientHeight-($('title').getBoundingClientRect().bottom-sky.getBoundingClientRect().top+108)+'px';g.transform='none';return} // on a phone the hill is behind the screenshot
  const P=u<1?[[0,60],[180,75],[340,212],[500,212]]:[[500,212],[660,212],[830,60],[1000,30]],h=sky.classList.contains('up')?1.45:1;
  const at=(t,k)=>{const m=1-t;return m*m*m*P[0][k]+3*m*m*t*P[1][k]+3*m*t*t*P[2][k]+t*t*t*P[3][k]},X=t=>at(t,0)/1000*W,Y=t=>(300-at(t,1))*1.1*h;
  const t=u<1?u:u-1,a=Math.atan2(Y(t+.02)-Y(t-.02),X(t+.02)-X(t-.02));g.left=X(t)+'px';g.bottom=Y(t)-4+'px';g.transform=`rotate(${-a*.8}rad)`};
 $('title').onclick=()=>{if(!goat.hidden){bleat();return}clearTimeout(t);t=setTimeout(()=>{n=0},2000);if(++n<3)return;n=0;
  try{ac=ac||new AudioContext();ac.resume()}catch(e){}
  goat.hidden=false;goat.classList.add('walk');
  if(calm){place(1);bleat();setTimeout(()=>{goat.hidden=true},3500);return}
  let u=-.04,last=0,hold=0,said=false;place(u);
  const go=now=>{const dt=Math.min(.05,(now-last)/1000||0);last=now;if(hold>0)hold-=dt;else u+=dt*.16;if(!said&&u>=.86){said=true;hold=2.2;bleat()}place(u);if(u>2.05){goat.hidden=true;return}requestAnimationFrame(go)};requestAnimationFrame(go)}}
