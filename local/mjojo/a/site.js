(() => {
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches;
const PH='(max-width:800px),(max-width:1100px) and (orientation:portrait)',phone=()=>matchMedia(PH).matches,G=window.gsap;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* smooth scroll (native on touch) */
let lenis;
if(G)G.registerPlugin(ScrollTrigger);
if(G&&window.Lenis&&!calm&&!touch){lenis=new Lenis({lerp:.11});lenis.on('scroll',ScrollTrigger.update);G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}
const go=el=>lenis?lenis.scrollTo(el,{duration:1.2,force:true}):el.scrollIntoView({behavior:calm?'auto':'smooth'});

/* menu */
const root=document.documentElement,mb=$('#mb'),menu=$('#menu');
const setMenu=o=>{root.classList.toggle('open',o);menu.inert=!o;mb.textContent=o?'Close':'Menu';mb.setAttribute('aria-expanded',o);if(lenis)o?lenis.stop():lenis.start();document.body.style.overflow=o&&!lenis?'hidden':''};
mb.onclick=()=>setMenu(!root.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('open')){setMenu(false);mb.focus()}});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href*="#"]');if(!a)return;
  const u=new URL(a.href);if(u.pathname!==location.pathname||!u.hash)return;
  const t=$(u.hash);if(!t)return;
  e.preventDefault();setMenu(false);
  if(a.dataset.offer&&window.pick)window.pick(a.dataset.offer,a.dataset.play);
  go(t);history.replaceState(null,'',u.hash);
});

/* titles: each word rises out of its own line */
const words=el=>{const out=[];[...el.childNodes].forEach(n=>{if(n.nodeType!==3)return;const f=document.createDocumentFragment();
  n.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w);return}const s=document.createElement('span'),b=document.createElement('b');s.className='wd';b.textContent=w;s.append(b);f.append(s);out.push(b)});n.replaceWith(f)});return out};
if(G&&!calm){
  $$('[data-t]').forEach(el=>{if(el.closest('.hero')){words(el);return}
    const w=words(el),box=el.closest('.poster,.founder,.scene,.wall,.rand')||el;
    G.fromTo(w,{yPercent:115,rotate:7},{yPercent:0,rotate:0,duration:1,ease:'expo.out',stagger:.07,scrollTrigger:{trigger:box,start:box===el?'top 92%':'top 55%',toggleActions:'play none none reverse'}})});
}

/* the banknote: a rectangle with two bites out of its left corners */
const note=(q,r)=>{const [a,b,c,d]=q,pts=[],n=8,len=(p,s)=>Math.hypot(s[0]-p[0],s[1]-p[1])||1,to=(p,s,m)=>{const l=len(p,s);return[p[0]+(s[0]-p[0])*m/l,p[1]+(s[1]-p[1])*m/l]};
  const bite=(o,from,till)=>{const f=to(o,from,1),t=to(o,till,1),u=[f[0]-o[0],f[1]-o[1]],v=[t[0]-o[0],t[1]-o[1]];for(let i=0;i<=n;i++){const k=i/n*Math.PI/2;pts.push([o[0]+r*(u[0]*Math.cos(k)+v[0]*Math.sin(k)),o[1]+r*(u[1]*Math.cos(k)+v[1]*Math.sin(k))])}};
  bite(a,d,b);pts.push(b,c);bite(d,c,a);
  return'polygon('+pts.map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join(',')+')'};

