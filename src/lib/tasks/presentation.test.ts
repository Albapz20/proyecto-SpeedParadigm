import { describe, expect, it } from "vitest";
import { getAssigneeLabel, getTaskFormDefaults } from "./presentation";

describe("presentación de tareas", () => {
  it("preselecciona el estado actual y el responsable en los formularios", () => {
    expect(getTaskFormDefaults({ status: "en_curso", assignee_id: "member-2" })).toEqual({
      status: "en_curso",
      assigneeId: "member-2",
    });
  });

  it("usa una cadena vacía como opción de responsable cuando no está asignada", () => {
    expect(getTaskFormDefaults({ status: "pendiente", assignee_id: null }).assigneeId).toBe("");
  });

  it("muestra etiquetas legibles según quién tenga asignada la tarea", () => {
    expect(getAssigneeLabel("current-user", "current-user")).toBe("Tú");
    expect(getAssigneeLabel("other-user", "current-user")).toBe("Otro miembro");
    expect(getAssigneeLabel(null, "current-user")).toBe("Sin asignar");
  });
});
