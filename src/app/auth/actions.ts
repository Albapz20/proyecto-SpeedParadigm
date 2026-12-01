"use server";

import { redirect } from "next/navigation";
import { validateCredentials } from "@/lib/auth/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthState = { error: string } | null;

export async function authenticate(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const validationError = validateCredentials(email, password);
  if (validationError) return { error: validationError };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "No se pudo iniciar sesión. Comprueba tus datos." };
  redirect("/");
}

export async function register(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const validationError = validateCredentials(email, password);
  if (validationError) return { error: validationError };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: "No se pudo crear la cuenta. Inténtalo de nuevo." };
  if (!data.session) return { error: "Cuenta creada. Revisa tu correo para confirmar el registro." };
  redirect("/");
}

export async function logout(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/auth");
}
