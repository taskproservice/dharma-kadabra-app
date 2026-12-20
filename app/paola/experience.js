import pieces from '../../data/piezas.json';
export function initPaola(root) {
 const abort=new AbortController(), observers=[], frames=new Set(), timers=new Set();
 const addEventListener=(type,fn,opts={})=>window.addEventListener(type,fn,{...(typeof opts==='object'?opts:{}),signal:abort.signal});
 const removeEventListener=(type,fn)=>window.removeEventListener(type,fn);
 const requestAnimationFrame=fn=>{const id=window.requestAnimationFrame(t=>{frames.delete(id);fn(t)});frames.add(id);return id};
 const cancelAnimationFrame=id=>{frames.delete(id);window.cancelAnimationFrame(id)};
 const setInterval=(fn,ms)=>{const id=window.setInterval(fn,ms);timers.add(id);return id};
 const setTimeout=(fn,ms)=>{const id=window.setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id};
 const observe=(cb,options)=>{const ob=new IntersectionObserver(cb,options);observers.push(ob);return ob};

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
  st.setProperty('--moon-y',`calc(var(--u)*${(40-ss(.35,1,p)*21).toFixed(2)})`);
  st.setProperty('--b',(1-.45*ss(.2,.8,p)).toFixed(2));
  st.setProperty('--e',rm?0:e.toFixed(3));}
 const on=()=>{raf||(raf=requestAnimationFrame(up))};
 addEventListener('scroll',on,{passive:true});addEventListener('resize',on);up();
 return()=>{removeEventListener('scroll',on);removeEventListener('resize',on)};
}


