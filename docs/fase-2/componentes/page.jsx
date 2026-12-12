import Agenda from '../../dk/Agenda';
export const metadata = { title: 'Agenda tu sesión · Dharma Kadabra' };
export default async function Page({ searchParams }) {
  const q = await searchParams;
  // conectar onReservar y ocupados según BACKEND.md
  return <Agenda servicio={q.servicio} guia={q.guia} />;
}
