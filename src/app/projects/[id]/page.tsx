import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteProject, updateProject } from "../actions";
import { ProjectForm } from "../project-form";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const { data: project, error } = await supabase.from("projects").select("id, name, description").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (error) return <main className="mx-auto max-w-3xl px-6 py-10"><p role="alert" className="text-red-700">No se pudo cargar el proyecto.</p><Link href="/" className="underline">Volver</Link></main>;
  if (!project) notFound();
  return <main className="mx-auto min-h-screen max-w-3xl px-6 py-10"><Link href="/" className="underline">← Mis proyectos</Link><h1 className="my-6 text-3xl font-semibold">{project.name}</h1>{query.error === "delete" ? <p role="alert" className="mb-4 text-red-700">No se pudo borrar el proyecto.</p> : null}<ProjectForm action={updateProject} id={project.id} name={project.name} description={project.description ?? ""} submitLabel="Guardar cambios" /><form action={deleteProject} className="mt-8 border-t pt-6"><input type="hidden" name="id" value={project.id} /><button type="submit" className="rounded border border-red-700 px-4 py-2 text-red-700">Borrar proyecto</button></form></main>;
}
