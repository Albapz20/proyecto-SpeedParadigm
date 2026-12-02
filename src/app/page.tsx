import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logout } from "./auth/actions";

export const instant = false;

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/auth");
  const { data: projects, error: projectsError } = await supabase.from("projects").select("id, name, description").eq("owner_id", user.id).order("created_at", { ascending: false });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-6 py-10">
      <header className="flex items-center justify-between border-b pb-5"><h1 className="text-2xl font-semibold">SpeedParadigm</h1><nav aria-label="Navegación principal" className="flex items-center gap-4"><Link href="/calendar" className="underline">Calendario</Link><form action={logout}><button type="submit" className="rounded border px-4 py-2">Cerrar sesión</button></form></nav></header>
      <section className="py-12"><h2 className="text-3xl font-semibold">Inicio</h2><p className="mt-3 text-zinc-600">Sesión iniciada como {user.email}.</p>
        <div className="mt-8 flex items-center justify-between"><h3 className="text-xl font-semibold">Mis proyectos</h3><Link href="/projects/new" className="rounded bg-zinc-900 px-4 py-2 text-white">Crear proyecto</Link></div>
        {projectsError ? <p role="alert" className="mt-4 text-red-700">No se pudieron cargar los proyectos. Recarga la página para intentarlo de nuevo.</p> : null}
        {!projectsError && projects?.length === 0 ? <p className="mt-4 text-zinc-600">Todavía no tienes proyectos. Crea el primero para empezar.</p> : null}
        <ul className="mt-4 grid gap-3">{projects?.map((project) => <li key={project.id} className="rounded border p-4"><Link className="font-medium underline" href={`/projects/${project.id}`}>{project.name}</Link>{project.description ? <p className="mt-2 text-sm text-zinc-600">{project.description}</p> : null}</li>)}</ul>
      </section>
    </main>
  );
}
