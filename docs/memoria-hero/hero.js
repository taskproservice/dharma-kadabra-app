/* MEMORIA HERO · scroll cinematográfico. Llamar initMemoriaHero() al montar (en React: useEffect). */
export function initMemoriaHero(){
 const t=document.getElementById('mh-track'),s=document.getElementById('mh-stage'),sky=document.getElementById('mh-sky');
 if(!t||!s)return()=>{};
 const K=[[0,[92,134,190],[255,184,112]],[.4,[58,56,124],[246,134,106]],[.7,[16,18,54],[92,70,126]],[1,[6,8,28],[32,36,80]]];
 const ss=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),mx=(a,b,u)=>a.map((v,i)=>Math.round(v+(b[i]-v)*u));
 const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;let raf=0;
 function up(){raf=0;const r=t.getBoundingClientRect();
  const hdr=parseFloat(getComputedStyle(s).top)||0;
  const p=rm ? 0.8 : Math.min(1,Math.max(0,(hdr-r.top)/(r.height-s.offsetHeight)));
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
 return()=>{
  removeEventListener('scroll',on);
  removeEventListener('resize',on);
  if(raf)cancelAnimationFrame(raf);
 };
}
