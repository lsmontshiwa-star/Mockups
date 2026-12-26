const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;p&&p.append(e);return e};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,mod=(a,n)=>((a%n)+n)%n,TAU=Math.PI*2,RAD=Math.PI/180;
const io=t=>t<.5?4*t*t*t:1-((2-2*t)**3)/2,out=t=>1-(1-t)**4,seg=(p,a,b)=>clamp((p-a)/(b-a));
const root=document.documentElement,body=document.body,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const rand=(a,b)=>a+Math.random()*(b-a);

/* ---------- the range ---------- */
const F=[
 {id:'naartjie',n:'Naartjie',l:'Peels itself. Nearly.',p:21,bg:'#ff6a13',word:'#ffd9a8',ink:'#3a1000',liq:'#d94800',liqink:'#fff0d6',can:'#fff0d6',type:'#ff6a13',s:1},
 {id:'granadilla',n:'Granadilla',l:'All of the tang, none of the spoon.',p:21,bg:'#4b1747',word:'#ffc93c',ink:'#ffe9b0',liq:'#e8860a',liqink:'#33102f',can:'#ffc93c',type:'#4b1747',s:1.02},
 {id:'guava',n:'Guava',l:'Tastes like school holidays.',p:21,bg:'#ff9aa6',word:'#c7174a',ink:'#5a0820',liq:'#ea5273',liqink:'#fff0ec',can:'#c7174a',type:'#ffd0cf',s:1.05},
 {id:'lemon',n:'Lemon',l:'Sour first. Sorry later.',p:21,bg:'#ffd91a',word:'#1c3fa8',ink:'#14296b',liq:'#ffb200',liqink:'#14296b',can:'#1c3fa8',type:'#ffd91a',s:1},
 {id:'watermelon',n:'Watermelon',l:'Best above 35 degrees.',p:21,bg:'#e8213b',word:'#ffd3c9',ink:'#ffece7',liq:'#b80f2c',liqink:'#ffece7',can:'#0f4a2a',type:'#ff8d86',s:1.18}];
const R=n=>'R'+n.toLocaleString('en-ZA').replace(/,/g,' ');

/* ---------- elements ---------- */
const top_=$('#top'),dive=$('#dive'),shop=$('#shop'),mom=$('#moments'),end=$('#end'),flood=$('.flood'),word=$('.word'),grab=$('.grab'),shakeB=$('#shake'),press=$('#shake i');
const glC=$('#gl'),fz=$('#fizz'),fx=fz.getContext('2d'),win=$('.win'),shead=$('.shead h2'),curve=$('.curve textPath');
let cur=0,vw,vh,hh,phone,land,ready=false,t0=0,G=null;

/* ---------- hero word: seven letters that make room for the can ---------- */
const L=[...'SKOMMEL'].map(c=>{const e=el('span','',word);e.textContent=c;e.setAttribute('aria-hidden','true');return{e,w:1}});
const mc=document.createElement('canvas').getContext('2d');let cap=.72,capTop=.14,fs=200;
function measure(){fs=phone&&!land?300:Math.round(clamp(hh*.86,300,1100));word.style.fontSize=fs+'px';for(const l of L)l.w=l.e.offsetWidth;mc.font='900 200px Anybody';const m=mc.measureText('M');cap=m.actualBoundingBoxAscent/200;
 const h=L[0].e.offsetHeight,fa=m.fontBoundingBoxAscent*fs/200,fd=m.fontBoundingBoxDescent*fs/200;capTop=((h-(fa+fd))/2+fa-m.actualBoundingBoxAscent*fs/200)/fs}
function letters(now){
 const intro=RM?1:clamp((now-t0-120)/1100),pad=phone?10:vw*.018,wob=Math.min(1,Math.abs(can.vx)/26)+can.shake*.7;
 const Hh=phone?(land?hh*.47:hh*.235):hh*(vw/vh<1.2?.42:.6),y0=phone?(land?hh*.14:84):Math.max(84,hh*.46-Hh/2);
 let cells;
 if(phone&&!land){const ws=L.map((_,i)=>1-.4*Math.exp(-((((i+.5)/7*vw-can.x)/(vw*.2))**2))+wob*.3*Math.sin(now/55+i*1.4)),s=ws.reduce((a,b)=>a+b);let x=pad;cells=ws.map(w=>{const c=[x,w/s*(vw-2*pad)];x+=c[1];return c})}
 else{const gap=can.h/2.5*1.2*io(intro),l0=clamp(can.x-gap/2,vw*.1,vw*.9)-pad,r0=clamp(can.x+gap/2,vw*.1,vw*.9),rr=vw-pad-r0-(phone||land?0:66);
  const side=(a,x,w)=>{const ws=a.map(i=>1+wob*.4*Math.sin(now/55+i*1.4)),s=ws.reduce((p,c)=>p+c);return ws.map(v=>{const c=[x,v/s*w];x+=c[1];return c})};
  cells=[...side([0,1,2,3],pad,l0),...side([4,5,6],r0,rr)]}
 L.forEach((l,i)=>{const e=out(clamp(intro*1.7-i*.09)),[x,w]=cells[i],gutter=phone?3:vw*.006,sx=Math.max(.02,(w-gutter)/l.w*1.02),sy=Hh/(cap*fs),b=RM?0:Math.sin(now/900+i*.8)*.012+wob*.05*Math.sin(now/48+i*2);
  l.e.style.transform=`translate(${x+gutter/2}px,${y0-capTop*fs*sy+(1-e)*(hh)}px) scale(${sx},${sy*(1+b)})`});
}

