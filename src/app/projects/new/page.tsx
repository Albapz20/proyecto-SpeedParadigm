import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createProject } from "../actions";
import { ProjectForm } from "../project-form";

export default async function NewProjectPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  return <main className="mx-auto min-h-screen max-w-3xl px-6 py-10"><Link href="/" className="underline">← Mis proyectos</Link><h1 className="my-6 text-3xl font-semibold">Crear proyecto</h1><ProjectForm action={createProject} submitLabel="Crear proyecto" /></main>;
}
