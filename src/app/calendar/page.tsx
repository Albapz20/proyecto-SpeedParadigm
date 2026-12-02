import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarView } from "./calendar-view";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function CalendarPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/auth");

  const { data: projects, error: projectsError } = await supabase.from("projects").select("id, name").order("name");
  if (projectsError) {
    return <main className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10"><Link href="/" className="underline">Volver al inicio</Link><h1 className="my-6 text-3xl font-semibold">Calendario</h1><p role="alert" className="text-red-700">No se pudieron cargar los proyectos para el calendario. Recarga la página para intentarlo de nuevo.</p></main>;
  }

  const projectIds = (projects ?? []).map((project) => project.id);
  const { data: taskRows, error: tasksError } = projectIds.length > 0
    ? await supabase.from("tasks").select("id, title, status, due_date, project_id").in("project_id", projectIds).not("due_date", "is", null).order("due_date")
    : { data: [], error: null };

  if (tasksError) {
    return <main className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10"><Link href="/" className="underline">Volver al inicio</Link><h1 className="my-6 text-3xl font-semibold">Calendario</h1><p role="alert" className="text-red-700">No se pudieron cargar las tareas. Recarga la página para intentarlo de nuevo.</p></main>;
  }

  const namesByProject = new Map((projects ?? []).map((project) => [project.id, project.name]));
  const tasks = (taskRows ?? []).flatMap((task) => {
    const projectName = namesByProject.get(task.project_id);
    if (!projectName || !task.due_date || !["pendiente", "en_curso", "hecha"].includes(task.status)) return [];
    return [{ ...task, status: task.status as "pendiente" | "en_curso" | "hecha", project_name: projectName }];
  });

  return <main className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10">
    <Link href="/" className="underline">Volver al inicio</Link>
    <h1 className="my-6 text-3xl font-semibold">Calendario de tareas</h1>
    <CalendarView tasks={tasks} />
  </main>;
}
