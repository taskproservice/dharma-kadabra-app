import { href } from './datos';
// Los atributos fill/stroke van en cada SVG: así no se pintan de negro si cambia el CSS.
const I = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const MENU = [
  ['/', 'Inicio', 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z'],
  ['/lecturas/akashicos', 'Akáshicos', 'm12 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2z'],
  ['/lecturas/runas', 'Runas', 'M8 21V3l8 5-8 5 8 8'],
  ['/agenda', 'Agenda', 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4'],
  ['/equipo', 'Equipo', 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c3 1 4 3 4 6'],
  ['/panel', 'Panel', 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z'],
  ['/tienda', 'Tienda', 'M5 8h14l1 13H4zM9 10V6a3 3 0 0 1 6 0v4']
];
export default function Menu({ actual = '/', logo = '/images/home/logo.webp', children }) {
  return (
    <div className="dk dk-menu">
      <a className="dk-marca" href={href('/')}><img src={logo} alt="" /><span>Dharma<b>Kadabra</b></span></a>
      <nav aria-label="Principal">{MENU.map(([u, t, d]) => <a key={u} href={href(u)} aria-current={actual === u ? 'page' : undefined}><I d={d} />{t}</a>)}</nav>
      {children /* botón "Mi Cuenta" actual */}
    </div>
  );
}
