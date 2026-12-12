import { notFound } from 'next/navigation';
import Tienda from '../../dk/Tienda';
export default async function Page({ searchParams }) {
  // Usa datos de ejemplo: cerrada en producción hasta pasar productos reales.
  if (process.env.NODE_ENV === 'production') notFound();
  return <Tienda piedra={(await searchParams).piedra || ''} />;
}
