import { describe, expect, it } from "vitest";
import { isBoardNoteColor, validateBoardNote, validateMessage } from "./validation";

describe("validateMessage", () => {
  it("rejects an empty message", () => {
    expect(validateMessage({ body: "", maxLength: 1000 })).toBe("El texto es obligatorio.");
  });

  it("rejects whitespace-only messages", () => {
    expect(validateMessage({ body: " \n\t ", maxLength: 1000 })).toBe("El texto es obligatorio.");
  });

  it("accepts text at the maximum and rejects text beyond it", () => {
    expect(validateMessage({ body: "x".repeat(1000), maxLength: 1000 })).toBeNull();
    expect(validateMessage({ body: "x".repeat(1001), maxLength: 1000 })).toContain("1000");
  });
});

describe("board note validation", () => {
  it("accepts a note at 280 characters with an allowed color", () => {
    expect(validateBoardNote("x".repeat(280), "yellow")).toBeNull();
  });

  it("rejects a note longer than 280 characters", () => {
    expect(validateBoardNote("x".repeat(281), "yellow")).toContain("280");
  });

  it("accepts only the four fixed note colors", () => {
    expect(["yellow", "blue", "green", "pink"].every(isBoardNoteColor)).toBe(true);
    expect(isBoardNoteColor("red")).toBe(false);
    expect(validateBoardNote("Contenido", "red")).toContain("color");
  });
});
