import { notFound } from 'next/navigation';
import Panel from '../../dk/Panel';
export const metadata = { title: 'Mi panel · Dharma Kadabra', robots: { index: false } };
export default function Page() {
  // Cerrado en producción hasta conectar el inicio de sesión del equipo (ver LEEME, punto 3).
  if (process.env.NODE_ENV === 'production') notFound();
  return <Panel />;
}
