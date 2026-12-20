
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
if(typeof module!=='undefined')module.exports={initMemoriaHero};else window.initMemoriaHero=initMemoriaHero;

(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const RU='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
function ring(el,n,R){const d=document.createElement('div');d.className='rot';for(let i=0;i<n;i++){const s=document.createElement('span');s.textContent=RU[i%RU.length];s.style.transform=`rotate(${i*360/n}deg) translateY(${R})`;d.appendChild(s)}el.appendChild(d)}
ring($('#mh-ring'),18,'calc(var(--u)*-29)');ring($('#pring'),20,'-190px');
// Pausa animaciones CSS cuando su escena no está en pantalla.
const sceneObserver=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{target.querySelectorAll('*').forEach(el=>{el.style.animationPlayState=isIntersecting?'running':'paused'})}));
$$('.mh-stage,.s').forEach(scene=>sceneObserver.observe(scene));
// reveal
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});$$('.rv').forEach(e=>io.observe(e));
// tilt
$$('[data-tilt]').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--ry',(x*14).toFixed(1)+'deg');el.style.setProperty('--rx',(-y*12).toFixed(1)+'deg')});el.addEventListener('pointerleave',()=>{el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg')})});
// orbes con profundidad
const orbs=$$('.orb');function par(){orbs.forEach(o=>{const r=o.parentElement.getBoundingClientRect();o.style.transform=`translateY(${((r.top+r.height/2-innerHeight/2)*(+o.dataset.sp)).toFixed(1)}px)`})}
if(!rm){addEventListener('scroll',par,{passive:true});par()}
// pulsera
function beads(el,n,w,c1,c2){el.innerHTML='';for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=document.createElement('i');b.className='bd';b.style.cssText=`left:${50+42*Math.cos(a)}%;top:${50+42*Math.sin(a)}%;--w:${w}%;--c1:${c1};--c2:${c2}`;el.appendChild(b)}}
const M=[['Ojo de tigre','#d9a441','#6b3f10','Tradicionalmente ligado a la protección y la determinación.'],['Amatista','#a77bd6','#3d1f66','Tradicionalmente ligada a la calma y la intuición.'],['Cuarzo rosa','#f6cfd2','#b9737c','Tradicionalmente ligado al amor y la ternura.'],['Aventurina verde','#59b58f','#14513a','Apertura y afecto, según la tradición.'],['Cuarzo blanco','#ffffff','#a9a8b8','Tradicionalmente ligado a la claridad y la conexión.']];
const br=$('#br');let rz=0;
function mat(i){const m=M[i];beads(br,24,9.5,m[1],m[2]);const ch=document.createElement('i');ch.className='bd';ch.style.cssText=`left:50%;top:${50+42}%;--w:15%;--c1:#e8e1d4;--c2:#5f574e;display:grid;place-items:center;font:400 1.5rem 'Noto Sans Runic','Segoe UI Symbol';color:#f0d8a0;font-style:normal`;ch.textContent='ᚠ';br.appendChild(ch);$('#cap').textContent=m[3];$$('#mat button').forEach((b,j)=>b.classList.toggle('on',j===i))}
M.forEach((m,i)=>{const b=document.createElement('button');b.textContent=m[0];b.onclick=()=>mat(i);$('#mat').appendChild(b)});mat(0);
// órbita 3D
const ST=[['Protección','ᚦ','Thurisaz','Umbral y resguardo: poner un límite amoroso.','#A83A2C'],['Fuerza','ᛏ','Tiwaz','Dirección y coraje para sostener tu camino.','#D9622B'],['Abundancia','ᚠ','Fehu','Lo que fluye y se comparte: tiempo, energía y recursos.','#E3B23C'],['Amor','ᚷ','Gebo','Dar y recibir en equilibrio; vínculos que nutren.','#2F8F6B'],['Claridad','ᚨ','Ansuz','El mensaje que ya llevas dentro, dicho con nitidez.','#2F54A8'],['Calma','ᛚ','Laguz','Agua e intuición: soltar y fluir sin prisa.','#6B3FA0'],['Nuevo comienzo','ᛒ','Berkano','Brote y renovación: empezar de nuevo con ternura.','#E8E4F0']];
const ob=$('#orbit'),N=ST.length,els=ST.map((s,i)=>{const e=document.createElement('div');e.className='os';e.style.setProperty('--c',s[4]);e.textContent=s[1];e.onclick=()=>{tgt=-i*2*Math.PI/N;auto=false};ob.appendChild(e);return e});
let ang=0,tgt=null,auto=!rm,drag=null,front=-1,vis=false;
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(ob);
ob.addEventListener('pointerdown',e=>{drag=e.clientX;auto=false;tgt=null;ob.setPointerCapture(e.pointerId)});ob.addEventListener('pointermove',e=>{if(drag!=null){ang+=(e.clientX-drag)*.008;drag=e.clientX}});ob.addEventListener('pointerup',()=>{drag=null;setTimeout(()=>auto=!rm,2500)});
function info(i){const s=ST[i];$('#info').innerHTML=`<small>${s[0].toUpperCase()} · ${s[2].toUpperCase()}</small><b>${s[1]} ${s[2]}</b><p>${s[3]}</p>`}
function loop(){if(vis){if(auto)ang+=.0035;if(tgt!=null){let d=(tgt-ang)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;ang+=d*.1;if(Math.abs(d)<.002)tgt=null}
 const R=Math.min(ob.clientWidth*.36,300);let best=-9,bi=0;els.forEach((e,i)=>{const th=ang+i*2*Math.PI/N,x=Math.sin(th)*R,z=Math.cos(th)*R,k=(z+R)/(2*R);e.style.transform=`translate3d(${x}px,${z*.26-20}px,${z}px) scale(${.6+.5*k})`;e.style.opacity=.4+.6*k;e.style.zIndex=Math.round(k*100);if(z>best){best=z;bi=i}});if(bi!==front){front=bi;info(bi)}
 rz+=.25+scrollY*0;br.style.setProperty('--rz',rz+'deg');br.querySelectorAll('.bd').forEach(b=>b.style.setProperty('--rz',rz+'deg'))}
 if(vis)requestAnimationFrame(loop)}