const $=(s,r=root)=>r.querySelector(s),$$=(s,r=root)=>[...r.querySelectorAll(s)],rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const RU='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
function ring(el,n,R){const d=document.createElement('div');d.className='rot';for(let i=0;i<n;i++){const s=document.createElement('span');s.textContent=RU[i%RU.length];s.style.transform=`rotate(${i*360/n}deg) translateY(${R})`;d.appendChild(s)}el.appendChild(d)}
ring($('#mh-ring'),18,'calc(var(--u)*-29)');ring($('#pring'),20,'-190px');
// reveal
const io=observe(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});$$('.rv').forEach(e=>io.observe(e));
// tilt
if(!rm)$$('[data-tilt]').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--ry',(x*14).toFixed(1)+'deg');el.style.setProperty('--rx',(-y*12).toFixed(1)+'deg')});el.addEventListener('pointerleave',()=>{el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg')})});
// orbes con profundidad
const orbs=$$('.orb');function par(){orbs.forEach(o=>{const r=o.parentElement.getBoundingClientRect();o.style.transform=`translateY(${((r.top+r.height/2-innerHeight/2)*(+o.dataset.sp)).toFixed(1)}px)`})}
if(!rm){addEventListener('scroll',par,{passive:true});par()}
// pulsera
function beads(el,n,w,c1,c2){el.innerHTML='';for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=document.createElement('i');b.className='bd';b.style.cssText=`left:${50+42*Math.cos(a)}%;top:${50+42*Math.sin(a)}%;--w:${w}%;--c1:${c1};--c2:${c2}`;el.appendChild(b)}}
const M=[['Ojo de tigre','#d9a441','#6b3f10','Tradicionalmente ligado a la protección y la determinación.'],['Amatista','#a77bd6','#3d1f66','Tradicionalmente ligada a la calma y la intuición.'],['Cuarzo rosa','#f6cfd2','#b9737c','Tradicionalmente ligado al amor y la ternura.'],['Aventurina verde','#59b58f','#14513a','Apertura y afecto, según la tradición.'],['Cuarzo blanco','#ffffff','#a9a8b8','Tradicionalmente ligado a la claridad y la conexión.']];
const br=$('#br');let rz=0;
function mat(i){const m=M[i];beads(br,24,9.5,m[1],m[2]);const ch=document.createElement('i');ch.className='bd';ch.style.cssText=`left:50%;top:${50+42}%;--w:15%;--c1:#e8e1d4;--c2:#5f574e;display:grid;place-items:center;font:400 1.5rem 'Noto Sans Runic','Segoe UI Symbol';color:#f0d8a0;font-style:normal`;ch.textContent='ᚠ';br.appendChild(ch);$('#cap').textContent=m[3];$$('#mat button').forEach((b,j)=>b.classList.toggle('on',j===i))}
M.forEach((m,i)=>{const b=document.createElement('button');b.textContent=m[0];b.onclick=()=>mat(i);$('#mat').appendChild(b)});mat(0);
let vb=false,brFrame=0;
function braceletLoop(){brFrame=0;if(!vb||rm)return;rz+=.25;br.style.setProperty('--rz',rz+'deg');br.querySelectorAll('.bd').forEach(b=>b.style.setProperty('--rz',rz+'deg'));brFrame=requestAnimationFrame(braceletLoop)}
observe(e=>{vb=e[0].isIntersecting;if(vb&&!rm&&!brFrame)brFrame=requestAnimationFrame(braceletLoop);if(!vb&&brFrame){cancelAnimationFrame(brFrame);brFrame=0}}).observe(br);
// polvo dorado en el hero
const cv=$('#mh-dust'),cx=cv.getContext('2d');let P=[],hv=false,dustFrame=0;observe(e=>{hv=e[0].isIntersecting;if(hv&&!rm&&!dustFrame)dustFrame=requestAnimationFrame(d);if(!hv&&dustFrame){cancelAnimationFrame(dustFrame);dustFrame=0}}).observe(cv);
function rs(){cv.width=cv.clientWidth;cv.height=cv.clientHeight;P=Array.from({length:70},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.8+.5,v:Math.random()*.35+.1,p:Math.random()*6}))}rs();addEventListener('resize',rs);
function d(t){dustFrame=0;if(hv&&!rm){cx.clearRect(0,0,cv.width,cv.height);const m=+getComputedStyle(cv.parentElement.parentElement).getPropertyValue('--moon')||0;P.forEach(q=>{q.y-=q.v;q.x+=Math.sin(t/1800+q.p)*.3;if(q.y<-5){q.y=cv.height+5;q.x=Math.random()*cv.width}cx.globalAlpha=(.25+.55*m)*(.5+.5*Math.sin(t/700+q.p));cx.fillStyle='#ffe2a6';cx.beginPath();cx.arc(q.x,q.y,q.r,0,6.3);cx.fill()})}if(hv&&!rm)dustFrame=requestAnimationFrame(d)}
const PZ=pieces.map(p=>[p.id,p.tipo,p.nombre,p.descripcion,p.imagen]);
// globo
const gc=$('#gl'),g=gc.getContext('2d'),GR=gc.width/2;let gm=1,gt=rm?10:0,gyaw=2.04,gv=false,gd=null,glFrame=0;
observe(e=>{gv=e[0].isIntersecting;if(gv&&!glFrame)glFrame=requestAnimationFrame(gl);if(!gv&&glFrame){cancelAnimationFrame(glFrame);glFrame=0}}).observe(gc);
const ll=(a,o)=>{a*=Math.PI/180;o*=Math.PI/180;return[Math.cos(a)*Math.sin(o),Math.sin(a),Math.cos(a)*Math.cos(o)]};
const DT=[];for(let i=0;i<1300;i++){const y=1-2*(i+.5)/1300,r=Math.sqrt(1-y*y),a=i*2.399963;DT.push([Math.cos(a)*r,y,Math.sin(a)*r])}
const HM=ll(32.5,-117),CT=[[19.4,-99.1],[40.7,-74],[40.4,-3.7],[-34.6,-58.4],[25.2,55.3],[35.7,139.7],[-33.9,151.2],[4.7,-74.1]].map(c=>ll(c[0],c[1]));
const ct=Math.cos(.4),st=Math.sin(.4);
const pj=v=>{const x=v[0]*Math.cos(gyaw)+v[2]*Math.sin(gyaw),z0=-v[0]*Math.sin(gyaw)+v[2]*Math.cos(gyaw);return[GR+x*GR*.86,GR-(v[1]*ct-z0*st)*GR*.86,v[1]*st+z0*ct]};
const arc=(B,t)=>{const dt=Math.min(1,Math.max(-1,HM[0]*B[0]+HM[1]*B[1]+HM[2]*B[2])),w=Math.acos(dt),s=Math.sin(w),a=Math.sin((1-t)*w)/s,b=Math.sin(t*w)/s,h=1+.18*Math.sin(Math.PI*t);return[(a*HM[0]+b*B[0])*h,(a*HM[1]+b*B[1])*h,(a*HM[2]+b*B[2])*h]};
function gl(){glFrame=0;if(!gv)return;if(!rm){gt+=.012;if(gd==null)gyaw+=.0016;}g.clearRect(0,0,gc.width,gc.height);
 const bg=g.createRadialGradient(GR*.8,GR*.7,GR*.1,GR,GR,GR*.9);bg.addColorStop(0,'rgba(120,84,44,.35)');bg.addColorStop(1,'rgba(20,12,8,0)');g.fillStyle=bg;g.beginPath();g.arc(GR,GR,GR*.86,0,6.3);g.fill();
 g.strokeStyle='rgba(196,154,90,.35)';g.lineWidth=2;g.beginPath();g.arc(GR,GR,GR*.86,0,6.3);g.stroke();
 for(const d of DT){const p=pj(d),f=p[2]>0;g.fillStyle=`rgba(232,200,146,${f?.18+.6*p[2]:.05})`;g.fillRect(p[0],p[1],f?3:2,f?3:2)}
 const k=gm===1?1:gm===2?3:8;g.lineWidth=3;g.shadowColor='#e8c878';g.shadowBlur=14;
 for(let i=0;i<k;i++){const pr=Math.min(1,Math.max(0,gt*.55-i*.1));g.strokeStyle='rgba(255,226,166,.95)';g.beginPath();let on=false;for(let s=0;s<=60*pr;s++){const p=pj(arc(CT[i],s/60));if(p[2]<-.02){on=false;continue}on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}g.stroke();
  if(pr>=1){const p=pj(CT[i]);if(p[2]>0){g.fillStyle='#ffe2a6';g.beginPath();g.arc(p[0],p[1],7+3*Math.sin(gt*3+i),0,6.3);g.fill()}}}
 g.shadowBlur=0;const h=pj(HM);if(h[2]>0){g.strokeStyle='rgba(255,226,166,.8)';g.lineWidth=2;for(let r=0;r<2;r++){g.beginPath();g.arc(h[0],h[1],10+((gt*18+r*22)%44),0,6.3);g.globalAlpha=1-((gt*18+r*22)%44)/44;g.stroke();g.globalAlpha=1}g.fillStyle='#fff3cf';g.beginPath();g.arc(h[0],h[1],9,0,6.3);g.fill()}if(gv&&!rm)glFrame=requestAnimationFrame(gl)}
