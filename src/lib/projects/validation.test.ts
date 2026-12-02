import { describe, expect, it } from "vitest";
import { isProjectId, validateProjectInput } from "./validation";

describe("validación de proyectos", () => {
  it("requiere un nombre y limita los campos", () => {
    expect(validateProjectInput({ name: " ", description: "" })).toContain("obligatorio");
    expect(validateProjectInput({ name: "x".repeat(101), description: "" })).toContain("100");
    expect(validateProjectInput({ name: "Proyecto", description: "x".repeat(2001) })).toContain("2000");
    expect(validateProjectInput({ name: " Proyecto ", description: "Descripción" })).toBeNull();
  });

  it("acepta solo ids UUID", () => {
    expect(isProjectId("123e4567-e89b-42d3-a456-426614174000")).toBe(true);
    expect(isProjectId("abc")).toBe(false);
  });
});