/* ---------- the can you can shake ---------- */
const can={x:0,y:0,h:1,dx:0,dy:0,vx:0,vy:0,shake:0,press:0,spin:0,rz:0,squash:0,sq:0};let drag=null,auto=0,burstAt=-1e9,spinT=null;
function home(){return phone?(land?{x:vw/2,y:hh*.5,h:hh*.8}:hh<700?{x:vw/2,y:hh*.45,h:hh*.39}:{x:vw/2,y:hh*.475,h:Math.min(hh*.445,vw)}):{x:vw/2-(land?0:33),y:hh*.485,h:hh*.8}}
grab.addEventListener('pointerdown',e=>{if(e.button||!ready)return;drag={id:e.pointerId,x:e.clientX-can.dx,y:e.clientY-can.dy,lx:e.clientX};grab.setPointerCapture(e.pointerId);grab.classList.add('on')});
grab.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const d=e.clientX-drag.lx;drag.lx=e.clientX;can.dx=clamp(e.clientX-drag.x,-vw*.36,vw*.36);can.dy=clamp(e.clientY-drag.y,-hh*.14,hh*.12);can.vx=lerp(can.vx,d,.5);pump(Math.abs(d)/Math.min(vw,1000)*.36)});
const drop=e=>{if(drag&&e.pointerId===drag.id){drag=null;grab.classList.remove('on')}};grab.addEventListener('pointerup',drop);grab.addEventListener('pointercancel',drop);
function pump(v){if(performance.now()-burstAt<1400)return;can.press=Math.min(1,can.press+v);can.shake=Math.min(1,can.shake+v*3);if(can.press>=1)burst()}
function burst(){can.press=0;auto=0;setFlavour(mod(cur+1,F.length),true)}
shakeB.onclick=()=>{if(!ready||auto||performance.now()-burstAt<900)return;if(RM){burst();return}auto=performance.now()};

/* phones: shaking the phone shakes the can (Android gives it freely, iPhone asks first) */
let la=null;function motion(e){const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;if(la&&scrollY<vh*.5&&!body.classList.contains('lock')){const d=Math.abs(a.x-la.x)+Math.abs(a.y-la.y)+Math.abs(a.z-la.z);if(d>14){pump(.05);can.vx+=(a.x-la.x)*1.4}}la={x:a.x,y:a.y,z:a.z}}
if(!FINE&&window.DeviceMotionEvent){if(DeviceMotionEvent.requestPermission)shakeB.addEventListener('click',()=>DeviceMotionEvent.requestPermission().then(s=>{if(s==='granted')addEventListener('devicemotion',motion)}).catch(()=>{}),{once:true});else addEventListener('devicemotion',motion)}