/* hero: the actors' frame opens until it is the whole screen */
const hero=$('#hero');
if(hero){
  const win=$('#win'),trio=$('.trio',hero),L=$$('#letters svg'),logo=$('.logo'),copy=[$('h1',hero),$('.cta',hero),$('.floor',hero)],hw=words($('.hands h2')),hp=$('.hands p');
  const Q=[[.232,.109],[.789,.073],[.802,.461],[.22,.487]];let base,W,H,p=0,open=calm||!G?1:0;
  const measure=()=>{W=hero.firstElementChild.clientWidth;H=hero.firstElementChild.clientHeight;const x=trio.offsetLeft,y=trio.offsetTop,w=trio.offsetWidth,h=trio.offsetHeight;base=Q.map(q=>[x+q[0]*w,y+q[1]*h])};
  const draw=()=>{
    const e=clamp((p-.04)/.56),k=e*e*(3-2*e),pad=2,F=[[-pad,-pad],[W+pad,-pad],[W+pad,H+pad],[-pad,H+pad]];
    const cx=(base[0][0]+base[2][0])/2,cy=(base[0][1]+base[2][1])/2;
    const q=base.map((b,i)=>{const o=[lerp(cx,b[0],open),lerp(cy,b[1],open)];return[lerp(o[0],F[i][0],k),lerp(o[1],F[i][1],k)]});
    win.style.clipPath=k>.999?'none':note(q,Math.max(.01,Math.sin(k*Math.PI)*Math.min(W,H)*.16));
    trio.style.transform=`translate3d(0,${k*H*(phone()?1.05:1.02)}px,0) scale(${1+k*.16})`;
    L.forEach((s,i)=>s.style.translate=`${(i-2)*k*W*.05}px ${-k*H*(.5+.12*((i*2)%5))}px`);
    copy.forEach(c=>c&&(c.style.transform=`translate3d(0,${clamp(p/.22)*H*.4}px,0)`,c.style.visibility=p>.24?'hidden':''));
    logo.classList.toggle('off',p<.12&&scrollY<innerHeight);
  };
  measure();draw();
  if(G&&!calm){
    G.set(hw,{yPercent:120});G.set(hp,{autoAlpha:0,y:24});let up=false;
    const say=v=>{if(v===up)return;up=v;G.to(hw,{yPercent:v?0:120,rotate:v?0:6,duration:v?.9:.35,ease:v?'back.out(1.6)':'power2.in',stagger:v?.08:.02,overwrite:true});G.to(hp,{autoAlpha:v?1:0,y:v?0:24,duration:.5,delay:v?.35:0,overwrite:true})};
    ScrollTrigger.create({trigger:hero,start:'top top',end:'bottom bottom',scrub:.35,onRefresh(){trio.style.transform='';measure();draw()},animation:G.to({v:0},{v:1,ease:'none',onUpdate(){p=this.targets()[0].v;draw();say(p>.56)}})});
    G.from(L,{yPercent:-190,rotate:i=>[-20,14,-10,22,-14][i],duration:1.15,ease:'bounce.out',stagger:.08,delay:.1});
    G.from(trio,{autoAlpha:0,duration:.5,delay:.35});
    const o={v:0};G.to(o,{v:1,duration:.7,ease:'back.out(1.5)',delay:1.15,onUpdate(){open=o.v;draw()}});
    G.from($$('h1 .wd>b',hero),{yPercent:120,duration:.9,ease:'expo.out',stagger:.06,delay:.7});
    G.from($$('.cta .btn',hero),{transition:'none',clearProps:'transform,transition',y:140,duration:.9,ease:'back.out(1.3)',stagger:.08,delay:.9});
    const hop=s=>{if(G.isTweening(s))return;G.timeline().to(s,{yPercent:-16,rotate:(Math.random()-.5)*16,duration:.22,ease:'power2.out'}).to(s,{yPercent:0,rotate:0,duration:.75,ease:'bounce.out'})};
    L.forEach(s=>{s.addEventListener('pointerenter',()=>hop(s));s.addEventListener('click',()=>hop(s))});
  }else{addEventListener('resize',()=>{measure();draw()})}
  addEventListener('load',()=>{measure();draw()});
}

