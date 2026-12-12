'use client';
import { useState } from 'react';
import { SERVICIOS, dinero, href } from './datos';

const RUNAS = [['ᚠ','Fehu','abundancia'],['ᚢ','Uruz','fuerza'],['ᚦ','Thurisaz','protección'],['ᚨ','Ansuz','mensaje'],['ᚱ','Raidho','camino'],['ᚲ','Kenaz','claridad'],['ᚷ','Gebo','intercambio'],['ᚹ','Wunjo','alegría'],['ᚺ','Hagalaz','cambio'],['ᚾ','Nauthiz','necesidad'],['ᛁ','Isa','pausa'],['ᛃ','Jera','cosecha'],['ᛇ','Eihwaz','resistencia'],['ᛈ','Perthro','misterio'],['ᛉ','Algiz','resguardo'],['ᛊ','Sowilo','luz'],['ᛏ','Tiwaz','justicia'],['ᛒ','Berkano','nacimiento'],['ᛖ','Ehwaz','movimiento'],['ᛗ','Mannaz','humanidad'],['ᛚ','Laguz','intuición'],['ᛜ','Ingwaz','gestación'],['ᛞ','Dagaz','amanecer'],['ᛟ','Othala','herencia']];

function TirarRuna() {
  const [r, setR] = useState(null), [n, setN] = useState(0);
  const tirar = () => { setR(RUNAS[Math.floor(Math.random() * 24)]); setN(n + 1); };
  return (
    <div className="dk-juego">
      <button className="dk-piedra" key={n} onClick={tirar} aria-label="Sacar una runa">{r ? r[0] : '?'}</button>
      <div aria-live="polite">{r ? <><h3>{r[1]}</h3><p>Palabra para hoy: {r[2]}.</p></> : <p>Respira, piensa en tu pregunta y toca la piedra.</p>}</div>
      <small>Es una invitación a reflexionar, no sustituye una sesión.</small>
    </div>);
}

function Intencion() {
  const [t, setT] = useState(''), [abierto, setA] = useState(false);
  return (
    <div className="dk-juego">
      <div className={'dk-libro' + (abierto ? ' abierto' : '')}><span>✧</span><p>{abierto ? t || 'Lo que busco comprender' : ''}</p></div>
      <label className="dk-campo">Escribe la pregunta que llevarías a tu sesión<input value={t} maxLength={90} onChange={e => { setT(e.target.value); setA(false); }} /></label>
      <button className="dk-btn" onClick={() => setA(true)}>Abrir el registro</button>
      <small>Tu pregunta no se guarda ni se envía.</small>
    </div>);
}

export default function Lectura({ slug }) {
  const s = SERVICIOS.find(x => x.slug === slug);
  if (!s) return null;
  const otra = SERVICIOS.find(x => x.slug !== slug);
  return (
    <div className="dk">
      <section className="dk-noche dk-portada">
        <span className="dk-sello">{s.glifo}</span>
        <h1>{s.nombre}</h1><p className="dk-rol">{s.lema}</p><p>{s.texto}</p>
        <p className="dk-precio">{s.min} minutos · {dinero(s.precio)}</p>
        <a className="dk-btn oro" href={href(`/agenda?servicio=${s.slug}`)}>Reserva tu sesión</a>
      </section>
      <section className="dk-centro"><h2>{slug === 'runas' ? 'Saca una runa' : 'Prepara tu pregunta'}</h2>{slug === 'runas' ? <TirarRuna /> : <Intencion />}</section>
      <section className="dk-centro dk-otra"><p>También puede acompañarte</p><a className="dk-btn" href={href(`/lecturas/${otra.slug}`)}>{otra.nombre}</a></section>
    </div>
  );
}