gc.addEventListener('pointerdown',e=>{gd=e.clientX;gc.setPointerCapture(e.pointerId)});gc.addEventListener('pointermove',e=>{if(gd!=null){gyaw-=(e.clientX-gd)*.006;gd=e.clientX;if(rm&&!glFrame)glFrame=requestAnimationFrame(gl)}});gc.addEventListener('pointerup',()=>gd=null);
$$('#svc li').forEach(li=>{const select=()=>{$$('#svc li').forEach(x=>{x.classList.toggle('on',x===li);x.setAttribute('aria-expanded',String(x===li))});gm=+li.dataset.g;gt=rm?10:0;if(rm&&gv&&!glFrame)glFrame=requestAnimationFrame(gl)};li.addEventListener('click',e=>{if(!e.target.closest('a'))select()});li.addEventListener('keydown',e=>{if(e.target===li&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select()}})});
// pared de piezas
const wall=$('#wall'),rows=[0,4,8].map(o=>{const r=document.createElement('div');r.className='row';for(let k=0;k<2;k++)PZ.forEach((p,i)=>{const q=PZ[(i+o)%PZ.length][0],im=document.createElement('img');im.src=PZ.find(p=>p[0]===q)[4];im.alt='';im.loading='lazy';r.appendChild(im)});wall.appendChild(r);return r});
function wl(){const s=$('#coleccion').getBoundingClientRect(),pr=(innerHeight-s.top)/(innerHeight+s.height);rows.forEach((r,i)=>r.style.transform=`translateX(${(i%2?1:-1)*pr*420-520}px)`)}
let wallVisible=false;observe(e=>{wallVisible=e[0].isIntersecting;if(wallVisible&&!rm)wl()}).observe($('#coleccion'));if(!rm){addEventListener('scroll',()=>{if(wallVisible)wl()},{passive:true})}
// calendario de reserva
const cal=$('#cal'),SVC=[['akashicos','Registros Akáshicos','60 min · $1,600 MXN'],['runas','Lectura de Runas','60 min · $1,200 MXN']],moon=k=>{const epoch=Date.UTC(2000,0,6,18,14),cycle=29.530588853,phase=((Date.parse(k+'T12:00:00Z')-epoch)/86400000%cycle+cycle)%cycle;return phase<.5||phase>cycle-.5?'mnn':Math.abs(phase-cycle/2)<.5?'lln':null};
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Tijuana',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),[ty,tm,td]=today.split('-').map(Number),T=new Date(ty,tm-1,td),T0=new Date(ty,tm-1,td);let cs=0,cd=null,cy=T.getFullYear(),cm=T.getMonth(),last=null;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
SVC.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML=`${s[1]}<small>${s[2]}</small>`;b.onclick=()=>{cs=i;cr()};$('#sv').appendChild(b)});
function cr(){$$('#sv button').forEach((b,i)=>b.classList.toggle('on',i===cs));const f=new Date(cy,cm,1),n=new Date(cy,cm+1,0).getDate(),off=(f.getDay()+6)%7,G=$('#dg');
 $('#cmn').textContent=f.toLocaleDateString('es-MX',{month:'long',year:'numeric'});$('#cp').disabled=cy===T.getFullYear()&&cm===T.getMonth();$('#cn').disabled=(cy*12+cm)-(T.getFullYear()*12+T.getMonth())>=3;G.innerHTML='';
 for(let i=0;i<off;i++)G.appendChild(document.createElement('span'));
 for(let d=1;d<=n;d++){const dt=new Date(cy,cm,d),k=iso(dt),b=document.createElement('button');b.textContent=d;b.disabled=dt<T0||dt.getDay()===0;if(moon(k))b.insertAdjacentHTML('beforeend',`<i class="${moon(k)}"></i>`);if(cd===k)b.classList.add('sel');b.onclick=()=>{cd=k;cr()};G.appendChild(b)}
 $('#go').href=cd?'/agenda?servicio='+SVC[cs][0]+'&fecha='+cd:'/agenda';$('#go').setAttribute('aria-disabled',String(!cd))}
