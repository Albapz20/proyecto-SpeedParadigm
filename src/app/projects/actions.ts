"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateProjectInput } from "@/lib/projects/validation";

export type ProjectActionState = { error: string } | null;

function readProject(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
  };
}

export async function createProject(_state: ProjectActionState, formData: FormData): Promise<ProjectActionState> {
  const project = readProject(formData);
  const validationError = validateProjectInput(project);
  if (validationError) return { error: validationError };

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Inicia sesión para crear un proyecto." };

  const { data, error } = await supabase.from("projects").insert({ ...project, owner_id: user.id }).select("id").single();
  if (error || !data) return { error: "No se pudo crear el proyecto. Inténtalo de nuevo." };
  revalidatePath("/");
  revalidatePath("/projects");
  redirect(`/projects/${data.id}`);
}

export async function updateProject(_state: ProjectActionState, formData: FormData): Promise<ProjectActionState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "El proyecto indicado no es válido." };
  const project = readProject(formData);
  const validationError = validateProjectInput(project);
  if (validationError) return { error: validationError };
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Inicia sesión para editar un proyecto." };

  const { data, error } = await supabase.from("projects").update(project).eq("id", id).eq("owner_id", user.id).select("id").maybeSingle();
  if (error || !data) return { error: "No se pudo actualizar el proyecto. Comprueba que eres su propietario." };
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  redirect(`/projects/${id}`);
}

export async function deleteProject(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/?error=invalid-project");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const { error } = await supabase.from("projects").delete().eq("id", id).eq("owner_id", user.id);
  revalidatePath("/");
  revalidatePath("/projects");
  if (error) redirect(`/projects/${id}?error=delete`);
  redirect("/?deleted=1");
}
