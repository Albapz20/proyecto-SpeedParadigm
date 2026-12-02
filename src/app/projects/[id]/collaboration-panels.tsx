"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { BoardNoteColor } from "@/lib/collaboration/validation";
import {
  createBoardNote,
  createComment,
  deleteBoardNote,
  deleteComment,
  type CollaborationActionState,
} from "./collaboration-actions";

type Entry = {
  id: string;
  body: string;
  created_at: string;
  authorLabel: "Tú" | "Otro miembro";
  isOwn: boolean;
};

type Note = Entry & { color: BoardNoteColor | null };

const colorNames: Record<BoardNoteColor, string> = {
  yellow: "Amarillo",
  blue: "Azul",
  green: "Verde",
  pink: "Rosa",
};

const noteColorClasses: Record<BoardNoteColor, string> = {
  yellow: "bg-amber-100 text-zinc-900 dark:bg-amber-950 dark:text-zinc-100",
  blue: "bg-blue-100 text-zinc-900 dark:bg-blue-950 dark:text-zinc-100",
  green: "bg-emerald-100 text-zinc-900 dark:bg-emerald-950 dark:text-zinc-100",
  pink: "bg-rose-100 text-zinc-900 dark:bg-rose-950 dark:text-zinc-100",
};

function SubmitButton({ children }: { children: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="rounded bg-zinc-900 px-4 py-2 font-medium text-white disabled:cursor-not-allowed dark:bg-zinc-100 dark:text-zinc-900">{pending ? "Guardando…" : children}</button>;
}

function DeleteEntryForm({ projectId, entryId, kind }: { projectId: string; entryId: string; kind: "comentario" | "nota" }) {
  const action = kind === "comentario" ? deleteComment : deleteBoardNote;
  const [state, formAction] = useActionState(action, null);
  return <form action={formAction} className="mt-3 flex flex-wrap items-center gap-3">
    <input type="hidden" name="project_id" value={projectId} />
    <input type="hidden" name="entry_id" value={entryId} />
    <button type="submit" className="rounded border border-red-700 px-3 py-1 text-sm font-medium text-red-700 underline underline-offset-2 dark:border-red-300 dark:text-red-300">Borrar {kind}</button>
    {state?.error ? <span role="alert" className="text-sm text-red-700 dark:text-red-300">{state.error}</span> : null}
  </form>;
}

function ActionMessage({ state }: { state: CollaborationActionState }) {
  return <>
    {state?.error ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{state.error}</p> : null}
    {state?.success ? <p role="status" className="text-sm font-medium text-emerald-800 dark:text-emerald-300">{state.success}</p> : null}
  </>;
}

function EntryDate({ value }: { value: string }) {
  const date = new Date(value);
  const label = Number.isNaN(date.getTime()) ? "Fecha no disponible" : date.toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" });
  return <time dateTime={value} className="text-sm text-zinc-600 dark:text-zinc-300">{label}</time>;
}

export function CommentsPanel({ projectId, comments, error }: { projectId: string; comments: Entry[]; error: string | null }) {
  const [state, formAction] = useActionState(createComment, null);
  return <section aria-labelledby="comments-title" className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-700">
    <h2 id="comments-title" className="text-2xl font-semibold">Comentarios</h2>
    <form action={formAction} className="mt-5 space-y-3">
      <input type="hidden" name="project_id" value={projectId} />
      <div>
        <label htmlFor="new-comment" className="mb-1 block font-medium">Nuevo comentario <span className="text-sm text-zinc-600 dark:text-zinc-300">(máximo 1000 caracteres)</span></label>
        <textarea id="new-comment" name="body" required maxLength={1000} rows={3} className="w-full rounded border border-zinc-400 bg-white px-3 py-2 text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:focus-visible:outline-blue-300" />
      </div>
      <ActionMessage state={state} />
      <SubmitButton>Publicar comentario</SubmitButton>
    </form>
    {error ? <p role="alert" className="mt-5 text-red-700 dark:text-red-300">{error}</p> : comments.length === 0 ? <p className="mt-5 text-zinc-600 dark:text-zinc-300">Todavía no hay comentarios.</p> : (
      <ol className="mt-6 space-y-4">
        {comments.map((comment) => <li key={comment.id} className="rounded-lg border border-zinc-300 p-4 dark:border-zinc-700">
          <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="font-semibold">{comment.authorLabel}</p><EntryDate value={comment.created_at} /></div>
          <p className="mt-3 whitespace-pre-wrap break-words text-zinc-900 dark:text-zinc-100">{comment.body}</p>
          {comment.isOwn ? <DeleteEntryForm projectId={projectId} entryId={comment.id} kind="comentario" /> : null}
        </li>)}
      </ol>
    )}
  </section>;
}

export function BoardNotesPanel({ projectId, notes, error }: { projectId: string; notes: Note[]; error: string | null }) {
  const [state, formAction] = useActionState(createBoardNote, null);
  return <section aria-labelledby="board-title" className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-700">
    <h2 id="board-title" className="text-2xl font-semibold">Tablón compartido</h2>
    <form action={formAction} className="mt-5 space-y-3">
      <input type="hidden" name="project_id" value={projectId} />
      <div>
        <label htmlFor="new-note" className="mb-1 block font-medium">Nueva nota <span className="text-sm text-zinc-600 dark:text-zinc-300">(máximo 280 caracteres)</span></label>
        <textarea id="new-note" name="body" required maxLength={280} rows={3} className="w-full rounded border border-zinc-400 bg-white px-3 py-2 text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:focus-visible:outline-blue-300" />
      </div>
      <div>
        <label htmlFor="note-color" className="mb-1 block font-medium">Color de la nota</label>
        <select id="note-color" name="color" defaultValue="yellow" className="rounded border border-zinc-400 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100">
          {Object.entries(colorNames).map(([color, name]) => <option key={color} value={color}>{name}</option>)}
        </select>
      </div>
      <ActionMessage state={state} />
      <SubmitButton>Publicar nota</SubmitButton>
    </form>
    {error ? <p role="alert" className="mt-5 text-red-700 dark:text-red-300">{error}</p> : notes.length === 0 ? <p className="mt-5 text-zinc-600 dark:text-zinc-300">El tablón todavía no tiene notas.</p> : (
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {notes.map((note) => <li key={note.id} className={`min-h-44 rounded-lg border border-zinc-500 p-4 shadow-sm dark:border-zinc-500 ${note.color ? noteColorClasses[note.color] : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p className="font-semibold">{note.authorLabel}</p>
            <span className="text-sm font-medium">{note.color ? `Color: ${colorNames[note.color]}` : "Color no reconocido"}</span>
          </div>
          <EntryDate value={note.created_at} />
          <p className="mt-3 whitespace-pre-wrap break-words">{note.body}</p>
          {note.isOwn ? <DeleteEntryForm projectId={projectId} entryId={note.id} kind="nota" /> : null}
        </li>)}
      </ul>
    )}
  </section>;
}
