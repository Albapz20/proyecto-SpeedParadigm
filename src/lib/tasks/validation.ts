export const TASK_STATUSES = ["pendiente", "en_curso", "hecha"] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskInput = { title: string; dueDate: string; assigneeId: string };

export function validateTaskInput(input: TaskInput): string | null {
  if (!input.title.trim()) return "El título de la tarea es obligatorio.";
  if (input.title.trim().length > 200) return "El título no puede superar los 200 caracteres.";
  if (input.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) return "La fecha límite no es válida.";
  if (input.dueDate) {
    const [year, month, day] = input.dueDate.split("-").map(Number);
    const parsedDate = new Date(Date.UTC(year, month - 1, day));
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.getUTCFullYear() !== year || parsedDate.getUTCMonth() !== month - 1 || parsedDate.getUTCDate() !== day) {
      return "La fecha límite no es válida.";
    }
  }
  if (input.assigneeId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.assigneeId)) return "El responsable no es válido.";
  return null;
}

export function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value);
}

export function isTaskId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