if(G&&!calm){
  /* posters: performers walk on from the wings */
  $$('.poster').forEach((s,i)=>{const c=$('.cut',s)||$('.fill',s),st={trigger:s,start:'top bottom',end:'top top',scrub:.4};
    if(c.classList.contains('cut'))G.fromTo(c,i===3?{yPercent:45}:{xPercent:i?60:70,rotate:i?0:9},{xPercent:0,yPercent:0,rotate:0,ease:'power2.out',scrollTrigger:st});
    else G.fromTo(c,{yPercent:-16},{yPercent:0,ease:'none',scrollTrigger:st})});

  /* four pictures, four different curtains */
  const T=$('.teach');
  if(T){const P=$$('.pic',T),S=$$('.say',T),B=7;
    const cur=[null,
      k=>`inset(0 ${(1-k)*100}% 0 0)`,
      k=>{const o=[];for(let i=0;i<B;i++){const a=i/B*100,w=100/B*k+(k>.99?.2:0);o.push(`${a}% 0`,`${a}% 100%`,`${a+w}% 100%`,`${a+w}% 0`)}return`polygon(${o.join(',')})`},
      k=>`circle(${k*115}% at 42% 58%)`];
    S.forEach((s,i)=>{s.style.visibility=i?'hidden':'visible';const h=$('h2',s);s._w=words(h)});
    let on=0;const show=n=>{if(n===on)return;const d=n>on?1:-1,a=S[on],b=S[n];on=n;
      G.killTweensOf([a,b,...a._w,...b._w]);S.forEach(s=>{if(s!==a&&s!==b)s.style.visibility='hidden'});
      G.to(a._w,{yPercent:-115*d,duration:.35,ease:'power3.in',onComplete(){if(S[on]!==a)a.style.visibility='hidden'}});G.to($('p',a),{opacity:0,duration:.2});
      b.style.visibility='visible';G.fromTo(b._w,{yPercent:120*d,rotate:0},{yPercent:0,duration:.8,delay:.18,ease:'expo.out',stagger:.08});G.fromTo($('p',b),{opacity:0},{opacity:1,duration:.5,delay:.4})};
    const o={v:0},paint=()=>{const v=o.v*3.35;P.forEach((e,i)=>{if(!i)return;const k=clamp((v-(i-1)-.35)/.62);e.style.clipPath=k>=1?'none':cur[i](k);e.style.visibility=k<=0?'hidden':'visible'});show(Math.min(3,Math.floor(clamp(v,0,3.34)+.34)))};
    paint();G.to(o,{v:1,ease:'none',onUpdate:paint,scrollTrigger:{trigger:T,start:'top top',end:'bottom bottom',scrub:.35}})}

  /* one rand */
  if($('.rand'))G.fromTo('.rand .cut',{yPercent:30},{yPercent:0,ease:'power1.out',scrollTrigger:{trigger:'.rand',start:'top bottom',end:'top 10%',scrub:.4}});

  /* wall runs sideways on desktop, swipes on phones */
  const wall=$('.wall'),track=$('#track');
  if(wall)G.matchMedia().add('(min-width:1101px),(min-width:801px) and (orientation:landscape)',()=>{const d=()=>track.scrollWidth-innerWidth;
    G.to(track,{x:()=>-d(),ease:'none',scrollTrigger:{trigger:wall,pin:true,start:'top top',end:()=>'+='+d()*.9,scrub:.4,invalidateOnRefresh:true}})});

  /* founder: the photo folds back into the note */
  const ph=$('#ph');
  if(ph){const o={v:0};G.to(o,{v:1,ease:'none',scrollTrigger:{trigger:'.founder',start:'top top',end:'bottom bottom',scrub:.35},onUpdate(){const e=clamp((o.v-.35)/.65),k=e*e*(3-2*e),W=ph.clientWidth,H=ph.clientHeight,m=phone()?.1:.24,x=W*m*k,y=H*(phone()?.16:.2)*k,z=H*(phone()?.4:.2)*k;
      ph.style.clipPath=k?note([[x,y+k*W*.035],[W-x,y-k*W*.035],[W-x+k*6,H-z-k*W*.035],[x-k*6,H-z+k*W*.035]],Math.max(.01,k*Math.min(W,H)*.09)):'none';
      $('.copy',ph).style.opacity=1-clamp(e*3);$('.copy',ph).style.visibility=e>.34?'hidden':''}});}

  /* shop: dealt like a hand of cards */
  const cards=$$('#fan .card');
  if(cards.length)G.fromTo(cards,{y:()=>innerHeight*.7,x:i=>(1.5-i)*(phone()?40:180),rotate:i=>(i-1.5)*16},{y:0,x:0,rotate:0,ease:'back.out(1.1)',duration:1.1,stagger:.09,scrollTrigger:{trigger:'#fan',start:'top 82%',toggleActions:'play none none reverse'},});
  if($('.book .cut'))G.fromTo('.book .cut',{xPercent:-80,rotate:-8},{xPercent:0,rotate:0,ease:'power2.out',scrollTrigger:{trigger:'.book',start:'top 90%',end:'top 10%',scrub:.4}});

  /* partner names ride a wave, faster when you scroll */
  const t1=$('#t1'),t2=$('#t2');
  if(t1){let x=0,vis=false,ly=scrollY,len=[0,0];
    new IntersectionObserver(e=>vis=e[0].isIntersecting).observe($('.crowd'));
    document.fonts.ready.then(()=>{len=[t1,t2].map(t=>t.getComputedTextLength()/2)});
    G.ticker.add((t,dt)=>{const dy=scrollY-ly;ly=scrollY;if(!vis||!len[0])return;x+=dt*.09+dy*.5;
      const m=(v,l)=>((v%l)+l)%l;t1.setAttribute('startOffset',-m(x,len[0]));t2.setAttribute('startOffset',-len[1]+m(x,len[1]))})}
}else{$$('.teach .pic').slice(1).forEach(e=>e.remove());$$('.teach .say').slice(1).forEach(e=>e.remove());const t=$('.teach');if(t)t.style.height='auto';const w=$('.wall');if(w)w.style.overflowX='auto'}