$('#go').onclick=e=>{if(!cd){e.preventDefault();$('#cmn').textContent='Elige un día para continuar';}};
$('#cp').onclick=()=>{cm--;if(cm<0){cm=11;cy--}cr()};$('#cn').onclick=()=>{cm++;if(cm>11){cm=0;cy++}cr()};
const co=()=>{last=document.activeElement;cal.hidden=false;document.body.style.overflow='hidden';cr();$('.x',cal).focus()},cc=()=>{cal.hidden=true;document.body.style.overflow='';last&&last.focus()};
root.addEventListener('click',e=>{const a=e.target.closest('[data-cal],a[href="#cal"]');if(a){e.preventDefault();co()}},{signal:abort.signal});
$('.x',cal).onclick=cc;cal.addEventListener('click',e=>{if(e.target===cal)cc()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!cal.hidden)cc()});
// plus del hero: parallax con el cursor, estrellas fugaces y sonido del mar
const tk=$('#mh-track');if(!rm&&matchMedia('(pointer:fine)').matches)tk.addEventListener('pointermove',e=>{const r=tk.getBoundingClientRect();tk.style.setProperty('--mx',((e.clientX/innerWidth)*2-1).toFixed(3));tk.style.setProperty('--my',((e.clientY-r.top)/innerHeight*2-1).toFixed(3))});
setInterval(()=>{if(rm||document.hidden)return;const m=+getComputedStyle(tk).getPropertyValue('--moon')||0,r=tk.getBoundingClientRect();if(m>.6&&r.top<innerHeight&&r.bottom>0){const s=document.createElement('i');s.className='mh-ss';s.style.left=(45+Math.random()*50)+'%';s.style.top=(4+Math.random()*18)+'svh';$('#mh-stage').appendChild(s);setTimeout(()=>s.remove(),1500)}},6500);
let ac=null,mg=null;$('#mh-snd').onclick=function(){const on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);this.textContent=on?'♪ Sonido activado':'♪ Sonido del mar';
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const n=ac.sampleRate*4,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}}
  const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=650;const wv=ac.createGain();wv.gain.value=.3;const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=.11;lg.gain.value=.22;lf.connect(lg);lg.connect(wv.gain);mg=ac.createGain();mg.gain.value=0;s.connect(f);f.connect(wv);wv.connect(mg);mg.connect(ac.destination);s.start();lf.start()}
 ac.resume();mg.gain.setTargetAtTime(on?.7:0,ac.currentTime,.6)};
const cleanHero=initMemoriaHero();
if(location.hash==='#cal') co();
addEventListener('hashchange',()=>{if(location.hash==='#cal'&&cal.hidden)co()});

 return ()=>{abort.abort();cleanHero();observers.forEach(o=>o.disconnect());frames.forEach(id=>window.cancelAnimationFrame(id));timers.forEach(id=>{window.clearInterval(id);window.clearTimeout(id)});if(ac)ac.close();document.body.style.overflow='';};
}
