import { notFound } from 'next/navigation';
import Lectura from '../../../dk/Lectura';
import { SERVICIOS } from '../../../dk/datos';
export const generateStaticParams = () => SERVICIOS.map(s => ({ slug: s.slug }));
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = SERVICIOS.find(x => x.slug === slug);
  return s ? { title: `${s.nombre} · Dharma Kadabra` } : {};
}
export default async function Page({ params }) {
  const { slug } = await params;
  if (!SERVICIOS.some(s => s.slug === slug)) notFound();
  return <Lectura key={slug} slug={slug} />;
}
