
/* MEMORIA HERO · scroll cinematográfico. Llamar initMemoriaHero() al montar (en React: useEffect). */
function initMemoriaHero(){
 const t=document.getElementById('mh-track'),s=document.getElementById('mh-stage'),sky=document.getElementById('mh-sky');
 if(!t||!s)return()=>{};
 const K=[[0,[92,134,190],[255,184,112]],[.4,[58,56,124],[246,134,106]],[.7,[16,18,54],[92,70,126]],[1,[6,8,28],[32,36,80]]];
 const ss=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),mx=(a,b,u)=>a.map((v,i)=>Math.round(v+(b[i]-v)*u));
 const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;let raf=0;
 function up(){raf=0;const r=t.getBoundingClientRect();
  const hdr=parseFloat(getComputedStyle(s).top)||0;
  const p=rm?.8:Math.min(1,Math.max(0,(hdr-r.top)/(r.height-s.offsetHeight)));
  let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],u=(p-a[0])/(b[0]-a[0]);
  sky.style.background=`linear-gradient(rgb(${mx(a[1],b[1],u)}),rgb(${mx(a[2],b[2],u)}) 38%)`;
  const e=p*p*(3-2*p),st=s.parentElement.style;
  st.setProperty('--n',ss(.3,.75,p).toFixed(3));
  st.setProperty('--sun',(1-ss(.22,.5,p)).toFixed(3));
  st.setProperty('--sy',`calc(var(--u)*${(30+e*20).toFixed(2)})`);
  st.setProperty('--moon',ss(.4,.8,p).toFixed(3));
  st.setProperty('--my',`calc(var(--u)*${(40-ss(.35,1,p)*21).toFixed(2)})`);
  st.setProperty('--b',(1-.45*ss(.2,.8,p)).toFixed(2));
  st.setProperty('--e',rm?0:e.toFixed(3));}
 const on=()=>{raf||(raf=requestAnimationFrame(up))};
 addEventListener('scroll',on,{passive:true});addEventListener('resize',on);up();
 return()=>{removeEventListener('scroll',on);removeEventListener('resize',on)};
}
window.initMemoriaHero=initMemoriaHero;

(async()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PZ=await fetch('/api/paola-piezas').then(r=>{if(!r.ok)throw new Error('No se pudieron cargar las piezas');return r.json()}).then(rows=>rows.map(p=>({id:p.id,tipo:p.tipo,nombre:p.nombre,descripcion:p.descripcion,imagen:p.imagen})));
const RU='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
function ring(el,n,R){const d=document.createElement('div');d.className='rot';for(let i=0;i<n;i++){const s=document.createElement('span');s.textContent=RU[i%RU.length];s.style.transform=`rotate(${i*360/n}deg) translateY(${R})`;d.appendChild(s)}el.appendChild(d)}
ring($('#mh-ring'),18,'calc(var(--u)*-29)');
const stageObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.dataset.active=String(e.isIntersecting)));stageObserver.observe($('#mh-stage'));const sectionObserver=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.dataset.active=String(e.isIntersecting);e.target.querySelectorAll('*').forEach(node=>{node.style.animationPlayState=e.isIntersecting?'running':'paused'})}));$$('.s').forEach(section=>sectionObserver.observe(section));
// reveal
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});$$('.rv').forEach(e=>io.observe(e));
// tilt
$$('[data-tilt]').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--ry',(x*14).toFixed(1)+'deg');el.style.setProperty('--rx',(-y*12).toFixed(1)+'deg')});el.addEventListener('pointerleave',()=>{el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg')})});
// orbes con profundidad
const orbs=$$('.orb');function par(){orbs.forEach(o=>{const r=o.parentElement.getBoundingClientRect();o.style.transform=`translateY(${((r.top+r.height/2-innerHeight/2)*(+o.dataset.sp)).toFixed(1)}px)`})}
if(!rm){addEventListener('scroll',par,{passive:true});par()}
// Selector de piedras para la ilustración SVG 2D.
const M=[['Ojo de tigre','#d9a441','#6b3f10','Tradicionalmente ligado a la protección y la determinación.'],['Amatista','#a77bd6','#3d1f66','Tradicionalmente ligada a la calma y la intuición.'],['Cuarzo rosa','#f6cfd2','#b9737c','Tradicionalmente ligado al amor y la ternura.'],['Aventurina verde','#59b58f','#14513a','Apertura y afecto, según la tradición.'],['Cuarzo blanco','#ffffff','#a9a8b8','Tradicionalmente ligado a la claridad y la conexión.']];
const br=document.querySelector('.bracelet-svg');
function mat(i){const m=M[i];const stones=[...br.querySelectorAll('circle')];stones.forEach((stone,j)=>{if(j===i)stone.setAttribute('fill',m[1])});$('#cap').textContent=m[3];$$('#mat button').forEach((b,j)=>b.classList.toggle('on',j===i))}
M.forEach((m,i)=>{const b=document.createElement('button');b.textContent=m[0];b.onclick=()=>mat(i);$('#mat').appendChild(b)});mat(0);

