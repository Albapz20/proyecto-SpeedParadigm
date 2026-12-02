"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isProjectId } from "@/lib/projects/validation";
import { isTaskId, isTaskStatus, validateTaskInput } from "@/lib/tasks/validation";

export type TaskActionState = { error: string } | null;

function readTask(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    dueDate: String(formData.get("due_date") ?? ""),
    assigneeId: String(formData.get("assignee_id") ?? ""),
  };
}

async function getMemberClient(projectId: string) {
  if (!isProjectId(projectId)) return null;
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return null;
  const { data: membership, error } = await supabase.from("project_members").select("user_id").eq("project_id", projectId).eq("user_id", user.id).maybeSingle();
  if (error || !membership) return null;
  return supabase;
}

async function validateAssignee(projectId: string, assigneeId: string): Promise<boolean> {
  if (!assigneeId) return true;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("project_members").select("user_id").eq("project_id", projectId).eq("user_id", assigneeId).maybeSingle();
  return !error && Boolean(data);
}

export async function createTask(_state: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const projectId = String(formData.get("project_id") ?? "");
  const task = readTask(formData);
  const validationError = validateTaskInput(task);
  if (validationError) return { error: validationError };
  const supabase = await getMemberClient(projectId);
  if (!supabase) return { error: "No tienes acceso a este proyecto." };
  if (!(await validateAssignee(projectId, task.assigneeId))) return { error: "El responsable debe pertenecer al proyecto." };
  const { error } = await supabase.from("tasks").insert({
    project_id: projectId,
    title: task.title,
    due_date: task.dueDate || null,
    assignee_id: task.assigneeId || null,
  });
  if (error) return { error: "No se pudo crear la tarea. Inténtalo de nuevo." };
  revalidatePath(`/projects/${projectId}`);
  return null;
}

export async function updateTask(_state: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const projectId = String(formData.get("project_id") ?? "");
  const taskId = String(formData.get("task_id") ?? "");
  if (!isTaskId(taskId)) return { error: "La tarea indicada no es válida." };
  const task = readTask(formData);
  const validationError = validateTaskInput(task);
  if (validationError) return { error: validationError };
  const supabase = await getMemberClient(projectId);
  if (!supabase) return { error: "No tienes acceso a este proyecto." };
  if (!(await validateAssignee(projectId, task.assigneeId))) return { error: "El responsable debe pertenecer al proyecto." };
  const { data, error } = await supabase.from("tasks").update({
    title: task.title,
    due_date: task.dueDate || null,
    assignee_id: task.assigneeId || null,
  }).eq("id", taskId).eq("project_id", projectId).select("id").maybeSingle();
  if (error || !data) return { error: "No se pudo actualizar la tarea." };
  revalidatePath(`/projects/${projectId}`);
  return null;
}

export async function changeTaskStatus(_state: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const projectId = String(formData.get("project_id") ?? "");
  const taskId = String(formData.get("task_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!isTaskId(taskId) || !isTaskStatus(status)) return { error: "El estado o la tarea no son válidos." };
  const supabase = await getMemberClient(projectId);
  if (!supabase) return { error: "No tienes acceso a este proyecto." };
  const { data, error } = await supabase.from("tasks").update({ status }).eq("id", taskId).eq("project_id", projectId).select("id").maybeSingle();
  if (error || !data) return { error: "No se pudo cambiar el estado de la tarea." };
  revalidatePath(`/projects/${projectId}`);
  return null;
}

export async function deleteTask(_state: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const projectId = String(formData.get("project_id") ?? "");
  const taskId = String(formData.get("task_id") ?? "");
  if (!isTaskId(taskId)) return { error: "La tarea indicada no es válida." };
  const supabase = await getMemberClient(projectId);
  if (!supabase) return { error: "No tienes acceso a este proyecto." };
  const { data, error } = await supabase.from("tasks").delete().eq("id", taskId).eq("project_id", projectId).select("id").maybeSingle();
  if (error || !data) return { error: "No se pudo borrar la tarea." };
  revalidatePath(`/projects/${projectId}`);
  return null;
}
