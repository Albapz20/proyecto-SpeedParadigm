export default function CalendarLoading() {
  return <main className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10" aria-busy="true" aria-label="Cargando calendario">
    <h1 className="mb-6 text-3xl font-semibold">Calendario de tareas</h1>
    <p role="status" className="mb-4 text-zinc-600">Cargando calendario…</p>
    <div className="grid grid-cols-7 overflow-hidden rounded-lg border" aria-hidden="true">
      {Array.from({ length: 35 }, (_, index) => <div key={index} className="min-h-32 animate-pulse border-b border-r bg-zinc-100" />)}
    </div>
  </main>;
}
