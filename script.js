const toggle=document.querySelector('.menu-toggle');
const links=document.querySelector('.nav-links');
toggle?.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',open);});
document.querySelectorAll('.drop-btn').forEach(btn=>{
  btn.addEventListener('click',e=>{e.stopPropagation();const d=btn.parentElement;const open=d.classList.toggle('open');btn.setAttribute('aria-expanded',open);});
});
document.addEventListener('click',()=>document.querySelectorAll('.dropdown.open').forEach(d=>d.classList.remove('open')));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:0,rootMargin:"0px 0px -60px 0px"});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Typing effect
const words=['Identity & Access Management','Governance, Risk & Compliance','Security Operations','Third-Party Risk','ISO/IEC 27001'];
const typed=document.getElementById('typed');
if(typed){let w=0,i=0,del=false;(function tick(){const word=words[w];typed.textContent=word.slice(0,i);if(!del){i++;if(i>word.length){del=true;return setTimeout(tick,1600);}}else{i--;if(i===0){del=false;w=(w+1)%words.length;}}setTimeout(tick,del?35:65);})();}
// Scroll progress
const bar=document.querySelector('.progress');
addEventListener('scroll',()=>{const h=document.documentElement;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';},{passive:true});
// Terminal typing
const term=document.getElementById('term');
if(term){const lines=['$ whoami','adedapo_ogunwoolu — cybersecurity professional','$ focus --areas','GRC · IAM · SOC','$ status','building evidence. shipping projects.'];let li=0,ci=0,out='';
(function type(){if(li>=lines.length)return;const line=lines[li];out+=line[ci]||'';term.textContent=out;ci++;if(ci>line.length){out+='\n';li++;ci=0;setTimeout(type,420);}else setTimeout(type,26);})();}
// Animated counters
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,target=+el.dataset.count;let n=0;const step=setInterval(()=>{n++;el.textContent=n;if(n>=target)clearInterval(step);},180);cio.unobserve(el);}),{threshold:.5});
document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));
// Back to top
const toTop=document.getElementById('toTop');
addEventListener('scroll',()=>toTop.classList.toggle('show',scrollY>600),{passive:true});
toTop.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));

// UK clock
const clock=document.getElementById('clock');
if(clock){const tick=()=>clock.textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/London'});tick();setInterval(tick,1000);}
// Timeline reveal (staggered)
const tio=new IntersectionObserver(es=>es.forEach((e,i)=>{if(e.isIntersecting){setTimeout(()=>e.target.classList.add('visible'),i*160);tio.unobserve(e.target);}}),{threshold:.25});
document.querySelectorAll('.t-item').forEach(el=>tio.observe(el));
