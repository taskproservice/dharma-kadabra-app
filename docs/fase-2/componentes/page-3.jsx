import { notFound } from 'next/navigation';
import Colaborador from '../../../dk/Colaborador';
import { EQUIPO } from '../../../dk/datos';
export const generateStaticParams = () => EQUIPO.map(p => ({ slug: p.slug }));
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = EQUIPO.find(x => x.slug === slug);
  return p ? { title: `${p.nombre} · Dharma Kadabra`, description: p.rol } : {};
}
export default async function Page({ params }) {
  const { slug } = await params;
  if (!EQUIPO.some(p => p.slug === slug)) notFound();
  return <Colaborador slug={slug} />;
}