// polvo dorado en el hero
const cv=$('#mh-dust'),cx=cv.getContext('2d');let P=[],hv=false;new IntersectionObserver(e=>{hv=e[0].isIntersecting;if(hv&&!rm)requestAnimationFrame(d)}).observe(cv);
function rs(){cv.width=cv.clientWidth;cv.height=cv.clientHeight;P=Array.from({length:70},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.8+.5,v:Math.random()*.35+.1,p:Math.random()*6}))}rs();addEventListener('resize',rs);
(function d(t){if(hv&&!rm){cx.clearRect(0,0,cv.width,cv.height);const m=+getComputedStyle(cv.parentElement.parentElement).getPropertyValue('--moon')||0;P.forEach(q=>{q.y-=q.v;q.x+=Math.sin(t/1800+q.p)*.3;if(q.y<-5){q.y=cv.height+5;q.x=Math.random()*cv.width}cx.globalAlpha=(.25+.55*m)*(.5+.5*Math.sin(t/700+q.p));cx.fillStyle='#ffe2a6';cx.beginPath();cx.arc(q.x,q.y,q.r,0,6.3);cx.fill()})}if(hv&&!rm)requestAnimationFrame(d)})(0);
// Interacción del acordeón y de las rutas 2D: no se añaden destinos ni ciudades.
$$('#svc li').forEach(li=>{const activate=()=>{$$('#svc li').forEach(x=>{x.classList.toggle('on',x===li);x.setAttribute('aria-expanded',String(x===li))});document.querySelector('.route-map')?.setAttribute('data-service',li.dataset.g)};li.addEventListener('click',e=>{if(!e.target.closest('a'))activate()});li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}})});
// Muro editorial con las doce fotos reales, no carousel ni pared 3D.
const wall=$('#wall');PZ.forEach(p=>{const card=document.createElement('a');card.className='photo-card';card.href='/tienda?pieza='+encodeURIComponent(p.id);card.innerHTML=`<img src="${p.imagen}" alt="${p.nombre}" loading="lazy"><span>${p.tipo} · ${p.nombre}</span>`;wall.appendChild(card)});
// calendario de reserva
const cal=$('#cal'),SVC=[['akashicos','Registros Akáshicos','60 min · $1,600 MXN'],['runas','Lectura de Runas','60 min · $1,200 MXN']],MOON={'2026-12-23':'lln','2027-01-07':'mnn','2027-01-22':'lln','2027-02-06':'mnn','2027-02-20':'lln','2027-03-08':'mnn','2027-03-22':'lln','2027-04-06':'mnn','2027-04-20':'lln'};
const tijDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Tijuana',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);const T0=new Date(tijDate[0],tijDate[1]-1,tijDate[2]);let cs=0,cd=null,cy=T0.getFullYear(),cm=T0.getMonth(),last=null;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
SVC.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML=`${s[1]}<small>${s[2]}</small>`;b.onclick=()=>{cs=i;cr()};$('#sv').appendChild(b)});
function cr(){$$('#sv button').forEach((b,i)=>b.classList.toggle('on',i===cs));const f=new Date(cy,cm,1),n=new Date(cy,cm+1,0).getDate(),off=(f.getDay()+6)%7,G=$('#dg');
 $('#cmn').textContent=f.toLocaleDateString('es-MX',{month:'long',year:'numeric'});$('#cp').disabled=cy===T.getFullYear()&&cm===T.getMonth();$('#cn').disabled=(cy*12+cm)-(T.getFullYear()*12+T.getMonth())>=3;G.innerHTML='';
 for(let i=0;i<off;i++)G.appendChild(document.createElement('span'));
 for(let d=1;d<=n;d++){const dt=new Date(cy,cm,d),k=iso(dt),b=document.createElement('button');b.textContent=d;b.setAttribute('aria-label',dt.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}));b.disabled=dt<T0||dt.getDay()===0;if(MOON[k])b.insertAdjacentHTML('beforeend',`<i class="${MOON[k]}"></i>`);if(cd===k)b.classList.add('sel');b.onclick=()=>{cd=k;cr()};G.appendChild(b)}
 const go=$('#go');go.href=cd?'/agenda?servicio='+SVC[cs][0]+'&fecha='+cd:'/agenda';go.setAttribute('aria-disabled',String(!cd));go.classList.toggle('is-disabled',!cd)}
