import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteProject, updateProject } from "../actions";
import { ProjectForm } from "../project-form";
import { TaskManager } from "./task-manager";
import { BoardNotesPanel, CommentsPanel } from "./collaboration-panels";
import { ProjectTabs } from "./project-tabs";
import { isBoardNoteColor } from "@/lib/collaboration/validation";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const { data: project, error } = await supabase.from("projects").select("id, name, description, owner_id").eq("id", id).maybeSingle();
  if (error) return <main className="mx-auto max-w-3xl px-6 py-10"><p role="alert" className="text-red-700 dark:text-red-300">No se pudo cargar el proyecto.</p><Link href="/" className="underline">Volver</Link></main>;
  if (!project) notFound();
  const [
    { data: taskData, error: taskError },
    { data: memberData, error: memberError },
    { data: commentData, error: commentError },
    { data: noteData, error: noteError },
  ] = await Promise.all([
    supabase.from("tasks").select("id, title, status, due_date, assignee_id").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("project_members").select("user_id").eq("project_id", id),
    supabase.from("comments").select("id, body, user_id, created_at").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("board_notes").select("id, body, user_id, color, created_at").eq("project_id", id).order("created_at", { ascending: false }),
  ]);
  const comments = (commentData ?? []).map((comment) => ({
    id: comment.id,
    body: comment.body,
    created_at: comment.created_at,
    authorLabel: comment.user_id === user.id ? "Tú" as const : "Otro miembro" as const,
    isOwn: comment.user_id === user.id,
  }));
  const notes = (noteData ?? []).map((note) => ({
    id: note.id,
    body: note.body,
    created_at: note.created_at,
    authorLabel: note.user_id === user.id ? "Tú" as const : "Otro miembro" as const,
    isOwn: note.user_id === user.id,
    color: isBoardNoteColor(note.color) ? note.color : null,
  }));
  return <main className="mx-auto min-h-screen max-w-7xl px-4 py-5 text-zinc-900 dark:text-zinc-100 sm:px-6 sm:py-7">
    <Link href="/" className="text-sm font-medium text-blue-800 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-700 dark:text-blue-200 dark:focus-visible:outline-blue-300">Volver a mis proyectos</Link>
    <header className="mt-3 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-semibold sm:text-3xl">{project.name}</h1>
        {project.description ? <p className="mt-1 max-w-3xl whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">{project.description}</p> : null}
      </div>
      {project.owner_id === user.id ? <details className="relative shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2">
        <summary className="cursor-pointer text-sm font-medium text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-300">Ajustes del proyecto</summary>
        <div className="absolute right-0 z-10 mt-2 w-[min(90vw,28rem)] rounded-lg border border-zinc-700 bg-zinc-950 p-4 shadow-xl">
          {query.error === "delete" ? <p role="alert" className="mb-3 text-sm font-medium text-red-300">No se pudo borrar el proyecto.</p> : null}
          <ProjectForm action={updateProject} id={project.id} name={project.name} description={project.description ?? ""} submitLabel="Guardar cambios" />
          <form action={deleteProject} className="mt-4 border-t border-zinc-700 pt-4"><input type="hidden" name="id" value={project.id} /><button type="submit" className="rounded border border-red-400 px-3 py-2 text-sm font-semibold text-red-200 hover:bg-red-950">Borrar proyecto</button></form>
        </div>
      </details> : null}
    </header>
    {taskError || memberError ? <section role="alert" className="mt-6 rounded-lg border border-red-700 bg-red-950/50 p-4 text-red-200"><h2 className="font-semibold">No se pudo cargar el tablero</h2><p className="mt-1 text-sm">{taskError ? "No se pudieron cargar las tareas del proyecto." : "No se pudieron cargar los miembros del proyecto."}</p></section> : <ProjectTabs
      board={<TaskManager projectId={project.id} tasks={taskData ?? []} members={memberData ?? []} currentUserId={user.id} />}
      comments={<CommentsPanel projectId={project.id} comments={comments} error={commentError ? "No se pudieron cargar los comentarios." : null} />}
      notes={<BoardNotesPanel projectId={project.id} notes={notes} error={noteError ? "No se pudieron cargar las notas del tablón." : null} />}
    />}
  </main>;
}