/* ---------- flavour ---------- */
const picks=F.map((f,i)=>{const b=el('button','',$('.pick'));b.type='button';b.setAttribute('aria-label',f.n);b.innerHTML=`<img src="img/${f.id}.webp" alt="" width="48" height="48">`;b.onclick=()=>ready&&setFlavour(i,false);return b});
const css=(k,v)=>root.style.setProperty(k,v);
function swapText(e,t){if(RM||!e.firstChild){e.textContent='';el('span','',e).textContent=t;return}
 const o=e.firstChild;o.getAnimations().forEach(a=>a.cancel());o.animate({transform:['none','translateY(-14px)'],opacity:[1,0]},{duration:140,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'}).onfinish=()=>{if(e.firstChild!==o)return;e.textContent='';const n=el('span','',e);n.textContent=t;n.animate({transform:['translateY(26px)','none'],opacity:[0,1]},{duration:520,easing:'cubic-bezier(.23,1,.32,1)'})}}
let fl=null;
function paint(){const f=F[cur];css('--bg',f.bg);$('meta[name=theme-color]').content=f.bg}
function setFlavour(i,big){
 if(i===cur&&t0)return;const now=performance.now();if(fl)paint();cur=i;const f=F[i];
 for(const[k,v]of Object.entries({'--word':f.word,'--ink':f.ink,'--liq':f.liq,'--liqink':f.liqink,'--can2':f.word===f.can?f.type:f.bg,'--press':f.id==='watermelon'?'#ffc93c':f.ink}))css(k,v);
 css('--next',f.bg);picks.forEach((b,n)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-pressed',n===i)});
 swapText($('#fname'),f.n);swapText($('#fline'),f.l);$('#heroP').textContent=R(f.p);$('#heroAdd').setAttribute('aria-label',`Add a ${f.n} can to your bag, ${R(f.p)}`);
 burstAt=now;fl={t:now,x:can.x,y:can.y-can.h*.46};if(RM||!t0){fl=null;paint()}
 if(t0&&!RM){spinT={t:now,a:can.spin,b:can.spin+(big?720:360)};can.sq=big?.2:.1;spray(can.x,can.y-can.h*.48,big?110:26,f)}
 $$('#top>.flat').forEach(m=>m.src=`img/can-${f.id}.webp`);
 if(G)G.flavour(i,big&&!RM?170:120);
}

/* ---------- fizz: droplets and foam on their own canvas ---------- */
let P=[],B=[];
function spray(x,y,n,f){for(let i=0;i<n;i++){const a=-Math.PI/2+rand(-.62,.62),v=rand(.35,1)*Math.min(vh,900)*.036;P.push({x:x+rand(-14,14),y,vx:Math.cos(a)*v*1.25+can.vx*.2,vy:Math.sin(a)*v,r:rand(2,phone?10:15)**(Math.random()<.85?.86:1.12),c:Math.random()<.6?f.liq:Math.random()<.5?'#fffaf0':f.word,l:1})}}
function drawFizz(dt,dp){
 const k=dt/16.7;fx.clearRect(0,0,vw,vh);
 P=P.filter(p=>{p.vy+=.62*k;p.vx*=.992;p.x+=p.vx*k;p.y+=p.vy*k;if(p.y>vh+30)return false;const s=Math.min(1.7,1+Math.hypot(p.vx,p.vy)*.018),a=Math.atan2(p.vy,p.vx);
  fx.save();fx.translate(p.x,p.y);fx.rotate(a);fx.fillStyle=p.c;fx.beginPath();fx.ellipse(0,0,p.r*s,p.r/s,0,0,TAU);fx.fill();fx.fillStyle='rgba(255,255,255,.55)';fx.beginPath();fx.arc(p.r*.25,-p.r*.28,p.r*.22,0,TAU);fx.fill();fx.restore();return true});
 /* bubbles while we are under */
 if(dp){const n=phone?26:54;while(B.length<n)B.push({x:Math.random(),y:Math.random(),r:rand(2,phone?9:15),s:rand(.5,1.4),o:rand(0,9)});
  const lvl=dp.lvl;fx.save();fx.beginPath();fx.rect(0,0,vw,Math.max(0,dp.end));fx.clip();fx.lineWidth=1.6;for(const b of B){b.y-=b.s*.0021*k+dp.v*.00016*b.s;if(b.y<-.05){b.y=1.05;b.x=Math.random()}if(b.y>1.06)b.y=-.04;const y=b.y*vh;if(y<lvl+b.r+8)continue;const x=b.x*vw+Math.sin(performance.now()/700+b.o)*9;
   fx.fillStyle='rgba(255,255,255,.17)';fx.strokeStyle='rgba(255,255,255,.62)';fx.beginPath();fx.arc(x,y,b.r,0,TAU);fx.fill();fx.stroke();fx.fillStyle='rgba(255,255,255,.85)';fx.beginPath();fx.arc(x-b.r*.35,y-b.r*.38,b.r*.2,0,TAU);fx.fill()}fx.restore()}
}

/* ---------- dive ---------- */
const arts=$$('#dive article'),liqs=$$('.liq path'),over=$('.liq.over');
arts.forEach(a=>{const h=$('h2',a),t=h.textContent;h.setAttribute('aria-label',t);h.innerHTML='';t.split(' ').forEach((w,i)=>{i&&h.append(' ');const s=el('span','',h);s.setAttribute('aria-hidden','true');s.textContent=w})});
const wave=(y,now,ph)=>{let d=`M0 1000V${y}`;for(let i=0;i<=24;i++){const x=i*60;d+=`L${x} ${(y+Math.sin(x/190+now/620+ph)*17+Math.sin(x/83-now/440+ph)*7).toFixed(1)}`}return d+'V1000Z'};
function dances(p,now){ /* where the can is while you scroll */
 const K=phone&&!land?[[0,.5,.46,.44,-6,0],[.2,.5,.36,.44,-14,140],[.42,.42,.33,.46,12,360],[.66,.6,.33,.46,-12,540],[.9,.45,.33,.46,10,720],[1,.5,.42,.44,0,720]]:[[0,.5,.48,.74,-6,0],[.2,.74,.52,.8,14,110],[.4,.73,.5,.82,9,360],[.6,.27,.5,.82,-12,540],[.68,.27,.5,.82,-9,560],[.88,.73,.5,.82,12,720],[1,.6,.5,.7,0,720]];
 let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],t=io(seg(p,a[0],b[0])),v=n=>lerp(a[n],b[n],t),bob=RM?0:1;
 return{x:v(1)*vw,y:v(2)*vh+Math.sin(now/900)*9*bob,h:v(3)*vh*(phone&&!land?Math.min(1,vw*1.02/(vh*.46)):1),rz:v(4)+Math.sin(now/1300)*2*bob,ry:v(5),rx:Math.sin(now/1700)*4*bob}}

/* ---------- shop ---------- */
const cols=F.map((f,i)=>{const c=el('article','col',$('.cols'));c.style.setProperty('--b',f.bg);c.style.setProperty('--i',f.ink);
 c.innerHTML=`<span class="slot"></span><img class="flat" src="img/can-${f.id}.webp" alt=""><h3>${f.n}</h3><span class="pr">${R(f.p)}</span><div class="more"><strong>${f.n}</strong><p>${f.l}</p><div class="buy"><div class="step"><button type="button" aria-label="One less ${f.n}">−</button><output aria-live="polite">1</output><button type="button" aria-label="One more ${f.n}">+</button></div><button type="button" class="solid">Add</button></div></div>`;
 c.tabIndex=0;c.setAttribute('aria-label',`${f.n}, ${R(f.p)}`);let q=1;const o=$('output',c),[m,pl]=$$('.step button',c),add=$('.solid',c),sync=()=>{o.textContent=q;add.textContent=`Add ${R(q*f.p)}`;m.disabled=q<2;m.style.opacity=q<2?.4:1};sync();
 m.onclick=()=>{q=Math.max(1,q-1);sync()};pl.onclick=()=>{q=Math.min(24,q+1);sync()};add.onclick=()=>{addTo(f.id,q,$('.slot',c).getBoundingClientRect());q=1;sync();c._spin=performance.now()};
 const op=()=>openCol(i);if(FINE)c.addEventListener('pointerenter',op);c.addEventListener('click',op);c.addEventListener('focusin',op);c._slot=$('.slot',c);return c});
let openI=-1;function openCol(i){if(i===openI)return;openI=i;cols.forEach((c,n)=>{c.classList.toggle('open',n===i);$('.more',c).inert=n!==i});cols[i]._spin=performance.now()}

/* ---------- moments ---------- */
const figs=$$('.win figure'),caps=$$('.cap>div');
function moments(r){const len=r.height-vh,p=clamp(-r.top/len),pre=clamp(1-r.top/vh);if(r.top>vh||r.bottom<0)return;
 const g=io(seg(p,0,.2)),w0=phone?46:20,h0=phone?54:74,iw=(100-w0)/2,ih=(100-h0)/2;
 win.style.clipPath=`inset(${ih*(1-g)+(1-pre)*8}% ${iw*(1-g)}% ${ih*(1-g)}% round ${lerp(phone?40:70,0,g)}px)`;
 const cut=[0,seg(p,.42,.54),seg(p,.7,.82)];
 figs.forEach((f,i)=>{f.style.clipPath=i?`inset(${100-io(cut[i])*100}% 0 0)`:'';f.firstChild.style.transform=`scale(${1.16-.13*seg(p,[0,.42,.7][i],[.54,.82,1][i])})`;f.style.visibility=!i||cut[i]>0?'visible':'hidden'});
 [[.16,.28,.42,.5],[.5,.6,.7,.78],[.78,.88,1.1,1.2]].forEach(([a,b,c,d],i)=>{const e=out(seg(p,a,b)),x=seg(p,c,d),k=caps[i];k.style.visibility=e>0&&x<1?'visible':'hidden';k.style.opacity=clamp(e*2)*(1-x);k.style.transform=`translate3d(${(1-e)*(i%2?-1:1)*22}vw,${-x*12}vh,0)`});
}

/* ---------- fruit pile ---------- */
const pile=$('.pile');let N=[],live=false,grabF=null;
function seedPile(){pile.textContent='';N=[];const n=phone?12:16;for(let i=0;i<n;i++){const f=F[i%5];if(f.id==='watermelon'&&i>9)continue;const r=(phone?rand(30,46):rand(44,76))*(f.id==='watermelon'?1.05:1),e=el('img','',pile);e.src=`img/${f.id}.webp`;e.alt='';e.draggable=false;e.style.width=e.style.height=2*r+'px';e.style.objectFit='contain';
 const o={e,r,x:rand(r,vw-r),y:-rand(100,vh*1.3),vx:rand(-3,3),vy:0,a:rand(0,360),va:rand(-3,3)};N.push(o);
 e.addEventListener('pointerdown',v=>{grabF={o,id:v.pointerId,x:v.clientX,y:v.clientY};e.setPointerCapture(v.pointerId);v.preventDefault()});
 e.addEventListener('pointermove',v=>{if(grabF?.o!==o)return;const b=end.getBoundingClientRect();o.vx=(v.clientX-o.x)*.35;o.vy=(v.clientY-b.top-o.y)*.35});
 for(const t of['pointerup','pointercancel'])e.addEventListener(t,()=>{if(grabF?.o===o)grabF=null})}}
function stepPile(dt){const H=end.offsetHeight-(phone?84:74),k=Math.min(2,dt/16.7);
 for(let s=0;s<3;s++){const q=k/3;for(const o of N){o.vy+=.62*q;o.x+=o.vx*q;o.y+=o.vy*q;o.a+=o.va*q;
   if(o.x<o.r){o.x=o.r;o.vx*=-.4}if(o.x>vw-o.r){o.x=vw-o.r;o.vx*=-.4}if(o.y>H-o.r*.92){o.y=H-o.r*.92;if(o.vy>0)o.vy*=-.28;o.vx*=.985;o.va=lerp(o.va,o.vx/o.r*57.3,.2)}}
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.93,d=Math.hypot(dx,dy)||1;if(d>=m)continue;const nx=dx/d,ny=dy/d,ov=(m-d)*.5,v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;if(v<0){const J=v*.62;a.vx+=J*nx;a.vy+=J*ny;b.vx-=J*nx;b.vy-=J*ny}a.va*=.97;b.va*=.97}}
 for(const o of N){if(Math.abs(o.vx)+Math.abs(o.vy)<.25)o.va*=.8;o.e.style.transform=`translate(${o.x-o.r}px,${o.y-o.r}px) rotate(${o.a}deg)`}}
$('#endShake').onclick=()=>{live=true;N.forEach(o=>{o.vy=-rand(12,24);o.vx=rand(-11,11);o.va=rand(-9,9);if(RM){o.a+=40}})};
$('#endBag').onclick=()=>openBag();

/* ---------- bag ---------- */
const KEY='skommel-bag',store={get(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}},set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}}};
let bag={};for(const[k,v]of Object.entries(store.get()))if(F.some(f=>f.id===k)&&v>0)bag[k]=Math.min(99,v|0);
const by=id=>F.find(f=>f.id===id),qty=()=>Object.values(bag).reduce((a,b)=>a+b,0),sub=()=>Object.entries(bag).reduce((a,[k,v])=>a+v*by(k).p,0),FREE=300,FEE=75;
const dlg=$('#bag'),veil=$('#veil'),bb=$('#bagBody'),bf=$('#bagFoot'),bagN=$('#bagN'),bagBtn=$('#bagBtn'),back=$('#bagBack'),bagT=$('#bagT'),toast=$('#toast');let view='bag',from=null,ttT,D={ship:'courier'},last=null;
function count(hit){const n=qty();bagN.textContent=n;bagBtn.setAttribute('aria-label',`Open your bag, ${n} can${n===1?'':'s'}`);if(hit){bagN.classList.remove('hit');void bagN.offsetWidth;bagN.classList.add('hit')}store.set(bag)}
function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(ttT);ttT=setTimeout(()=>toast.classList.remove('on'),2200)}
function addTo(id,q,r){bag[id]=Math.min(99,(bag[id]||0)+q);const done=()=>{count(true);say(`${q>1?q+' cans':'1 can'} of ${by(id).n} in your bag`)};
 if(RM||!r){done();return}
 const b=bagBtn.getBoundingClientRect(),h=Math.max(120,r.height),i=el('img','',body);i.src=`img/can-${id}.webp`;i.alt='';Object.assign(i.style,{position:'fixed',zIndex:35,height:h+'px',left:r.left+r.width/2+'px',top:r.top+'px',translate:'-50% 0',pointerEvents:'none'});
 const dx=b.left+b.width/2-r.left-r.width/2,dy=b.top+b.height/2-r.top-h/2;
 i.animate([{transform:'none'},{offset:.42,transform:`translate(${dx*.35}px,${dy*.35-90}px) scale(.62) rotate(-24deg)`},{transform:`translate(${dx}px,${dy}px) scale(.1) rotate(200deg)`}],{duration:760,easing:'cubic-bezier(.45,0,.2,1)'}).onfinish=()=>{i.remove();done()}}
