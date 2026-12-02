"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { TaskStatus } from "@/lib/tasks/validation";
import { getAssigneeLabel, getTaskFormDefaults, getTaskStatusSelectKey } from "@/lib/tasks/presentation";
import { changeTaskStatus, createTask, deleteTask, updateTask } from "./task-actions";
import type { TaskActionState } from "./task-actions";

type Task = { id: string; title: string; status: TaskStatus; due_date: string | null; assignee_id: string | null };
type Member = { user_id: string };

function SubmitButton({ label, pendingLabel = "Guardando..." }: { label: string; pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} aria-live="polite" className="rounded bg-zinc-900 px-3 py-2 text-sm text-white disabled:opacity-60">{pending ? pendingLabel : label}</button>;
}

function ErrorMessage({ state }: { state: TaskActionState }) {
  return state?.error ? <p role="alert" className="text-sm text-red-700">{state.error}</p> : null;
}

function TaskFields({ task, members, projectId, currentUserId }: { task?: Task; members: Member[]; projectId: string; currentUserId: string }) {
  const defaults = task ? getTaskFormDefaults(task) : null;
  return <>
    <input type="hidden" name="project_id" value={projectId} />
    {task ? <input type="hidden" name="task_id" value={task.id} /> : null}
    <div><label htmlFor={task ? `title-${task.id}` : "new-task-title"} className="mb-1 block text-sm font-medium">Título</label><input id={task ? `title-${task.id}` : "new-task-title"} name="title" required maxLength={200} defaultValue={task?.title ?? ""} className="w-full rounded border px-3 py-2" /></div>
    <div><label htmlFor={task ? `due-${task.id}` : "new-task-due"} className="mb-1 block text-sm font-medium">Fecha límite (opcional)</label><input id={task ? `due-${task.id}` : "new-task-due"} type="date" name="due_date" defaultValue={task?.due_date ?? ""} className="w-full rounded border px-3 py-2" /></div>
    <div><label htmlFor={task ? `assignee-${task.id}` : "new-task-assignee"} className="mb-1 block text-sm font-medium">Responsable (opcional)</label><select id={task ? `assignee-${task.id}` : "new-task-assignee"} name="assignee_id" defaultValue={defaults?.assigneeId ?? ""} className="w-full rounded border px-3 py-2"><option value="">Sin asignar</option>{members.map((member) => <option key={member.user_id} value={member.user_id}>{getAssigneeLabel(member.user_id, currentUserId)}</option>)}</select></div>
  </>;
}

function CreateTaskForm({ projectId, members, currentUserId }: { projectId: string; members: Member[]; currentUserId: string }) {
  const [state, action] = useActionState(createTask, null);
  return <form action={action} className="mb-8 grid gap-4 rounded-lg border p-5 sm:grid-cols-2"><h2 className="text-xl font-semibold sm:col-span-2">Nueva tarea</h2><TaskFields projectId={projectId} members={members} currentUserId={currentUserId} /><ErrorMessage state={state} /><div className="sm:col-span-2"><SubmitButton label="Crear tarea" /></div></form>;
}

function TaskItem({ task, members, projectId, currentUserId }: { task: Task; members: Member[]; projectId: string; currentUserId: string }) {
  const [editState, editAction] = useActionState(updateTask, null);
  const [statusState, statusAction] = useActionState(changeTaskStatus, null);
  const [deleteState, deleteAction] = useActionState(deleteTask, null);
  return <li className="rounded-lg border p-4">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><h3 className="font-semibold">{task.title}</h3><p className="mt-1 text-sm text-zinc-600">Estado: {task.status.replace("_", " ")} · Fecha límite: {task.due_date ?? "Sin fecha"} · Responsable: {getAssigneeLabel(task.assignee_id, currentUserId)}</p></div>
      <form action={statusAction} className="flex items-end gap-2"><input type="hidden" name="project_id" value={projectId} /><input type="hidden" name="task_id" value={task.id} /><div><label htmlFor={`status-${task.id}`} className="mb-1 block text-sm">Cambiar estado</label><select key={getTaskStatusSelectKey(task.id, task.status)} id={`status-${task.id}`} name="status" defaultValue={getTaskFormDefaults(task).status} className="rounded border px-2 py-2"><option value="pendiente">Pendiente</option><option value="en_curso">En curso</option><option value="hecha">Hecha</option></select></div><SubmitButton label="Actualizar" pendingLabel="Actualizando..." /></form>
    </div>
    <ErrorMessage state={statusState} />
    <details className="mt-4"><summary className="cursor-pointer text-sm font-medium underline">Editar tarea</summary><form action={editAction} className="mt-3 grid gap-3 sm:grid-cols-2"><TaskFields task={task} members={members} projectId={projectId} currentUserId={currentUserId} /><ErrorMessage state={editState} /><div className="sm:col-span-2"><SubmitButton label="Guardar tarea" /></div></form></details>
    <form action={deleteAction} className="mt-3"><input type="hidden" name="project_id" value={projectId} /><input type="hidden" name="task_id" value={task.id} /><ErrorMessage state={deleteState} /><SubmitButton label="Borrar tarea" pendingLabel="Borrando..." /></form>
  </li>;
}

export function TaskManager({ projectId, tasks, members, currentUserId }: { projectId: string; tasks: Task[]; members: Member[]; currentUserId: string }) {
  return <section className="mt-12 border-t pt-8"><h2 className="mb-5 text-2xl font-semibold">Tareas</h2><CreateTaskForm projectId={projectId} members={members} currentUserId={currentUserId} />{tasks.length ? <ul className="space-y-4">{tasks.map((task) => <TaskItem key={task.id} task={task} members={members} projectId={projectId} currentUserId={currentUserId} />)}</ul> : <p>Aún no hay tareas en este proyecto.</p>}</section>;
}