$('#cp').onclick=()=>{cm--;if(cm<0){cm=11;cy--}cr()};$('#cn').onclick=()=>{cm++;if(cm>11){cm=0;cy++}cr()};
const co=()=>{last=document.activeElement;cal.hidden=false;document.body.style.overflow='hidden';cr();$('.x',cal).focus()},cc=()=>{cal.hidden=true;document.body.style.overflow='';last&&last.focus()};
document.addEventListener('click',e=>{const a=e.target.closest('[data-cal],a[href="#reservar"]');if(a){e.preventDefault();co()}if(e.target.closest('#go')&&!cd)e.preventDefault()});
$('.x',cal).onclick=cc;cal.addEventListener('click',e=>{if(e.target===cal)cc()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!cal.hidden)cc()});
// plus del hero: parallax con el cursor, estrellas fugaces y sonido del mar
const tk=$('#mh-track');if(!rm&&matchMedia('(pointer:fine)').matches)tk.addEventListener('pointermove',e=>{const rect=tk.getBoundingClientRect(),x=(e.clientX/innerWidth*2-1)*12,y=((e.clientY-rect.top)/innerHeight*2-1)*8;const move=(selector,prefix,xv,yv)=>{const node=$(selector);node.style.setProperty(`--${prefix}-x`,`${xv}px`);node.style.setProperty(`--${prefix}-y`,`${yv}px`)};move('.mh-plate','plate',-x*.6,-y*.4);move('.mh-moon','moon',-x,-y*.6);move('.mh-sun','sun',-x*.5,0);move('.mh-ring','ring',-x*.4,0);move('.mh-copy','copy',x*.3,y*.25)});
let starTimer=0;const heroObserver=new IntersectionObserver(entries=>{clearTimeout(starTimer);if(entries[0].isIntersecting&&!rm)starTimer=window.setTimeout(shoot,6500)});heroObserver.observe($('#mh-stage'));function shoot(){if(document.hidden)return;const m=+getComputedStyle(tk).getPropertyValue('--moon')||0;if(m>.6){const s=document.createElement('i');s.className='mh-ss';s.style.left=(45+Math.random()*50)+'%';s.style.top=(4+Math.random()*18)+'svh';$('#mh-stage').appendChild(s);setTimeout(()=>s.remove(),1500)}if($('#mh-stage').getBoundingClientRect().bottom>0&&$('#mh-stage').getBoundingClientRect().top<innerHeight)starTimer=window.setTimeout(shoot,6500)}
let ac=null,mg=null;$('#mh-snd').onclick=function(){const on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);this.textContent=on?'♪ Sonido activado':'♪ Sonido del mar';
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const n=ac.sampleRate*4,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}}
  const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=650;const wv=ac.createGain();wv.gain.value=.3;const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=.11;lg.gain.value=.22;lf.connect(lg);lg.connect(wv.gain);mg=ac.createGain();mg.gain.value=0;s.connect(f);f.connect(wv);wv.connect(mg);mg.connect(ac.destination);s.start();lf.start()}
 ac.resume();mg.gain.setTargetAtTime(on?.7:0,ac.currentTime,.6)};
initMemoriaHero();
})();
