"use client";

import { useActionState, useState } from "react";
import { authenticate, register, type AuthState } from "./actions";

export function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(mode === "login" ? authenticate : register, null);
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-12">
      <h1 className="mb-2 text-3xl font-semibold">SpeedParadigm</h1>
      <p className="mb-8 text-zinc-600">Accede a tu espacio de proyectos.</p>
      <div className="mb-6 flex gap-3" aria-label="Tipo de acceso">
        <button type="button" onClick={() => setMode("login")} aria-pressed={mode === "login"} className="rounded border px-4 py-2">Iniciar sesión</button>
        <button type="button" onClick={() => setMode("register")} aria-pressed={mode === "register"} className="rounded border px-4 py-2">Crear cuenta</button>
      </div>
      <form action={formAction} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1" htmlFor="email">Correo electrónico<input id="email" name="email" type="email" autoComplete="email" required className="rounded border px-3 py-2" /></label>
        <label className="flex flex-col gap-1" htmlFor="password">Contraseña<input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required className="rounded border px-3 py-2" /></label>
        {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        <button type="submit" disabled={pending} className="rounded bg-zinc-900 px-4 py-3 text-white disabled:opacity-60">{pending ? "Procesando…" : mode === "login" ? "Iniciar sesión" : "Crear cuenta"}</button>
      </form>
    </main>
  );
}
