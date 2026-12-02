import { describe, expect, it } from "vitest";
import { isTaskStatus, validateTaskInput } from "./validation";

describe("validación de tareas", () => {
  it("requiere un título y acepta opcionales vacíos", () => {
    expect(validateTaskInput({ title: "  ", dueDate: "", assigneeId: "" })).toBe("El título de la tarea es obligatorio.");
    expect(validateTaskInput({ title: "Revisar entrega", dueDate: "", assigneeId: "" })).toBeNull();
  });

  it("valida la fecha límite y el formato de responsable", () => {
    expect(validateTaskInput({ title: "Tarea", dueDate: "mañana", assigneeId: "" })).toBe("La fecha límite no es válida.");
    expect(validateTaskInput({ title: "Tarea", dueDate: "2025-02-31", assigneeId: "" })).toBe("La fecha límite no es válida.");
    expect(validateTaskInput({ title: "Tarea", dueDate: "", assigneeId: "no-uuid" })).toBe("El responsable no es válido.");
  });

  it("solo acepta estados definidos", () => {
    expect(isTaskStatus("en_curso")).toBe(true);
    expect(isTaskStatus("cancelada")).toBe(false);
  });
});