/* films only play on screen */
$$('video').forEach(v=>{if(!calm)new IntersectionObserver(e=>e[0].isIntersecting?v.play().catch(()=>{}):v.pause()).observe(v)});

/* one rand maths */
const A=$('#perday'),Y=$('#years');
if(A){const sum=$('#sum'),R=n=>'R'+Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'\u00a0'),s={v:18263};
  const run=first=>{const a=+A.value,y=+Y.value,put=a*365.25*y,r=.07/12,g=a*365.25/12*((1+r)**(12*y)-1)/r;
    [[A,'#o1','R'+a],[Y,'#o2',y]].forEach(([i,o,t])=>{const f=(i.value-i.min)/(i.max-i.min);$(o).textContent=t;$(o).style.left=`calc(${f*100}% - ${f*64}px)`;i.style.setProperty('--f',`calc(${f*100}% + ${32-f*64}px)`)});
    sum.style.setProperty('--k',R(put).length>7?.86:1);
    $('#sum2').textContent=`put away. With 7% growth, about ${R(Math.round(g/100)*100)}.`;
    if(G&&!calm&&!first)G.to(s,{v:put,duration:.5,ease:'power3.out',overwrite:true,onUpdate(){sum.textContent=R(s.v)}});else{s.v=put;sum.textContent=R(put)}};
  A.oninput=Y.oninput=()=>run();run(true)}