$('#heroAdd').onclick=()=>ready&&addTo(F[cur].id,1,{left:can.x-10,width:20,top:can.y-can.h/2,height:can.h});
const ship=()=>D.ship==='collect'||sub()>=FREE?0:FEE;
const totals=s=>`<div class="sum"><div><span>Cans</span><span>${R(s.sub)}</span></div><div><span>${s.collect?'Collect':'Delivery'}</span><span>${s.ship?R(s.ship):'Free'}</span></div><div class="tot"><span>Total</span><span>${R(s.sub+s.ship)}</span></div></div>`;
const nowTot=()=>({sub:sub(),ship:ship(),collect:D.ship==='collect'});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function render(){
 back.hidden=view!=='form';bagT.textContent={bag:'Your bag',form:'Where to?',done:'Sorted'}[view];bf.innerHTML='';
 if(view==='done'){const o=last;bb.innerHTML=`<div class="done"><h3>Thanks, ${esc(o.name)}</h3><p>Order ${o.no} is ${o.collect?'ready to collect in the demo shop':'on its way to '+esc(o.town)}. Well, it would be. This is a demo shop, so nothing was charged and nothing was sent.</p><div class="sum">${o.items.map(([k,v])=>`<div><span>${v} x ${by(k).n}</span><span>${R(v*by(k).p)}</span></div>`).join('')}</div>${totals(o)}</div>`;
  bf.innerHTML='<button type="button" class="solid">Keep shopping</button>';$('button',bf).onclick=()=>{closeBag();go('shop')};return}
 if(!qty()){view='bag';back.hidden=true;bagT.textContent='Your bag';bb.innerHTML=`<div class="none"><img src="img/can-${F[cur].id}.webp" alt=""><h3>Nothing in here yet</h3><p>That’s thirsty behaviour.</p><button type="button" class="solid">Pick a can</button></div>`;$('button',bb).onclick=()=>{closeBag();go('shop')};return}
 if(view==='bag'){
  const left=FREE-sub();bb.innerHTML=`<p class="free">${left>0?`${R(left)} more and delivery is free`:'Delivery is on us'}</p>`;
  for(const f of F){const v=bag[f.id];if(!v)continue;const d=el('div','li',bb);d.innerHTML=`<div class="th" style="background:${f.bg}"><img src="img/can-${f.id}.webp" alt=""></div><div><h3>${f.n}</h3><div class="step"><button type="button" aria-label="One less ${f.n}">−</button><output>${v}</output><button type="button" aria-label="One more ${f.n}">+</button></div></div><div class="t">${R(v*f.p)}<button type="button" class="txt" aria-label="Remove ${f.n}">Remove</button></div>`;
   const[m,p]=$$('.step button',d),ch=(n,k)=>{n>0?bag[f.id]=Math.min(99,n):delete bag[f.id];count();render();const s=$$('.li',bb).find(x=>$('h3',x).textContent===f.n);(s?$$('.step button',s)[k]:$('button',bb)||$('#bagX')).focus({preventScroll:true})};
   m.onclick=()=>ch(v-1,0);p.onclick=()=>ch(v+1,1);$('.t button',d).onclick=()=>ch(0,0)}
  bf.innerHTML=totals(nowTot())+'<button type="button" class="solid">Check out</button>';$('.solid',bf).onclick=()=>{view='form';render();$('input',bb).focus({preventScroll:true})};return}
 const fld=(n,l,a,x='',h='')=>`<label class="f ${h}">${l}<input name="${n}" autocomplete="${a}" ${x} value="${esc(D[n]||'')}"><em></em></label>`;
 bb.innerHTML=`<form novalidate id="co"><fieldset class="opts"><legend>How do you want it?</legend><label><input type="radio" name="ship" value="courier" ${D.ship==='courier'?'checked':''}>Deliver it<span>${sub()>=FREE?'Free':R(FEE)}</span></label><label><input type="radio" name="ship" value="collect" ${D.ship==='collect'?'checked':''}>I’ll collect it<span>Free</span></label></fieldset>${fld('name','Name','name')}${fld('tel','Cell number','tel','inputmode="tel" type="tel"')}${D.ship==='courier'?fld('street','Street address','address-line1')+fld('town','City or town','address-level2','','h')+fld('code','Postal code','postal-code','inputmode="numeric" maxlength="4"','h'):''}</form>`;
 bf.innerHTML=totals(nowTot())+'<button type="submit" form="co" class="solid">Place demo order</button>';
 const fm=$('#co'),chk={name:v=>v.trim().length>1||'Who is it for?',tel:v=>/^(\+?27|0)[1-8]\d{8}$/.test(v.replace(/[\s()-]/g,''))||'Use a South African number, like 082 123 4567',street:v=>v.trim().length>4||'We need a street and number',town:v=>v.trim().length>1||'Which town?',code:v=>/^\d{4}$/.test(v.trim())||'Four digits'};
 const test=i=>{const r=chk[i.name](i.value),f=i.closest('.f');f.classList.toggle('bad',r!==true);$('em',f).textContent=r===true?'':r;i.setAttribute('aria-invalid',r!==true);return r===true};
 fm.addEventListener('input',e=>{if(e.target.name==='ship'){D.ship=e.target.value;render();$(`input[value=${D.ship}]`,bb).focus({preventScroll:true});return}D[e.target.name]=e.target.value;if(e.target.closest('.bad'))test(e.target)});
 fm.onsubmit=e=>{e.preventDefault();const bad=$$('.f input',fm).filter(i=>!test(i));if(bad.length){bad[0].focus();return}
  last={...nowTot(),name:D.name.trim().split(' ')[0],town:D.town||'',items:Object.entries(bag),no:'SK'+String(Math.floor(rand(1000,9999)))};bag={};count();view='done';render();bb.scrollTop=0;$('.solid',bf).focus({preventScroll:true})};
}
function openBag(){from=document.activeElement;toast.classList.remove('on');if(view==='done')view='bag';render();dlg.inert=false;veil.hidden=false;void veil.offsetWidth;veil.classList.add('on');dlg.classList.add('on');body.classList.add('lock');$('#page').inert=true;$('#nav').inert=true;setTimeout(()=>$('#bagX').focus({preventScroll:true}),60)}
function closeBag(){if(!dlg.classList.contains('on'))return;veil.classList.remove('on');dlg.classList.remove('on');dlg.inert=true;body.classList.remove('lock');$('#page').inert=false;$('#nav').inert=false;setTimeout(()=>{if(!dlg.classList.contains('on'))veil.hidden=true},380);from?.isConnected&&from.focus({preventScroll:true})}
bagBtn.onclick=openBag;$('#bagX').onclick=closeBag;veil.onclick=closeBag;back.onclick=()=>{view='bag';render()};
addEventListener('keydown',e=>{if(!dlg.classList.contains('on'))return;if(e.key==='Escape')closeBag();
 if(e.key==='Tab'){const f=$$('button,input,a[href]',dlg).filter(x=>x.offsetParent&&!x.disabled),a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}}});

