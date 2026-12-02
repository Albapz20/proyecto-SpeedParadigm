import type { TaskStatus } from "./validation";

export function getTaskFormDefaults(task: { status: TaskStatus; assignee_id: string | null }) {
  return {
    status: task.status,
    assigneeId: task.assignee_id ?? "",
  };
}

export function getAssigneeLabel(assigneeId: string | null, currentUserId: string): string {
  if (!assigneeId) return "Sin asignar";
  return assigneeId === currentUserId ? "Tú" : "Otro miembro";
}

export function getTaskStatusSelectKey(taskId: string, status: TaskStatus): string {
  return `${taskId}-${status}`;
}

export const TASK_BOARD_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "pendiente", label: "Pendiente" },
  { status: "en_curso", label: "En curso" },
  { status: "hecha", label: "Hecha" },
];

export function getTaskMoveTargets(status: TaskStatus) {
  return TASK_BOARD_COLUMNS.filter((column) => column.status !== status);
}