/* booking */
const bk=$('#bk');
if(bk){
  const O=[['play','School play','R180','a learner in your school hall, or R100 at Soweto Theatre. We match the play to the grade.'],
  ['matric','Life After Matric','R495','for five online workshops, or R99 each: next steps, money, income, work and a 12-month plan. Class of 2026.'],
  ['boot','WhatsApp bootcamp','R199','a learner for five days on WhatsApp. Mini Rands is ages 7 to 12, Teens & Rands is 13 to 19.'],
  ['incl','Inclusive Edition','R199','a learner. Three days made for teens with mild intellectual disabilities, with a facilitator every day.'],
  ['family','Family Rands @ Home','R2 500','for up to 5 of you, R3 500 for up to 10. Three hours in your home, Johannesburg travel included.'],
  ['talk','Talk or programme','Quote','Keynotes, panels, campus workshops and multi-week training for businesses.'],
  ['spon','Partner or sponsor','Let’s talk','Fund shows, transport, workbooks or a whole programme.']];
  const box=$('#chips');let play='';
  O.forEach((o,i)=>{const l=document.createElement('label'),n=document.createElement('input'),s=document.createElement('span');n.type='radio';n.name='what';n.value=o[0];n.checked=!i;s.textContent=o[1];l.append(n,s);box.append(l)});
  const cur=()=>O.find(o=>o[0]===bk.what.value);
  const show=()=>{const o=cur();$('#price').textContent=o[2];$('#line').textContent=(play&&o[0]==='play'?play+': ':'')+o[3];if(G&&!calm)G.fromTo('#price',{yPercent:40,rotate:-4},{yPercent:0,rotate:0,duration:.6,ease:'back.out(2)'})};
  box.onchange=()=>{play='';show()};window.pick=(k,p)=>{bk.what.value=k;play=p||'';show()};show();
  bk.oninput=e=>e.target.closest('.bad')?.classList.remove('bad');
  bk.onsubmit=e=>{e.preventDefault();const bad=['name','contact'].map(n=>bk[n]).filter(i=>!i.value.trim());
    $$('.bad',bk).forEach(l=>l.classList.remove('bad'));
    if(bad.length){bad.forEach(i=>i.parentNode.classList.add('bad'));bad[0].focus();$('#note').textContent='We need your name and a phone number or email.';return}
    const o=cur(),v=n=>bk[n].value.trim(),t=['Hi Mjojo, I’d like to book.','What: '+o[1]+(play&&o[0]==='play'?' ('+play+')':''),'Name: '+v('name'),v('org')&&'School or organisation: '+v('org'),'Contact: '+v('contact'),v('when')&&'Preferred date: '+v('when')].filter(Boolean).join('\n');
    const u='https://wa.me/27641765241?text='+encodeURIComponent(t);window.open(u,'_blank','noopener');
    const n=$('#note');n.textContent='Did WhatsApp not open? ';const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.textContent='Open your message here.';n.append(a)};
}

/* founder drawer */
const dr=$('#drawer');
if(dr){const x=()=>dr.close();$('#story').onclick=()=>{dr.showModal();lenis&&lenis.stop()};$('#dx').onclick=x;dr.onclick=e=>{if(e.target===dr)x()};dr.onclose=()=>lenis&&lenis.start();dr.setAttribute('data-lenis-prevent','')}

/* work grid: details slide in */
const wd=$('#wd');
if(wd){const x=()=>wd.close();$('#wx').onclick=x;wd.onclick=e=>{if(e.target===wd)x()};wd.setAttribute('data-lenis-prevent','');wd.onclose=()=>lenis&&lenis.start();
  const show=b=>{$('#wb').replaceChildren($('#'+b.dataset.more).content.cloneNode(true));wd.setAttribute('aria-label',$('#wb h3').textContent);wd.showModal();wd.scrollTop=0;lenis&&lenis.stop()};
  $$('[data-more]').forEach(b=>b.onclick=()=>show(b));
  const h=location.hash&&$(location.hash);if(h&&h.dataset.more)addEventListener('load',()=>setTimeout(()=>show(h),500));
  if(G&&!calm)$$('.grid .tile').forEach((t,i)=>G.from(t,{y:90+(i%4)*50,duration:1,ease:'expo.out',clearProps:'transform',scrollTrigger:{trigger:t,start:'top 105%'}}))}
