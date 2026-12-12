const toggle=document.querySelector('.menu-toggle');
const links=document.querySelector('.nav-links');
toggle?.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',open);});
document.querySelectorAll('.drop-btn').forEach(btn=>{
  btn.addEventListener('click',e=>{e.stopPropagation();const d=btn.parentElement;const open=d.classList.toggle('open');btn.setAttribute('aria-expanded',open);});
});
document.addEventListener('click',()=>document.querySelectorAll('.dropdown.open').forEach(d=>d.classList.remove('open')));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Typing effect
const words=['Identity & Access Management','Governance, Risk & Compliance','Security Operations','Third-Party Risk','ISO/IEC 27001'];
const typed=document.getElementById('typed');
if(typed){let w=0,i=0,del=false;(function tick(){const word=words[w];typed.textContent=word.slice(0,i);if(!del){i++;if(i>word.length){del=true;return setTimeout(tick,1600);}}else{i--;if(i===0){del=false;w=(w+1)%words.length;}}setTimeout(tick,del?35:65);})();}
// Scroll progress
const bar=document.querySelector('.progress');
addEventListener('scroll',()=>{const h=document.documentElement;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';},{passive:true});
// Card tilt
document.querySelectorAll('.cards li').forEach(card=>{
  card.addEventListener('mousemove',e=>{const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(700px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-5px)`;});
  card.addEventListener('mouseleave',()=>card.style.transform='');
});
// Particle network
const cv=document.getElementById('particles'),ctx=cv.getContext('2d');let pts=[];
function resize(){cv.width=innerWidth;cv.height=innerHeight;pts=Array.from({length:Math.min(70,innerWidth/18)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35}));}
resize();addEventListener('resize',resize);
(function draw(){ctx.clearRect(0,0,cv.width,cv.height);pts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>cv.width)p.vx*=-1;if(p.y<0||p.y>cv.height)p.vy*=-1;ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,7);ctx.fillStyle='rgba(96,165,250,.8)';ctx.fill();});
for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const dx=pts[a].x-pts[b].x,dy=pts[a].y-pts[b].y,d=dx*dx+dy*dy;if(d<12000){ctx.beginPath();ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(pts[b].x,pts[b].y);ctx.strokeStyle=`rgba(29,78,216,${.28-d/45000})`;ctx.stroke();}}
requestAnimationFrame(draw);})();

// Letter-by-letter hero
const h1=document.querySelector('.hero h1');
if(h1){const walk=node=>{[...node.childNodes].forEach(n=>{if(n.nodeType===3){const frag=document.createDocumentFragment();[...n.textContent].forEach((ch,i)=>{const sp=document.createElement('span');sp.className='letter';sp.style.animationDelay=(i*0.035)+'s';sp.textContent=ch===' '?'\u00a0':ch;frag.appendChild(sp);});n.replaceWith(frag);}else if(n.nodeType===1)walk(n);});};walk(h1);}
// Terminal typing
const term=document.getElementById('term');
if(term){const lines=['$ whoami','adedapo_ogunwoolu — cybersecurity professional','$ focus --areas','GRC · IAM · SOC','$ status','building evidence. shipping projects.'];let li=0,ci=0,out='';
(function type(){if(li>=lines.length)return;const line=lines[li];out+=line[ci]||'';term.textContent=out;ci++;if(ci>line.length){out+='\n';li++;ci=0;setTimeout(type,420);}else setTimeout(type,26);})();}
// Animated counters
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,target=+el.dataset.count;let n=0;const step=setInterval(()=>{n++;el.textContent=n;if(n>=target)clearInterval(step);},180);cio.unobserve(el);}),{threshold:.5});
document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));
// Magnetic buttons
document.querySelectorAll('.button').forEach(b=>{
  b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`;});
  b.addEventListener('mouseleave',()=>b.style.transform='');
});
// Cursor trail (desktop only)
if(matchMedia('(pointer:fine)').matches){let last=0;addEventListener('mousemove',e=>{const now=Date.now();if(now-last<45)return;last=now;const d=document.createElement('div');d.className='trail';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),720);});}
// Back to top
const toTop=document.getElementById('toTop');
addEventListener('scroll',()=>toTop.classList.toggle('show',scrollY>600),{passive:true});
toTop.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));

// Loader
addEventListener('load',()=>setTimeout(()=>document.getElementById('loader')?.classList.add('done'),1150));
setTimeout(()=>document.getElementById('loader')?.classList.add('done'),2600);
// London clock
const clock=document.getElementById('clock');
if(clock){const tick=()=>clock.textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/London'});tick();setInterval(tick,1000);}
// Confetti on logo click
document.querySelector('.brand')?.addEventListener('click',e=>{
  for(let i=0;i<70;i++){const c=document.createElement('div');c.className='confetti';c.style.left=Math.random()*100+'vw';c.style.top='-20px';c.style.background=['#1d4ed8','#8ab4f8','#fff','#60a5fa'][i%4];c.style.animationDelay=(Math.random()*.35)+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),2100);}
});
// Matrix mode
document.getElementById('matrixBtn')?.addEventListener('click',()=>{
  document.body.classList.toggle('matrix');
  const term=document.getElementById('term');
  if(term&&document.body.classList.contains('matrix'))term.textContent='$ matrix mode: ON\nwake up, recruiter…\nthe IAM has you.';
});

// Timeline reveal (staggered)
const tio=new IntersectionObserver(es=>es.forEach((e,i)=>{if(e.isIntersecting){setTimeout(()=>e.target.classList.add('visible'),i*160);tio.unobserve(e.target);}}),{threshold:.25});
document.querySelectorAll('.t-item').forEach(el=>tio.observe(el));