if(rm){ang=0;info(0)}loop();
// polvo dorado en el hero
const cv=$('#mh-dust'),cx=cv.getContext('2d');let P=[],hv=true;const dustObserver=new IntersectionObserver(e=>{hv=e[0].isIntersecting;if(hv&&!rm)requestAnimationFrame(d)});dustObserver.observe(cv);
function rs(){cv.width=cv.clientWidth;cv.height=cv.clientHeight;P=Array.from({length:70},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.8+.5,v:Math.random()*.35+.1,p:Math.random()*6}))}rs();addEventListener('resize',rs);
(function d(t){if(hv&&!rm){cx.clearRect(0,0,cv.width,cv.height);const m=+getComputedStyle(cv.parentElement.parentElement).getPropertyValue('--moon')||0;P.forEach(q=>{q.y-=q.v;q.x+=Math.sin(t/1800+q.p)*.3;if(q.y<-5){q.y=cv.height+5;q.x=Math.random()*cv.width}cx.globalAlpha=(.25+.55*m)*(.5+.5*Math.sin(t/700+q.p));cx.fillStyle='#ffe2a6';cx.beginPath();cx.arc(q.x,q.y,q.r,0,6.3);cx.fill()})}if(hv&&!rm)requestAnimationFrame(d)})(0);
const PZ=[["p-12", "Collar", "Collar de colores con cristal", "Cuentas de colores suaves y una punta de cristal de cuarzo."], ["p-08", "Pulsera", "Pulsera arcoíris", "Cuentas en todos los tonos del arcoíris con separadores dorados y cierre ajustable."], ["p-01", "Collar", "Mala con borla roja", "Cuentas rojo oscuro, piezas negras con detalles dorados y una borla roja."], ["p-11", "Pulsera", "Pulsera de cuentas moradas", "Cuentas moradas y cierre ajustable, hecha a mano."], ["p-05", "Collar", "Collar con punta de amatista", "Mezcla de piedras naturales con una punta de cristal morado."], ["p-10", "Pulsera", "Pulsera de hilo rojo", "Hilo rojo con un nudo celta y cuentas pequeñas."], ["p-02", "Mala", "Mala en tonos tierra", "Cuentas naturales en tonos tierra con un medallón Om."], ["p-04", "Pulsera", "Pulsera café y azul", "Cuentas café con tres cuentas azules y separadores dorados."], ["p-03", "Collar", "Collar translúcido con dije Om", "Cuentas translúcidas con detalles negros y dorados y un dije Om."], ["p-09", "Pulsera", "Pulsera de cuentas café", "Cuentas café y cierre ajustable de hilo."], ["p-07", "Mala", "Mala de tres vueltas con borla", "Cuentas rojo oscuro, detalles dorados y una borla roja."], ["p-06", "Pulsera", "Pulsera fina de cuentas café", "Cuentas pequeñas café y cierre ajustable de hilo."]];const fl=$('#flow'),pcap=$('#pcap');let cur=0,fa=!rm,fv=false,fx=null;
// El autoplay se agenda únicamente mientras la galería está visible.
let galleryTimer=0;
new IntersectionObserver(e=>{fv=e[0].isIntersecting;if(!fv)clearTimeout(galleryTimer);else scheduleGallery()}).observe(fl);
PZ.forEach((p,i)=>{const e=document.createElement('div');e.className='pc';e.innerHTML=`<img src="${'/media/piezas/'+p[0]+'.webp'}" alt="${p[2]}" loading="lazy">`;e.onclick=()=>{cur=i;fa=false;ren()};fl.appendChild(e)});
function ren(){const n=PZ.length;[...fl.children].forEach((e,i)=>{const d=((i-cur+n+n/2)%n)-n/2,a=Math.abs(d);e.style.transform=`translateX(${d*58}%) translateZ(${-a*180}px) rotateY(${-d*34}deg) scale(${1-a*.04})`;e.style.opacity=a>2.6?0:1-a*.18;e.style.zIndex=100-Math.round(a*10);e.style.pointerEvents=a>2.6?'none':'auto';e.style.filter=a?`brightness(${1-a*.1})`:'none'});
 const p=PZ[cur];$('#ct').textContent=String(cur+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');pcap.innerHTML=`<small>${p[1]} · pieza única</small><b>${p[2]}</b><p>${p[3]}</p><a class="btn b1" href="/tienda?pieza=${p[0]}">Consultar esta pieza</a>`}
const go=k=>{cur=(cur+k+PZ.length)%PZ.length;fa=false;ren()};$('#pv').onclick=()=>go(-1);$('#nx').onclick=()=>go(1);
fl.addEventListener('pointerdown',e=>fx=e.clientX);addEventListener('pointerup',e=>{if(fx!=null&&Math.abs(e.clientX-fx)>45&&e.target.closest&&e.target.closest('#flow'))go(e.clientX<fx?1:-1);fx=null});
fl.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
function scheduleGallery(){clearTimeout(galleryTimer);if(fv&&fa)galleryTimer=window.setTimeout(()=>{go(1);scheduleGallery()},4800)}
scheduleGallery();ren();
initMemoriaHero();
})();
