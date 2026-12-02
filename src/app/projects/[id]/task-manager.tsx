"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { TaskStatus } from "@/lib/tasks/validation";
import { getAssigneeLabel, getTaskFormDefaults, getTaskMoveTargets, TASK_BOARD_COLUMNS } from "@/lib/tasks/presentation";
import { changeTaskStatus, createTask, deleteTask, updateTask } from "./task-actions";
import type { TaskActionState } from "./task-actions";

type Task = { id: string; title: string; status: TaskStatus; due_date: string | null; assignee_id: string | null };
type Member = { user_id: string };

function SubmitButton({ label, pendingLabel = "Guardando...", className = "" }: { label: string; pendingLabel?: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} aria-live="polite" className={`rounded border border-zinc-600 bg-zinc-800 px-2.5 py-1.5 text-sm font-medium text-zinc-100 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:cursor-not-allowed disabled:opacity-70 ${className}`}>{pending ? pendingLabel : label}</button>;
}

function ErrorMessage({ state }: { state: TaskActionState }) {
  return state?.error ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{state.error}</p> : null;
}

function TaskFields({ task, members, projectId, currentUserId }: { task?: Task; members: Member[]; projectId: string; currentUserId: string }) {
  const defaults = task ? getTaskFormDefaults(task) : null;
  return <>
    <input type="hidden" name="project_id" value={projectId} />
    {task ? <input type="hidden" name="task_id" value={task.id} /> : null}
    <div><label htmlFor={task ? `title-${task.id}` : "new-task-title"} className="mb-1 block text-sm font-medium">Título</label><input id={task ? `title-${task.id}` : "new-task-title"} name="title" required maxLength={200} defaultValue={task?.title ?? ""} className="w-full rounded border border-zinc-500 bg-zinc-950 px-3 py-2 text-zinc-100" /></div>
    <div><label htmlFor={task ? `due-${task.id}` : "new-task-due"} className="mb-1 block text-sm font-medium">Fecha límite (opcional)</label><input id={task ? `due-${task.id}` : "new-task-due"} type="date" name="due_date" defaultValue={task?.due_date ?? ""} className="w-full rounded border border-zinc-500 bg-zinc-950 px-3 py-2 text-zinc-100" /></div>
    <div><label htmlFor={task ? `assignee-${task.id}` : "new-task-assignee"} className="mb-1 block text-sm font-medium">Responsable (opcional)</label><select id={task ? `assignee-${task.id}` : "new-task-assignee"} name="assignee_id" defaultValue={defaults?.assigneeId ?? ""} className="w-full rounded border border-zinc-500 bg-zinc-950 px-3 py-2 text-zinc-100"><option value="">Sin asignar</option>{members.map((member) => <option key={member.user_id} value={member.user_id}>{getAssigneeLabel(member.user_id, currentUserId)}</option>)}</select></div>
  </>;
}

function CreateTaskForm({ projectId, members, currentUserId }: { projectId: string; members: Member[]; currentUserId: string }) {
  const [state, action] = useActionState(createTask, null);
  return <details className="rounded-lg border border-zinc-700 bg-zinc-900/70 p-3">
    <summary className="cursor-pointer rounded font-medium text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-300">+ Nueva tarea</summary>
    <form action={action} className="mt-3 grid gap-3">
      <TaskFields projectId={projectId} members={members} currentUserId={currentUserId} />
      <ErrorMessage state={state} />
      <SubmitButton label="Crear tarea" />
    </form>
  </details>;
}

function MoveTaskForm({ task, projectId }: { task: Task; projectId: string }) {
  const [state, action] = useActionState(changeTaskStatus, null);
  const targets = getTaskMoveTargets(task.status);
  return <div className="mt-3 flex flex-wrap gap-2">
    {targets.map(({ status, label }) => <form action={action} key={status}>
      <input type="hidden" name="project_id" value={projectId} />
      <input type="hidden" name="task_id" value={task.id} />
      <input type="hidden" name="status" value={status} />
      <SubmitButton label={`Mover a ${label}`} pendingLabel="Moviendo..." />
    </form>)}
    <ErrorMessage state={state} />
  </div>;
}

function TaskItem({ task, members, projectId, currentUserId }: { task: Task; members: Member[]; projectId: string; currentUserId: string }) {
  const [editState, editAction] = useActionState(updateTask, null);
  const [deleteState, deleteAction] = useActionState(deleteTask, null);
  return <li className="rounded-lg border border-zinc-700 bg-zinc-900 p-3 shadow-sm">
    <h3 className="break-words font-semibold text-zinc-100">{task.title}</h3>
    <p className="mt-2 text-sm leading-5 text-zinc-300">Estado: <span className="font-medium text-zinc-100">{TASK_BOARD_COLUMNS.find((column) => column.status === task.status)?.label}</span></p>
    <p className="text-sm leading-5 text-zinc-300">Fecha límite: <span className="text-zinc-100">{task.due_date ?? "Sin fecha"}</span></p>
    <p className="text-sm leading-5 text-zinc-300">Responsable: <span className="text-zinc-100">{getAssigneeLabel(task.assignee_id, currentUserId)}</span></p>
    <MoveTaskForm task={task} projectId={projectId} />
    <details className="mt-3 border-t border-zinc-700 pt-2">
      <summary className="cursor-pointer text-sm font-medium text-zinc-100 underline focus-visible:outline-2 focus-visible:outline-blue-300">Editar tarea</summary>
      <form action={editAction} className="mt-3 grid gap-3">
        <TaskFields task={task} members={members} projectId={projectId} currentUserId={currentUserId} />
        <ErrorMessage state={editState} />
        <SubmitButton label="Guardar tarea" />
      </form>
    </details>
    <form action={deleteAction} className="mt-2 flex flex-wrap items-center gap-2">
      <input type="hidden" name="project_id" value={projectId} />
      <input type="hidden" name="task_id" value={task.id} />
      <SubmitButton label="Borrar tarea" pendingLabel="Borrando..." className="border-red-400 text-red-200 hover:bg-red-950" />
      <ErrorMessage state={deleteState} />
    </form>
  </li>;
}

export function TaskManager({ projectId, tasks, members, currentUserId }: { projectId: string; tasks: Task[]; members: Member[]; currentUserId: string }) {
  return <section aria-label="Tablero de tareas" className="space-y-4">
    <CreateTaskForm projectId={projectId} members={members} currentUserId={currentUserId} />
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {TASK_BOARD_COLUMNS.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.status);
        return <section key={column.status} aria-labelledby={`column-${column.status}`} className="min-w-0 rounded-xl border border-zinc-700 bg-zinc-950/60 p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 id={`column-${column.status}`} className="font-semibold text-zinc-100">{column.label}</h2>
            <span className="rounded-full border border-zinc-600 px-2 py-0.5 text-xs font-medium text-zinc-200" aria-label={`${columnTasks.length} tareas`}>{columnTasks.length}</span>
          </div>
          {columnTasks.length ? <ul className="space-y-3">{columnTasks.map((task) => <TaskItem key={task.id} task={task} members={members} projectId={projectId} currentUserId={currentUserId} />)}</ul> : <p className="rounded-lg border border-dashed border-zinc-600 px-3 py-5 text-center text-sm text-zinc-300">Sin tareas</p>}
        </section>;
      })}
    </div>
  </section>;
}
