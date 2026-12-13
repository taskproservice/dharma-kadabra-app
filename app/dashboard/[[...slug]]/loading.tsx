export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-7" aria-busy="true" aria-label="Cargando panel">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-dk-arena" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-[26px] border border-dk-linea bg-white" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-[26px] border border-dk-linea bg-white" />
    </div>
  );
}
