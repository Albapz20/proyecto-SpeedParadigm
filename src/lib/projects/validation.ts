export type ProjectInput = { name: string; description: string };

export function validateProjectInput(input: ProjectInput): string | null {
  if (!input.name.trim()) return "El nombre del proyecto es obligatorio.";
  if (input.name.trim().length > 100) return "El nombre no puede superar los 100 caracteres.";
  if (input.description.length > 2000) return "La descripción no puede superar los 2000 caracteres.";
  return null;
}

export function isProjectId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
