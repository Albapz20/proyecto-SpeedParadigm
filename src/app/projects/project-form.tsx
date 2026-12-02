"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ProjectActionState } from "./actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-60">{pending ? "Guardando…" : label}</button>;
}

export function ProjectForm({ action, name = "", description = "", id, submitLabel }: {
  action: (state: ProjectActionState, formData: FormData) => Promise<ProjectActionState>;
  name?: string;
  description?: string;
  id?: string;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className="space-y-5">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <div><label htmlFor="name" className="mb-1 block font-medium">Nombre</label><input id="name" name="name" required maxLength={100} defaultValue={name} className="w-full rounded border px-3 py-2" /></div>
      <div><label htmlFor="description" className="mb-1 block font-medium">Descripción</label><textarea id="description" name="description" maxLength={2000} rows={5} defaultValue={description} className="w-full rounded border px-3 py-2" /></div>
      {state?.error ? <p role="alert" className="text-red-700">{state.error}</p> : null}
      <SubmitButton label={submitLabel} />
    </form>
  );
}
