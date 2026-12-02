import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteProject, updateProject } from "../actions";
import { ProjectForm } from "../project-form";
import { TaskManager } from "./task-manager";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const { data: project, error } = await supabase.from("projects").select("id, name, description, owner_id").eq("id", id).maybeSingle();
  if (error) return <main className="mx-auto max-w-3xl px-6 py-10"><p role="alert" className="text-red-700">No se pudo cargar el proyecto.</p><Link href="/" className="underline">Volver</Link></main>;
  if (!project) notFound();
  const [{ data: taskData, error: taskError }, { data: memberData, error: memberError }] = await Promise.all([
    supabase.from("tasks").select("id, title, status, due_date, assignee_id").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("project_members").select("user_id").eq("project_id", id),
  ]);
  return <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
    <Link href="/" className="underline">← Mis proyectos</Link>
    <h1 className="my-6 text-3xl font-semibold">{project.name}</h1>
    {query.error === "delete" ? <p role="alert" className="mb-4 text-red-700">No se pudo borrar el proyecto.</p> : null}
    {project.owner_id === user.id ? <><ProjectForm action={updateProject} id={project.id} name={project.name} description={project.description ?? ""} submitLabel="Guardar cambios" /><form action={deleteProject} className="mt-8 border-t pt-6"><input type="hidden" name="id" value={project.id} /><button type="submit" className="rounded border border-red-700 px-4 py-2 text-red-700">Borrar proyecto</button></form></> : null}
    {taskError ? <section role="alert" className="mt-10 border-t pt-8 text-red-700"><h2 className="text-2xl font-semibold">Tareas</h2><p>No se pudieron cargar las tareas del proyecto.</p></section> : memberError ? <section role="alert" className="mt-10 border-t pt-8 text-red-700"><h2 className="text-2xl font-semibold">Tareas</h2><p>No se pudieron cargar los miembros del proyecto.</p></section> : <TaskManager projectId={project.id} tasks={taskData ?? []} members={memberData ?? []} currentUserId={user.id} />}
  </main>;
}
