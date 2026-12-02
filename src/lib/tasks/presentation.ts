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
