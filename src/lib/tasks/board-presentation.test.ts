import { describe, expect, it } from "vitest";
import { getTaskMoveTargets, TASK_BOARD_COLUMNS } from "./presentation";

describe("presentación del tablero de tareas", () => {
  it("incluye los tres estados con sus etiquetas visibles", () => {
    expect(TASK_BOARD_COLUMNS.map(({ status, label }) => [status, label])).toEqual([
      ["pendiente", "Pendiente"],
      ["en_curso", "En curso"],
      ["hecha", "Hecha"],
    ]);
  });

  it("ofrece acciones para mover una tarea a cualquier otro estado", () => {
    expect(getTaskMoveTargets("pendiente").map(({ label }) => label)).toEqual(["En curso", "Hecha"]);
    expect(getTaskMoveTargets("en_curso").map(({ label }) => label)).toEqual(["Pendiente", "Hecha"]);
    expect(getTaskMoveTargets("hecha").map(({ label }) => label)).toEqual(["Pendiente", "En curso"]);
  });
});
