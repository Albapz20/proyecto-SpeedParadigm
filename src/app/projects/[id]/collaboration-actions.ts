"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isProjectId } from "@/lib/projects/validation";
import { validateBoardNote, validateMessage, isBoardNoteColor } from "@/lib/collaboration/validation";

export type CollaborationActionState = { error?: string; success?: string } | null;

async function getMemberContext(projectId: string) {
  if (!isProjectId(projectId)) return null;
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return null;
  const { data: membership, error } = await supabase.from("project_members")
    .select("user_id")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error || !membership) return null;
  return { supabase, userId: user.id };
}

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function isEntityId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function createComment(_state: CollaborationActionState, formData: FormData): Promise<CollaborationActionState> {
  const projectId = readFormString(formData, "project_id");
  const body = readFormString(formData, "body");
  const validationError = validateMessage({ body, maxLength: 1000 });
  if (validationError) return { error: validationError };
  const context = await getMemberContext(projectId);
  if (!context) return { error: "No tienes acceso a este proyecto." };

  const { error } = await context.supabase.from("comments").insert({
    project_id: projectId,
    user_id: context.userId,
    body: body.trim(),
  });
  if (error) return { error: "No se pudo publicar el comentario. Inténtalo de nuevo." };
  revalidatePath(`/projects/${projectId}`);
  return { success: "Comentario publicado." };
}

export async function deleteComment(_state: CollaborationActionState, formData: FormData): Promise<CollaborationActionState> {
  const projectId = readFormString(formData, "project_id");
  const commentId = readFormString(formData, "entry_id");
  if (!isEntityId(commentId)) return { error: "El comentario indicado no es válido." };
  const context = await getMemberContext(projectId);
  if (!context) return { error: "No tienes acceso a este proyecto." };

  const { data, error } = await context.supabase.from("comments").delete()
    .eq("id", commentId)
    .eq("project_id", projectId)
    .eq("user_id", context.userId)
    .select("id")
    .maybeSingle();
  if (error || !data) return { error: "No se pudo borrar el comentario." };
  revalidatePath(`/projects/${projectId}`);
  return { success: "Comentario borrado." };
}

export async function createBoardNote(_state: CollaborationActionState, formData: FormData): Promise<CollaborationActionState> {
  const projectId = readFormString(formData, "project_id");
  const body = readFormString(formData, "body");
  const color = readFormString(formData, "color");
  const validationError = validateBoardNote(body, color);
  if (validationError) return { error: validationError };
  const context = await getMemberContext(projectId);
  if (!context) return { error: "No tienes acceso a este proyecto." };

  const { error } = await context.supabase.from("board_notes").insert({
    project_id: projectId,
    user_id: context.userId,
    body: body.trim(),
    color: isBoardNoteColor(color) ? color : "yellow",
  });
  if (error) return { error: "No se pudo publicar la nota. Inténtalo de nuevo." };
  revalidatePath(`/projects/${projectId}`);
  return { success: "Nota publicada." };
}

export async function deleteBoardNote(_state: CollaborationActionState, formData: FormData): Promise<CollaborationActionState> {
  const projectId = readFormString(formData, "project_id");
  const noteId = readFormString(formData, "entry_id");
  if (!isEntityId(noteId)) return { error: "La nota indicada no es válida." };
  const context = await getMemberContext(projectId);
  if (!context) return { error: "No tienes acceso a este proyecto." };

  const { data, error } = await context.supabase.from("board_notes").delete()
    .eq("id", noteId)
    .eq("project_id", projectId)
    .eq("user_id", context.userId)
    .select("id")
    .maybeSingle();
  if (error || !data) return { error: "No se pudo borrar la nota." };
  revalidatePath(`/projects/${projectId}`);
  return { success: "Nota borrada." };
}