/* ---------- moving around ---------- */
let glide=null;
const go=id=>{const e=id==='top'?top_:$('#'+id);let y=e.getBoundingClientRect().top+scrollY;if(id==='dive')y+=vh*.95;if(id==='moments')y+=(mom.offsetHeight-vh)*.28;glide=null;scrollTo({top:y,behavior:RM?'instant':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a){e.preventDefault();go(a.dataset.go)}});
if(FINE&&!RM)addEventListener('wheel',e=>{if(e.ctrlKey||body.classList.contains('lock')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);if(!glide)glide={c:scrollY,to:scrollY};glide.to=clamp(glide.to+d,0,root.scrollHeight-innerHeight)},{passive:false});
for(const t of['pointerdown','keydown'])addEventListener(t,()=>glide=null,true);

/* ---------- 3D ---------- */
async function build(){
 const[T,{RoomEnvironment}]=await Promise.all([import('./lib/three.module.min.js'),import('./lib/RoomEnvironment.js')]);
 const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(s));i.src=s});
 const imgs=await Promise.all(F.map(f=>load(`img/${f.id}.webp`)));await Promise.all([document.fonts.load('900 60px Anybody'),document.fonts.load('700 20px Schibsted')]);
 const ren=new T.WebGLRenderer({canvas:glC,antialias:true,alpha:true});ren.outputColorSpace=T.SRGBColorSpace;ren.setClearColor(0,0);
 const sc=new T.Scene(),pm=new T.PMREMGenerator(ren);sc.environment=pm.fromScene(new RoomEnvironment(),.03).texture;
 sc.add(new T.HemisphereLight(0xffffff,0xffffff,.8));const k=new T.DirectionalLight(0xffffff,2);k.position.set(-.8,.9,1.3);sc.add(k);const k2=new T.DirectionalLight(0xffffff,.9);k2.position.set(1.4,.2,.6);sc.add(k2);
 const k3=new T.DirectionalLight(0xffffff,1.6);k3.position.set(.3,-1,.8);sc.add(k3);const cam=new T.PerspectiveCamera(30,1,10,9000);let dist=1500;
 /* the can: 1 wide, 2.5 tall */
 const H=2.5,v=(x,y)=>new T.Vector2(x,y-H/2),A=.1,Z=2.3;
 const bodyP=[[.455,.1],[.482,.135],[.497,.175],[.5,.23],[.5,2.0],[.497,2.08],[.486,2.14],[.468,2.2],[.446,2.25],[.428,2.3]];
 const side=new T.LatheGeometry([...new T.SplineCurve(bodyP.slice(0,4).map(p=>v(...p))).getPoints(14),...new T.SplineCurve(bodyP.slice(4).map(p=>v(...p))).getPoints(20)],96);{const u=side.attributes.uv,p=side.attributes.position;for(let i=0;i<u.count;i++)u.setY(i,(p.getY(i)+H/2-A)/(Z-A))}side.rotateY(-Math.PI/2);
 const metalG=new T.LatheGeometry([[.428,2.3],[.418,2.34],[.42,2.37],[.436,2.39],[.442,2.42],[.436,2.445],[.42,2.45],[.408,2.44],[.4,2.4],[.392,2.365],[.375,2.352],[.35,2.362],[0,2.366]].map(p=>v(...p)),80),baseG=new T.LatheGeometry([[0,.09],[.26,.075],[.34,.03],[.365,0],[.39,.002],[.41,.03],[.455,.1]].map(p=>v(...p)),80);
 const sh=new T.Shape();sh.absellipse(0,0,.105,.17,0,TAU);const hole=new T.Path();hole.absellipse(0,-.075,.06,.062,0,TAU,true);sh.holes.push(hole);const tabG=new T.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:3,curveSegments:28});tabG.rotateX(-Math.PI/2);tabG.translate(0,2.378-H/2,.03);
 const ringG=new T.TorusGeometry(.13,.008,8,40);ringG.rotateX(-Math.PI/2);ringG.scale(1,1,1.15);ringG.translate(0,2.37-H/2,.2);
 /* cold sweat on the outside */
 const bc=document.createElement('canvas');bc.width=1024;bc.height=720;{const g=bc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,720);for(let i=0;i<1500;i++){const r=Math.random()**3*6.5+1,x=rand(0,1024),y=rand(0,720),q=g.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.7,'#bbb');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.ellipse(x,y,r*.92,r*rand(1,1.35),0,0,TAU);g.fill()}}
 const bump=new T.CanvasTexture(bc);bump.wrapS=T.RepeatWrapping;bump.anisotropy=4;
 const alu=new T.MeshStandardMaterial({color:0xe9ebee,metalness:1,roughness:.24,envMapIntensity:1.15});
 const TW=2048,TH=1434,tex=F.map((f,i)=>{const c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d'),fr=TW/4,bk=TW*.75;g.fillStyle=f.can;g.fillRect(0,0,TW,TH);
  g.fillStyle=f.type;g.textAlign='center';g.textBaseline='alphabetic';
  /* name of the drink, running up the can */
  g.save();g.translate(fr,TH*.5);g.rotate(-Math.PI/2);g.font='900 300px Anybody';const m=g.measureText('SKOMMEL'),cw=TH*.83,chh=390;g.scale(cw/m.width,chh/m.actualBoundingBoxAscent);g.fillText('SKOMMEL',0,m.actualBoundingBoxAscent/2);g.restore();
  /* the fruit sits on the print */
  const im=imgs[i],s=(f.id==='watermelon'?500:420)/Math.max(im.width,im.height);g.save();g.translate(fr+232,TH*.75);g.rotate(-.25);g.shadowColor='rgba(30,0,10,.34)';g.shadowBlur=34;g.shadowOffsetY=16;g.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);g.restore();
  g.save();g.fillStyle=f.type;g.font='800 40px Schibsted';g.textAlign='left';g.translate(fr-296,TH*.9);g.rotate(-Math.PI/2);g.fillText(f.n+' sparkling fruit drink   440 ml',0,0);g.restore();
  /* the back */
  g.fillStyle=f.type;g.textAlign='left';const X=bk-270;g.font='900 172px Anybody';['Do','not','shake'].forEach((w,n)=>{const q=g.measureText(w).width;g.save();g.translate(X,TH*.24+n*150);g.scale(Math.min(1,540/q),1);g.fillText(w,0,0);g.restore()});
  g.font='700 37px Schibsted';let y=TH*.55;['Unless you want to','wear it.','','Fruit juice, sparkling','water, a little cane','sugar. That’s it.'].forEach(t=>{g.fillText(t,X,y);y+=46});
  g.fillStyle='#fff';g.beginPath();g.roundRect(X,TH*.79,300,120,16);g.fill();g.fillStyle='#1d0a12';let bx=X+22;while(bx<X+270){const w=2+Math.floor(Math.random()*4)*2;g.fillRect(bx,TH*.79+18,w,84);bx+=w+3+Math.floor(Math.random()*3)*2}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=ren.capabilities.getMaxAnisotropy();t.wrapS=T.RepeatWrapping;return t});
 function mkCan(i){const g=new T.Group(),m=new T.MeshPhysicalMaterial({map:tex[i],metalness:.32,roughness:.34,clearcoat:.7,clearcoatRoughness:.2,bumpMap:bump,bumpScale:1.6,envMapIntensity:.85});g.add(new T.Mesh(side,m),new T.Mesh(metalG,alu),new T.Mesh(baseG,alu),new T.Mesh(tabG,alu),new T.Mesh(ringG,alu));g.rotation.order='ZXY';sc.add(g);g.m=m;return g}
 const main=mkCan(0),others=F.map((_,i)=>mkCan(i));
 const fg=new T.PlaneGeometry(1,1),ft=imgs.map(im=>{const c=document.createElement('canvas');c.width=c.height=640;const s=640/Math.max(im.width,im.height);c.getContext('2d').drawImage(im,320-im.width*s/2,320-im.height*s/2,im.width*s,im.height*s);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
 const fruit=Array.from({length:12},()=>{const m=new T.Mesh(fg,new T.MeshBasicMaterial({map:ft[0],transparent:true,alphaTest:.35,side:T.DoubleSide}));m.visible=false;sc.add(m);return m});
 const put=(g,s)=>{const q=s.h/H;g.visible=true;g.position.set(s.x-vw/2,vh/2-s.y,s.z||0);g.scale.set(q*(s.sx||1),q*(s.sy||1),q*(s.sx||1));g.rotation.set((s.rx||0)*RAD,(s.ry||0)*RAD,-(s.rz||0)*RAD)};
 tex.forEach(t=>ren.initTexture(t));ft.forEach(t=>ren.initTexture(t));
 let sw=0;
 return{main,others,fruit,put,
  size(){const pr=Math.min(devicePixelRatio,phone?1.75:2);ren.setPixelRatio(pr);ren.setSize(vw,vh,false);dist=clamp(vh*2.4,1100,2600);cam.position.z=dist;cam.fov=2*Math.atan(vh/2/dist)/RAD;cam.aspect=vw/vh;cam.far=dist*3;cam.updateProjectionMatrix()},
  flavour(i,d){clearTimeout(sw);sw=setTimeout(()=>{main.m.map=tex[i];fruit.forEach(m=>m.material.map=ft[i])},t0?d:0)},
  clip(b){ren.setScissorTest(!!b);if(b)ren.setScissor(0,vh-b,vw,b)},
  render(){ren.render(sc,cam)},
  shot(i,h){/* used once, to make the flat pictures for the bag */others.forEach(o=>o.visible=false);fruit.forEach(o=>o.visible=false);main.visible=false;put(others[i],{x:vw/2,y:vh/2,h,ry:-14,rx:7});ren.render(sc,cam)}};
}

/* ---------- frame ---------- */
let lt=performance.now(),lw=0,lh=0,sy=0,sv=0,navS='',blank=false;
function layout(){vw=root.clientWidth;vh=innerHeight;phone=innerWidth<820;land=innerWidth>innerHeight&&innerHeight<=520;if(land)phone=innerWidth<820;hh=top_.offsetHeight;for(const c of[glC,fz])c.style.height=vh+'px';const d=Math.min(devicePixelRatio,2);fz.width=vw*d;fz.height=vh*d;fx.setTransform(d,0,0,d,0,0);measure();if(G)G.size();
 if(!N.length||lw&&Math.abs(vw-lw)>60)seedPile()}
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(60,now-lt);lt=now;
 if(root.clientWidth!==lw||innerHeight!==lh){layout();lw=vw;lh=vh}
 if(glide){glide.c=lerp(glide.c,glide.to,1-Math.exp(-dt/115));if(Math.abs(glide.to-glide.c)<.5)glide.c=glide.to;scrollTo({top:glide.c,behavior:'instant'});if(glide.c===glide.to)glide=null}
 sv=lerp(sv,scrollY-sy,.2);sy=scrollY;
 const tr=top_.getBoundingClientRect(),dr=dive.getBoundingClientRect(),sr=shop.getBoundingClientRect(),mr=mom.getBoundingClientRect(),er=end.getBoundingClientRect();
 /* nav colour and place */
 const at=er.top<vh*.5?'end':mr.top<vh*.4?'moments':sr.top<vh*.5?'shop':dr.top<vh*.4?'dive':'top';
 const mp=clamp(-mr.top/(mr.height-vh));const col=at==='moments'?(mp>.13?'#fff':''):sr.top<50&&sr.bottom>50?'#1d0a12':dr.top<-vh*.55&&dr.bottom>50?'var(--liqink)':'';if(col+at!==navS){navS=col+at;$('#nav').style.setProperty('--nav',col||'var(--ink)');$$('#nav nav a').forEach(x=>x.classList.toggle('on',x.dataset.go===at))}

 /* the can in the hero */
 const h=home(),k=dt/16.7;
 if(auto){const t=(now-auto)/1050;can.vx=Math.cos(t*TAU*4.5)*34*Math.min(1,t*4);can.dx=Math.sin(t*TAU*4.5)*Math.min(vw*.12,130)*Math.min(1,t*3);can.dy=Math.sin(t*TAU*9)*8;can.shake=1;can.press=Math.min(1,t);if(t>=1){auto=0;burst()}}
 else if(!drag){can.dx+=can.vx*0;can.tx=(can.tx||0);can.tx+=(-can.dx*.16-can.tx*.24)*k;can.dx+=can.tx*k;can.dy*=.84**k;can.vx=lerp(can.vx,0,.09*k)}
 can.shake=Math.max(0,can.shake-.022*k);if(!drag&&!auto)can.press=Math.max(0,can.press-.0022*k);can.sq*=.93**k;
 press.style.transform=`scaleY(${can.press})`;
 if(spinT){const t=clamp((now-spinT.t)/1150);can.spin=lerp(spinT.a,spinT.b,out(t));if(t>=1){can.spin=spinT.b%360;spinT=null}}
 can.rz=lerp(can.rz,clamp(can.vx*.75,-24,24),.25);
 const ent=!t0?0:RM?1:out(clamp((now-t0-380)/1000)),jit=can.press>.55?(can.press-.55)*9:0;
 can.h=h.h;can.x=h.x+can.dx+rand(-jit,jit);can.y=h.y+can.dy-(1-ent)*hh*1.05+(RM?0:Math.sin(now/1100)*6);
 if(tr.bottom>0){if(t0)letters(now);const w=can.h/2.5;grab.style.cssText=`left:${can.x-w*.75}px;top:${can.y-can.h/2}px;width:${w*1.5}px;height:${can.h}px`}
 if(fl){const t=clamp((now-fl.t-90)/720);flood.style.clipPath=`circle(${out(t)*Math.hypot(vw,hh)*1.02}px at ${fl.x}px ${fl.y}px)`;if(t>=1){fl=null;paint();flood.style.clipPath=''}}

 /* the dive */
 const dp=clamp(-dr.top/(dr.height-vh)),dIn=clamp(1-dr.top/vh),inD=dr.top<vh&&dr.bottom>0;let D3=null;
 if(inD){const lvl=lerp(1040,-70,io(clamp(dIn*.34+seg(dp,0,.17)*.66)));const y=dr.top>0?dr.top:dr.bottom<vh?dr.bottom-vh:0;
  liqs[0].setAttribute('d',wave(lvl,now,0));liqs[1].setAttribute('d',wave(lvl+26,now,2.1));over.style.visibility=lvl<1030?'visible':'hidden';over.style.transform=`translateY(${y}px)`;
  D3={lvl:lvl/1000*vh+y,v:sv,end:dr.bottom};
  [[.2,.32,.4,.48],[.48,.6,.66,.74],[.74,.86,1.2,1.3]].forEach(([a,b,c,d],i)=>{const e=seg(dp,a,b),x=seg(dp,c,d),s=arts[i];s.style.visibility=e>0&&x<1?'visible':'hidden';s.style.opacity=(1-x)*clamp((dr.bottom/vh-.5)/.4);
   if(e>0&&x<1){const dir=i%2?1:-1,yy=phone&&!land?0:-50;s.style.transform=`translateY(calc(${yy}% + ${-x*110}px))`;$$('h2 span',s).forEach((w,n)=>{const q=out(clamp(e*1.5-n*.13));w.style.transform=`translateX(${(1-q)*dir*60*(n%2?1.3:1)}vw) skewX(${(1-q)*dir*-14}deg)`});s.lastElementChild.style.opacity=seg(e,.6,1)}})
 }else{over.style.visibility='hidden';arts.forEach(a=>a.style.visibility='hidden')}

 /* the shop */
 const inS=sr.top<vh&&sr.bottom>0;if(inS)shead.style.transform=`translateX(${lerp(phone?70:46,0,out(clamp((vh-sr.top)/(vh*.95))))}vw)`;

 if(G){
  let s={x:can.x,y:can.y+tr.top,h:can.h,rz:can.rz+(RM?0:Math.sin(now/1500)*2),ry:can.spin+can.dx*.25+(RM?0:Math.sin(now/1900)*10),rx:5+can.dy*.05,sx:1+can.sq*.5,sy:1-can.sq};
  const lin=(a,b,t)=>{const o={};for(const q in a)o[q]=lerp(a[q]??0,b[q]??(q[0]==='s'?1:0),t);return o};
  const p1=dIn;if(p1>0){const d=dances(dp,now);s=lin(s,d,io(p1));if(dr.bottom<vh)s.y=lerp(s.y,s.y,1)}
  const p3=clamp((vh-sr.top)/(vh*.86));
  const showM=mr.top>-vh*.0+-1&&at!=='end'||inS;
  cols.forEach((c,i)=>{const g=G.others[i];g.visible=false;if(!inS)return;const r=c._slot.getBoundingClientRect(),o=i===openI,sp=c._spin?out(clamp((now-c._spin)/1200))*360:0,ph=phone&&!land&&!o;c._z=lerp(c._z||0,ph?1:0,.14);
   const z={x:r.left+r.width/2,y:r.top+r.height/2,h:r.height,rz:lerp(0,-62,c._z)+(RM||ph?0:Math.sin(now/1400+i)*1.4)+(o?-5:0),ry:sp+(o?-10:4)+(ph?0:sv*.5),rx:6,sx:1,sy:1};
   if(i===cur){if(p3>0){const a={...s,ry:lerp(mod(s.ry+180,360)-180,z.ry,io(p3))};s=lin(s,z,io(p3));s.ry=a.ry}}
   else{z.y+=(1-out(p3))*vh*.25;G.put(g,z)}});
  const vis=(tr.bottom>-60||inD||inS);
  if(vis&&(t0||!RM)){G.put(G.main,s)}else G.main.visible=false;
  /* fruit: a loose orbit in the hero, a crowd rising past in the dive */
  const f=F[cur];G.fruit.forEach((m,i)=>{m.visible=false;if(!t0||RM&&i>3)return;
   const a=i*2.399+now/(RM?1e9:3600),hr=1-io(clamp(p1*1.4));let x,y,z,sz,o=1;
   if(!inD||p1<.72){if(i>3)return;const rad=can.h*(phone&&!land?.34:.4),n=i*TAU/4+now/(RM?1e9:3000)+can.spin*RAD*.5;x=can.x+Math.cos(n)*rad;z=Math.sin(n)*rad;y=can.y+tr.top+Math.sin(n*1+i*2.1)*can.h*.3;sz=can.h*(.13+.035*(i%3))*hr*ent*f.s;m.rotation.z=n*.7+i}
   else{const u=mod(i/12+dp*1.7+now/52000,1),w=(phone&&!land?.34:.2)*vw;x=s.x+Math.cos(a)*w*(.55+.45*((i*7%5)/4));z=(Math.sin(a)-.4)*vh*.34;y=(1.2-u*1.4)*vh+(dr.top>0?dr.top:dr.bottom<vh?dr.bottom-vh:0);sz=vh*(.09+.07*((i*5%4)/3))*seg(p1,.72,.95)*f.s;if(dr.bottom<vh)sz*=clamp(dr.bottom/vh*1.6-.6);m.rotation.z=a*1.3+i}
   if(sz<2)return;m.visible=true;m.position.set(x-vw/2,vh/2-y,z);m.scale.set(sz,sz,1);m.rotation.y=Math.sin(a*1.7+i)*.7});
  if(vis||!blank){G.clip(inS&&sr.bottom<vh?sr.bottom:0);G.render();blank=!vis}
 }
 if(P.length||D3||!fz._c){drawFizz(dt,D3&&D3.lvl<vh?D3:null);fz._c=!P.length&&!D3}
 moments(mr);
 if(er.top<vh&&er.bottom>0){curve.setAttribute('startOffset',RM?'-10%':-((now/40+scrollY*.4)%1480)+'');if(er.top<vh*.55)live=true;if(live)stepPile(dt)}
}

/* ---------- go ---------- */
try{history.scrollRestoration='manual'}catch{}scrollTo(0,0);
openCol(0);cols.forEach((c,i)=>$('.more',c).inert=i!==0);setFlavour(0,false);count();layout();lw=vw;lh=vh;requestAnimationFrame(frame);
const start=()=>{if(t0)return;t0=performance.now();measure();body.classList.remove('pre');setTimeout(()=>{ready=true},RM?0:1100);if(!RM)setTimeout(()=>{can.sq=.16},1000)};
Promise.race([document.fonts.load('900 60px Anybody'),new Promise(r=>setTimeout(r,2500))]).then(()=>{measure();
 build().then(g=>{G=g;G.size();G.flavour(cur,0);start()}).catch(e=>{console.warn('3D is off:',e.message);body.classList.add('nogl');const i=el('img','flat',top_);i.src=`img/can-${F[0].id}.webp`;i.alt='';start()})});
setTimeout(start,6000);
if(location.search==='?shots')window.__sk={get G(){return G},F};