if(G&&!calm)$$('.meter i,.bar .tr i').forEach(i=>G.fromTo(i,{scaleX:0},{scaleX:1,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:i,start:'top 88%',toggleActions:'play none none reverse'}}));

/* footer: the name falls in, and you can throw it around */
const pit=$('#pit');
if(pit){const S=$$('svg',pit),M=window.Matter,D=[[135,172],[96,171.5],[115.5,174],[96,171.5],[115.25,173.75]];
  let on=false,ticking=false,eng,bod,W,H,z;
  const rest=()=>{W=pit.clientWidth;H=pit.clientHeight;z=phone()?W/420:Math.min(W/860,H*.42/174);S.forEach((s,i)=>{s.style.width=D[i][0]*z+'px';s.style.height=D[i][1]*z+'px'})};
  const put=()=>S.forEach((s,i)=>{const b=bod[i];s.style.transform=`translate3d(${b.position.x-D[i][0]*z/2}px,${b.position.y-D[i][1]*z/2}px,0) rotate(${b.angle}rad)`});
  const flat=()=>{rest();const tot=D.reduce((a,d)=>a+d[0]*z+8,0);let x=(W-tot)/2;S.forEach((s,i)=>{s.style.transform=`translate(${x}px,${H-D[i][1]*z-10}px)`;x+=D[i][0]*z+8})};
  const start=()=>{rest();const {Engine,Bodies,Composite,Body}=M;eng=Engine.create();eng.gravity.y=1.5;const o={isStatic:true};
    let x=(W-D.reduce((a,d)=>a+d[0]*z+10,0))/2;
    if(x<0)x=10;
    bod=D.map((d,i)=>{const w=d[0]*z,h=d[1]*z,b=Bodies.rectangle(clamp(x+w/2,w/2,W-w/2),-h*(1+i*.9),w*.96,h*.98,{restitution:.38,friction:.5,frictionAir:.012,chamfer:{radius:w*.18},angle:(i%2?-1:1)*.18});x+=w+10;if(phone()&&x>W-60)x=20;return b});
    Composite.add(eng.world,[...bod,Bodies.rectangle(W/2,H+100,W*3,200,o),Bodies.rectangle(-100,H/2-2000,200,H+6000,o),Bodies.rectangle(W+100,H/2-2000,200,H+6000,o)]);
    if(!ticking){ticking=true;let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(pit);
      G.ticker.add((t,dt)=>{if(!vis)return;Engine.update(eng,Math.min(dt,16.7));put()})}
    S.forEach((s,i)=>{let c;const at=e=>{const r=pit.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
      s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);const p=at(e),b=bod[i],dx=p.x-b.position.x,dy=p.y-b.position.y;c=M.Constraint.create({pointA:p,bodyB:b,pointB:{x:dx,y:dy},stiffness:.12,damping:.1,length:0});Composite.add(eng.world,c);e.preventDefault()};
      s.onpointermove=e=>{if(c)c.pointA=at(e)};s.onpointerup=s.onpointercancel=()=>{if(c){Composite.remove(eng.world,c);c=null}}})};
  if(calm||!M||!G){flat();addEventListener('resize',flat)}
  else{rest();S.forEach(s=>s.style.transform='translateY(-120vh)');new IntersectionObserver((e,ob)=>{if(e[0].isIntersecting&&!on){on=true;ob.disconnect();start()}},{threshold:.35}).observe(pit);
    let lw=innerWidth;addEventListener('resize',()=>{if(!on||innerWidth===lw)return;lw=innerWidth;M.Composite.clear(eng.world,false);start()})}
}
if(G)addEventListener('load',()=>{ScrollTrigger.refresh();if(location.hash&&$(location.hash))setTimeout(()=>go($(location.hash)),60)});
})();
