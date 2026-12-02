export const boardNoteColors = ["yellow", "blue", "green", "pink"] as const;
export type BoardNoteColor = (typeof boardNoteColors)[number];

export type MessageValidation = { body: string; maxLength: number };

export function validateMessage({ body, maxLength }: MessageValidation): string | null {
  if (!body.trim()) return "El texto es obligatorio.";
  if (body.length > maxLength) return `El texto no puede superar los ${maxLength} caracteres.`;
  return null;
}

export function isBoardNoteColor(value: string): value is BoardNoteColor {
  return boardNoteColors.some((color) => color === value);
}

export function validateBoardNote(body: string, color: string): string | null {
  const messageError = validateMessage({ body, maxLength: 280 });
  if (messageError) return messageError;
  if (!isBoardNoteColor(color)) return "El color de la nota no es válido.";
  return null;
}
