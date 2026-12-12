import { EQUIPO, SERVICIOS, dinero, href } from './datos';

export function Equipo({ base = '/images/home/' }) {
  return (
    <section className="dk dk-equipo" id="colaboradores">
      <header className="dk-cab"><h2>Personas que acompañan</h2><p>Un equipo diverso de profesionales, unidos por una vocación: ofrecerte un espacio cálido para crecer.</p></header>
      <div className="dk-rejilla">
        {EQUIPO.map(p => <a key={p.slug} className="dk-persona" href={href(`/equipo/${p.slug}`)}>
          <img src={`${base}${p.foto}.webp`} alt={p.nombre} loading="lazy" /><h3>{p.nombre}</h3><p>{p.rol}</p><span className="dk-btn">Ver su espacio</span></a>)}
      </div>
    </section>
  );
}

// Landing individual. Los bloques sin contenido no se muestran al público.
export default function Colaborador({ slug, base = '/images/home/' }) {
  const p = EQUIPO.find(x => x.slug === slug);
  if (!p) return null;
  const sus = SERVICIOS.filter(s => p.servicios.includes(s.slug));
  return (
    <div className="dk">
      <section className="dk-noche dk-perfil">
        <div className={'dk-arco' + (p.foto === 'paola' ? '' : ' redondo')}><img src={`${base}${p.foto}.webp`} alt={p.nombre} /></div>
        <div><h1>{p.nombre}</h1><p className="dk-rol">{p.rol}</p>
          {p.frase && <blockquote>«{p.frase}»</blockquote>}
          {p.bio && <p>{p.bio}</p>}
          <a className="dk-btn oro" href={href(`/agenda?guia=${p.slug}${sus[0] ? `&servicio=${sus[0].slug}` : ''}`)}>Reservar con {p.nombre.split(' ')[0]}</a>
        </div>
      </section>
      {sus.length > 0 && <section><header className="dk-cab"><h2>Sus sesiones</h2></header>
        <div className="dk-duo">{sus.map(s => <a key={s.slug} className="dk-arcocard" href={href(`/lecturas/${s.slug}`)}><span className="dk-glifo">{s.glifo}</span><h3>{s.nombre}</h3><p>{s.min} min · {dinero(s.precio)}</p></a>)}</div></section>}
    </div>
  );
}
